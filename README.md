


## GitHub + GitHub Actions: Deploy to Firebase Hosting (Option A)

This repository includes a GitHub Actions workflow that will deploy to Firebase Hosting
when you push to the `main` branch. The workflow uses the `FIREBASE_TOKEN` secret.

### Steps to enable automated deploys

1. Create a repository on GitHub and push this project to it:

   ```bash
   git init
   git add .
   git commit -m "Initial commit - Flask + Firebase migration"
   git branch -M main
   git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. Create a Firebase CI token (on your local machine):

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase login:ci
   ```

   The last command prints a long token. Copy it.

3. On GitHub, go to your repo → Settings → Secrets and variables → Actions → New repository secret:
   - Name: `FIREBASE_TOKEN`
   - Value: (paste the token from step 2)

   Optionally also add `FIREBASE_PROJECT_ID` secret with your Firebase project id.

4. Push changes to `main`. The GitHub Actions workflow will run and attempt to deploy to Firebase Hosting.

Notes:
- The workflow will run a frontend build if `package.json` exists and `npm run build` is defined.
- This repo contains the Flask app under `flask_app/`. Firebase Hosting is for static sites; if you want to host the Flask backend, consider deploying it to Cloud Run and using rewrites or API endpoints.
