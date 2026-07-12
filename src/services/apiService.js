import { auth, db } from '../firebase';
import {
  collection, addDoc, serverTimestamp,
  doc, setDoc, increment, getDoc
} from 'firebase/firestore';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const getAuthHeaders = async () => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  const token = await user.getIdToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// STAT COUNTER KEYS
// Each key maps to a field inside users/{uid}/stats document in Firestore.
// ─────────────────────────────────────────────────────────────────────────────
const STAT_KEYS = {
  FILES_PROTECTED:       'filesProtected',
  SIGNATURES_GENERATED:  'signaturesGenerated',
  AUDIT_OPERATIONS:      'auditOperations',
};

/**
 * Atomically increment one or more stat counters in Firestore.
 * Uses setDoc with merge:true so the document is created if it doesn't exist.
 * @param {Object} increments  e.g. { filesProtected: 1, auditOperations: 1 }
 */
const updateStats = async (increments) => {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const statsRef = doc(db, 'users', user.uid, 'stats', 'counters');
    const updates = {};
    for (const [key, val] of Object.entries(increments)) {
      updates[key] = increment(val);
    }
    await setDoc(statsRef, updates, { merge: true });
  } catch (err) {
    console.error('Error updating stats in Firestore:', err);
  }
};

/**
 * Write an activity log entry to Firestore AND bump the auditOperations counter.
 */
export const logActivity = async (action, details) => {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await Promise.all([
      addDoc(collection(db, 'activities'), {
        uid: user.uid,
        email: user.email,
        action,
        details,
        timestamp: serverTimestamp()
      }),
      updateStats({ [STAT_KEYS.AUDIT_OPERATIONS]: 1 })
    ]);
  } catch (error) {
    console.error('Error logging activity in Firestore:', error);
  }
};

/**
 * Fetch the current stats document for the logged-in user.
 * Returns { filesProtected, signaturesGenerated, auditOperations } or defaults.
 */
export const getUserStats = async () => {
  const user = auth.currentUser;
  if (!user) return { filesProtected: 0, signaturesGenerated: 0, auditOperations: 0 };
  try {
    const statsRef = doc(db, 'users', user.uid, 'stats', 'counters');
    const snap = await getDoc(statsRef);
    if (snap.exists()) {
      return {
        filesProtected:      snap.data().filesProtected      || 0,
        signaturesGenerated: snap.data().signaturesGenerated  || 0,
        auditOperations:     snap.data().auditOperations      || 0,
      };
    }
  } catch (err) {
    console.error('Error fetching user stats:', err);
  }
  return { filesProtected: 0, signaturesGenerated: 0, auditOperations: 0 };
};

// ─────────────────────────────────────────────────────────────────────────────
// Classical Ciphers API
// ─────────────────────────────────────────────────────────────────────────────
export const encryptClassical = async (text, algorithm, params) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/classical/encrypt`, {
    method: 'POST', headers,
    body: JSON.stringify({ text, algorithm, ...params })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Encryption failed');
  await logActivity('Classical Encryption', `Encrypted text using ${algorithm} cipher.`);
  return data;
};

export const decryptClassical = async (text, algorithm, params) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/classical/decrypt`, {
    method: 'POST', headers,
    body: JSON.stringify({ text, algorithm, ...params })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Decryption failed');
  await logActivity('Classical Decryption', `Decrypted text using ${algorithm} cipher.`);
  return data;
};

// ─────────────────────────────────────────────────────────────────────────────
// Symmetric AES API
// ─────────────────────────────────────────────────────────────────────────────
export const encryptAesText = async (text, password) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/aes/encrypt-text`, {
    method: 'POST', headers,
    body: JSON.stringify({ text, password })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'AES Text Encryption failed');
  await logActivity('AES Text Encryption', 'Encrypted text using AES-256-GCM.');
  return data;
};

export const decryptAesText = async (ciphertext, password, salt, nonce, tag) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/aes/decrypt-text`, {
    method: 'POST', headers,
    body: JSON.stringify({ ciphertext, password, salt, nonce, tag })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'AES Text Decryption failed');
  await logActivity('AES Text Decryption', 'Decrypted text using AES-256-GCM.');
  return data;
};

