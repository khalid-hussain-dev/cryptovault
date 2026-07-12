# CryptoVault — Secure Cryptography & Asset Protection Platform

**CryptoVault** is a modern, unified security platform and educational playground designed to demonstrate core cryptographic concepts, secure sensitive files, generate digital signatures, and log audit trails. It is styled with the *Obsidian Ember* dark theme (Deep Obsidian Black and Burnt Copper).

---

## 📖 Project Documentation Directory

To assist students, testers, and examiners, we have created comprehensive guides for this project:

1.  **[Project Report](file:///e:/CryptoVault/docs/PROJECT_REPORT.md)**: Standard academic report structured with proposal details, acknowledgments, abstract, methodology, implementation, findings, and references.
2.  **[User Guide](file:///e:/CryptoVault/docs/USER_GUIDE.md)**: Detailed step-by-step instructions on how to use every screen, button, and function within the application.
3.  **[Viva & Presentation Guide](file:///e:/CryptoVault/docs/VIVA_GUIDE.md)**: Introduction pitch scripts, project walkthrough guides, and common viva questions with answers.
4.  **[Demo Keys & Test Vectors](file:///e:/CryptoVault/docs/DEMO_KEYS.md)**: Pre-generated keys, passphrases, ciphertexts, and signatures so you can test decryption and verification instantly.
5.  **[Render Deployment Guide](file:///e:/CryptoVault/docs/RENDER_DEPLOYMENT.md)**: Step-by-step instructions to configure, whitelist, and deploy the application frontend and backend onto Render.

---

## 🛠️ Technology Stack & Architecture

CryptoVault utilizes a decoupled Client-Server architecture:

*   **Frontend**: Built with **React** and **Vite**, styled using custom vanilla CSS for a premium dark obsidian theme. It manages user sessions and registers real-time security logs directly to Firestore.
*   **Backend**: Built with **Flask (Python)** to serve as a fast cryptographic engine. It performs complex symmetric (AES-GCM), asymmetric (RSA-OAEP, RSA-PSS), and classical calculations.
*   **Database & Authentication**: Powered by **Firebase Auth** (user management) and **Google Cloud Firestore** (audit trail log sheets and atomic metric counters).

---

## 🚀 Installation & Setup Instructions

### Prerequisites
*   Node.js (v18+ recommended)
*   Python (v3.8+ recommended)

### 1. Backend Setup (Flask REST API)
1. Navigate to the project root directory.
2. Activate the virtual environment:
   *   **Windows (PowerShell)**:
       ```powershell
       .\venv\Scripts\Activate.ps1
       ```
   *   **Windows (CMD)**:
       ```cmd
       .\venv\Scripts\activate.bat
       ```
   *   **macOS/Linux**:
       ```bash
       source venv/bin/activate
       ```
3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the Flask server:
   ```bash
   python app.py
   ```
   *The server runs locally at `http://localhost:5000`.*

### 2. Frontend Setup (React + Vite Client)
1. Open a new terminal in the project root directory.
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Click the link shown in your terminal (usually `http://localhost:5173`) to launch CryptoVault in your web browser.

---

## 🔒 Security Configuration Details

*   **Token Verification**: Client-side API requests pass a Firebase JWT Token in the headers (`Authorization: Bearer <Token>`). The backend validates this token against Google's public certificates. No service account JSON credentials need to be stored locally.
*   **Firestore Connection**: The React app writes log events directly to Firestore under the authenticated user's ID, protecting other users' data.
