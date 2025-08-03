
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { bearerAuth } from 'hono/bearer-auth';
import { sign, verify } from 'hono/jwt';
import { setCookie, getCookie, deleteCookie } from 'hono/cookie';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

// Define the Cloudflare environment types
type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
};

// Define the payload for JWT
interface JwtPayload {
  id: string;
  username: string;
  role: 'user' | 'admin';
  exp: number;
}

const app = new Hono<{ Bindings: Bindings }>();

// Middleware for auth
const authMiddleware = async (c: any, next: any) => {
    const token = getCookie(c, 'raxnet_auth');
    if (!token) {
        return c.json({ error: 'Unauthorized' }, 401);
    }
    try {
        const decoded = await verify(token, c.env.JWT_SECRET) as JwtPayload;
        
        // Check if user is blocked
        const user = await c.env.DB.prepare('SELECT is_blocked FROM users WHERE id = ?').bind(decoded.id).first();
        if(user && (user as any).is_blocked) {
            deleteCookie(c, 'raxnet_auth');
            return c.json({ error: 'User is blocked' }, 403);
        }

        c.set('jwtPayload', decoded);
        await next();
    } catch (e) {
        return c.json({ error: 'Invalid token' }, 401);
    }
};

const adminMiddleware = async (c: any, next: any) => {
    const payload = c.get('jwtPayload');
    if (!payload || payload.role !== 'admin') {
        return c.json({ error: 'Forbidden: Admins only' }, 403);
    }
    await next();
};


// ======== AUTH ROUTES ========
const auth = new Hono<{ Bindings: Bindings }>();

const registerSchema = z.object({
  username: z.string().min(3).max(20),
  email: z.string().email(),
  password: z.string().min(6),
});

auth.post('/register', zValidator('json', registerSchema), async (c) => {
  const { username, email, password } = c.req.valid('json');
  const hashedPassword = await bcrypt.hash(password, 10);
  const id = crypto.randomUUID();

  try {
    await c.env.DB.prepare('INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)')
      .bind(id, username, email, hashedPassword)
      .run();
    return c.json({ message: 'User registered successfully' }, 201);
  } catch (e: any) {
    if (e.message.includes('UNIQUE constraint failed')) {
      return c.json({ error: 'Username or email already exists' }, 409);
    }
    return c.json({ error: 'Registration failed', details: e.message }, 500);
  }
});

const loginSchema = z.object({
    username: z.string(),
    password: z.string(),
});

auth.post('/login', zValidator('json', loginSchema), async (c) => {
    const { username, password } = c.req.valid('json');
    const user = await c.env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
    
    if (!user) {
        return c.json({ error: 'Invalid credentials' }, 401);
    }

    if ((user as any).is_blocked) {
        return c.json({ error: 'Your account is blocked.' }, 403);
    }

    const isPasswordValid = await bcrypt.compare(password, (user as any).password);
    if (!isPasswordValid) {
        return c.json({ error: 'Invalid credentials' }, 401);
    }

    const payload: JwtPayload = {
        id: (user as any).id,
        username: (user as any).username,
        role: (user as any).role,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
    };
    const token = await sign(payload, c.env.JWT_SECRET);
    setCookie(c, 'raxnet_auth', token, {
        httpOnly: true,
        secure: true, // set to true in production
        sameSite: 'Strict',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
    });
    
    const { password: _, ...userResponse } = user;
    return c.json({ message: 'Logged in successfully', user: userResponse });
});

auth.post('/logout', (c) => {
    deleteCookie(c, 'raxnet_auth', { path: '/' });
    return c.json({ message: 'Logged out successfully' });
});

auth.get('/me', authMiddleware, async (c) => {
    const payload = c.get('jwtPayload');
    const user = await c.env.DB.prepare('SELECT id, username, email, role, coins, is_blocked FROM users WHERE id = ?')
        .bind(payload.id)
        .first();
    if (!user) {
        return c.json({ error: 'User not found' }, 404);
    }
    return c.json(user);
});

