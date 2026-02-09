# 🚀 Quick Start Guide

Get your Portfolio Monitor up and running in 5 minutes!

## Method 1: Automated Setup (Recommended)

### On macOS/Linux:
```bash
chmod +x setup-github.sh
./setup-github.sh
```

### On Windows:
```bash
setup-github.bat
```

The script will:
- ✅ Initialize Git repository
- ✅ Create your .env file
- ✅ Make initial commit
- ✅ Set up GitHub remote

Then just:
1. Create repo on GitHub (link will be shown)
2. Run: `git push -u origin main`
3. Deploy to Render (see DEPLOYMENT.md)

## Method 2: Manual Setup

### Step 1: Local Development
```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start the app
npm start
```

Visit: http://localhost:3000

### Step 2: GitHub Setup
```bash
# Initialize Git
git init
git add .
git commit -m "Initial commit"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/portfolio-monitor.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy to Render
1. Go to https://render.com
2. Sign in with GitHub
3. New Web Service → Connect your repo
4. Configure:
   - Build: `npm install`
   - Start: `npm start`
5. Add environment variable: `USE_MOCK_DATA=true`
6. Deploy!

## What's Included?

📁 **Project Files:**
- `server.js` - Express API server
- `database.js` - SQLite database layer
- `public/index.html` - Frontend UI
- `package.json` - Dependencies

📋 **Documentation:**
- `README.md` - Project overview
- `DEPLOYMENT.md` - Detailed deployment guide
- `CONTRIBUTING.md` - Contribution guidelines

🔧 **Configuration:**
- `.env.example` - Environment template
- `.gitignore` - Git ignore rules
- `.github/workflows/ci-cd.yml` - CI/CD pipeline

📝 **Templates:**
- Issue templates (bug reports, features)
- Pull request template

## Common Issues

**Port already in use?**
```bash
# Change PORT in .env
PORT=3001
```

**Can't push to GitHub?**
```bash
# Make sure you created the repo on GitHub first
# Then try:
git pull origin main --rebase
git push origin main
```

**Render deployment failing?**
- Check logs in Render dashboard
- Verify environment variables are set
- Make sure you're using Node.js 18+

## Need Help?

- 📖 Read [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions
- 🐛 Open an issue on GitHub
- 💬 Check existing issues for solutions

---

Happy monitoring! 📊📈
