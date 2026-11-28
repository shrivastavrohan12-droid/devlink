# DevLink (Pro Connect)

A professional networking web app, similar to LinkedIn. Users can create a profile, share posts, and connect with other professionals.

**Live demo:** _add your Vercel link here_

## Features

- Sign up and log in
- Create posts with an optional photo, and like or comment on them
- Discover other users and view their public profiles
- Send, accept, or reject connection requests
- Edit your profile: name, bio, work history, and profile picture
- Download any user's profile as a PDF resume

## Tech Stack

| Part | Technologies |
|------|--------------|
| Frontend | Next.js, React, Redux Toolkit, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (Mongoose) |
| Image storage | Cloudinary |
| Other | bcryptjs (password hashing), PDFKit (resume PDF), Multer (file uploads) |

## Folder Structure

```text
DEVLINK/
├── backend/     # Express API (routes, controllers, models, middleware)
└── frontend/    # Next.js app (pages, components, Redux store)
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or higher
- A [MongoDB Atlas](https://www.mongodb.com/atlas) connection string
- A free [Cloudinary](https://cloudinary.com/) account (for image uploads)

### 1. Set up the backend

```bash
cd backend
npm install
```

Create a file named `.env` inside `backend/` (copy from `.env.example`):

```env
PORT=9090
NODE_ENV=development
CLIENT_URL=http://localhost:3002
MONGO_URI=your_mongodb_connection_string
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
```

Start the server:

```bash
npm run dev
```

The backend runs at `http://localhost:9090`. Visit `/health` to confirm it works.

### 2. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a file named `.env.local` inside `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:9090
```

Start the app:

```bash
npm run dev
```

Open `http://localhost:3002` in your browser.

## Main Pages

| Page | Route | Purpose |
|------|-------|---------|
| Home | `/` | Landing page |
| Login / Sign up | `/login` | Create an account or log in |
| Dashboard | `/dashboard` | Post feed |
| Discover | `/discover` | Browse other users |
| My Connections | `/my_connections` | Manage connection requests |
| My Profile | `/profile` | Edit your own profile |
| Public Profile | `/view_profile/[username]` | View another user's profile |

## Main API Endpoints

| Method | Endpoint | Login needed | Description |
|--------|----------|:------------:|-------------|
| POST | `/register` | No | Create an account |
| POST | `/login` | No | Log in and receive a token |
| GET | `/get_user_and_profile` | Yes | Get the logged-in user's data |
| POST | `/update_profile_data` | Yes | Update bio and work history |
| POST | `/update_profile_picture` | Yes | Upload a profile picture |
| GET | `/user/get_all_users` | No | List all users |
| GET | `/user/download_resume` | No | Download a profile as PDF |
| POST | `/user/send_connection_request` | Yes | Send a connection request |
| POST | `/user/accept_connection_request` | Yes | Accept or reject a request |
| GET | `/posts` | No | Get all posts |
| POST | `/post` | Yes | Create a post |
| POST | `/increment_post_likes` | Yes | Like or unlike a post |
| POST | `/comment` | Yes | Add a comment |

Other endpoints (update user, delete post or comment, get comments, view a profile by username) are defined in `backend/routes/`.

## Deployment

- **Backend:** Render (Root Directory: `backend`, Start Command: `npm start`)
- **Frontend:** Vercel (Root Directory: `frontend`)

Set the same environment variables from above on each platform. On Vercel, set `NEXT_PUBLIC_API_URL` to your Render backend URL.

> **Note:** Never upload your `.env` file to GitHub. It contains private keys.