// ======== TASK ROUTES ========
const tasks = new Hono<{ Bindings: Bindings }>();
tasks.use('*', authMiddleware);

const createTaskSchema = z.object({
    platform: z.enum(['tiktok', 'youtube', 'facebook', 'instagram']),
    task_type: z.enum(['like', 'follow', 'view']),
    url: z.string().url(),
    title: z.string().min(5).max(100),
    coins_per_completion: z.number().int().min(1),
    target_completions: z.number().int().min(1),
});

tasks.post('/', zValidator('json', createTaskSchema), async (c) => {
    const payload = c.get('jwtPayload');
    const taskData = c.req.valid('json');
    const totalCost = taskData.coins_per_completion * taskData.target_completions;
    const taskId = crypto.randomUUID();

    const user = await c.env.DB.prepare('SELECT coins FROM users WHERE id = ?').bind(payload.id).first<{coins: number}>();
    if (!user || user.coins < totalCost) {
        return c.json({ error: "Insufficient coins" }, 400);
    }

    try {
        await c.env.DB.batch([
            c.env.DB.prepare('UPDATE users SET coins = coins - ? WHERE id = ?').bind(totalCost, payload.id),
            c.env.DB.prepare('INSERT INTO tasks (id, user_id, platform, task_type, url, title, coins_per_completion, target_completions) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
                .bind(taskId, payload.id, taskData.platform, taskData.task_type, taskData.url, taskData.title, taskData.coins_per_completion, taskData.target_completions)
        ]);
        return c.json({ message: 'Task created successfully', taskId }, 201);
    } catch(e: any) {
        return c.json({ error: 'Failed to create task', details: e.message }, 500);
    }
});

tasks.get('/available', async (c) => {
    const payload = c.get('jwtPayload');
    // Get tasks that are active, not created by the current user, and not already completed by the current user
    const { results } = await c.env.DB.prepare(`
        SELECT t.*, u.username as creator_username FROM tasks t
        JOIN users u ON t.user_id = u.id
        WHERE t.status = 'active'
        AND t.user_id != ?
        AND t.id NOT IN (SELECT task_id FROM completions WHERE user_id = ?)
        ORDER BY t.created_at DESC
    `).bind(payload.id, payload.id).all();
    return c.json(results);
});

tasks.get('/my', async (c) => {
    const payload = c.get('jwtPayload');
    const { results } = await c.env.DB.prepare("SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC").bind(payload.id).all();
    return c.json(results);
});

tasks.get('/:id', async (c) => {
    const { id } = c.req.param();
    const task = await c.env.DB.prepare('SELECT * FROM tasks WHERE id = ?').bind(id).first();
    if (!task) return c.json({ error: 'Task not found' }, 404);
    return c.json(task);
});

tasks.post('/:id/verify', async (c) => {
    const payload = c.get('jwtPayload');
    const taskId = c.req.param('id');
    const completionId = crypto.randomUUID();
    
    // Check if task exists and is active
    const task = await c.env.DB.prepare("SELECT * FROM tasks WHERE id = ? AND status = 'active'").bind(taskId).first<{ id: string, user_id: string, coins_per_completion: number, target_completions: number, current_completions: number }>();
    if (!task) {
        return c.json({ error: "Task not found or not active" }, 404);
    }

    if (task.user_id === payload.id) {
        return c.json({ error: "You cannot complete your own task" }, 400);
    }
    
    // Check if user has already completed this task
    const existingCompletion = await c.env.DB.prepare("SELECT id FROM completions WHERE task_id = ? AND user_id = ?").bind(taskId, payload.id).first();
    if (existingCompletion) {
        return c.json({ error: "You have already completed this task" }, 400);
    }

    try {
        await c.env.DB.batch([
            c.env.DB.prepare("INSERT INTO completions (id, task_id, user_id) VALUES (?, ?, ?)")
                .bind(completionId, taskId, payload.id),
            c.env.DB.prepare("UPDATE users SET coins = coins + ? WHERE id = ?")
                .bind(task.coins_per_completion, payload.id),
            c.env.DB.prepare("UPDATE tasks SET current_completions = current_completions + 1 WHERE id = ?")
                .bind(taskId),
        ]);

        // Check if task is now completed
        if (task.current_completions + 1 >= task.target_completions) {
            await c.env.DB.prepare("UPDATE tasks SET status = 'completed' WHERE id = ?").bind(taskId).run();
        }
        
        return c.json({ message: `Task completed! ${task.coins_per_completion} coins added.` });

    } catch (e: any) {
        return c.json({ error: "Verification failed", details: e.message }, 500);
    }
});


// ======== ADMIN ROUTES ========
const admin = new Hono<{ Bindings: Bindings }>();
admin.use('*', authMiddleware, adminMiddleware);

admin.get('/users', async (c) => {
    const { results } = await c.env.DB.prepare("SELECT id, username, email, role, coins, is_blocked, created_at FROM users").all();
    return c.json(results);
});

admin.get('/tasks', async (c) => {
    const { results } = await c.env.DB.prepare("SELECT t.*, u.username as creator_username FROM tasks t JOIN users u ON t.user_id = u.id ORDER BY t.created_at DESC").all();
    return c.json(results);
});

const addCoinsSchema = z.object({ amount: z.number().int().positive() });
admin.post('/users/:id/add-coins', zValidator('json', addCoinsSchema), async (c) => {
    const userId = c.req.param('id');
    const { amount } = c.req.valid('json');
    await c.env.DB.prepare("UPDATE users SET coins = coins + ? WHERE id = ?").bind(amount, userId).run();
    return c.json({ message: 'Coins added successfully' });
});

const toggleBlockSchema = z.object({ block: z.boolean() });
admin.post('/users/:id/toggle-block', zValidator('json', toggleBlockSchema), async (c) => {
    const userId = c.req.param('id');
    const { block } = c.req.valid('json');
    await c.env.DB.prepare("UPDATE users SET is_blocked = ? WHERE id = ?").bind(block ? 1 : 0, userId).run();
    return c.json({ message: `User ${block ? 'blocked' : 'unblocked'}` });
});

admin.delete('/tasks/:id', async (c) => {
    const taskId = c.req.param('id');
    // For simplicity, we just delete. A better approach might be to set status to 'deleted' and refund coins.
    const task = await c.env.DB.prepare("SELECT * FROM tasks WHERE id = ? AND status = 'active'").bind(taskId).first<{user_id: string, coins_per_completion: number, target_completions: number, current_completions: number}>();
    
    if (task) {
        const remainingCompletions = task.target_completions - task.current_completions;
        const refundAmount = remainingCompletions * task.coins_per_completion;

        if (refundAmount > 0) {
            await c.env.DB.batch([
                c.env.DB.prepare("UPDATE users SET coins = coins + ? WHERE id = ?").bind(refundAmount, task.user_id),
                c.env.DB.prepare("UPDATE tasks SET status = 'deleted' WHERE id = ?").bind(taskId)
            ]);
        } else {
             await c.env.DB.prepare("UPDATE tasks SET status = 'deleted' WHERE id = ?").bind(taskId).run();
        }
        return c.json({ message: 'Task deleted and coins refunded' });
    }

    return c.json({ error: 'Task not found or not active'}, 404);
});


// Main app routing
const api = new Hono<{ Bindings: Bindings }>();
api.route('/auth', auth);
api.route('/tasks', tasks);
api.route('/admin', admin);

// The `[[path]]` is a special file name that tells Cloudflare Pages to handle all requests to `/api/*` with this Worker.
export const onRequest = api.fetch;
