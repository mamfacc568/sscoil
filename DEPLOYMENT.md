# 🚀 Deploying to Vercel - Complete Guide

This guide will help you deploy your **SS Coil Jobwork Planner** application to Vercel.

## Prerequisites

Before deploying, ensure you have:
- ✅ A Vercel account (sign up at [vercel.com](https://vercel.com))
- ✅ Your code pushed to a Git repository (GitHub, GitLab, or Bitbucket)
- ✅ A valid Gemini API key

---

## Method 1: Deploy via Vercel Web UI (Recommended)

This is the easiest method for first-time deployments.

### Step 1: Push Your Code to Git

If you haven't already, push your code to GitHub, GitLab, or Bitbucket:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit your changes
git commit -m "Ready for Vercel deployment"

# Add your remote repository
git remote add origin <your-repo-url>

# Push to main branch
git push -u origin main
```

### Step 2: Import Project to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New..."** → **"Project"**
3. Import your Git repository:
   - Select your Git provider (GitHub/GitLab/Bitbucket)
   - Authorize Vercel to access your repositories
   - Select the `ss-coil-jobwork-planner` repository

### Step 3: Configure Project

Vercel will automatically detect your Vite configuration. Verify these settings:

- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### Step 4: Add Environment Variables

Before deploying, add your environment variables:

1. In the project configuration page, scroll to **"Environment Variables"**
2. Add the following variable:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: `<your-actual-gemini-api-key>`
   - **Environment**: Select all (Production, Preview, Development)

> [!IMPORTANT]
> Replace `<your-actual-gemini-api-key>` with your real Gemini API key. The placeholder in `.env.local` will not work.

### Step 5: Deploy

1. Click **"Deploy"**
2. Wait for the build to complete (usually 1-2 minutes)
3. Once deployed, you'll get a URL like: `https://your-project.vercel.app`

---

## Method 2: Deploy via Vercel CLI

For advanced users who prefer command-line deployment.

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Login to Vercel

```bash
vercel login
```

Follow the prompts to authenticate.

### Step 3: Deploy

Navigate to your project directory and run:

```bash
# First deployment (will ask configuration questions)
vercel

# Or deploy directly to production
vercel --prod
```

### Step 4: Set Environment Variables

```bash
# Add environment variable
vercel env add GEMINI_API_KEY

# When prompted, enter your Gemini API key
# Select: Production, Preview, Development (all environments)
```

### Step 5: Redeploy with Environment Variables

```bash
vercel --prod
```

---

## Post-Deployment Steps

### 1. Verify Deployment

- Visit your deployment URL
- Check that the application loads correctly
- Verify all routes work (/, /admin, /accounts, etc.)

### 2. Test Functionality

- **Login Flow**: Test user authentication
- **Planner**: Create and manage entries
- **Inventory**: Check inventory management
- **History**: Verify history tracking
- **Settings**: Test settings modal

### 3. Monitor Deployment

- Go to your Vercel dashboard
- Check the **"Deployments"** tab for build logs
- Monitor for any errors or warnings

---

## Updating Your Deployment

After making changes to your code:

### Via Git (Automatic)

```bash
git add .
git commit -m "Your update message"
git push
```

Vercel will automatically detect the push and redeploy.

### Via CLI (Manual)

```bash
vercel --prod
```

---

## Troubleshooting

### Build Fails

**Issue**: Build fails with dependency errors

**Solution**: 
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Environment Variables Not Working

**Issue**: API key not accessible in production

**Solution**:
1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Verify `GEMINI_API_KEY` is set for Production
3. Redeploy the project

### 404 Errors on Routes

**Issue**: Direct navigation to routes returns 404

**Solution**: The `vercel.json` file already includes SPA rewrites. If issues persist:
1. Verify `vercel.json` exists in your project root
2. Check that the rewrites configuration is correct
3. Redeploy

### API Key Exposed

**Issue**: Concerned about API key security

**Solution**: 
- Vercel environment variables are secure and not exposed in client-side code
- However, since this is a frontend app, consider implementing a backend API to proxy Gemini requests
- For now, ensure your Gemini API key has appropriate usage limits and restrictions

---

## Configuration Files

### vercel.json

Your project now includes a `vercel.json` file with the following configuration:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This ensures:
- Proper build configuration
- SPA routing support
- All routes redirect to `index.html` for client-side routing

---

## Next Steps

1. ✅ Deploy your application
2. ✅ Test all functionality
3. ✅ Share your deployment URL
4. 🎉 Your app is live!

---

## Support

If you encounter any issues:
- Check [Vercel Documentation](https://vercel.com/docs)
- Review build logs in Vercel Dashboard
- Verify environment variables are correctly set

**Happy Deploying! 🚀**
