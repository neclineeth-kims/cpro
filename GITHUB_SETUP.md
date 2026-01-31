# GitHub Setup Guide

Follow these steps to push your application to GitHub:

## Step 1: Configure Git (if not already done)

Open PowerShell in the `cpro` directory and run:

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

Or set it only for this repository:

```powershell
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

## Step 2: Create Initial Commit

The files are already staged. Now commit them:

```powershell
cd c:\Users\Nevzat\Desktop\CPro\cpro
git commit -m "Initial commit: Civil Construction Unit Rate Analysis app with Labor and Material input"
```

## Step 3: Create a GitHub Repository

1. Go to [GitHub.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `civil-construction-unit-rate` (or any name you prefer)
   - **Description**: "Civil Construction Unit Rate Analysis Application"
   - **Visibility**: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

## Step 4: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these commands in PowerShell:

```powershell
cd c:\Users\Nevzat\Desktop\CPro\cpro
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username and `YOUR_REPO_NAME` with the repository name you created.

## Step 5: Verify

Go to your GitHub repository page and refresh. You should see all your files there!

## Future Updates

Whenever you make changes and want to save them to GitHub:

```powershell
cd c:\Users\Nevzat\Desktop\CPro\cpro
git add .
git commit -m "Description of your changes"
git push
```

## Notes

- The `/data` directory is excluded from git (in .gitignore) - this is correct as it contains your database files
- `node_modules` is also excluded - this is correct as dependencies can be reinstalled with `npm install`
