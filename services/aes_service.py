import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

def derive_key(password: str, salt: bytes) -> bytes:
    # Derive a 256-bit key using PBKDF2
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=100000
    )
    return kdf.derive(password.encode('utf-8'))

def encrypt_text_aes(plaintext: str, password: str) -> dict:
    salt = os.urandom(16)
    key = derive_key(password, salt)
    
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode('utf-8'), None)
    
    # We can separate tag and ciphertext if we use low level API, but AESGCM.encrypt 
    # returns ciphertext + tag appended at the end. The tag is 16 bytes.
    # So raw_ciphertext = ciphertext[:-16] and tag = ciphertext[-16:]
    tag = ciphertext[-16:]
    actual_ciphertext = ciphertext[:-16]
    
    return {
        "salt": salt.hex(),
        "nonce": nonce.hex(),
        "tag": tag.hex(),
        "ciphertext": actual_ciphertext.hex()
    }

def decrypt_text_aes(ciphertext_hex: str, password: str, salt_hex: str, nonce_hex: str, tag_hex: str) -> str:
    salt = bytes.fromhex(salt_hex)
    nonce = bytes.fromhex(nonce_hex)
    tag = bytes.fromhex(tag_hex)
    actual_ciphertext = bytes.fromhex(ciphertext_hex)
    
    key = derive_key(password, salt)
    aesgcm = AESGCM(key)
    
    # Reconstruct the combined ciphertext + tag as required by cryptography AESGCM
    combined_ciphertext = actual_ciphertext + tag
    
    decrypted_bytes = aesgcm.decrypt(nonce, combined_ciphertext, None)
    return decrypted_bytes.decode('utf-8')

def encrypt_file_aes(file_bytes: bytes, password: str) -> bytes:
    salt = os.urandom(16)
    nonce = os.urandom(12)
    key = derive_key(password, salt)
    
    aesgcm = AESGCM(key)
    ciphertext = aesgcm.encrypt(nonce, file_bytes, None)
    
    # File format: SALT (16 bytes) | NONCE (12 bytes) | CIPHERTEXT+TAG
    return salt + nonce + ciphertext

def decrypt_file_aes(encrypted_bytes: bytes, password: str) -> bytes:
    if len(encrypted_bytes) < 28:
        raise ValueError("Encrypted data is too short")
        
    salt = encrypted_bytes[:16]
    nonce = encrypted_bytes[16:28]
    ciphertext = encrypted_bytes[28:]
    
    key = derive_key(password, salt)
    aesgcm = AESGCM(key)
    
    return aesgcm.decrypt(nonce, ciphertext, None)
