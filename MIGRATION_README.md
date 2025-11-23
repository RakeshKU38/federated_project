Full migration scaffold created.

Structure:
- original_src/        (your original React/Next source for reference)
- flask_app/
   - app.py            (Flask server + AI endpoints)
   - templates/index.html
   - static/           (static assets, currently minimal)
- requirements.txt

What I converted:
- Implemented the `summarize-message-for-analysis` AI flow as Python functions and exposed via /api/summarize
- Built a simple UI to call the API

Next steps you can ask me to do (I'll implement immediately if you want):
- Convert additional AI flows under src/ai to Python endpoints
- Convert frontend pages from original_src (React components) into Jinja templates one-by-one
- Integrate Firebase emulator (if you want to run Firestore/Auth locally)
- Add Dockerfile for easy local setup

# Firebase Emulator Integration


To run the Firebase Emulator Suite locally and connect from this Flask app:

1. Install Firebase CLI (requires Node.js & Java JDK):
   npm install -g firebase-tools
   # initialize emulators if not already configured:
   firebase init emulators

2. Start the emulators (from the migration project root where firebase.json exists):
   firebase emulators:start --only firestore,auth

3. In a separate terminal, export environment variables for Flask to use the emulators:
   export USE_FIREBASE_EMULATOR=1
   export FIREBASE_PROJECT_ID=demo-project
   # optional (defaults used by app if not set):
   export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
   export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099

4. Install Python deps and run the Flask app:
   python -m venv .venv
   source .venv/bin/activate   # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   python flask_app/app.py

5. Test endpoints:
   # Write a doc:
   curl -X POST http://127.0.0.1:5000/api/firestore/write -H 'Content-Type: application/json' -d '{"collection":"users","payload":{"name":"alice"}}'
   # Read docs:
   curl http://127.0.0.1:5000/api/firestore/read?collection=users
   # Create user (Auth emulator):
   curl -X POST http://127.0.0.1:5000/api/auth/create-user -H 'Content-Type: application/json' -d '{"email":"a@b.com","password":"pwd"}'

Notes:
- The Flask app sets the environment variables and initializes the Admin SDK when USE_FIREBASE_EMULATOR=1.
- For production use (real Firebase), provide GOOGLE_APPLICATION_CREDENTIALS pointing to a service account JSON file and do not set USE_FIREBASE_EMULATOR.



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
