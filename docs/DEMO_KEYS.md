# CryptoVault — Demo Keys & Test Vectors

This file contains pre-computed keys, parameters, ciphertexts, and signatures for all cryptographic operations in **CryptoVault**. You can copy and paste these values directly into the web application to test encryption, decryption, signing, and verification without generating your own keys.

---

## 1. Classical Ciphers

### A. Caesar Cipher (Additive Cipher)
*   **Shift/Key**: `7`
*   **Original Plaintext**: `CryptoVaultIsSecure`
*   **Expected Ciphertext**: `JyfwavChbsaPzZljbyl`
*   **Decryption Test**: Paste `JyfwavChbsaPzZljbyl` with shift `7` to retrieve `CryptoVaultIsSecure`.

### B. Multiplicative Cipher
*   **Multiplier Key**: `9` *(Note: Must be coprime to 26; \(\gcd(9, 26) = 1\))*
*   **Original Plaintext**: `HELLOWORLD`
*   **Expected Ciphertext**: `LKVVWQWXVB`
*   **Decryption Test**: Paste `LKVVWQWXVB` with key `9` to retrieve `HELLOWORLD`.

### C. Affine Cipher
*   **Key \(a\) (Multiplier)**: `5` *(Coprime to 26)*
*   **Key \(b\) (Shift/Offset)**: `8`
*   **Original Plaintext**: `SECURITY`
*   **Expected Ciphertext**: `UCSEPWZY`
*   **Decryption Test**: Paste `UCSEPWZY` with keys \(a=5\) and \(b=8\) to retrieve `SECURITY`.

### D. Vigenère Cipher
*   **Keyword**: `KEY`
*   **Original Plaintext**: `ATTACKATDAWN`
*   **Expected Ciphertext**: `KXRKGIKXBKAL`
*   **Decryption Test**: Paste `KXRKGIKXBKAL` with key `KEY` to retrieve `ATTACKATDAWN`.

### E. Rail Fence Cipher (Transposition Cipher)
*   **Rails/Key**: `3`
*   **Original Plaintext**: `MEETMEAFTERTHEPARTY`
*   **Expected Ciphertext**: `MMTHRETEFETEATEARPY`
*   **Decryption Test**: Paste `MMTHRETEFETEATEARPY` with `3` rails to retrieve `MEETMEAFTERTHEPARTY`.

---

## 2. Symmetric Encryption (AES-GCM 256-bit)

AES-GCM is an authenticated encryption algorithm. Decryption requires the **Ciphertext**, **Password**, **Salt**, **Initialization Vector (IV/Nonce)**, and the **Authentication Tag**.

*   **Password**: `SuperSecretPassword123`
*   **Original Plaintext**: `This is a highly sensitive and encrypted message containing credentials.`
*   **Parameters to Input**:
    *   **Salt (Hex)**: `cd4896569bcfafde103ffe0417f9988a`
    *   **Nonce / IV (Hex)**: `3d44366a91c491d23224a07b`
    *   **Authentication Tag (Hex)**: `bfa71b035baafd474bf2a6b867445a2b`
    *   **Ciphertext (Hex)**: `19e1b4738ecaab06bcaf29a2b23a4fe97b49902bf2fd081fda5e56047546472b3cadca747fde27a3b72923559dbd3866e04c29f3807b2603a9eca8e068d1baac3817e63ea6217d12`
*   **Decryption Test**: Put these hex values and the password into the **AES Text Decryptor** tab in the File Vault dashboard to decrypt back to the original plaintext.

---

## 3. Asymmetric Encryption (RSA-OAEP 1024-bit)

RSA-OAEP provides secure public-key encryption. We use a 1024-bit key here for easy copying and pasting.

### Public Key (PEM format)
Copy and paste this into the Public Key input area:
```text
-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCu5mWhL36oSNxnwMeT176/5UPM
oTuwmvBw4R0/jzzVNkrUO3z9/GibfEBSbRJqrSOHsYOCaa+ReBlqQkwhbgRjplM5
NEQOo6cURF9WRbYr5z15lI0a/6TWk+BWhVHEh7odajBhjMA3yU672mOZEKPcVra3
UNDresP+ucXi5ktCnwIDAQAB
-----END PUBLIC KEY-----
```

