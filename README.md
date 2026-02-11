# Multi-User Blog Platform

A full-stack multi-user blog platform built with Next.js, Express.js, and MongoDB. Features include user authentication, role-based access control, markdown support, comments, and admin dashboard.

## Live Demo

- **Frontend**: [Your Vercel URL]
- **Backend API**: [Your Render URL]

## Features

### Authentication & Authorization
- User signup and login with JWT
- Password hashing with bcrypt (12 salt rounds)
- Role-based access control (AUTHOR, ADMIN)
- Protected routes and API endpoints

### Blog Management
- Create, edit, delete posts (soft delete)
- Markdown content with live preview
- Auto-generated URL slugs
- Publish/unpublish posts
- Tags for categorization
- Search and filter posts

### Comments System
- Authenticated users can comment
- Authors can delete comments on their posts
- Admins can delete any comment

### Admin Dashboard
- User management (view, change roles)
- View all posts including drafts and deleted
- Restore deleted posts
- Platform statistics

### SEO & Performance
- Server-side rendering with Next.js
- Dynamic meta tags for SEO
- Clean URLs with slugs
- Responsive design

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Markdown | react-markdown + remark-gfm |

## Project Structure

```
BlogPage/
├── frontend/                 # Next.js application
│   ├── app/                  # App router pages
│   │   ├── admin/            # Admin pages
│   │   ├── blog/             # Blog pages
│   │   ├── dashboard/        # Dashboard pages
│   │   ├── login/            # Auth pages
│   │   └── register/
│   ├── components/           # React components
│   │   ├── blog/             # Blog components
│   │   ├── dashboard/        # Dashboard components
│   │   ├── layout/           # Layout components
│   │   └── ui/               # UI components
│   ├── contexts/             # React contexts
│   ├── lib/                  # Utilities and API
│   └── middleware.ts         # Auth middleware
├── backend/                  # Express.js API
│   └── src/
│       ├── controllers/      # Route handlers
│       ├── middleware/       # Express middleware
│       ├── models/           # Mongoose models
│       ├── routes/           # API routes
│       ├── utils/            # Utilities
│       └── index.js          # Entry point
└── README.md
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts` | List published posts |
| GET | `/api/posts/slug/:slug` | Get post by slug |
| GET | `/api/posts/my` | Get user's posts |
| GET | `/api/posts/:id` | Get post by ID |
| POST | `/api/posts` | Create post |
| PUT | `/api/posts/:id` | Update post |
| PATCH | `/api/posts/:id/publish` | Toggle publish |
| DELETE | `/api/posts/:id` | Soft delete post |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments/post/:postId` | Get post comments |
| POST | `/api/comments/post/:postId` | Add comment |
| DELETE | `/api/comments/:id` | Delete comment |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:id/role` | Update user role |
| GET | `/api/admin/posts` | List all posts |
| PATCH | `/api/admin/posts/:id/restore` | Restore deleted post |
| DELETE | `/api/admin/posts/:id/permanent` | Permanently delete |
| GET | `/api/admin/stats` | Get platform stats |

## Local Development Setup

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Update `.env` with your values:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blogdb
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

5. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```bash
cp .env.example .env.local
```

4. Update `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm run dev
```

6. Open http://localhost:3000 in your browser

## Deployment

### 1. MongoDB Atlas

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist IP addresses (0.0.0.0/0 for all)
5. Get connection string

### 2. Backend on Render

1. Create account at [Render](https://render.com)
2. Create new Web Service
3. Connect your GitHub repository
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add environment variables:
   - `MONGODB_URI`: Your Atlas connection string
   - `JWT_SECRET`: A secure random string
   - `JWT_EXPIRES_IN`: `7d`
   - `FRONTEND_URL`: Your Vercel URL (add after deploying frontend)
   - `NODE_ENV`: `production`

### 3. Frontend on Vercel

1. Create account at [Vercel](https://vercel.com)
2. Import your GitHub repository
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js
4. Add environment variables:
   - `NEXT_PUBLIC_API_URL`: Your Render backend URL + `/api`
5. Deploy

### 4. Post-Deployment

1. Update CORS in backend with your Vercel URL
2. Test all functionality
3. Create an admin user (register, then manually update role in MongoDB)

## Creating an Admin User

After deployment, to create an admin user:

1. Register a new user through the UI
2. Connect to MongoDB Atlas
3. Update the user's role:
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "ADMIN" } }
)
```

## Environment Variables

### Backend
| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for JWT signing |
| `JWT_EXPIRES_IN` | JWT expiration (e.g., 7d) |
| `FRONTEND_URL` | Frontend URL for CORS |
| `NODE_ENV` | Environment (development/production) |

### Frontend
| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL |

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'AUTHOR' | 'ADMIN',
  createdAt: Date,
  updatedAt: Date
}
```

### Post
```javascript
{
  title: String,
  slug: String (unique),
  content: String,
  excerpt: String,
  status: 'DRAFT' | 'PUBLISHED',
  tags: [String],
  author: ObjectId (ref: User),
  isDeleted: Boolean,
  publishedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Comment
```javascript
{
  content: String,
  post: ObjectId (ref: Post),
  author: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

## Security Features

- Password hashing with bcrypt (12 rounds)
- JWT-based authentication
- HTTP-only cookies for token storage (frontend)
- Rate limiting (100 requests per 15 minutes)
- Input validation on both frontend and backend
- CORS configuration
- Protected API routes
- Role-based access control

## Author

[Your Name]

## License

MIT
