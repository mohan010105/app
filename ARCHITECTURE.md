# NotesApp - System Architecture

## Overview

This document provides a comprehensive overview of the NotesApp architecture, designed as a full-stack internship project showcasing modern web development practices.

## System Components

### 1. Frontend Architecture (React)

```
┌─────────────────────────────────────────────────────┐
│                   React Application                  │
├─────────────────────────────────────────────────────┤
│                                                       │
│  ┌──────────────┐  ┌───────────────────────────┐   │
│  │  App Router  │  │   Context Providers        │   │
│  │  (React      │  │   - AuthContext           │   │
│  │   Router)    │  │   - User State            │   │
│  └──────────────┘  │   - Token Management      │   │
│                     └───────────────────────────┘   │
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │              Pages Layer                    │     │
│  │  - LandingPage                             │     │
│  │  - LoginPage                               │     │
│  │  - RegisterPage                            │     │
│  │  - Dashboard                               │     │
│  │  - NotesPage (List/Search/Filter)         │     │
│  │  - NoteEditorPage (Create/Edit)           │     │
│  └────────────────────────────────────────────┘     │
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │           Components Layer                  │     │
│  │  - Navbar                                  │     │
│  │  - ProtectedRoute (Auth Guard)            │     │
│  │  - NoteCard                               │     │
│  │  - Shadcn UI Components                   │     │
│  └────────────────────────────────────────────┘     │
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │           API Integration                   │     │
│  │  - Axios HTTP Client                       │     │
│  │  - JWT Token Interceptors                 │     │
│  │  - Error Handling                          │     │
│  └────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
```

### 2. Backend Architecture (FastAPI)

```
┌─────────────────────────────────────────────────────┐
│                 FastAPI Application                  │
├─────────────────────────────────────────────────────┤
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │           API Router Layer                  │     │
│  │  Prefix: /api                              │     │
│  └────────────────────────────────────────────┘     │
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │         Authentication Routes               │     │
│  │  POST   /api/auth/signup                   │     │
│  │  POST   /api/auth/login                    │     │
│  │  GET    /api/auth/profile  [Protected]    │     │
│  └────────────────────────────────────────────┘     │
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │            Notes Routes                     │     │
│  │  GET    /api/notes         [Protected]    │     │
│  │  POST   /api/notes         [Protected]    │     │
│  │  GET    /api/notes/:id     [Protected]    │     │
│  │  PUT    /api/notes/:id     [Protected]    │     │
│  │  DELETE /api/notes/:id     [Protected]    │     │
│  └────────────────────────────────────────────┘     │
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │         Middleware & Security               │     │
│  │  - CORS Middleware                         │     │
│  │  - JWT Authentication                      │     │
│  │  - Password Hashing (bcrypt)              │     │
│  │  - Request Validation                      │     │
│  └────────────────────────────────────────────┘     │
│                                                       │
│  ┌────────────────────────────────────────────┐     │
│  │         Database Integration                │     │
│  │  - Motor (Async MongoDB Driver)           │     │
│  │  - Connection Pooling                      │     │
│  │  - Query Optimization                      │     │
│  └────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
```

### 3. Database Schema (MongoDB)

