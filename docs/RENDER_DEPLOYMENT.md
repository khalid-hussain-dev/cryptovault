# Deploying CryptoVault to Render

This guide provides a step-by-step walkthrough to deploy the **CryptoVault** platform to **Render** (https://render.com). 

Because the project is built using a decoupled architecture, we will deploy it as **two separate services** on Render (which is free, simple, and follows industry best practices):
1.  **Flask Backend**: Deployed as a Python **Web Service**.
2.  **React Frontend**: Deployed as a **Static Site**.

---

## Part 1: Deploying the Flask Backend (Web Service)

The Flask backend handles the cryptographic engines (AES, RSA, Classical) and validates Firebase auth tokens.

1.  Log in to your **Render Dashboard** (https://dashboard.render.com).
2.  Click **New +** at the top right and select **Web Service**.
3.  Connect your GitHub repository: `https://github.com/khalid-hussain-dev/cryptovault.git`.
4.  Configure the Web Service details:
    *   **Name**: `cryptovault-backend` (or a name of your choice).
    *   **Language**: `Python` (or select Python 3).
    *   **Branch**: `main`.
    *   **Region**: Select the region closest to you (e.g., Oregon, Frankfurt, Singapore).
    *   **Build Command**:
        ```bash
        pip install -r requirements.txt
        ```
    *   **Start Command**:
        ```bash
        gunicorn app:app
        ```
    *   **Instance Type**: `Free`.
5.  Click **Create Web Service**.
6.  Once deployed, copy the generated HTTPS URL of your backend service (e.g., `https://cryptovault-backend.onrender.com`). You will need this for the frontend configuration.

---

## Part 2: Deploying the React Frontend (Static Site)

The React frontend runs inside the user's browser, communicating with the backend REST endpoints and Firebase.

1.  In your **Render Dashboard**, click **New +** and select **Static Site**.
2.  Connect the same GitHub repository: `https://github.com/khalid-hussain-dev/cryptovault.git`.
3.  Configure the Static Site details:
    *   **Name**: `cryptovault` (or your preferred name).
    *   **Branch**: `main`.
    *   **Build Command**:
        ```bash
        npm run build
        ```
    *   **Publish Directory**: `dist`
4.  Before clicking create, scroll down to the **Environment Variables** section (or click **Advanced** / **Environment Variables** tab).
5.  Add a new environment variable:
    *   **Key**: `VITE_API_BASE_URL`
    *   **Value**: Paste your Backend URL followed by `/api` (e.g., `https://cryptovault-backend.onrender.com/api`).
    *   *Note: Ensure there is no trailing slash.*
6.  Click **Create Static Site**.
7.  Wait for the build to finish. Once done, Render will give you a link to access your live web app (e.g., `https://cryptovault.onrender.com`).

---

## Part 3: Firebase Config Adjustments (Crucial Security Steps)

Because you are moving from `localhost` to production, you must whitelist your new frontend domains in the Firebase Console.

### 1. Enable Authorized Domains for Auth
1.  Go to the **Firebase Console** (https://console.firebase.google.com).
2.  Select your project: **cryptovault-4f2de**.
3.  Go to **Build** -> **Authentication** -> **Settings** tab.
4.  Under **Authorized Domains**, click **Add Domain**.
5.  Enter your Render frontend domain (e.g., `cryptovault.onrender.com`, excluding `https://`).
6.  Click **Add**. This allows your deployed React site to perform sign-in and registration queries.

### 2. Configure Firestore Security Rules
Ensure your Firestore Security Rules permit authenticated reads and writes.
1.  Go to **Build** -> **Firestore Database** -> **Rules** tab.
2.  Update the rules to ensure users can read/write their own metrics and logs:
    ```javascript
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        // Allow logged-in users to write activity logs for themselves
        match /activities/{activityId} {
          allow create: if request.auth != null && request.resource.data.uid == request.auth.uid;
          allow read: if request.auth != null && resource.data.uid == request.auth.uid;
        }
        
        // Allow logged-in users to manage their own statistics
        match /users/{userId}/stats/{document=**} {
          allow read, write: if request.auth != null && request.auth.uid == userId;
        }
      }
    }
    ```
3.  Click **Publish**.

---

## Local Development vs. Production Check

*   **Local**: When running `npm run dev` locally, if the `VITE_API_BASE_URL` environment variable is not defined, the system automatically falls back to `http://localhost:5000/api` so you can continue testing changes locally.
*   **Production**: Render reads the `VITE_API_BASE_URL` during the static build, compiling your production javascript bundle to query the live Python API.