export const encryptAesFile = async (file, password) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  const token = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('password', password);
  const response = await fetch(`${API_BASE_URL}/aes/encrypt-file`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'AES File Encryption failed');
  }
  // Log activity AND increment filesProtected counter
  await Promise.all([
    logActivity('AES File Encryption', `Encrypted file: ${file.name}`),
    updateStats({ [STAT_KEYS.FILES_PROTECTED]: 1 })
  ]);
  return await response.blob();
};

export const decryptAesFile = async (file, password) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  const token = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('password', password);
  const response = await fetch(`${API_BASE_URL}/aes/decrypt-file`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'AES File Decryption failed');
  }
  await logActivity('AES File Decryption', `Decrypted file: ${file.name}`);
  return await response.blob();
};

// ─────────────────────────────────────────────────────────────────────────────
// Asymmetric RSA API
// ─────────────────────────────────────────────────────────────────────────────
export const generateRsaKeys = async (keySize = 2048) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/rsa/generate-keys`, {
    method: 'POST', headers,
    body: JSON.stringify({ key_size: keySize })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'RSA Keypair Generation failed');
  await logActivity('RSA Key Generation', `Generated ${keySize}-bit RSA keypair.`);
  return data;
};

export const encryptRsaText = async (text, publicKey) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/rsa/encrypt-text`, {
    method: 'POST', headers,
    body: JSON.stringify({ text, public_key: publicKey })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'RSA Text Encryption failed');
  await logActivity('RSA Text Encryption', 'Encrypted text using RSA public key.');
  return data;
};

export const decryptRsaText = async (ciphertext, privateKey) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/rsa/decrypt-text`, {
    method: 'POST', headers,
    body: JSON.stringify({ ciphertext, private_key: privateKey })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'RSA Text Decryption failed');
  await logActivity('RSA Text Decryption', 'Decrypted text using RSA private key.');
  return data;
};

// ─────────────────────────────────────────────────────────────────────────────
// Digital Signature Center API
// ─────────────────────────────────────────────────────────────────────────────
export const signTextRsa = async (text, privateKey) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/signature/sign`, {
    method: 'POST', headers,
    body: JSON.stringify({ text, private_key: privateKey })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'RSA Signing failed');
  // Log activity AND increment signaturesGenerated counter
  await Promise.all([
    logActivity('Signature Generation', 'Signed text using RSA private key.'),
    updateStats({ [STAT_KEYS.SIGNATURES_GENERATED]: 1 })
  ]);
  return data;
};

export const verifyTextRsa = async (text, signature, publicKey) => {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}/signature/verify`, {
    method: 'POST', headers,
    body: JSON.stringify({ text, signature, public_key: publicKey })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'RSA Signature Verification failed');
  await logActivity('Signature Verification', `Verified signature — Valid: ${data.valid}`);
  return data;
};

// ─────────────────────────────────────────────────────────────────────────────
// Hybrid Encryption API
// ─────────────────────────────────────────────────────────────────────────────
export const encryptHybridFile = async (file, publicKey) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  const token = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('public_key', publicKey);
  const response = await fetch(`${API_BASE_URL}/hybrid/encrypt-file`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || 'Hybrid File Encryption failed');
  }
  await Promise.all([
    logActivity('Hybrid File Encryption', `Encrypted file (hybrid): ${file.name}`),
    updateStats({ [STAT_KEYS.FILES_PROTECTED]: 1 })
  ]);
  return await response.blob();
};

export const decryptHybridFile = async (file, privateKey) => {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  const token = await user.getIdToken();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('private_key', privateKey);
  const response = await fetch(`${API_BASE_URL}/hybrid/decrypt-file`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Hybrid File Decryption failed');
  }
  await logActivity('Hybrid File Decryption', `Decrypted file (hybrid): ${file.name}`);
  return await response.blob();
};