```
┌─────────────────────────────────────────────┐
│             MongoDB Database                 │
│          (internship_notes_db)              │
├─────────────────────────────────────────────┤
│                                              │
│  ┌────────────────────────────────────┐    │
│  │        Users Collection             │    │
│  ├────────────────────────────────────┤    │
│  │  id: UUID (string)                 │    │
│  │  email: string (unique)            │    │
│  │  password: string (hashed)         │    │
│  │  name: string                      │    │
│  │  created_at: ISO datetime          │    │
│  └────────────────────────────────────┘    │
│                                              │
│  ┌────────────────────────────────────┐    │
│  │        Notes Collection             │    │
│  ├────────────────────────────────────┤    │
│  │  id: UUID (string)                 │    │
│  │  title: string                     │    │
│  │  content: string                   │    │
│  │  tags: array[string]               │    │
│  │  user_id: UUID (foreign key)       │    │
│  │  created_at: ISO datetime          │    │
│  │  updated_at: ISO datetime          │    │
│  └────────────────────────────────────┘    │
│                                              │
│  Recommended Indexes:                       │
│  - users.email (unique)                     │
│  - notes.user_id                            │
│  - notes.tags                               │
└─────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. User Authentication Flow

```
┌─────────┐       ┌──────────┐       ┌──────────┐       ┌──────────┐
│  User   │       │ Frontend │       │ Backend  │       │ MongoDB  │
└────┬────┘       └─────┬────┘       └─────┬────┘       └─────┬────┘
     │                  │                   │                  │
     │ 1. Submit Login  │                   │                  │
     ├─────────────────►│                   │                  │
     │                  │                   │                  │
     │                  │ 2. POST /auth/login                 │
     │                  ├──────────────────►│                  │
     │                  │                   │                  │
     │                  │                   │ 3. Find User     │
     │                  │                   ├─────────────────►│
     │                  │                   │                  │
     │                  │                   │ 4. User Data     │
     │                  │                   │◄─────────────────┤
     │                  │                   │                  │
     │                  │                   │ 5. Verify Password
     │                  │                   │                  │
     │                  │                   │ 6. Generate JWT  │
     │                  │                   │                  │
     │                  │ 7. Return Token   │                  │
     │                  │◄──────────────────┤                  │
     │                  │                   │                  │
     │                  │ 8. Store Token    │                  │
     │                  │    (localStorage)  │                  │
     │                  │                   │                  │
     │ 9. Success       │                   │                  │
     │◄─────────────────┤                   │                  │
     │                  │                   │                  │
```

### 2. Protected Request Flow

```
┌─────────┐       ┌──────────┐       ┌──────────┐       ┌──────────┐
│  User   │       │ Frontend │       │ Backend  │       │ MongoDB  │
└────┬────┘       └─────┬────┘       └─────┬────┘       └─────┬────┘
     │                  │                   │                  │
     │ 1. Request Notes │                   │                  │
     ├─────────────────►│                   │                  │
     │                  │                   │                  │
     │                  │ 2. GET /notes     │                  │
     │                  │    + Bearer Token │                  │
     │                  ├──────────────────►│                  │
     │                  │                   │                  │
     │                  │                   │ 3. Verify JWT    │
     │                  │                   │                  │
     │                  │                   │ 4. Extract user_id
     │                  │                   │                  │
     │                  │                   │ 5. Query Notes   │
     │                  │                   ├─────────────────►│
     │                  │                   │                  │
     │                  │                   │ 6. Return Data   │
     │                  │                   │◄─────────────────┤
     │                  │                   │                  │
     │                  │ 7. JSON Response  │                  │
     │                  │◄──────────────────┤                  │
     │                  │                   │                  │
     │ 8. Display Notes │                   │                  │
     │◄─────────────────┤                   │                  │
     │                  │                   │                  │
```

### 3. Note CRUD Operations Flow

```
CREATE NOTE:
User → Frontend → POST /api/notes → Backend → MongoDB (insert) → Success

READ NOTES:
User → Frontend → GET /api/notes → Backend → MongoDB (find) → Display List

SEARCH/FILTER:
User → Frontend → GET /api/notes?search=X&tag=Y → Backend → MongoDB (find with regex) → Filtered Results

UPDATE NOTE:
User → Frontend → PUT /api/notes/:id → Backend → MongoDB (update) → Success