### Private Key (PEM format)
Copy and paste this into the Private Key input area:
```text
-----BEGIN PRIVATE KEY-----
MIICdgIBADANBgkqhkiG9w0BAQEFAASCAmAwggJcAgEAAoGBAK7mZaEvfqhI3GfA
x5PXvr/lQ8yhO7Ca8HDhHT+PPNU2StQ7fP38aJt8QFJtEmqtI4exg4Jpr5F4GWpC
TCFuBGOmUzk0RA6jpxREX1ZFtivnPXmUjRr/pNaT4FaFUcSHuh1qMGGMwDfJTrva
Y5kQo9xWtrdQ0Ot6w/65xeLmS0KfAgMBAAECgYBkYZvGzSmWkGrfqYdiVRsHrCAj
nA5UKDkDsFBHIIC7pnOAJ7xvUaUASGnqZOuDCmgwAzQFb37ysMl1cSOctDYTwFRI
Fqy/Ai1dK/cMBAbfHAVLYFEmAb3jgBI9h+x3a3kngbQ+GkaFANKIRGgKAMEUPJKt
hlIKegSvUiPlaelcMQJBANxkLm4H2Xh5BUvtpFjJxHlX9niT1bQnowa/VUEuxmWH
i9XWzrtIrOb3OKxteDynjSr5cxd6RJgaqEey/lu892MCQQDLKJqsZN5mWTn2K2A0
o4gQjn66lxlc8LeyRxgJr94F/VpWGqkOf6x7oRPeQukU67ydAwNzlkTMGTuAfoMK
RYKVAkBtiOz6irQvCBb10bpo1n7rwCgjbXY8/6Yq6FU6/EBmnaOGOCivNEOa1yw3
poCnxK6IuUnWVVJaNoWEfRWmCpj5AkBALWiHMyoqjN9Ji7RNjKdsC4evLBJgEM8G
63yFeuAZZkqGTs+++8giGeVr3hlBeaLQuuX5OqwrCYGJeu2sbf7tAkEAoEeYBxsS
VwJKbhsqOwqCA6BNlhAcZWw/EBCPC8WLb2QH81I6Imj1Z4aATqqk0OFXb2EsaMuA
BIeMWFPCpp7S3A==
-----END PRIVATE KEY-----
```

### Encryption Test Vector
*   **Original Plaintext**: `Hello World`
*   **Expected Ciphertext (Hex)**:
    ```text
    233e0a4ef1684cf8cf10f49107cdc258e5dd70e14a944d7d3f358ea321138767c8ccd95bf2f82f0e7f0d8b2e8588be6100742022a5f7e3adb32203e1791a7d57534fce26d22deb0ee7dab0bd893335291ecda5341e51c5afae5528081d3b5496036f42973291a9eda1cb2cc4c23399231cecef3d8897d51f1e22af1e8fca5a8f
    ```
*   **Decryption Test**: Paste the private key and this ciphertext into the **RSA Text Decryption** interface to recover `Hello World`.

---

## 4. Digital Signatures (RSA-PSS with SHA256)

RSA digital signatures are generated using the sender's private key and verified using the sender's public key.

*   **Public Key**: Use the Public Key PEM from Section 3.
*   **Private Key**: Use the Private Key PEM from Section 3.
*   **Signature Plaintext**: `Academic integrity is important`
*   **Expected Signature (Hex)**:
    ```text
    8415340615dc5531466825c1613d5fe13b6ed58d1a0c60c31b1c80d7c6a7ae29453a33441acab4f5b638cd8e207b63a2067da72bfef14cc1886b07f1005f9c40f66c02bf5f81f7b272712ab4abf0ac23ca892d0d52edf9ebb2e34712fce4833633eae83e8f628fa3b2db99a8e18faa2e80f0d79433170fe3e702d35d4cf92c4c
    ```
*   **Verification Test**: Paste the plaintext `Academic integrity is important`, the signature hex, and the public key into the **Signature Verification** tab to confirm the signature is valid. Try changing a single character in the plaintext (e.g. `academic` to `Academic`) to observe that verification immediately fails.

---

## 5. Hybrid File Encryption

In the Hybrid file vault, files are secured using symmetric AES, but the key is protected using asymmetric RSA.

1.  **Preparation**: Generate or load an RSA keypair.
2.  **Encryption**: Upload any sample file (e.g., a `.txt` or `.png` file) and paste the **Public Key PEM** (from Section 3) to encrypt it. Download the resulting `.hybrid` file.
3.  **Decryption**: Upload the `.hybrid` file and paste the matching **Private Key PEM** (from Section 3) to decrypt it and download the original file intact.
