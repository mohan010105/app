# NotesApp - Full-Stack Internship Project

## 📋 Project Overview

NotesApp is a modern, scalable full-stack web application built for managing personal notes. This project demonstrates industry-standard practices for building secure, production-ready applications with authentication, CRUD operations, and a clean user interface.

### Tech Stack

- **Frontend**: React 19, TailwindCSS, Shadcn UI
- **Backend**: FastAPI (Python), Motor (MongoDB async driver)
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Deployment Ready**: Configured for production deployment

## ✨ Features

### Core Functionality
- ✅ User authentication (signup/login) with JWT
- ✅ Protected routes and dashboard
- ✅ Full CRUD operations for notes
- ✅ Search notes by title or content
- ✅ Filter notes by tags
- ✅ Tag management for organizing notes
- ✅ Responsive design for all devices
- ✅ Real-time feedback with toast notifications

### Security
- Password hashing with bcrypt
- JWT token-based authentication
- Protected API endpoints
- Secure MongoDB integration

## 🏗️ Architecture

### System Design

```
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│   React     │ ◄─────► │   FastAPI    │ ◄─────► │   MongoDB    │
│  Frontend   │  HTTP   │   Backend    │  Motor  │   Database   │
└─────────────┘         └──────────────┘         └──────────────┘
      │                        │                        │
   Port 3000              Port 8001               Port 27017
```

### Authentication Flow

```
1. User submits credentials (email + password)
   ↓
2. Backend validates and hashes password
   ↓
3. JWT token generated with user info
   ↓
4. Token stored in localStorage on client
   ↓
5. Token sent in Authorization header for protected requests
   ↓
6. Backend validates token and processes request
```

### Database Structure

**Users Collection**
```json
{
  "id": "uuid",
  "email": "string",
  "password": "hashed_string",
  "name": "string",
  "created_at": "ISO8601 datetime"
}
```

**Notes Collection**
```json
{
  "id": "uuid",
  "title": "string",
  "content": "string",
  "tags": ["string"],
  "user_id": "uuid",
  "created_at": "ISO8601 datetime",
  "updated_at": "ISO8601 datetime"
}
```

## 📂 Folder Structure

```
project-root/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── .env                   # Environment variables
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── public/                # Static files
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── Navbar.js
│   │   │   ├── ProtectedRoute.js
│   │   │   └── NoteCard.js
│   │   ├── context/           # React context (Auth)
│   │   │   └── AuthContext.js
│   │   ├── pages/             # Page components
│   │   │   ├── LandingPage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── Dashboard.js
│   │   │   ├── NotesPage.js
│   │   │   └── NoteEditorPage.js
│   │   ├── App.js             # Main app component
│   │   ├── App.css            # Global styles
│   │   └── index.js           # Entry point
│   ├── .env                   # Environment variables
│   ├── package.json           # Node dependencies
│   └── tailwind.config.js     # Tailwind configuration
├── postman_collection.json    # API testing collection
└── README.md                  # This file
```

## 🚀 Setup Instructions

### Prerequisites

- Python 3.9 or higher
- Node.js 16 or higher
- MongoDB 4.4 or higher
- yarn package manager

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   
   Create/update `.env` file:
   ```env
   MONGO_URL="mongodb://localhost:27017"
   DB_NAME="internship_notes_db"
   CORS_ORIGINS="*"
   JWT_SECRET="your-super-secret-key-change-in-production"
   ```

5. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running
   mongod --dbpath /path/to/data/directory
   ```

6. **Run the backend server**
   ```bash
   uvicorn server:app --reload --host 0.0.0.0 --port 8001
   ```

   Backend will be available at: `http://localhost:8001`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Configure environment variables**
   
   Create/update `.env` file:
   ```env
   REACT_APP_BACKEND_URL=http://localhost:8001
   ```

4. **Start the development server**
   ```bash
   yarn start
   ```

   Frontend will be available at: `http://localhost:3000`

## 🧪 Testing with Postman

1. **Import Collection**
   - Open Postman
   - Click "Import"
   - Select `postman_collection.json` from project root

2. **Configure Variables**
   - Collection variable `base_url` is set to `http://localhost:8001/api`
   - Update if your backend runs on different URL

3. **Test Flow**
   - **Step 1**: Run "Signup" request to create a user
   - **Step 2**: Token is automatically saved to collection variables
   - **Step 3**: Run "Create Note" to create a test note
   - **Step 4**: Note ID is automatically saved
   - **Step 5**: Test other endpoints (Get, Update, Delete)

