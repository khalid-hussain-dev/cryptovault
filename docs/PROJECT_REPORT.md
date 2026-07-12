# CryptoVault: Interactive Cryptography & Secure Asset Protection Platform
## Academic Project Report

---

## Table of Contents
1. [Acknowledgment](#acknowledgment)
2. [Abstract](#abstract)
3. [Project Proposal](#1-project-proposal)
    *   [Introduction](#11-introduction)
    *   [Problem Statement](#12-problem-statement)
    *   [Objectives](#13-objectives)
    *   [Proposed Solution](#14-proposed-solution)
4. [Methodology](#2-methodology)
    *   [Cryptographic Design & Algorithms](#21-cryptographic-design--algorithms)
    *   [Database & Session State Architecture](#22-database--session-state-architecture)
    *   [Communication Flow](#23-communication-flow)
5. [System Implementation Overview](#3-system-implementation-overview)
    *   [Frontend Implementation (React + Vite)](#31-frontend-implementation-react--vite)
    *   [Backend Service Modules (Flask + Cryptography)](#32-backend-service-modules-flask--cryptography)
    *   [Stateless JWT Verification Flow](#33-stateless-jwt-verification-flow)
6. [Results & Discussion](#4-results--discussion)
    *   [User Interface & Obsidian Ember Theme](#41-user-interface--obsidian-ember-theme)
    *   [Mathematical Verification & Accuracy](#42-mathematical-verification--accuracy)
    *   [Real-time Audit logging & Metrics Sync](#43-real-time-audit-logging--metrics-sync)
7. [New Learning](#5-new-learning)
8. [Future Enhancements](#6-future-enhancements)
9. [References](#7-references)
10. [Conclusion](#8-conclusion)

---

## Acknowledgment

We express our sincere gratitude to our course instructor and coordinator for the **Cryptography and Network Security** course. Their invaluable guidance, continuous encouragement, and insightful feedback throughout the duration of this project have been instrumental in its successful completion.

We also thank the academic department for providing the necessary computing resources, sandbox laboratories, and research documentation. Finally, we thank our peers who participated in usability testing and offered helpful suggestions for enhancing the user experience and improving the visual designs of the cryptographic walkthroughs.

---

## Abstract

In modern computing, cryptography is the cornerstone of information security, data integrity, and digital trust. However, students studying computer science often struggle to bridge the gap between abstract mathematical formulas and concrete software implementations. This project introduces **CryptoVault**, an interactive web-based cryptography toolkit and secure asset protection platform designed to serve both as a classroom visualization tool and a practical file-securing utility. 

CryptoVault implements a decoupled Client-Server architecture. The frontend is built on **React** (using Vite) and styled with a customized, premium *Obsidian Ember* dark theme. The backend is a lightweight **Flask** application that exposes cryptographic engines using the industry-standard `cryptography` library in Python. User identities are secured using **Firebase Authentication**, while real-time audit logging and atomic user metrics (such as files secured, signatures generated, and operations completed) are synchronized in **Google Cloud Firestore**. 

The system implements classical ciphers (Caesar, Multiplicative, Affine, Vigenère, and Rail Fence) with detailed step-by-step mathematical calculations, as well as modern symmetric (AES-GCM 256-bit), asymmetric (RSA-OAEP), digital signature (RSA-PSS), and Hybrid Encryption protocols. By integrating robust, stateless JWT authentication and a real-time analytics dashboard, CryptoVault provides an educational, secure, and visually cohesive environment that helps users master both classical and modern cryptographic techniques.

---

## 1. Project Proposal

### 1.1 Introduction
The rapid digitisation of information has made data protection a critical priority. Cryptography is the primary defense mechanism against unauthorized access, eavesdropping, and data tampering. It ensures confidentiality, data integrity, authenticity, and non-repudiation. 

In academic environments, students are taught classical and modern algorithms through textbooks. However, they rarely get to interact with these systems directly or see how their inputs transform step-by-step into ciphertext. **CryptoVault** addresses this issue. It is a unified security utility that combines educational visualization widgets with actual file and text encryption capabilities, making it a valuable resource for students and cybersecurity professionals alike.

### 1.2 Problem Statement
Traditional educational resources for cryptography have several limitations:
1.  **Academic Disconnect**: Cryptography is often presented purely as mathematical theory (modular arithmetic, exponentiation, prime factorization), leaving students unsure of how it applies to modern software engineering.
2.  **Disconnected Tools**: Existing online tools are often basic, single-cipher calculators that lack security and cohesive styling.
3.  **Lack of Step-by-Step Visualization**: Standard tools output ciphertext immediately, hiding the intermediate steps (e.g., character index transformations, modular inverses, matrix placement, padding routines).
4.  **Inefficient Key Management**: Standard tools do not show how public/private key pairs or symmetric/asymmetric hybrid systems work together to secure actual files.

### 1.3 Objectives
To address these challenges, CryptoVault was designed with the following objectives:
*   **Comprehensive Algorithm Implementation**: Build a unified engine supporting both classical ciphers (Caesar, Multiplicative, Affine, Vigenère, Rail Fence) and modern ciphers (AES, RSA).
*   **Visual Walkthroughs**: Implement a step-by-step visualizer that details character transformations and mathematical operations for educational clarity.
*   **Secure File Vaulting**: Build a reliable symmetric and hybrid file-vaulting system to handle binary uploads and return secure encrypted downloads.
*   **Digital Authenticity**: Create a Digital Signature Center to demonstrate non-repudiation and integrity using RSA-PSS and SHA-256.
*   **Real-time Audit Logs & Metrics**: Track security metrics (files protected, signatures generated, total operations) and sync logs to Firestore for audit visibility.
*   **Premium Visual Experience**: Apply a professional Obsidian Ember theme (#0D0D0D background with burnt copper `#E76F51` and amber gold `#F4A261` accents) to make the security interface engaging and polished.

### 1.4 Proposed Solution
We propose an integrated Client-Server web platform called **CryptoVault**. 

The system allows users to create a secure account via Firebase Auth. Once logged in, the user enters a dashboard showcasing their real-time security metrics. From the sidebar, they can access:
*   **Text Studio**: Classical and AES text encryption.
*   **File Vault**: Symmetric (AES-GCM) and Hybrid (RSA-OAEP + AES-GCM) file protection.
*   **Signature Center**: Generation and validation of SHA-256 based RSA signatures.
*   **Algorithm Explorer & Visualizer**: Interactive references explaining the history, equations, and visual state loops of each algorithm.

The Flask backend handles all cryptographic operations statelessly and verifies requests using Google's public certificates, ensuring secure and lightweight operation.

---

## 2. Methodology

The implementation of CryptoVault is based on structured cryptographic algorithms, a real-time database schema, and stateless network request flows.

```mermaid
graph TD
    User([User Client Browser]) <-->|React + Vite UI| FE[Frontend application]
    FE <-->|Firebase Auth| FB[Firebase Auth Server]
    FE -->|Writes Logs & Increments Stats| FS[(Cloud Firestore Database)]
    FE <-->|Stateless HTTP requests + JWT| BE[Flask Cryptography API]
    BE <-->|Fetch Live Certificates| GO[Google Auth Public Certs]
```

### 2.1 Cryptographic Design & Algorithms

#### A. Classical Ciphers
*   **Caesar Cipher (Additive)**: Shift letters using modulo arithmetic:
    \[C_i = (P_i + k) \pmod{26}\]
*   **Multiplicative Cipher**: Multiply index values using a key coprime to 26:
    \[C_i = (P_i \times k) \pmod{26}, \quad \text{where } \gcd(k, 26) = 1\]
*   **Affine Cipher**: Combine multiplication and addition:
    \[C_i = (a \cdot P_i + b) \pmod{26}, \quad \text{where } \gcd(a, 26) = 1\]
*   **Vigenère Cipher**: Polyalphabetic cipher using a repeated keyword:
    \[C_i = (P_i + K_{i \bmod m}) \pmod{26}\]
*   **Rail Fence Cipher**: A transposition cipher that writes plaintext in a zigzag pattern across a set number of rails (rows) and reads them line-by-line.

#### B. Symmetric Encryption (AES-GCM 256-bit)
We use **AES-GCM** (Galois/Counter Mode) because it provides both confidentiality and integrity verification (AEAD). 
1.  **Key Derivation**: We derive a 256-bit key from a user password using PBKDF2 with SHA-256, a random 16-byte salt, and 100,000 iterations.
2.  **Encryption**: A 12-byte initialization vector (IV/Nonce) is generated. The ciphertext and a 16-byte authentication tag are computed.
3.  **File Format Payload**: The final encrypted file prepends the 16-byte salt and 12-byte nonce to the ciphertext-tag payload:
    `[SALT (16B)] | [IV/NONCE (12B)] | [CIPHERTEXT + TAG (Variable)]`

#### C. Asymmetric Cryptography (RSA-OAEP)
We use **RSA** with **OAEP** (Optimal Asymmetric Encryption Padding) using SHA-256 for public-key encryption:
*   Supports key sizes of 1024, 2048, and 4096 bits.
*   OAEP adds randomness, ensuring that encrypting the same message twice yields different ciphertexts to prevent chosen-ciphertext attacks.

#### D. Digital Signatures (RSA-PSS)
Signatures use **RSA-PSS** (Probabilistic Signature Scheme) with SHA-256:
*   The message is hashed using SHA-256, padded using PSS (adding probabilistic salt), and signed using the private key.
*   The receiver verifies the signature using the public key, ensuring authenticity, integrity, and non-repudiation.

#### E. Hybrid Encryption Flow
Hybrid encryption combines the speed of symmetric ciphers with the key sharing advantages of asymmetric ciphers:
1.  **Encryption**: A random 256-bit symmetric AES key is generated to encrypt the file. That AES key is then encrypted using the recipient's RSA public key.
2.  **Payload Packaging**:
    `[Encrypted AES Key Length (4B)] | [Encrypted AES Key (Variable)] | [IV/Nonce (12B)] | [Ciphertext + Tag (Variable)]`
3.  **Decryption**: The recipient decrypts the AES key using their private key, and then decrypts the file payload using that AES key.

---

### 2.2 Database & Session State Architecture
To avoid the security risks of storing database credentials on the backend, database operations are handled directly from the client using Firebase Client SDKs.

#### Firestore Schema:
1.  **Activities Collection** (`users/{uid}/activities/{activityId}`):
    *   `type`: Type of operation (e.g., "File Encryption", "Signature Generation").
    *   `algorithm`: The algorithm used (e.g., "AES-GCM", "Vigenere").
    *   `status`: "Success" or "Failed".
    *   `timestamp`: Firestore server timestamp.
2.  **Counters Collection** (`users/{uid}/stats/counters`):
    *   `filesProtected`: Atomic counter incremented when files are encrypted.
    *   `signaturesGenerated`: Atomic counter incremented on digital signing.
    *   `auditOperations`: Atomic counter incremented on any log event.

---

### 2.3 Communication Flow
1.  The client logs in via Firebase Auth and gets a JWT token.
2.  When performing cryptographic tasks, the client sends an HTTP POST request to Flask with the JWT token in the `Authorization` header.
3.  Flask validates the token and runs the cryptographic operation.
4.  The client receives the result and logs the activity to Firestore, updating the dashboard metrics.

---

## 3. System Implementation Overview

### 3.1 Frontend Implementation (React + Vite)
The frontend UI is built using React components organized for ease of maintenance:
*   [App.jsx](file:///e:/CryptoVault/src/App.jsx): Sets up paths and routes, redirecting unauthenticated users to the Login page.
*   [components/Layout.jsx](file:///e:/CryptoVault/src/components/Layout.jsx): Renders the sidebar navigation, user profile info, log out controls, and real-time session counters.
*   [components/Dashboard.jsx](file:///e:/CryptoVault/src/components/Dashboard.jsx): Displays metrics cards and a list of recent activities subscribed directly from Firestore.
*   [components/TextEncryption.jsx](file:///e:/CryptoVault/src/components/TextEncryption.jsx) & [components/FileVault.jsx](file:///e:/CryptoVault/src/components/FileVault.jsx): Form fields, key inputs, file drops, and step-by-step translation matrices.
*   [components/SignatureCenter.jsx](file:///e:/CryptoVault/src/components/SignatureCenter.jsx): Dedicated interfaces for digital signing and verification.

---

### 3.2 Backend Service Modules (Flask + Cryptography)
The Python backend implements cryptographic services in dedicated modules:
*   [app.py](file:///e:/CryptoVault/app.py): Exposes CORS-enabled REST endpoints for classical, symmetric, asymmetric, digital signature, and hybrid file encryption.
*   [services/classical_service.py](file:///e:/CryptoVault/services/classical_service.py): Implements classical ciphers. It returns both the final ciphertext and a step list showing characters, equations, and calculations for frontend visualization.
*   [services/aes_service.py](file:///e:/CryptoVault/services/aes_service.py): Uses the `cryptography` library's AEAD GCM mode to encrypt and decrypt files and text, handling key derivation via PBKDF2.
*   [services/rsa_service.py](file:///e:/CryptoVault/services/rsa_service.py): Generates keypairs and handles asymmetric encryption (OAEP) and digital signatures (PSS).

---

### 3.3 Stateless JWT Verification Flow
Instead of storing a service account key file locally (which could lead to "Application Default Credentials" errors), the backend uses public certificates to verify tokens:
1.  Flask intercepts incoming API requests using the `@require_auth` decorator.
2.  It extracts the JWT token from the `Authorization: Bearer <Token>` header.
3.  It fetches Google's public certificates dynamically:
    `https://www.googleapis.com/robot/v1/metadata/x509/securetoken-system@system.gserviceaccount.com`
4.  It extracts the public key corresponding to the token's key ID (`kid`).
5.  It verifies the token signature, expiration date, and audience matches the Firebase Project ID using `PyJWT`.
6.  Once validated, the request is processed, keeping the API secure and stateless.

---

## 4. Results & Discussion

### 4.1 User Interface & Obsidian Ember Theme
The UI uses the *Obsidian Ember* dark theme to create a professional look:
*   **Backgrounds**: Obsidian Black (`#0D0D0D`) and Graphite panel backgrounds (`#171717`) keep the focus on key information.
*   **Accents**: Burnt Copper (`#E76F51`) and Amber Gold (`#F4A261`) highlight key buttons, active tabs, and navigation headers.
*   **Typography**: Clean Poppins headings are paired with JetBrains Mono for keys and ciphertexts to improve readability.
*   **Feedback**: Verification results are color-coded (Teal for success, Red for errors) to provide clear feedback.

---

### 4.2 Mathematical Verification & Accuracy
We wrote automated unit tests in [tests/test_crypto.py](file:///e:/CryptoVault/tests/test_crypto.py) to verify the math behind our calculations. The test suite checks:
1.  **Caesar Cipher**: Confirms shifting wraps correctly modulo 26.
2.  **Multiplicative Cipher**: Verifies key coprime checks and modular inverse decryption.
3.  **Affine Cipher**: Tests composite linear modular mapping.
4.  **Vigenère Cipher**: Verifies polyalphabetic keystream offsets.
5.  **Rail Fence**: Confirms row zigzag mapping and transposition restructuring.
6.  **AES-GCM**: Validates that encrypted text is successfully restored only when using the correct password.
7.  **RSA-OAEP & PSS**: Confirms asymmetric encryption and digital signatures work correctly, and that tampered payloads fail verification.

All tests passed successfully.

---

### 4.3 Real-Time Audit Logging & Metrics Sync
Firestore transactions and listeners work together to keep statistics updated:
*   **Real-time Updates**: Updating a stat card (e.g., generating a signature) increments the count in Firestore, which immediately updates the dashboard without requiring a page refresh.
*   **Audit Trail Integrity**: Since logs are written directly to Firestore, users can see a complete list of their past operations with accurate timestamps, improving system accountability.

---

## 5. New Learning

Developing CryptoVault provided several key insights:
1.  **Stateless JWT Authentication**: We learned how to verify Firebase JWT tokens on the backend using Google's public key certificates. This avoided the need for local service account files and kept the API secure and stateless.
2.  **AEAD Modes**: We gained a deeper understanding of why AES-GCM is preferred over CBC or ECB, seeing firsthand how GCM provides both encryption and integrity verification in one step.
3.  **Padding Standards**: We learned the importance of OAEP and PSS padding in preventing security issues like replay and chosen-ciphertext attacks.
4.  **Hybrid Cryptography**: We designed a hybrid system to handle large files efficiently, combining the speed of AES-GCM with the security of RSA key wrapping.
5.  **Atomic Database Operations**: We used Firestore's atomic `increment()` operator to handle statistics counters safely without race conditions.

---

## 6. Future Enhancements

While CryptoVault is fully functional, it could be expanded in the following ways:
*   **Hardware Security Module (HSM) Integration**: Integrate with cloud key management services (like AWS KMS or HashiCorp Vault) to store private keys securely.
*   **Multi-Factor Authentication (MFA)**: Add SMS or authenticator-based MFA to Firebase Authentication for extra login security.
*   **Post-Quantum Cryptography**: Implement algorithms resistant to quantum computing (such as CRYSTALS-Kyber or Dilithium) to prepare for future security requirements.
*   **Diffie-Hellman Visualizer**: Add an interactive Diffie-Hellman Key Exchange simulator to help students visualize public key distribution.
*   **Group File Sharing**: Let users share encrypted files by encrypting the symmetric file key for multiple recipients' public keys.

---

## 7. References

1.  **Stallings, W. (2020)**. *Cryptography and Network Security: Principles and Practice* (8th Edition). Pearson Education.
2.  **Dworkin, M. (2007)**. *Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC*. NIST Special Publication 800-38D.
3.  **RFC 8017 (2016)**. *PKCS #1: RSA Cryptography Specifications Version 2.2*. Internet Engineering Task Force (IETF).
4.  **FIPS 180-4 (2015)**. *Secure Hash Standard (SHS)*. National Institute of Standards and Technology (NIST).
5.  **Firebase Security Best Practices**. *Authenticating Users in Firebase and Writing Secure Rules*. Google Developers Documentation.

---

## 8. Conclusion

CryptoVault successfully bridges the gap between academic cryptography theory and practical software engineering. By combining a modern React frontend with a secure Flask backend, the platform provides a clean, visual tool for learning and securing assets.

With its detailed step-by-step ciphers, authenticated file vaulting, digital signatures, and real-time dashboard, the project fulfills all its design goals. It demonstrates best practices in modern web development and cryptographic engineering, making it a valuable resource for students, teachers, and security testers.
