import requests as http_requests
import json
import time
from cryptography.hazmat.primitives.asymmetric.rsa import RSAPublicKey
from cryptography.hazmat.primitives.serialization import load_der_public_key
from cryptography import x509
import base64
import struct
from flask import request, jsonify
from functools import wraps

# Firebase project details
FIREBASE_PROJECT_ID = 'cryptovault-4f2de'
FIREBASE_CERT_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
FIREBASE_ISSUER = f'https://securetoken.google.com/{FIREBASE_PROJECT_ID}'

# Cache public keys to avoid repeated fetches
_cached_certs = {}
_certs_expiry = 0


def _get_firebase_public_keys():
    """Fetch and cache Firebase's public signing certificates."""
    global _cached_certs, _certs_expiry

    now = time.time()
    if _cached_certs and now < _certs_expiry:
        return _cached_certs

    try:
        response = http_requests.get(FIREBASE_CERT_URL, timeout=10)
        response.raise_for_status()
        _cached_certs = response.json()

        # Parse cache-control max-age header for TTL
        cache_control = response.headers.get('Cache-Control', '')
        max_age = 3600  # default 1 hour
        for part in cache_control.split(','):
            part = part.strip()
            if part.startswith('max-age='):
                try:
                    max_age = int(part.split('=')[1])
                except (ValueError, IndexError):
                    pass

        _certs_expiry = now + max_age
        return _cached_certs
    except Exception as e:
        raise Exception(f"Failed to fetch Firebase public certificates: {str(e)}")


def _b64_decode_padding(b64_str):
    """Add padding to base64 string if needed."""
    b64_str += '=' * (-len(b64_str) % 4)
    return base64.urlsafe_b64decode(b64_str)


def _verify_firebase_id_token(token: str) -> dict:
    """
    Manually verify a Firebase ID token using Google's public X.509 certificates.
    This approach requires no ADC, service account, or Firebase Admin SDK.
    """
    import jwt  # PyJWT is installed as a firebase-admin dependency

    # 1. Decode the header without verification to identify which cert to use
    try:
        unverified_header = jwt.get_unverified_header(token)
    except jwt.exceptions.DecodeError as e:
        raise Exception(f"Token decode error: {str(e)}")

    kid = unverified_header.get('kid')
    if not kid:
        raise Exception("Token header is missing 'kid' field.")

    # 2. Fetch the public certificates
    certs = _get_firebase_public_keys()
    if kid not in certs:
        raise Exception("Token 'kid' does not match any known Firebase certificate.")

    # 3. Load the matching X.509 certificate's public key
    cert_pem = certs[kid].encode('utf-8')
    cert = x509.load_pem_x509_certificate(cert_pem)
    public_key = cert.public_key()

    # 4. Verify and decode the JWT
    try:
        decoded = jwt.decode(
            token,
            public_key,
            algorithms=['RS256'],
            audience=FIREBASE_PROJECT_ID,
            issuer=FIREBASE_ISSUER,
            options={
                'verify_exp': True,
                'verify_iat': True,
                'verify_iss': True,
                'verify_aud': True,
            }
        )
    except jwt.ExpiredSignatureError:
        raise Exception("Token has expired. Please sign in again.")
    except jwt.InvalidAudienceError:
        raise Exception("Token audience does not match this project.")
    except jwt.InvalidIssuerError:
        raise Exception("Token issuer is invalid.")
    except jwt.InvalidTokenError as e:
        raise Exception(f"Token is invalid: {str(e)}")

    return decoded


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({"error": "Authorization token missing"}), 401

        parts = auth_header.split()
        if parts[0].lower() != 'bearer' or len(parts) < 2:
            return jsonify({"error": "Invalid authorization header format"}), 401

        token = parts[1]
        try:
            decoded_token = _verify_firebase_id_token(token)
            request.user = decoded_token
        except Exception as e:
            return jsonify({"error": f"Authentication failed: {str(e)}"}), 401

        return f(*args, **kwargs)
    return decorated