DELETE NOTE:
User → Frontend → DELETE /api/notes/:id → Backend → MongoDB (delete) → Success
```

## Security Architecture

### 1. Authentication Layer

```
┌───────────────────────────────────────────────────┐
│              JWT Token Security                    │
├───────────────────────────────────────────────────┤
│                                                    │
│  Token Generation:                                │
│  ┌──────────────────────────────────────────┐    │
│  │  Payload: {                              │    │
│  │    user_id: "uuid",                      │    │
│  │    email: "user@example.com",            │    │
│  │    exp: timestamp + 24h                  │    │
│  │  }                                       │    │
│  │  Secret: JWT_SECRET from environment     │    │
│  │  Algorithm: HS256                        │    │
│  └──────────────────────────────────────────┘    │
│                                                    │
│  Token Validation:                                │
│  ┌──────────────────────────────────────────┐    │
│  │  1. Extract from Authorization header    │    │
│  │  2. Verify signature with JWT_SECRET     │    │
│  │  3. Check expiration                     │    │
│  │  4. Extract user_id                      │    │
│  │  5. Fetch user from database             │    │
│  └──────────────────────────────────────────┘    │
│                                                    │
│  Password Security:                               │
│  ┌──────────────────────────────────────────┐    │
│  │  - bcrypt hashing algorithm              │    │
│  │  - Automatic salt generation             │    │
│  │  - One-way encryption                    │    │
│  │  - Verification without decryption       │    │
│  └──────────────────────────────────────────┘    │
└───────────────────────────────────────────────────┘
```

### 2. Authorization Model

```
Public Routes:
  GET  /api/
  POST /api/auth/signup
  POST /api/auth/login

Protected Routes (Require JWT):
  GET    /api/auth/profile
  GET    /api/notes
  POST   /api/notes
  GET    /api/notes/:id
  PUT    /api/notes/:id
  DELETE /api/notes/:id

Protection Mechanism:
  - Frontend: ProtectedRoute component checks for user
  - Backend: HTTPBearer dependency validates JWT
  - Auto-redirect to login on authentication failure
```

## Technology Stack Details

### Frontend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.0.0 | UI Framework |
| React Router | 7.5.1 | Client-side routing |
| TailwindCSS | 3.4.17 | Styling framework |
| Shadcn UI | Latest | Component library |
| Axios | 1.8.4 | HTTP client |
| Sonner | 2.0.3 | Toast notifications |
| date-fns | 4.1.0 | Date formatting |
| lucide-react | 0.507.0 | Icon library |

### Backend Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| FastAPI | 0.110.1 | Web framework |
| Python | 3.9+ | Programming language |
| Motor | 3.3.1 | Async MongoDB driver |
| PyJWT | 2.10.1 | JWT implementation |
| passlib | 1.7.4 | Password hashing |
| bcrypt | 4.1.3 | Bcrypt algorithm |
| Pydantic | 2.6.4 | Data validation |
| uvicorn | 0.25.0 | ASGI server |

### Database

| Technology | Version | Purpose |
|------------|---------|---------|
| MongoDB | 4.4+ | Document database |

## Deployment Architecture

### Development Environment

```
┌────────────────────────────────────────────┐
│         Development Setup                   │
├────────────────────────────────────────────┤
│                                             │
│  Frontend:  http://localhost:3000          │
│  Backend:   http://localhost:8001          │
│  MongoDB:   mongodb://localhost:27017      │
│                                             │
│  Hot Reload Enabled for Both Stacks        │
└────────────────────────────────────────────┘
```

### Production Environment (Recommended)

```
┌─────────────────────────────────────────────────────┐
│              Production Architecture                 │
├─────────────────────────────────────────────────────┤
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │  CDN / Edge Network (Cloudflare)            │   │
│  │  - Static assets caching                     │   │
│  │  - DDoS protection                           │   │
│  └──────────────────────────────────────────────┘   │
│                         │                             │
│                         ▼                             │
│  ┌──────────────────────────────────────────────┐   │
│  │  Frontend (Vercel / Netlify)                │   │
│  │  - React build served statically            │   │
│  │  - Automatic deployments                     │   │
│  │  - Environment variables managed            │   │
│  └──────────────────────────────────────────────┘   │
│                         │                             │
│                         │ HTTPS API Calls             │
│                         ▼                             │
│  ┌──────────────────────────────────────────────┐   │
│  │  Load Balancer                              │   │
│  │  - Distributes traffic                       │   │
│  │  - Health checks                            │   │
│  └──────────────────────────────────────────────┘   │
│                         │                             │
│         ┌───────────────┴───────────────┐            │
│         ▼                                 ▼            │
│  ┌─────────────┐                  ┌─────────────┐   │
│  │  Backend    │                  │  Backend    │   │
│  │  Instance 1 │                  │  Instance 2 │   │
│  │  (Render)   │                  │  (Render)   │   │
│  └─────────────┘                  └─────────────┘   │
│         │                                 │            │
│         └───────────────┬─────────────────┘            │
│                         ▼                             │
│  ┌──────────────────────────────────────────────┐   │
│  │  MongoDB Atlas (Managed)                    │   │
│  │  - Replica Set                              │   │
│  │  - Automatic backups                         │   │
│  │  - Connection pooling                       │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## Performance Considerations

