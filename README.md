# NOVELLEYX Deployment Guide

This project is structured for a dual-hosting setup: **Netlify** for the frontend and **Node.js** for the backend.

## 1. Backend Hosting (Node.js)
Target environments: Render, Heroku, or AWS.

- **Pre-requisites**: A MongoDB Atlas connection string.
- **Environment Variables**: Set the variables in your hosting provider's dashboard (see `.env` for keys).
- **Start Command**: `npm start`

## 2. Frontend Hosting (Netlify)
- **Base Directory**: `public/`
- **Build Command**: (Leave blank or `npm run build` if you add a build step)
- **Publish Directory**: `public/`
- **Redirects**: Handled by `netlify.toml`.

## 3. Automated GitHub Workflow
1. Initialize a git repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit - NOVELLEYX Ecosystem"
   ```
2. Create a new repository on GitHub.
3. Link and push:
   ```bash
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```
4. Connect the GitHub repo to **Netlify** and your backend host for automatic deployments on every push.

## 4. Database Initialization
Once hosted, you can use the `/api/auth/login` with the Master PIN `161706` to gain initial Admin access and start creating products and employees.
