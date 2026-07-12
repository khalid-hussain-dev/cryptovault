import React, { useState, useRef } from 'react';
import { 
  encryptAesFile, decryptAesFile,
  encryptHybridFile, decryptHybridFile
} from '../services/apiService';
import { 
  Upload, 
  File, 
  Trash2, 
  ShieldCheck, 
  RefreshCw, 
  AlertTriangle,
  Lock,
  Unlock,
  Key
} from 'lucide-react';

const FileVault = () => {
  const [cryptType, setCryptType] = useState('symmetric'); // symmetric / hybrid
  const [mode, setMode] = useState('encrypt'); // encrypt / decrypt
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [rsaKey, setRsaKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    setError('');
    setSuccess(false);
    const files = e.target.files;
    if (files.length > 0) {
      setFile(files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const handleRemoveFile = () => {
    setFile(null);
    setError('');
    setSuccess(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExecute = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!file) {
      setError('Please select or drop a file to process.');
      return;
    }

    if (cryptType === 'symmetric') {
      if (!password) {
        setError('A secure passphrase is required for symmetric protection.');
        return;
      }
    } else {
      if (!rsaKey) {
        setError(`A valid RSA ${mode === 'encrypt' ? 'Public' : 'Private'} Key PEM is required for hybrid protection.`);
        return;
      }
    }

    setLoading(true);
    try {
      let downloadedBlob;
      let outFilename = file.name;

      if (cryptType === 'symmetric') {
        if (mode === 'encrypt') {
          downloadedBlob = await encryptAesFile(file, password);
          outFilename = `${file.name}.enc`;
        } else {
          downloadedBlob = await decryptAesFile(file, password);
          if (file.name.endsWith('.enc')) {
            outFilename = file.name.slice(0, -4);
          } else {
            outFilename = `decrypted_${file.name}`;
          }
        }
      } else {
        // Hybrid
        if (mode === 'encrypt') {
          downloadedBlob = await encryptHybridFile(file, rsaKey);
          outFilename = `${file.name}.hybrid`;
        } else {
          downloadedBlob = await decryptHybridFile(file, rsaKey);
          if (file.name.endsWith('.hybrid')) {
            outFilename = file.name.slice(0, -7);
          } else {
            outFilename = `decrypted_${file.name}`;
          }
        }
      }

      // Trigger standard browser download
      const blobUrl = window.URL.createObjectURL(downloadedBlob);
      const downloadLink = document.createElement('a');
      downloadLink.href = blobUrl;
      downloadLink.download = outFilename;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      window.URL.revokeObjectURL(blobUrl);

      setSuccess(true);
      setFile(null);
      setPassword('');
      setRsaKey('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(err.message || 'File operation failed.');
    } finally {
      setLoading(false);
    }
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
      
      {/* Configuration column */}
      <div className="lg:col-span-5 space-y-6">
        <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-6">
          <h3 className="font-semibold text-lg border-b border-[#E76F51]/10 pb-3 text-gradient">Vault Security Settings</h3>
          
          {/* Mode Selector */}
          <div className="flex gap-2 p-1 bg-[#0D0D0D] rounded-xl border border-[#E76F51]/10">
            <button
              onClick={() => { setMode('encrypt'); setSuccess(false); setError(''); }}
              className={`flex-1 py-2 text-center rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                mode === 'encrypt'
                  ? 'bg-gradient-to-r from-[#E76F51] to-[#F4A261] text-[#F8F9FA] shadow'
                  : 'text-[#A8ADB2] hover:text-[#F8F9FA]'
              }`}
            >
              ENCRYPT FILE
            </button>
            <button
              onClick={() => { setMode('decrypt'); setSuccess(false); setError(''); }}
              className={`flex-1 py-2 text-center rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                mode === 'decrypt'
                  ? 'bg-gradient-to-r from-[#E76F51] to-[#F4A261] text-[#F8F9FA] shadow'
                  : 'text-[#A8ADB2] hover:text-[#F8F9FA]'
              }`}
            >
              DECRYPT FILE
            </button>
          </div>

          {/* Encryption Type Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Vault Mode</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => { setCryptType('symmetric'); setError(''); }}
                className={`py-3 px-4 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  cryptType === 'symmetric'
                    ? 'border-[#E76F51] bg-[#E76F51]/5 text-[#F8F9FA]'
                    : 'border-[#E76F51]/10 bg-transparent text-[#A8ADB2] hover:text-[#F8F9FA] hover:bg-[#E76F51]/5'
                }`}
              >
                <Lock className="h-4 w-4" />
                Symmetric AES
              </button>
              
              <button
                type="button"
                onClick={() => { setCryptType('hybrid'); setError(''); }}
                className={`py-3 px-4 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  cryptType === 'hybrid'
                    ? 'border-[#E76F51] bg-[#E76F51]/5 text-[#F8F9FA]'
                    : 'border-[#E76F51]/10 bg-transparent text-[#A8ADB2] hover:text-[#F8F9FA] hover:bg-[#E76F51]/5'
                }`}
              >
                <Key className="h-4 w-4" />
                Hybrid RSA+AES
              </button>
            </div>
          </div>

          {/* Configuration Fields */}
          <div className="space-y-4 pt-2 border-t border-[#E76F51]/5">
            {cryptType === 'symmetric' ? (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Passphrase</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                  placeholder="Enter vault passphrase"
                />
                <p className="text-[10px] text-[#A8ADB2]">Passphrase is used to derive a strong AES-256 key via PBKDF2 with a unique random salt.</p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">
                  RSA {mode === 'encrypt' ? 'Public Key (PEM)' : 'Private Key (PEM)'}
                </label>
                <textarea
                  value={rsaKey}
                  onChange={(e) => setRsaKey(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-[10px] text-[#F8F9FA] font-mono focus:outline-none focus:border-[#E76F51]"
                  placeholder={
                    mode === 'encrypt'
                      ? '-----BEGIN PUBLIC KEY-----\nPaste recipient public key...'
                      : '-----BEGIN PRIVATE KEY-----\nPaste decryption private key...'
                  }
                />
                <p className="text-[10px] text-[#A8ADB2]">
                  {mode === 'encrypt' 
                    ? 'A fresh random symmetric key is generated to encrypt the file. The key is wrapped by the RSA public key.'
                    : 'The encrypted symmetric key is unwrapped using the RSA private key, then used to decrypt the file data.'}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleExecute}
            disabled={loading || !file}
            className="w-full py-3.5 bg-gradient-to-r from-[#E76F51] to-[#F4A261] rounded-xl text-sm font-bold text-[#F8F9FA] tracking-wider hover:opacity-95 shadow-lg shadow-[#E76F51]/10 hover:shadow-[#E76F51]/25 transition-all duration-300 disabled:opacity-40 cursor-pointer"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                PROCESSING VAULT DATA...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                {mode === 'encrypt' ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                {mode === 'encrypt' ? 'ENCRYPT & DOWNLOAD' : 'DECRYPT & DOWNLOAD'}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Upload area column */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Error notification */}
        {error && (
          <div className="flex items-center gap-2.5 px-4 py-3 bg-[#D62828]/10 border border-[#D62828]/30 rounded-xl text-[#D62828] text-xs">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success notification */}
        {success && (
          <div className="flex items-center gap-2.5 px-4 py-3 bg-[#2A9D8F]/10 border border-[#2A9D8F]/30 rounded-xl text-[#2A9D8F] text-xs">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <span>File processing completed! Check your downloads folder for the output file.</span>
          </div>
        )}

        {/* Drag & Drop File Zone */}
        <div 
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`glass-panel rounded-2xl border-2 border-dashed p-10 flex flex-col items-center justify-center text-center transition-all ${
            file 
              ? 'border-[#2A9D8F]/40 bg-[#2A9D8F]/5' 
              : 'border-[#E76F51]/20 hover:border-[#E76F51]/50 bg-transparent'
          }`}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden" 
          />

          {!file ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#E76F51]/10 rounded-full border border-[#E76F51]/20 w-16 h-16 flex items-center justify-center mx-auto text-[#E76F51]">
                <Upload className="h-8 w-8" />
              </div>
              <div>
                <button 
                  type="button"
                  onClick={triggerFileSelect}
                  className="text-sm font-bold text-[#E76F51] hover:text-[#F4A261] underline cursor-pointer"
                >
                  Click to select file
                </button>
                <span className="text-sm text-[#A8ADB2]"> or drag & drop it here</span>
              </div>
              <p className="text-xs text-[#A8ADB2]">
                Supports any standard binary or text documents (Up to 32MB).
              </p>
            </div>
          ) : (
            <div className="space-y-4 w-full max-w-md">
              <div className="p-4 bg-[#2A9D8F]/10 rounded-xl border border-[#2A9D8F]/20 flex items-center justify-between text-left">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2.5 bg-[#2A9D8F]/10 rounded-lg text-[#2A9D8F]">
                    <File className="h-6 w-6" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-semibold text-[#F8F9FA] truncate">{file.name}</p>
                    <p className="text-xs text-[#A8ADB2] font-mono">{formatBytes(file.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="p-2 text-[#D62828] hover:bg-[#D62828]/10 rounded-lg transition-colors cursor-pointer"
                  title="Remove selected file"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-[#2A9D8F] font-semibold bg-[#2A9D8F]/10 border border-[#2A9D8F]/20 py-2 rounded-lg">
                <ShieldCheck className="h-4 w-4" />
                FILE LOADED SECURELY IN CACHE
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileVault;
