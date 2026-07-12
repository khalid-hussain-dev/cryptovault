# CryptoVault — User Guide

Welcome to the **CryptoVault User Guide**! This document provides detailed, step-by-step instructions on how to use every feature and functionality within the CryptoVault application.

CryptoVault is a secure web application combining modern symmetric, asymmetric, and classical cryptographic algorithms under a unified dashboard. It also stores security metrics and logs in Google Firestore.

---

## Table of Contents
1. [User Authentication (Registration & Login)](#1-user-authentication-registration--login)
2. [The Command Center (Dashboard & Metrics)](#2-the-command-center-dashboard--metrics)
3. [Classical Text Encryption Module](#3-classical-text-encryption-module)
4. [Symmetric AES Module (Text & File Vault)](#4-symmetric-aes-module-text--file-vault)
5. [Asymmetric RSA Module (Keys & Text)](#5-asymmetric-rsa-module-keys--text)
6. [Digital Signature Center (Authenticity)](#6-digital-signature-center-authenticity)
7. [Hybrid File Vault (Enterprise Security)](#7-hybrid-file-vault-enterprise-security)
8. [Algorithm Explorer & Crypto Visualizer](#8-algorithm-explorer--crypto-visualizer)

---

## 1. User Authentication (Registration & Login)

CryptoVault utilizes **Firebase Authentication** for secure account creation and session management.

### How to Register a New Account:
1. Open the application. You will be greeted by the **Register** screen.
2. Enter a valid **Email Address** (e.g., `student@test.com`).
3. Enter a strong **Password** (minimum 6 characters).
4. Click **Create Vault Account**.
5. Upon successful registration, you will be automatically redirected to the dashboard.

### How to Log In:
1. If you already have an account, click the **Log In** link at the bottom of the registration screen.
2. Enter your registered email and password.
3. Click **Unlock Vault**.
4. If credentials are correct, you will be redirected to the secure area. To log out at any time, click the **Sign Out** button at the top-right of the dashboard navigation bar.

---

## 2. The Command Center (Dashboard & Metrics)

The **Dashboard** serves as the central hub of CryptoVault. It aggregates real-time data from Firestore to provide you with insights into your security activities.

### Key Metrics Tracked:
*   **Files Secured**: The number of files encrypted using either Symmetric AES or Hybrid RSA-AES encryption.
*   **Signatures Generated**: The number of cryptographically secure digital signatures generated using your private keys.
*   **Audit Operations**: The total number of cryptographic transactions (encryption, decryption, verification, key generation) logged under your account.

### Activity History Logs:
*   At the bottom of the dashboard, you will find the **Recent Security Activities** audit trail.
*   Every cryptographic operation is securely logged with an operation type, algorithm used, status (Success/Failed), and a precise timestamp.
*   This audit log is updated in real-time as you use the application.

---

## 3. Classical Text Encryption Module

This module lets you experiment with historical, classical ciphers. It includes step-by-step visual mathematical calculations of how each character is mapped.

### How to Encrypt and Decrypt Classical Ciphers:
1. Navigate to **Text Encryption** using the sidebar.
2. Choose one of the 5 classical algorithms:
    *   **Caesar Cipher**: Shift letters by a set value.
    *   **Multiplicative Cipher**: Multiply characters using modular arithmetic.
    *   **Affine Cipher**: Mix multiplication and addition.
    *   **Vigenère Cipher**: Use a keyword to perform polyalphabetic shifts.
    *   **Rail Fence Cipher**: Rearrange text letters in a zigzag pattern across rows.
3. Type your plaintext into the **Plaintext Input** box.
4. Input the required key parameter (e.g., Shift value, Multiplier key, or Keyword).
5. Click **Encrypt**.
6. View the resulting **Ciphertext** and review the **Detailed Step-by-Step Matrix** showing how every letter was mapped.
7. To decrypt, switch to the **Decrypt** tab, paste the ciphertext, input the same key, and click **Decrypt**.

---

## 4. Symmetric AES Module (Text & File Vault)

CryptoVault uses **AES-GCM (256-bit)** for high-speed, secure, and authenticated symmetric encryption. It is divided into text encryption and binary file encryption.

### A. AES Text Encryption
1. Navigate to **File & Text Vault** from the sidebar and select the **AES Text** tab.
2. Type your secret text in the **Plaintext** area.
3. Choose a strong security **Password/Passphrase**.
4. Click **Encrypt Text**.
5. The application will generate four crucial values:
    *   **Salt (Hex)**: Used to derive the AES key from your password using PBKDF2.
    *   **Nonce / IV (Hex)**: Initialization Vector ensuring unique ciphertext for identical plaintexts.
    *   **Auth Tag (Hex)**: Ensures integrity and authenticity of the message.
    *   **Ciphertext (Hex)**: The encrypted payload.
6. Copy these values or keep them safe.
7. To decrypt, paste all four fields into the **Decrypt Text** interface, provide the correct password, and click **Decrypt Text**.

### B. AES File Vault (Symmetric)
1. In the **File & Text Vault** sidebar tab, select the **AES File Encryption** tab.
2. Choose any file from your local machine.
3. Input a secure **Password**.
4. Click **Encrypt File**.
5. The backend will compress the file, generate a salt and nonce, encrypt it using AES-GCM, and return an encrypted file with a `.enc` extension. Save this file.
6. To decrypt, select the **Decrypt File** sub-tab, upload the `.enc` file, enter the correct password, and click **Decrypt File** to download the restored original file.

---

## 5. Asymmetric RSA Module (Keys & Text)

Asymmetric encryption uses a public/private keypair. The public key encrypts data, and only the matching private key can decrypt it.

### How to Generate RSA Keys:
1. Navigate to the **Asymmetric (RSA)** tab.
2. Select your desired key strength: **1024-bit** (fast/testing), **2048-bit** (recommended/standard), or **4096-bit** (highly secure/slow).
3. Click **Generate RSA Key Pair**.
4. Copy the resulting **Public Key PEM** and **Private Key PEM** blocks.

### RSA Asymmetric Text Encryption:
1. Go to the **Encrypt** sub-tab.
2. Paste the **Public Key PEM** of the recipient.
3. Input the plaintext message.
4. Click **Asymmetric Encrypt**. Copy the generated hex ciphertext.
5. To decrypt, switch to the **Decrypt** sub-tab.
6. Paste the matching **Private Key PEM** and the hex ciphertext.
7. Click **Asymmetric Decrypt** to retrieve the original plaintext.

---

## 6. Digital Signature Center (Authenticity)

Digital Signatures provide **non-repudiation**, **integrity**, and **authenticity**. The sender signs a message with their private key, and the receiver verifies it using the sender's public key.

### How to Create a Digital Signature:
1. Navigate to the **Signature Center** tab.
2. Under the **Sign** tab, type the message/document content into the text area.
3. Paste your **Private Key PEM** (from Section 5).
4. Click **Generate Digital Signature**.
5. Copy the generated hex signature block.

### How to Verify a Digital Signature:
1. Switch to the **Verify** tab in the Signature Center.
2. Paste the exact **Plaintext message**.
3. Paste the **Signature Hex** you want to verify.
4. Paste the sender's **Public Key PEM**.
5. Click **Verify Signature Integrity**.
6. The app will visually display whether the signature is **VALID** (authentic) or **INVALID** (tampered or incorrect key).

---

## 7. Hybrid File Vault (Enterprise Security)

Large files are too slow to encrypt directly using asymmetric RSA. Hybrid encryption solves this: it generates a random, single-use symmetric AES key to encrypt the file, and then encrypts that AES key using the recipient's RSA public key.

### How to Encrypt a File with Hybrid Security:
1. Navigate to **Hybrid Vault**.
2. Select the file you want to protect.
3. Paste the recipient's **RSA Public Key PEM**.
4. Click **Encrypt File**.
5. The system will pack the encrypted key, initialization vectors, and encrypted file bytes into a single `.hybrid` package. Download it.

### How to Decrypt a Hybrid Secure File:
1. Select the **Decrypt File** tab.
2. Upload the `.hybrid` file.
3. Paste your matching **RSA Private Key PEM**.
4. Click **Decrypt File**. The system will decrypt the symmetric key, use it to decrypt the file, and download the original file back to your system.

---

## 8. Algorithm Explorer & Crypto Visualizer

CryptoVault contains dedicated visual components for classroom demonstration and educational study.

### Algorithm Explorer:
*   A centralized reference directory explaining the background history, mathematical equations, security strengths, and practical limitations of every algorithm implemented in the system.
*   Accessible directly from the sidebar. Use it to quickly learn about ciphers before presentations or vivas.

### Crypto Visualizer:
*   An interactive playground showing real-time flowchart diagrams and step-by-step cryptographic transformations.
*   Helps you visualize the flow of data: how a plaintext is turned into cipher bytes, hashed, signed, or combined with symmetric/asymmetric processes.
