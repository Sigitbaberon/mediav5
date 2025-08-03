
export interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  coins: number;
  is_blocked: boolean;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  platform: 'tiktok' | 'youtube' | 'facebook' | 'instagram';
  task_type: 'like' | 'follow' | 'view';
  url: string;
  title: string;
  coins_per_completion: number;
  target_completions: number;
  current_completions: number;
  status: 'active' | 'completed' | 'deleted';
  created_at: string;
  creator_username?: string;
}

export type Platform = 'tiktok' | 'youtube' | 'facebook' | 'instagram';
export type TaskType = 'like' | 'follow' | 'view';

export interface CreateTaskPayload {
    platform: Platform;
    task_type: TaskType;
    url: string;
    title: string;
    coins_per_completion: number;
    target_completions: number;
}
