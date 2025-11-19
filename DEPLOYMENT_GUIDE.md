# NotesApp - Complete Deployment Guide

This guide provides step-by-step instructions for deploying the NotesApp to production environments.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Database Deployment (MongoDB Atlas)](#database-deployment)
3. [Backend Deployment (Render)](#backend-deployment)
4. [Frontend Deployment (Vercel)](#frontend-deployment)
5. [Alternative Deployments](#alternative-deployments)
6. [Post-Deployment Checklist](#post-deployment-checklist)
7. [Monitoring and Maintenance](#monitoring-and-maintenance)

---

## Prerequisites

Before deploying, ensure you have:

- [ ] GitHub account
- [ ] MongoDB Atlas account (free tier available)
- [ ] Vercel account (free tier available)
- [ ] Render account (free tier available)
- [ ] Project pushed to GitHub repository
- [ ] All environment variables documented

---

## Database Deployment (MongoDB Atlas)

### Step 1: Create MongoDB Atlas Account

1. Visit [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Verify your email

### Step 2: Create a Cluster

1. Click "Build a Database"
2. Choose **FREE** tier (M0 Sandbox)
3. Select your preferred cloud provider (AWS, Google Cloud, or Azure)
4. Choose a region closest to your users
5. Name your cluster (e.g., "notesapp-cluster")
6. Click "Create Cluster" (takes 3-5 minutes)

### Step 3: Configure Database Access

1. Go to **Database Access** in the left sidebar
2. Click "Add New Database User"
3. Authentication Method: Password
4. Username: `notesapp_user` (choose your own)
5. Password: Generate a secure password (save it!)
6. Database User Privileges: Select "Read and write to any database"
7. Click "Add User"

### Step 4: Configure Network Access

1. Go to **Network Access** in the left sidebar
2. Click "Add IP Address"
3. For development/testing: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. For production: Add specific IP addresses of your backend servers
5. Click "Confirm"

### Step 5: Get Connection String

1. Go back to **Databases**
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Driver: Python, Version: 3.12 or later
5. Copy the connection string:
   ```
   mongodb+srv://notesapp_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<password>` with your actual password
7. Add database name: `internship_notes_db`
   ```
   mongodb+srv://notesapp_user:yourpassword@cluster0.xxxxx.mongodb.net/internship_notes_db?retryWrites=true&w=majority
   ```

**Save this connection string - you'll need it for backend deployment!**

---

## Backend Deployment (Render)

### Step 1: Prepare Your Repository

1. Ensure your project is pushed to GitHub
2. Verify `requirements.txt` is in the `backend/` directory
3. Create a `render.yaml` file in the project root (optional):

```yaml
services:
  - type: web
    name: notesapp-backend
    env: python
    buildCommand: cd backend && pip install -r requirements.txt
    startCommand: cd backend && uvicorn server:app --host 0.0.0.0 --port $PORT
    envVars:
      - key: MONGO_URL
        sync: false
      - key: DB_NAME
        value: internship_notes_db
      - key: JWT_SECRET
        generateValue: true
      - key: CORS_ORIGINS
        value: https://your-frontend-domain.vercel.app
```

### Step 2: Create Render Account

1. Visit [Render](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your repositories

### Step 3: Create Web Service

1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure the service:
   - **Name**: `notesapp-backend`
   - **Environment**: `Python 3`
   - **Region**: Choose closest to your users
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: Leave empty
   - **Build Command**: 
     ```bash
     cd backend && pip install -r requirements.txt
     ```
   - **Start Command**:
     ```bash
     cd backend && uvicorn server:app --host 0.0.0.0 --port $PORT
     ```

### Step 4: Configure Environment Variables

In the "Environment Variables" section, add:

| Key | Value |
|-----|-------|
| `MONGO_URL` | Your MongoDB Atlas connection string |
| `DB_NAME` | `internship_notes_db` |
| `JWT_SECRET` | Generate a strong random string (32+ characters) |
| `CORS_ORIGINS` | `*` (for testing) or your frontend URL |

**To generate JWT_SECRET:**
```bash
# On Linux/Mac:
openssl rand -hex 32

# On Python:
python -c "import secrets; print(secrets.token_hex(32))"
```

### Step 5: Deploy

1. Click "Create Web Service"
2. Render will automatically build and deploy
3. Wait for deployment to complete (5-10 minutes)
4. Your backend will be available at: `https://notesapp-backend.onrender.com`

### Step 6: Verify Backend

Test your API:
```bash
curl https://notesapp-backend.onrender.com/api/
```

Expected response:
```json
{"message": "Notes API is running", "version": "1.0.0"}
```

---

## Frontend Deployment (Vercel)

### Step 1: Prepare Frontend

1. Ensure `package.json` is in the `frontend/` directory
2. Create `vercel.json` in `frontend/` directory:

```json
{
  "buildCommand": "yarn build",
  "outputDirectory": "build",
  "devCommand": "yarn start",
  "installCommand": "yarn install",
  "framework": "create-react-app"
}
```

### Step 2: Deploy to Vercel

#### Option A: Using Vercel CLI

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

3. Login to Vercel:
   ```bash
   vercel login
   ```

4. Deploy:
   ```bash
   vercel --prod
   ```

5. Follow the prompts:
   - Setup and deploy: `Y`
   - Which scope: Select your account
   - Link to existing project: `N`
   - Project name: `notesapp`
   - Directory with code: `./`
   - Override settings: `N`

#### Option B: Using Vercel Dashboard

1. Visit [Vercel](https://vercel.com)
2. Sign up/Login with GitHub
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. Configure project:
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend`
   - **Build Command**: `yarn build`
   - **Output Directory**: `build`
   - **Install Command**: `yarn install`

### Step 3: Configure Environment Variables

In Vercel project settings → Environment Variables:

| Key | Value |
|-----|-------|
| `REACT_APP_BACKEND_URL` | Your Render backend URL (e.g., `https://notesapp-backend.onrender.com`) |

### Step 4: Deploy

1. Click "Deploy"
2. Wait for build to complete (2-5 minutes)
3. Your frontend will be available at: `https://notesapp.vercel.app`

### Step 5: Update CORS Settings

Go back to Render backend environment variables and update:

| Key | Value |
|-----|-------|
| `CORS_ORIGINS` | `https://notesapp.vercel.app` |

Redeploy backend for changes to take effect.

---

## Alternative Deployments

### Backend Alternatives

#### Railway

1. Visit [Railway.app](https://railway.app)
2. "New Project" → "Deploy from GitHub"
3. Select your repository
4. Add MongoDB plugin
5. Configure environment variables
6. Deploy automatically

#### Heroku

1. Install Heroku CLI
2. Create `Procfile` in backend directory:
   ```
   web: uvicorn server:app --host 0.0.0.0 --port $PORT
   ```
3. Deploy:
   ```bash
   heroku create notesapp-backend
   heroku config:set MONGO_URL=<your-mongodb-url>
   heroku config:set JWT_SECRET=<your-secret>
   git push heroku main
   ```

### Frontend Alternatives

#### Netlify

1. Visit [Netlify](https://netlify.com)
2. "Add new site" → "Import from Git"
3. Select repository
4. Configure:
   - Base directory: `frontend`
   - Build command: `yarn build`
   - Publish directory: `frontend/build`
5. Add environment variables
6. Deploy

#### AWS Amplify

1. Visit AWS Amplify Console
2. "New app" → "Host web app"
3. Connect GitHub repository
4. Configure build settings:
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - cd frontend
           - yarn install
       build:
         commands:
           - yarn build
     artifacts:
       baseDirectory: frontend/build
       files:
         - '**/*'
     cache:
       paths:
         - node_modules/**/*
   ```
5. Deploy

---

## Post-Deployment Checklist

### Security

- [ ] Change all default passwords
- [ ] Generate unique JWT secret (32+ characters)
- [ ] Restrict MongoDB network access to specific IPs
- [ ] Enable HTTPS (usually automatic on Vercel/Render)
- [ ] Set proper CORS origins
- [ ] Review and remove unnecessary permissions

### Configuration

- [ ] Verify environment variables on all platforms
- [ ] Test API endpoints from frontend
- [ ] Verify database connections
- [ ] Check logs for errors
- [ ] Test authentication flow end-to-end

### Performance

- [ ] Enable gzip compression
- [ ] Configure CDN for static assets
- [ ] Add database indexes:
  ```javascript
  db.users.createIndex({ "email": 1 }, { unique: true })
  db.notes.createIndex({ "user_id": 1, "created_at": -1 })
  db.notes.createIndex({ "tags": 1 })
  ```
- [ ] Monitor initial load times

### Testing

- [ ] Test signup flow
- [ ] Test login flow
- [ ] Create a note
- [ ] Edit a note
- [ ] Delete a note
- [ ] Test search functionality
- [ ] Test filter by tags
- [ ] Test logout
- [ ] Test protected routes (try accessing without login)

---

## Custom Domain Setup (Optional)

### For Frontend (Vercel)

1. Go to Vercel project settings
2. Navigate to "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions
5. Add DNS records to your domain provider:
   - Type: `CNAME`
   - Name: `@` or `www`
   - Value: `cname.vercel-dns.com`

### For Backend (Render)

1. Go to Render service settings
2. Navigate to "Custom Domains"
3. Add your domain (e.g., `api.yourdomain.com`)
4. Add DNS record:
   - Type: `CNAME`
   - Name: `api`
   - Value: Your Render service URL

---

## Monitoring and Maintenance

### Set Up Monitoring

1. **Backend Monitoring (Render)**
   - Enable automatic deploys from GitHub
   - Set up health checks
   - Monitor logs from Render dashboard

2. **Database Monitoring (MongoDB Atlas)**
   - Enable performance advisor
   - Set up alerts for:
     - Connection issues
     - High memory usage
     - Slow queries

3. **Application Monitoring**
   - Integrate Sentry for error tracking:
     ```bash
     pip install sentry-sdk[fastapi]
     ```
   - Add to backend:
     ```python
     import sentry_sdk
     sentry_sdk.init(dsn="your-sentry-dsn")
     ```

### Regular Maintenance Tasks

**Daily:**
- Check error logs
- Monitor response times

**Weekly:**
- Review database performance
- Check disk space usage
- Review security alerts

**Monthly:**
- Update dependencies
- Review and optimize database indexes
- Analyze user feedback
- Check for security vulnerabilities

### Backup Strategy

**MongoDB Atlas:**
- Enable automatic backups (included in free tier)
- Take manual snapshots before major changes
- Test restore process periodically

**Application Code:**
- Use Git tags for releases
- Maintain development, staging, and production branches

---

## Troubleshooting Common Issues

### Backend Won't Start

1. Check Render logs for errors
2. Verify all environment variables are set
3. Test MongoDB connection string locally
4. Check Python version compatibility

### Frontend Can't Connect to Backend

1. Verify `REACT_APP_BACKEND_URL` is correct
2. Check CORS configuration on backend
3. Ensure backend is deployed and running
4. Check browser console for errors

### Database Connection Issues

1. Verify MongoDB Atlas connection string
2. Check network access whitelist
3. Verify database user credentials
4. Test connection with MongoDB Compass

### JWT Token Issues

1. Verify JWT_SECRET is set consistently
2. Check token expiration (default 24 hours)
3. Clear browser localStorage and re-login
4. Check for clock skew between servers

---

## Cost Considerations

### Free Tier Limits

**Vercel (Frontend):**
- ✅ 100 GB bandwidth per month
- ✅ Unlimited websites
- ✅ Automatic SSL

**Render (Backend):**
- ✅ 750 hours per month (free tier)
- ⚠️ Spins down after inactivity (cold starts)
- ✅ Automatic SSL

**MongoDB Atlas (Database):**
- ✅ 512 MB storage
- ✅ Shared RAM
- ✅ Suitable for development and small projects

### When to Upgrade

Consider upgrading when:
- More than 10,000 monthly active users
- Database size exceeds 400 MB
- Need guaranteed uptime (no cold starts)
- Require custom domains
- Need advanced monitoring

---

## Scaling Guide

### Phase 1: Basic Optimization (0-1K users)
- Use free tiers
- Add database indexes
- Enable caching in browser

### Phase 2: Performance Optimization (1K-10K users)
- Upgrade Render to paid tier (no cold starts)
- Upgrade MongoDB Atlas to M10 cluster
- Add Redis caching layer
- Enable CDN for static assets

### Phase 3: High Availability (10K+ users)
- Multiple backend instances with load balancer
- MongoDB replica set
- Implement rate limiting
- Add application monitoring
- Set up CI/CD pipeline

---

## Continuous Deployment

### GitHub Actions (Recommended)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Trigger Render Deploy
        run: curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## Support and Resources

- [Render Documentation](https://render.com/docs)
- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [FastAPI Deployment Guide](https://fastapi.tiangolo.com/deployment/)

---

## Conclusion

Your NotesApp is now deployed and ready for production use! 🚀

Remember to:
- Monitor your applications regularly
- Keep dependencies updated
- Back up your database
- Test thoroughly before pushing to production
- Scale based on actual usage patterns

Good luck with your internship project!
