#!/bin/bash

# Portfolio Monitor - GitHub Setup Script
# This script helps you quickly set up your GitHub repository

echo "🚀 Portfolio Monitor - GitHub Setup"
echo "===================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    echo "Visit: https://git-scm.com/downloads"
    exit 1
fi

echo "✅ Git is installed"
echo ""

# Get GitHub username and repo name
read -p "Enter your GitHub username: " github_username
read -p "Enter repository name (default: portfolio-monitor): " repo_name
repo_name=${repo_name:-portfolio-monitor}

echo ""
echo "📝 Configuration:"
echo "   GitHub Username: $github_username"
echo "   Repository Name: $repo_name"
echo ""

read -p "Is this correct? (y/n): " confirm
if [ "$confirm" != "y" ]; then
    echo "Setup cancelled."
    exit 0
fi

echo ""
echo "🔧 Setting up Git repository..."

# Initialize git if not already initialized
if [ ! -d .git ]; then
    git init
    echo "✅ Git repository initialized"
else
    echo "⚠️  Git repository already exists"
fi

# Create .env from .env.example if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env file from template"
fi

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Portfolio monitor with API and database" 2>/dev/null
if [ $? -eq 0 ]; then
    echo "✅ Initial commit created"
else
    echo "⚠️  No changes to commit (repository already initialized)"
fi

# Add remote
remote_url="https://github.com/$github_username/$repo_name.git"
git remote add origin $remote_url 2>/dev/null
if [ $? -eq 0 ]; then
    echo "✅ Remote repository added: $remote_url"
else
    echo "⚠️  Remote 'origin' already exists"
    git remote set-url origin $remote_url
    echo "✅ Updated remote URL to: $remote_url"
fi

# Rename branch to main
git branch -M main 2>/dev/null

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo ""
echo "1. Create the repository on GitHub:"
echo "   👉 Visit: https://github.com/new"
echo "   - Name: $repo_name"
echo "   - Do NOT initialize with README"
echo ""
echo "2. Push your code to GitHub:"
echo "   git push -u origin main"
echo ""
echo "3. Deploy to Render:"
echo "   👉 See DEPLOYMENT.md for instructions"
echo ""
echo "Need help? Check out DEPLOYMENT.md or README.md"
