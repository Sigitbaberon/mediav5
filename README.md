
# Raxnet - Social Promotion Platform

Raxnet is a full-stack social media promotion platform built on the Cloudflare ecosystem. Users can earn coins by completing simple social media tasks (like, follow, view) and spend those coins to promote their own content from platforms like Facebook, YouTube, TikTok, and Instagram.

The entire application is designed to be deployed as a single project to Cloudflare Pages.

## Features

### User Features
- **Authentication**: Secure JWT-based authentication (login, register, logout) with HttpOnly cookies.
- **Coin System**: Users have a coin balance to interact with the platform.
- **Task Creation**: Users can create tasks to promote their social media content, setting a budget (coins per completion) and a target number of completions. Coins are deducted upfront.
- **Task Completion**: Users can browse available tasks, complete them by visiting the link, and earn coins after a short verification delay.
- **Dashboard**: View available tasks to complete.
- **My Tasks**: View and manage tasks they have created.

### Admin Features
- **Admin Dashboard**: A special view for administrators.
- **User Management**: View a list of all registered users.
- **Add Coins**: Manually add coins to any user's balance.
- **Block/Unblock User**: Suspend or unsuspend a user's account.
- **Task Management**: View and delete any task on the platform.

## Tech Stack

- **Frontend**: React 18 (with Vite), TypeScript, Tailwind CSS
- **Backend**: Cloudflare Functions (Workers)
- **Routing (Backend)**: Hono - A small, simple, and ultrafast web framework for the Edge.
- **Database**: Cloudflare D1 (SQLite)
- **Authentication**: JWT (JSON Web Tokens)
- **Deployment**: Cloudflare Pages

## Project Structure

```
/
├── functions/
│   └── api/
│       └── [[path]].ts  # Hono backend server for all API routes
├── src/
│   ├── components/      # Reusable React components (Layout, Cards, Forms)
│   ├── context/         # React Context for global state (e.g., Auth)
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Page components for routing
│   ├── services/        # API client functions
│   ├── types/           # TypeScript type definitions
│   ├── App.tsx          # Main App component with routing
│   └── main.tsx         # React entry point
├── .env.example
├── index.html
├── package.json
├── README.md
├── schema.sql           # D1 Database schema
├── tsconfig.json
├── vite.config.ts
└── wrangler.toml        # Cloudflare configuration
```

## Cloudflare Setup & Deployment

Follow these steps to set up and deploy your own instance of Raxnet.

### 1. Prerequisites

- A Cloudflare account.
- Node.js and npm installed.
- `wrangler` CLI installed globally: `npm install -g wrangler`.

### 2. Initial Setup

1.  **Clone the repository:**
    ```sh
    git clone <repository_url>
    cd raxnet-project
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```

### 3. Create Cloudflare D1 Database

1.  **Create the D1 database:**
    ```sh
    wrangler d1 create raxnet-db
    ```
    This command will output the `database_name` and `database_id`.

2.  **Update `wrangler.toml`:**
    Open the `wrangler.toml` file and replace the placeholder values in the `[[d1_databases]]` section with the ones you just received.

    ```toml
    [[d1_databases]]
    binding = "DB" # Keep this as "DB"
    database_name = "raxnet-db"
    database_id = "your-actual-database-id"
    ```

3.  **Apply the database schema:**
    This command will create the necessary tables (`users`, `tasks`, `completions`).
    ```sh
    wrangler d1 execute raxnet-db --file=./schema.sql
    ```

### 4. Configure Environment Variables

1.  **Create a `.env` file:**
    Copy the example file.
    ```sh
    cp .env.example .env
    ```

2.  **Generate a JWT Secret:**
    Generate a long, random, and secure string for your JWT secret. You can use a password generator or an online tool.

3.  **Update `.env`:**
    Open the `.env` file and set your `JWT_SECRET`.
    ```
    JWT_SECRET="your-super-secret-and-long-string-here"
    ```
    **Note**: This file is for local development. For production, you'll set this in the Cloudflare Pages dashboard.

### 5. Local Development

To run the application locally, which includes the Vite dev server for the frontend and `wrangler` for the backend functions:

```sh
npm run dev
```

This will start the dev server, typically on `http://localhost:5173`.

### 6. Create an Admin User (Optional but Recommended)

To use the admin panel, you need an admin user. After starting the app locally, register a new account through the UI. Then, manually update its role in the database.

1.  **Find your user's ID:**
    ```sh
    wrangler d1 execute raxnet-db --command "SELECT id, username FROM users"
    ```
2.  **Update the user's role to 'admin':**
    ```sh
    wrangler d1 execute raxnet-db --command "UPDATE users SET role = 'admin' WHERE id = 'your-user-id'"
    ```

### 7. Deployment to Cloudflare Pages

1.  **Connect your Git repository** to Cloudflare Pages.
2.  **Configure build settings:**
    - **Build command:** `npm run build`
    - **Build output directory:** `/dist`
3.  **Add environment variables** in the Pages project settings:
    - `JWT_SECRET`: Add your secure JWT secret here. This is crucial for production security.
4.  **Deploy!** Cloudflare Pages will automatically build and deploy your project. Your Raxnet platform is now live.

