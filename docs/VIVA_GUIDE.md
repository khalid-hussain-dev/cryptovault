# CryptoVault — Viva & Presentation Guide

This guide is designed to help you present **CryptoVault** to examiners and score maximum marks in your project viva. It covers presentation scripts, key architectural decisions, and expected technical questions with clear, simple answers.

---

## 1. Project Overview & Quick Presentation Script

When asked to explain the project, use this structured elevator pitch:

> *"Good morning/afternoon, teachers. Our project is **CryptoVault**, a comprehensive cryptographic dashboard designed to secure digital assets and demonstrate core concepts of cryptography. It is built using **React (Vite)** for a modern, responsive frontend, and **Flask (Python)** for the backend cryptographic engine. We use **Firebase Authentication** for user security and **Google Firestore** as a real-time database to log audit activities and track user security metrics (like files secured and signatures generated).*
> 
> *Our application is divided into five key modules:*
> 1. *Classic ciphers with detailed character-by-character step calculations.*
> 2. *Symmetric encryption using AES-GCM (256-bit) for text and files.*
> 3. *Asymmetric cryptography using RSA (OAEP padding) for public-key encryption.*
> 4. *A Digital Signature Center using RSA-PSS for integrity and non-repudiation.*
> 5. *An enterprise-grade Hybrid File Vault combining asymmetric RSA and symmetric AES for secure file sharing.*
> 
> *Everything is tied together with visual flowcharts and an interactive algorithm explorer, making it both a practical tool and a valuable educational playground."*

---

## 2. Walkthrough of a Typical Demo Flow (What to show)

Follow this order during your live demonstration:
1.  **Register/Login**: Register a new user to show Firebase Authentication in action.
2.  **Dashboard**: Show that all metrics start at `0` for a fresh user.
3.  **Classical Encryption**: Go to classical text encryption, select the **Caesar** or **Vigenère** cipher. Encrypt a word (e.g., `HELLOWORLD`) and explain how the system outputs the step-by-step mathematical translation.
4.  **AES File Encryption**: Go to the symmetric vault, encrypt a small file (like a text document) with a password. Show the downloaded `.enc` file, then decrypt it to show the file is successfully restored.
5.  **RSA Key Generation**: Generate a keypair, copy the keys, and perform a quick text encryption.
6.  **Digital Signature**: Sign a text statement with the private key, then copy the signature to the verify tab. Intentionally tamper with one character in the message to show the examiner how the system detects the signature as **INVALID**.
7.  **Hybrid File Encryption**: Show how a file is encrypted using a public key and decrypted using a private key.
8.  **Dashboard Update**: Return to the dashboard and show how the counters (Files Secured, Signatures Generated, Audit Operations) and the activity feed have updated in real-time.

---

## 3. Top Viva Questions & Answers (FAQ)

### Category A: Core Cryptography Questions

#### Q1: What is the difference between Symmetric and Asymmetric cryptography?
*   **Answer**: Symmetric cryptography uses the **same key** for both encryption and decryption (e.g., AES). It is very fast and efficient for large data volumes. Asymmetric cryptography uses a **key pair**: a public key for encryption (shared with everyone) and a private key for decryption (kept secret). It is slower but solves the key distribution problem.

#### Q2: What is Hybrid Encryption, and why do we use it in the File Vault?
*   **Answer**: Asymmetric encryption (RSA) is mathematically complex and cannot encrypt payloads larger than its key size, making it too slow and restrictive for large files. Symmetric encryption (AES) is extremely fast but requires sharing the secret password securely. 
*   **Hybrid Encryption** combines both: we generate a random, one-time symmetric AES key to encrypt the file. Then, we encrypt that small AES key using the recipient's RSA public key. The final output file contains both the encrypted AES key and the encrypted file. The recipient decrypts the AES key using their private key and then decrypts the file.

#### Q3: Why did we choose AES-GCM instead of AES-CBC or AES-ECB?
*   **Answer**: **AES-GCM (Galois/Counter Mode)** is an **Authenticated Encryption with Associated Data (AEAD)** mode. Unlike CBC or ECB, GCM provides both **confidentiality** and **integrity/authenticity** by producing an authentication tag. This protects the system from ciphertext tampering (e.g., bit-flipping attacks) without needing a separate MAC (Message Authentication Code) step. ECB is insecure because identical plaintext blocks result in identical ciphertext blocks, and CBC is vulnerable to padding oracle attacks.

#### Q4: Why do we use padding in RSA, and why OAEP and PSS specifically?
*   **Answer**: Raw RSA without padding (textbook RSA) is deterministic: encrypting the same message twice with the same key yields the same ciphertext, making it vulnerable to chosen-ciphertext attacks. Padding adds randomness.
    *   **OAEP (Optimal Asymmetric Encryption Padding)** is the modern standard for RSA encryption. It uses cryptographic hash functions to process plaintext before RSA exponentiation, making it mathematically secure.
    *   **PSS (Probabilistic Signature Scheme)** is the modern standard for RSA digital signatures, replacing the older PKCS#1 v1.5 standard. It introduces probabilistic randomness into the signature process, making it highly secure against signature forgery.

#### Q5: What mathematical constraints exist for the Classical Multiplicative and Affine ciphers?
*   **Answer**: The multiplier key \(a\) must be **coprime** to the size of the alphabet (which is 26). Coprime means that the greatest common divisor of \(a\) and 26 must be 1: \(\gcd(a, 26) = 1\). This is required because if \(a\) is not coprime, multiple letters will map to the same ciphertext letter, making unique decryption mathematically impossible. In addition, the decryption process relies on the **modular multiplicative inverse** of the key \(a\) modulo 26, which only exists if \(\gcd(a, 26) = 1\).

---

### Category B: Architecture & Tech Stack Questions

#### Q6: How does the communication flow work between Frontend, Backend, and Database?
*   **Answer**: 
    1.  The frontend is written in **React** and communicates with **Firebase Auth** directly to register and authenticate users.
    2.  For cryptographic operations, the frontend sends HTTP POST requests to our **Flask REST API** containing the data and keys. It passes a Firebase ID Token in the request headers (`Authorization: Bearer <token>`).
    3.  The Flask backend verifies the Firebase token using Google's public certificates. If valid, the backend performs the cryptographic operations (AES, RSA, Classical) and returns the output as JSON or file streams.
    4.  The frontend then writes logs and increments user metrics (stats) directly to **Google Cloud Firestore**.

#### Q7: How are user metrics (statistics) stored and updated in Firestore?
*   **Answer**: Under each user's unique ID (`uid`), we maintain a Firestore collection. Specifically, metrics are kept in a document path: `users/{uid}/stats/counters`. When a user successfully encrypts a file or signs a message, the React frontend issues an atomic Firestore transaction (`increment()`) to bump the corresponding field (e.g., `filesProtected`, `signaturesGenerated`, `auditOperations`). The dashboard subscribes to this document in real-time using `onSnapshot` to render updates instantly.

#### Q8: How does the Flask backend verify user identity without a secret API key or service account file?
*   **Answer**: We implement a **token verification filter** using public certificates. When the user logs in, the Firebase client SDK issues a JWT (JSON Web Token) ID Token. The frontend includes this token in the header of API requests. The Flask backend extracts the token, fetches the live public X.509 certificates from Google's auth servers, and verifies the signature of the JWT using the `cryptography` and `PyJWT` libraries. This ensures that only authenticated users can access the backend API, and we do not need to hardcode a database service account JSON file on the backend.
