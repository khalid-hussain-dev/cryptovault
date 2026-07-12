import os
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import io

# Import local services
from services.classical_service import (
    caesar_encrypt, caesar_decrypt,
    multiplicative_encrypt, multiplicative_decrypt,
    affine_encrypt, affine_decrypt,
    vigenere_encrypt, vigenere_decrypt,
    rail_fence_encrypt, rail_fence_decrypt
)
from services.aes_service import (
    encrypt_text_aes, decrypt_text_aes,
    encrypt_file_aes, decrypt_file_aes
)
from services.rsa_service import (
    generate_rsa_keypair,
    rsa_encrypt_text, rsa_decrypt_text,
    rsa_sign_text, rsa_verify_signature,
    rsa_encrypt_aes_key, rsa_decrypt_aes_key
)
from services.firebase_service import require_auth
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for React frontend

# Limit request sizes (e.g., 32MB max file size)
app.config['MAX_CONTENT_LENGTH'] = 32 * 1024 * 1024

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        "status": "active",
        "service": "CryptoVault API",
        "description": "Secure Cryptographic Key Exchange & Operations REST Server",
        "version": "1.0.0"
    }), 200

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "CryptoVault Backend"}), 200

# ----------------- Classical Ciphers Endpoints -----------------

@app.route('/api/classical/encrypt', methods=['POST'])
@require_auth
def api_classical_encrypt():
    data = request.json
    text = data.get('text', '')
    algorithm = data.get('algorithm', '').lower()
    
    try:
        if algorithm in ['caesar', 'additive']:
            shift = int(data.get('shift', 3))
            result, steps = caesar_encrypt(text, shift)
        elif algorithm == 'multiplicative':
            key = int(data.get('key', 1))
            result, steps = multiplicative_encrypt(text, key)
        elif algorithm == 'affine':
            a = int(data.get('a', 1))
            b = int(data.get('b', 0))
            result, steps = affine_encrypt(text, a, b)
        elif algorithm == 'vigenere':
            key = data.get('key', '')
            result, steps = vigenere_encrypt(text, key)
        elif algorithm == 'railfence':
            rails = int(data.get('rails', 2))
            result, steps = rail_fence_encrypt(text, rails)
        else:
            return jsonify({"error": f"Unknown algorithm: {algorithm}"}), 400
            
        return jsonify({"result": result, "steps": steps})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/api/classical/decrypt', methods=['POST'])
@require_auth
def api_classical_decrypt():
    data = request.json
    text = data.get('text', '')
    algorithm = data.get('algorithm', '').lower()
    
    try:
        if algorithm in ['caesar', 'additive']:
            shift = int(data.get('shift', 3))
            result, steps = caesar_decrypt(text, shift)
        elif algorithm == 'multiplicative':
            key = int(data.get('key', 1))
            result, steps = multiplicative_decrypt(text, key)
        elif algorithm == 'affine':
            a = int(data.get('a', 1))
            b = int(data.get('b', 0))
            result, steps = affine_decrypt(text, a, b)
        elif algorithm == 'vigenere':
            key = data.get('key', '')
            result, steps = vigenere_decrypt(text, key)
        elif algorithm == 'railfence':
            rails = int(data.get('rails', 2))
            result, steps = rail_fence_decrypt(text, rails)
        else:
            return jsonify({"error": f"Unknown algorithm: {algorithm}"}), 400
            
        return jsonify({"result": result, "steps": steps})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

# ----------------- Symmetric AES Endpoints -----------------

@app.route('/api/aes/encrypt-text', methods=['POST'])
@require_auth
def api_aes_encrypt_text():
    data = request.json
    text = data.get('text', '')
    password = data.get('password', '')
    
    if not text or not password:
        return jsonify({"error": "Text and password are required"}), 400
        
    try:
        result = encrypt_text_aes(text, password)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/api/aes/decrypt-text', methods=['POST'])