### Frontend Optimization

1. **Code Splitting**: React.lazy() for route-based splitting
2. **Asset Optimization**: Image compression, lazy loading
3. **Caching Strategy**: Service workers for offline support
4. **Bundle Size**: Tree shaking, minimize dependencies

### Backend Optimization

1. **Database Indexing**:
   ```javascript
   db.users.createIndex({ "email": 1 }, { unique: true })
   db.notes.createIndex({ "user_id": 1, "created_at": -1 })
   db.notes.createIndex({ "tags": 1 })
   ```

2. **Connection Pooling**: Motor handles automatically
3. **Query Optimization**: Use projection to fetch only needed fields
4. **Async Operations**: All database operations are async

### Scaling Strategy

#### Horizontal Scaling
- Deploy multiple backend instances
- Use load balancer (Nginx, AWS ALB)
- Stateless architecture enables easy scaling

#### Database Scaling
- MongoDB replica sets for read scaling
- Sharding for data distribution (future)
- Connection pool tuning

#### Caching Layer (Future Enhancement)
```
Frontend ─► Redis Cache ─► Backend ─► MongoDB
             (Hot data)
```

## API Documentation Summary

### Base URL
- Development: `http://localhost:8001/api`
- Production: `https://your-domain.com/api`

### Authentication
All protected routes require:
```
Authorization: Bearer <jwt_token>
```

### Response Format
Success:
```json
{
  "data": { ... },
  "status": 200
}
```

Error:
```json
{
  "detail": "Error message"
}
```

### Status Codes
- `200`: Success
- `201`: Created
- `204`: No Content (DELETE success)
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `500`: Internal Server Error

## Testing Strategy

### Backend Testing
- Unit tests for individual functions
- Integration tests for API endpoints
- JWT validation tests
- Database operation tests

### Frontend Testing
- Component unit tests
- Integration tests for user flows
- E2E tests with Playwright
- Authentication flow tests

### Manual Testing
- Postman collection provided
- Test all CRUD operations
- Verify search and filter
- Check authentication flows

## Monitoring and Logging

### Recommended Tools
- **Application Monitoring**: Sentry, DataDog
- **API Monitoring**: Postman monitors
- **Log Aggregation**: Papertrail, Loggly
- **Uptime Monitoring**: UptimeRobot

### Key Metrics to Track
- API response times
- Error rates
- User signup/login rates
- Note creation frequency
- Database query performance

## Conclusion

This architecture provides:
- **Scalability**: Horizontal scaling capability
- **Security**: JWT authentication, password hashing
- **Performance**: Async operations, optimized queries
- **Maintainability**: Clean code structure, separation of concerns
- **User Experience**: Fast, responsive interface

The system is production-ready and can handle growth with proper scaling strategies implemented.
