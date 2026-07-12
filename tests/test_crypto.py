import unittest
from services.classical_service import (
    caesar_encrypt, caesar_decrypt,
    multiplicative_encrypt, multiplicative_decrypt,
    affine_encrypt, affine_decrypt,
    vigenere_encrypt, vigenere_decrypt,
    rail_fence_encrypt, rail_fence_decrypt
)
from services.aes_service import encrypt_text_aes, decrypt_text_aes
from services.rsa_service import (
    generate_rsa_keypair,
    rsa_encrypt_text, rsa_decrypt_text,
    rsa_sign_text, rsa_verify_signature
)

class TestCryptoVaultServices(unittest.TestCase):
    
    def test_caesar(self):
        plaintext = "Hello World!"
        shift = 5
        ciphertext, steps = caesar_encrypt(plaintext, shift)
        decrypted, d_steps = caesar_decrypt(ciphertext, shift)
        self.assertEqual(plaintext, decrypted)
        
    def test_multiplicative(self):
        plaintext = "Hello World!"
        key = 5
        ciphertext, steps = multiplicative_encrypt(plaintext, key)
        decrypted, d_steps = multiplicative_decrypt(ciphertext, key)
        self.assertEqual(plaintext, decrypted)
        
    def test_affine(self):
        plaintext = "Hello World!"
        a, b = 5, 8
        ciphertext, steps = affine_encrypt(plaintext, a, b)
        decrypted, d_steps = affine_decrypt(ciphertext, a, b)
        self.assertEqual(plaintext, decrypted)
        
    def test_vigenere(self):
        plaintext = "Hello World!"
        key = "KEY"
        ciphertext, steps = vigenere_encrypt(plaintext, key)
        decrypted, d_steps = vigenere_decrypt(ciphertext, key)
        self.assertEqual(plaintext, decrypted)
        
    def test_rail_fence(self):
        plaintext = "Hello World!"
        rails = 3
        ciphertext, steps = rail_fence_encrypt(plaintext, rails)
        decrypted, d_steps = rail_fence_decrypt(ciphertext, rails)
        self.assertEqual(plaintext, decrypted)
        
    def test_aes_text(self):
        plaintext = "Hello, secure world!"
        password = "SuperSecretPassword123"
        res = encrypt_text_aes(plaintext, password)
        decrypted = decrypt_text_aes(
            res["ciphertext"],
            password,
            res["salt"],
            res["nonce"],
            res["tag"]
        )
        self.assertEqual(plaintext, decrypted)
        
    def test_rsa(self):
        plaintext = "Secret asymmetric message"
        keys = generate_rsa_keypair(2048)
        
        # Test Encryption
        ciphertext_hex = rsa_encrypt_text(plaintext, keys["public_key"])
        decrypted = rsa_decrypt_text(ciphertext_hex, keys["private_key"])
        self.assertEqual(plaintext, decrypted)
        
        # Test Signature
        sig = rsa_sign_text(plaintext, keys["private_key"])
        is_valid = rsa_verify_signature(plaintext, sig, keys["public_key"])
        self.assertTrue(is_valid)

if __name__ == '__main__':
    unittest.main()