@require_auth
def api_aes_decrypt_text():
    data = request.json
    ciphertext = data.get('ciphertext', '')
    password = data.get('password', '')
    salt = data.get('salt', '')
    nonce = data.get('nonce', '')
    tag = data.get('tag', '')
    
    if not all([ciphertext, password, salt, nonce, tag]):
        return jsonify({"error": "Missing decryption parameters"}), 400
        
    try:
        decrypted_text = decrypt_text_aes(ciphertext, password, salt, nonce, tag)
        return jsonify({"plaintext": decrypted_text})
    except Exception as e:
        return jsonify({"error": "Decryption failed. Please verify password or parameters."}), 400

@app.route('/api/aes/encrypt-file', methods=['POST'])
@require_auth
def api_aes_encrypt_file():
    if 'file' not in request.files or 'password' not in request.form:
        return jsonify({"error": "File and password are required"}), 400
        
    file = request.files['file']
    password = request.form['password']
    
    try:
        file_bytes = file.read()
        encrypted_data = encrypt_file_aes(file_bytes, password)
        
        # Return as a binary downloadable file attachment
        filename = f"{file.filename}.enc"
        return send_file(
            io.BytesIO(encrypted_data),
            mimetype="application/octet-stream",
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/aes/decrypt-file', methods=['POST'])
@require_auth
def api_aes_decrypt_file():
    if 'file' not in request.files or 'password' not in request.form:
        return jsonify({"error": "File and password are required"}), 400
        
    file = request.files['file']
    password = request.form['password']
    
    try:
        encrypted_bytes = file.read()
        decrypted_data = decrypt_file_aes(encrypted_bytes, password)
        
        # Reconstruct filename (remove .enc extension if present)
        orig_filename = file.filename
        if orig_filename.endswith('.enc'):
            orig_filename = orig_filename[:-4]
        else:
            orig_filename = f"decrypted_{orig_filename}"
            
        return send_file(
            io.BytesIO(decrypted_data),
            mimetype="application/octet-stream",
            as_attachment=True,
            download_name=orig_filename
        )
    except Exception as e:
        return jsonify({"error": "Decryption failed. Please verify password or file integrity."}), 400

# ----------------- Asymmetric RSA Endpoints -----------------

@app.route('/api/rsa/generate-keys', methods=['POST'])
@require_auth
def api_rsa_generate_keys():
    data = request.json or {}
    key_size = int(data.get('key_size', 2048))
    
    if key_size not in [1024, 2048, 4096]:
        return jsonify({"error": "Invalid key size. Must be 1024, 2048, or 4096."}), 400
        
    try:
        keys = generate_rsa_keypair(key_size)
        return jsonify(keys)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/rsa/encrypt-text', methods=['POST'])
@require_auth
def api_rsa_encrypt_text():
    data = request.json
    text = data.get('text', '')
    public_key = data.get('public_key', '')
    
    if not text or not public_key:
        return jsonify({"error": "Text and public key are required"}), 400
        
    try:
        ciphertext_hex = rsa_encrypt_text(text, public_key)
        return jsonify({"ciphertext": ciphertext_hex})
    except Exception as e:
        return jsonify({"error": f"Encryption failed: {str(e)}"}), 400

@app.route('/api/rsa/decrypt-text', methods=['POST'])
@require_auth
def api_rsa_decrypt_text():
    data = request.json
    ciphertext = data.get('ciphertext', '')
    private_key = data.get('private_key', '')
    
    if not ciphertext or not private_key:
        return jsonify({"error": "Ciphertext and private key are required"}), 400
        
    try:
        plaintext = rsa_decrypt_text(ciphertext, private_key)
        return jsonify({"plaintext": plaintext})
    except Exception as e:
        return jsonify({"error": "Decryption failed. Verify private key correctness."}), 400

# ----------------- RSA Digital Signature Center -----------------

@app.route('/api/signature/sign', methods=['POST'])
@require_auth
def api_rsa_sign():
    data = request.json
    text = data.get('text', '')
    private_key = data.get('private_key', '')
    
    if not text or not private_key:
        return jsonify({"error": "Text and private key are required"}), 400
        
    try:
        signature = rsa_sign_text(text, private_key)
        return jsonify({"signature": signature})
    except Exception as e:
        return jsonify({"error": f"Signing failed: {str(e)}"}), 400

@app.route('/api/signature/verify', methods=['POST'])
@require_auth
def api_rsa_verify():
    data = request.json
    text = data.get('text', '')
    signature = data.get('signature', '')
    public_key = data.get('public_key', '')
    
    if not text or not signature or not public_key:
        return jsonify({"error": "Text, signature, and public key are required"}), 400
        
    try:
        is_valid = rsa_verify_signature(text, signature, public_key)
        return jsonify({"valid": is_valid})
    except Exception as e:
        return jsonify({"valid": False, "error": str(e)}), 400

# ----------------- Hybrid File Encryption Endpoints -----------------

@app.route('/api/hybrid/encrypt-file', methods=['POST'])
@require_auth
def api_hybrid_encrypt_file():
    if 'file' not in request.files or 'public_key' not in request.form:
        return jsonify({"error": "File and public key are required"}), 400
        
    file = request.files['file']
    public_key_pem = request.form['public_key']
    
    try:
        file_bytes = file.read()
        
        # 1. Generate one-time symmetric AES key (32 bytes)
        aes_key = os.urandom(32)
        
        # 2. Encrypt the file data using the AES key
        aesgcm = AESGCM(aes_key)
        nonce = os.urandom(12)
        ciphertext = aesgcm.encrypt(nonce, file_bytes, None)
        
        # 3. Encrypt the symmetric AES key using the RSA public key
        encrypted_aes_key = rsa_encrypt_aes_key(aes_key, public_key_pem)
        
        # 4. Pack payload: [enc_key_len (4 bytes)] | [enc_key] | [nonce (12 bytes)] | [ciphertext]
        enc_key_len = len(encrypted_aes_key).to_bytes(4, byteorder='big')
        hybrid_payload = enc_key_len + encrypted_aes_key + nonce + ciphertext
        
        filename = f"{file.filename}.hybrid"
        return send_file(
            io.BytesIO(hybrid_payload),
            mimetype="application/octet-stream",
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        return jsonify({"error": f"Hybrid encryption failed: {str(e)}"}), 500

@app.route('/api/hybrid/decrypt-file', methods=['POST'])
@require_auth
def api_hybrid_decrypt_file():
    if 'file' not in request.files or 'private_key' not in request.form:
        return jsonify({"error": "File and private key are required"}), 400
        
    file = request.files['file']
    private_key_pem = request.form['private_key']
    
    try:
        payload = file.read()
        if len(payload) < 16:
            return jsonify({"error": "Invalid hybrid file payload"}), 400
            
        # 1. Unpack header
        enc_key_len = int.from_bytes(payload[:4], byteorder='big')
        
        if len(payload) < 4 + enc_key_len + 12:
            return jsonify({"error": "Malformed hybrid payload"}), 400
            
        encrypted_aes_key = payload[4:4+enc_key_len]
        nonce = payload[4+enc_key_len:4+enc_key_len+12]
        ciphertext = payload[4+enc_key_len+12:]
        
        # 2. Decrypt AES key with RSA private key
        aes_key = rsa_decrypt_aes_key(encrypted_aes_key, private_key_pem)
        
        # 3. Decrypt ciphertext with AES key
        aesgcm = AESGCM(aes_key)
        decrypted_bytes = aesgcm.decrypt(nonce, ciphertext, None)
        
        orig_filename = file.filename
        if orig_filename.endswith('.hybrid'):
            orig_filename = orig_filename[:-7]
        else:
            orig_filename = f"decrypted_{orig_filename}"
            
        return send_file(
            io.BytesIO(decrypted_bytes),
            mimetype="application/octet-stream",
            as_attachment=True,
            download_name=orig_filename
        )
    except Exception as e:
        return jsonify({"error": "Hybrid decryption failed. Verify private key or payload integrity."}), 400

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
