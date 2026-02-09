@echo off
REM Portfolio Monitor - GitHub Setup Script (Windows)
REM This script helps you quickly set up your GitHub repository

echo.
echo ========================================
echo   Portfolio Monitor - GitHub Setup
echo ========================================
echo.

REM Check if git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed. Please install Git first.
    echo Visit: https://git-scm.com/downloads
    pause
    exit /b 1
)

echo [OK] Git is installed
echo.

REM Get GitHub username and repo name
set /p github_username="Enter your GitHub username: "
set /p repo_name="Enter repository name (default: portfolio-monitor): "
if "%repo_name%"=="" set repo_name=portfolio-monitor

echo.
echo Configuration:
echo   GitHub Username: %github_username%
echo   Repository Name: %repo_name%
echo.

set /p confirm="Is this correct? (y/n): "
if /i not "%confirm%"=="y" (
    echo Setup cancelled.
    pause
    exit /b 0
)

echo.
echo Setting up Git repository...
echo.

REM Initialize git if not already initialized
if not exist .git (
    git init
    echo [OK] Git repository initialized
) else (
    echo [WARNING] Git repository already exists
)

REM Create .env from .env.example if it doesn't exist
if not exist .env (
    copy .env.example .env >nul
    echo [OK] Created .env file from template
)

REM Add all files
git add .

REM Create initial commit
git commit -m "Initial commit: Portfolio monitor with API and database" >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Initial commit created
) else (
    echo [WARNING] No changes to commit
)

REM Add remote
set remote_url=https://github.com/%github_username%/%repo_name%.git
git remote add origin %remote_url% >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Remote repository added: %remote_url%
) else (
    git remote set-url origin %remote_url%
    echo [OK] Updated remote URL to: %remote_url%
)

REM Rename branch to main
git branch -M main >nul 2>&1

echo.
echo ========================================
echo   Setup complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Create the repository on GitHub:
echo    Visit: https://github.com/new
echo    - Name: %repo_name%
echo    - Do NOT initialize with README
echo.
echo 2. Push your code to GitHub:
echo    git push -u origin main
echo.
echo 3. Deploy to Render:
echo    See DEPLOYMENT.md for instructions
echo.
echo Need help? Check out DEPLOYMENT.md or README.md
echo.
pause