## 📚 API Documentation

### Base URL
```
http://localhost:8001/api
```

### Authentication Endpoints

#### POST `/auth/signup`
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2025-01-15T10:30:00Z"
  }
}
```

#### POST `/auth/login`
Login with credentials.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** Same as signup

#### GET `/auth/profile`
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "created_at": "2025-01-15T10:30:00Z"
}
```

### Notes Endpoints

All notes endpoints require authentication header:
```
Authorization: Bearer <token>
```

#### POST `/notes`
Create a new note.

**Request Body:**
```json
{
  "title": "My Note",
  "content": "Note content here",
  "tags": ["personal", "important"]
}
```

#### GET `/notes`
Get all notes for authenticated user.

**Query Parameters:**
- `search` (optional): Search in title and content
- `tag` (optional): Filter by specific tag

**Example:**
```
GET /notes?search=meeting&tag=work
```

#### GET `/notes/{note_id}`
Get a specific note.

#### PUT `/notes/{note_id}`
Update a note.

**Request Body:** (all fields optional)
```json
{
  "title": "Updated Title",
  "content": "Updated content",
  "tags": ["tag1", "tag2"]
}
```

#### DELETE `/notes/{note_id}`
Delete a note permanently.

## 🌐 Deployment

### Frontend Deployment (Vercel)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Set environment variables in Vercel dashboard**
   - `REACT_APP_BACKEND_URL`: Your backend API URL

### Backend Deployment (Render/Railway)

#### Option 1: Render

1. Create account on [render.com](https://render.com)
2. Create new "Web Service"
3. Connect your repository
4. Configure:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn server:app --host 0.0.0.0 --port $PORT`
   - **Environment Variables**: Add all .env variables

#### Option 2: Railway

1. Create account on [railway.app](https://railway.app)
2. Create new project from GitHub
3. Add MongoDB plugin
4. Configure environment variables
5. Deploy automatically

### Database Deployment (MongoDB Atlas)

1. Create free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create new cluster
3. Set up database user
4. Whitelist IP addresses (0.0.0.0/0 for development)
5. Get connection string
6. Update `MONGO_URL` in backend environment variables

## 📈 Scaling Considerations

### Current Architecture (MVP)
- Single server instance
- Direct MongoDB connection
- JWT stored in localStorage

### Production Scaling

1. **Horizontal Scaling**
   - Deploy multiple backend instances behind load balancer
   - Use Redis for session management
   - Implement rate limiting

2. **Database Optimization**
   - Add indexes on frequently queried fields:
     ```javascript
     db.users.createIndex({ "email": 1 }, { unique: true })
     db.notes.createIndex({ "user_id": 1, "created_at": -1 })
     db.notes.createIndex({ "tags": 1 })
     ```
   - Implement connection pooling
   - Consider read replicas for high traffic

3. **Caching Strategy**
   - Implement Redis caching for frequently accessed notes
   - Cache user profile data
   - Cache tag lists

4. **CDN & Static Assets**
   - Serve frontend through CDN (Cloudflare, AWS CloudFront)
   - Optimize images and assets
   - Implement service worker for offline support

5. **Monitoring & Logging**
   - Set up application monitoring (Sentry, DataDog)
   - Implement structured logging
   - Monitor API response times
   - Track error rates

6. **Security Enhancements**
   - Implement refresh tokens
   - Add rate limiting per user
   - Enable HTTPS only
   - Add CSRF protection
   - Implement account verification email

## 🔧 Development Tips

### Running in Development

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn server:app --reload --port 8001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

**Terminal 3 - MongoDB:**
```bash
mongod --dbpath ./data
```

### Common Issues

1. **CORS errors**
   - Check `CORS_ORIGINS` in backend .env
   - Ensure backend URL matches in frontend .env

2. **MongoDB connection fails**
   - Verify MongoDB is running
   - Check connection string format
   - Ensure database user has correct permissions

3. **JWT token errors**
   - Check token in localStorage
   - Verify JWT_SECRET matches between requests
   - Token might be expired (24 hours default)

## 📝 License

This project is created for educational purposes as an internship assignment.

## 👨‍💻 Author

Built as a comprehensive internship project demonstrating full-stack development skills.

---

**Happy Coding! 🚀**