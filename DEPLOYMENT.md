# GitHub & Deployment Setup Guide

## 1. Create GitHub Repository

### Option A: Using GitHub Web Interface
1. Go to https://github.com/new
2. Repository name: `portfolio-monitor` (or your choice)
3. Description: "Real-time stock portfolio monitoring system"
4. Choose **Public** or **Private**
5. **Do NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### Option B: Using GitHub CLI
```bash
gh repo create portfolio-monitor --public --description "Real-time stock portfolio monitoring system"
```

## 2. Initialize and Push Your Code

```bash
# Navigate to your project folder
cd portfolio-monitor

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Portfolio monitor with API and database"

# Add remote repository (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/portfolio-monitor.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## 3. Set Up Environment Variables

**Important:** Never commit your `.env` file! It's already in `.gitignore`.

For local development:
```bash
cp .env.example .env
# Edit .env with your actual values
```

## 4. Deploy to Render (Free Hosting)

### Step 1: Create Render Account
1. Go to https://render.com
2. Sign up with your GitHub account

### Step 2: Create Web Service
1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure:
   - **Name:** portfolio-monitor
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

### Step 3: Add Environment Variables
In Render dashboard, add:
```
PORT=3000
USE_MOCK_DATA=true
NODE_ENV=production
```

(Add STOCK_API_KEY later when you get one)

### Step 4: Deploy
- Click "Create Web Service"
- Render will auto-deploy from your main branch
- You'll get a URL like: `https://portfolio-monitor.onrender.com`

### Auto-Deploy on Push
✅ Render automatically deploys when you push to main branch!

## 5. Alternative: Deploy to Railway

1. Go to https://railway.app
2. Sign in with GitHub
3. "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Add environment variables
6. Deploy!

## 6. Alternative: Deploy to Fly.io

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch app
fly launch

# Deploy
fly deploy
```

## 7. Working with Git

### Daily Workflow
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes, then:
git add .
git commit -m "Add: description of changes"
git push origin feature/new-feature

# Create Pull Request on GitHub
# After merge, update main:
git checkout main
git pull origin main
```

### Common Commands
```bash
# Check status
git status

# View changes
git diff

# View commit history
git log --oneline

# Undo changes (before commit)
git checkout -- filename

# Create new branch
git checkout -b branch-name

# Switch branches
git checkout branch-name

# Merge branch
git merge branch-name

# Delete branch
git branch -d branch-name
```

## 8. GitHub Actions (CI/CD)

The `.github/workflows/ci-cd.yml` file automatically:
- Tests your code on push
- Runs on Node.js 18 and 20
- Triggers on pushes to main/develop branches

To add tests, create a `test` script in package.json:
```json
"scripts": {
  "test": "echo 'No tests yet' && exit 0"
}
```

## 9. Continuous Deployment

### Render (Automatic)
✅ Already set up! Pushes to main auto-deploy.

### Custom Webhook
If you want more control, add to `.github/workflows/ci-cd.yml`:
```yaml
- name: Deploy to production
  if: github.ref == 'refs/heads/main'
  run: curl -X POST ${{ secrets.DEPLOY_WEBHOOK }}
```

Then add `DEPLOY_WEBHOOK` in GitHub Settings → Secrets.

## 10. Monitoring Your App

### Render Dashboard
- View logs: Render dashboard → Logs tab
- Monitor metrics: CPU, memory usage
- Set up alerts

### Health Check Endpoint
Add to `server.js`:
```javascript
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});
```

## 11. Database in Production

### Render PostgreSQL (Free)
1. In Render dashboard: "New +" → "PostgreSQL"
2. Name: portfolio-monitor-db
3. Plan: Free
4. Copy connection string to `DATABASE_URL` env var

### Update database.js to support PostgreSQL
(Let me know if you want to switch to PostgreSQL for production!)

## 12. Custom Domain (Optional)

### On Render:
1. Settings → Custom Domain
2. Add your domain
3. Configure DNS records as shown

## Troubleshooting

### App won't start on Render
- Check logs in Render dashboard
- Verify all environment variables are set
- Make sure `PORT` is set to 3000 or use `process.env.PORT`

### Database connection issues
- Verify DATABASE_URL is set correctly
- Check database is running
- Review connection logs

### GitHub push rejected
```bash
git pull origin main --rebase
git push origin main
```

## Need Help?

- GitHub Docs: https://docs.github.com
- Render Docs: https://render.com/docs
- Railway Docs: https://docs.railway.app
- Open an issue in your repository

---

🎉 **You're all set!** Your code is now on GitHub with automatic deployments.
