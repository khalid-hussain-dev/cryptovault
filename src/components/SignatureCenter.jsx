import React, { useState, useRef } from 'react';
import { signTextRsa, verifyTextRsa } from '../services/apiService';
import { 
  Key, 
  FileText, 
  Check, 
  Copy, 
  ShieldCheck, 
  AlertTriangle,
  FileSearch,
  Upload,
  Trash2
} from 'lucide-react';

const SignatureCenter = () => {
  const [subTab, setSubTab] = useState('hash'); // hash / sign / verify
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Hashing State
  const [hashInput, setHashInput] = useState('');
  const [hashFile, setHashFile] = useState(null);
  const [hashResult, setHashResult] = useState('');
  const [hashing, setHashing] = useState(false);
  const hashFileInputRef = useRef(null);

  // Signing State
  const [signInput, setSignInput] = useState('');
  const [signPrivateKey, setSignPrivateKey] = useState('');
  const [signResult, setSignResult] = useState('');
  const [signing, setSigning] = useState(false);

  // Verification State
  const [verifyInput, setVerifyInput] = useState('');
  const [verifySignature, setVerifySignature] = useState('');
  const [verifyPublicKey, setVerifyPublicKey] = useState('');
  const [verifyResult, setVerifyResult] = useState(null); // true / false / null
  const [verifying, setVerifying] = useState(false);

  const handleCopyHash = () => {
    navigator.clipboard.writeText(hashResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopySignature = () => {
    navigator.clipboard.writeText(signResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Browser-native client-side SHA-256
  const generateSHA256 = async (inputVal) => {
    try {
      const msgBuffer = new TextEncoder().encode(inputVal);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (err) {
      console.error(err);
      return '';
    }
  };

  const generateFileSHA256 = async (fileObj) => {
    try {
      const arrayBuffer = await fileObj.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (err) {
      console.error(err);
      return '';
    }
  };

  const handleHashExecute = async () => {
    setError('');
    setHashResult('');
    if (!hashInput && !hashFile) {
      setError('Please provide text input or upload a file to calculate hash.');
      return;
    }

    setHashing(true);
    try {
      if (hashFile) {
        const hash = await generateFileSHA256(hashFile);
        setHashResult(hash);
      } else {
        const hash = await generateSHA256(hashInput);
        setHashResult(hash);
      }
    } catch (err) {
      setError('Hash calculation failed.');
    } finally {
      setHashing(false);
    }
  };

  const handleSignExecute = async () => {
    setError('');
    setSignResult('');
    if (!signInput || !signPrivateKey) {
      setError('Text message and RSA Private Key are required for signing.');
      return;
    }

    setSigning(true);
    try {
      const res = await signTextRsa(signInput, signPrivateKey);
      setSignResult(res.signature);
    } catch (err) {
      setError(err.message || 'Signature generation failed.');
    } finally {
      setSigning(false);
    }
  };

  const handleVerifyExecute = async () => {
    setError('');
    setVerifyResult(null);
    if (!verifyInput || !verifySignature || !verifyPublicKey) {
      setError('Original message, signature, and RSA Public Key are required for verification.');
      return;
    }

    setVerifying(true);
    try {
      const res = await verifyTextRsa(verifyInput, verifySignature, verifyPublicKey);
      setVerifyResult(res.valid);
    } catch (err) {
      setError(err.message || 'Signature verification process encountered an error.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Tab Navigation */}
      <div className="flex border-b border-[#E76F51]/10">
        <button
          onClick={() => { setSubTab('hash'); setError(''); setSuccess(''); }}
          className={`py-3 px-6 text-sm font-semibold tracking-wider transition-all border-b-2 cursor-pointer ${
            subTab === 'hash'
              ? 'border-[#E76F51] text-[#E76F51]'
              : 'border-transparent text-[#A8ADB2] hover:text-[#F8F9FA]'
          }`}
        >
          SHA-256 HASH GENERATOR
        </button>
        <button
          onClick={() => { setSubTab('sign'); setError(''); setSuccess(''); }}
          className={`py-3 px-6 text-sm font-semibold tracking-wider transition-all border-b-2 cursor-pointer ${
            subTab === 'sign'
              ? 'border-[#E76F51] text-[#E76F51]'
              : 'border-transparent text-[#A8ADB2] hover:text-[#F8F9FA]'
          }`}
        >
          RSA DIGITAL SIGNATURE
        </button>
        <button
          onClick={() => { setSubTab('verify'); setError(''); setSuccess(''); }}
          className={`py-3 px-6 text-sm font-semibold tracking-wider transition-all border-b-2 cursor-pointer ${
            subTab === 'verify'
              ? 'border-[#E76F51] text-[#E76F51]'
              : 'border-transparent text-[#A8ADB2] hover:text-[#F8F9FA]'
          }`}
        >
          SIGNATURE VERIFICATION
        </button>
      </div>

      {/* Error notification */}
      {error && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-[#D62828]/10 border border-[#D62828]/30 rounded-xl text-[#D62828] text-xs">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Dynamic Tab Content */}
      {subTab === 'hash' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input side */}
          <div className="lg:col-span-6 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-4">
              <h4 className="font-semibold text-[#F8F9FA]">Payload Input</h4>
              
              {/* Text Input */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Text message</label>
                <textarea
                  value={hashInput}
                  onChange={(e) => { setHashInput(e.target.value); if (hashFile) setHashFile(null); }}
                  rows={4}
                  className="w-full px-4 py-3 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                  placeholder="Enter text payload to hash..."
                />
              </div>

              {/* Or divider */}
              <div className="flex items-center gap-4 text-xs text-[#A8ADB2]">
                <div className="flex-1 h-px bg-[#E76F51]/10"></div>
                OR
                <div className="flex-1 h-px bg-[#E76F51]/10"></div>
              </div>

              {/* File Dropzone */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">File selection</label>
                <input 
                  type="file" 
                  ref={hashFileInputRef}
                  onChange={(e) => { 
                    if (e.target.files.length > 0) {
                      setHashFile(e.target.files[0]);
                      setHashInput('');
                    }
                  }}
                  className="hidden" 
                />

                {!hashFile ? (
                  <div 
                    onClick={() => hashFileInputRef.current.click()}
                    className="border border-dashed border-[#E76F51]/20 hover:border-[#E76F51]/50 p-6 rounded-xl flex flex-col items-center justify-center cursor-pointer text-center hover:bg-[#E76F51]/5 transition-all"
                  >
                    <Upload className="h-6 w-6 text-[#E76F51] mb-2" />
                    <span className="text-xs text-[#F8F9FA] font-semibold underline">Select file for hash</span>
                    <span className="text-[10px] text-[#A8ADB2] mt-1">Calculates hash over raw file binary</span>
                  </div>
                ) : (
                  <div className="p-3 bg-[#2A9D8F]/10 rounded-xl border border-[#2A9D8F]/20 flex items-center justify-between text-left">
                    <div className="flex items-center gap-3 truncate">
                      <FileText className="h-5 w-5 text-[#2A9D8F]" />
                      <span className="text-xs font-semibold text-[#F8F9FA] truncate">{hashFile.name}</span>
                    </div>
                    <button
                      onClick={() => setHashFile(null)}
                      className="p-1 text-[#D62828] hover:bg-[#D62828]/10 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleHashExecute}
                disabled={hashing}
                className="w-full py-3 bg-gradient-to-r from-[#E76F51] to-[#F4A261] rounded-xl text-sm font-bold text-[#F8F9FA] tracking-wider hover:opacity-95 shadow-lg shadow-[#E76F51]/10 hover:shadow-[#E76F51]/25 transition-all duration-300 disabled:opacity-50 cursor-pointer"
              >
                {hashing ? 'Calculating SHA-256...' : 'GENERATE HASH'}
              </button>
            </div>
          </div>

          {/* Output side */}
          <div className="lg:col-span-6 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-4 h-full flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-[#F8F9FA]">SHA-256 Output Digest</h4>
                  {hashResult && (
                    <button
                      onClick={handleCopyHash}
                      className="p-2 rounded-lg bg-[#0D0D0D] border border-[#E76F51]/20 hover:border-[#E76F51]/50 text-[#A8ADB2] hover:text-[#F8F9FA] transition-all cursor-pointer"
                    >
                      {copied ? <Check className="h-4 w-4 text-[#2A9D8F]" /> : <Copy className="h-4 w-4" />}
                    </button>
                  )}
                </div>

                <div className="w-full min-h-[80px] p-4 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-sm text-[#F8F9FA] font-mono break-all flex items-center justify-center select-all">
                  {hashResult ? (
                    <span className="text-[#F8F9FA] font-bold text-center tracking-wider">{hashResult}</span>
                  ) : (
                    <span className="text-[#A8ADB2]/40 italic text-center">Output SHA-256 digest string will display here...</span>
                  )}
                </div>
              </div>

              <div className="p-4 bg-[#2A9D8F]/5 border border-[#2A9D8F]/20 rounded-xl flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-[#2A9D8F] shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-semibold text-[#2A9D8F] uppercase tracking-wider">Integrity Checking</h5>
                  <p className="text-[10px] text-[#A8ADB2] mt-1">
                    SHA-256 creates a unique 256-bit fixed-length signature for any input. Even a single character change in the file or text yields an entirely different hash, allowing file integrity validation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'sign' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Config Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-4">
              <h4 className="font-semibold text-[#F8F9FA] border-b border-[#E76F51]/10 pb-2 text-gradient">Signing Parameters</h4>
              
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">RSA Private Key (PEM)</label>
                <textarea
                  value={signPrivateKey}
                  onChange={(e) => setSignPrivateKey(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-[10px] text-[#F8F9FA] font-mono focus:outline-none focus:border-[#E76F51]"
                  placeholder="-----BEGIN PRIVATE KEY-----"
                />
              </div>

              <button
                onClick={handleSignExecute}
                disabled={signing}
                className="w-full py-3 bg-gradient-to-r from-[#E76F51] to-[#F4A261] rounded-xl text-sm font-bold text-[#F8F9FA] tracking-wider hover:opacity-95 shadow-lg shadow-[#E76F51]/10 hover:shadow-[#E76F51]/25 transition-all duration-300 disabled:opacity-50 cursor-pointer"
              >
                {signing ? 'Generating Signature...' : 'SIGN DOCUMENT'}
              </button>
            </div>
          </div>

          {/* Text and Output Panel */}
          <div className="lg:col-span-7 space-y-6">
            {/* Input message */}
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-3">
              <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Message to sign</label>
              <textarea
                value={signInput}
                onChange={(e) => setSignInput(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                placeholder="Enter the contract message or content you want to digitally sign..."
              />
            </div>

            {/* Signature output */}
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-3">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Generated Signature (Hex)</label>
                {signResult && (
                  <button
                    onClick={handleCopySignature}
                    className="p-2 rounded-lg bg-[#0D0D0D] border border-[#E76F51]/20 hover:border-[#E76F51]/50 text-[#A8ADB2] hover:text-[#F8F9FA] transition-all cursor-pointer"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#2A9D8F]" /> : <Copy className="h-4 w-4" />}
                  </button>
                )}
              </div>
              <div className="w-full min-h-[80px] p-3 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-xs text-[#F8F9FA] font-mono break-all select-all">
                {signResult || <span className="text-[#A8ADB2]/40 italic">Signature will display here after execution...</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'verify' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Public Key side */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-4">
              <h4 className="font-semibold text-[#F8F9FA] border-b border-[#E76F51]/10 pb-2 text-gradient">Verification Parameters</h4>
              
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">RSA Public Key (PEM)</label>
                <textarea
                  value={verifyPublicKey}
                  onChange={(e) => setVerifyPublicKey(e.target.value)}
                  rows={8}
                  className="w-full px-3 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-[10px] text-[#F8F9FA] font-mono focus:outline-none focus:border-[#E76F51]"
                  placeholder="-----BEGIN PUBLIC KEY-----"
                />
              </div>

              <button
                onClick={handleVerifyExecute}
                disabled={verifying}
                className="w-full py-3 bg-gradient-to-r from-[#E76F51] to-[#F4A261] rounded-xl text-sm font-bold text-[#F8F9FA] tracking-wider hover:opacity-95 shadow-lg shadow-[#E76F51]/10 hover:shadow-[#E76F51]/25 transition-all duration-300 disabled:opacity-50 cursor-pointer"
              >
                {verifying ? 'Verifying Signature...' : 'VERIFY SIGNATURE'}
              </button>
            </div>
          </div>

          {/* Message and Signature input side */}
          <div className="lg:col-span-7 space-y-6">
            {/* Input original message */}
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-3">
              <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Original Message</label>
              <textarea
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                placeholder="Enter original message to verify..."
              />
            </div>

            {/* Input signature */}
            <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-3">
              <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Signature to verify (Hex)</label>
              <textarea
                value={verifySignature}
                onChange={(e) => setVerifySignature(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-xs text-[#F8F9FA] font-mono focus:outline-none focus:border-[#E76F51]"
                placeholder="Paste signature hex..."
              />
            </div>

            {/* Verification result visual check */}
            {verifyResult !== null && (
              <div className={`p-4 rounded-xl border flex items-center gap-3 ${
                verifyResult === true
                  ? 'bg-[#2A9D8F]/10 border-[#2A9D8F]/40 text-[#2A9D8F]'
                  : 'bg-[#D62828]/10 border-[#D62828]/40 text-[#D62828]'
              }`}>
                {verifyResult === true ? (
                  <>
                    <ShieldCheck className="h-6 w-6" />
                    <div>
                      <p className="text-sm font-bold uppercase tracking-wider">Signature Valid</p>
                      <p className="text-xs text-[#A8ADB2] mt-0.5">Integrity & Authenticity confirmed. Message content matches signing credentials exactly.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-6 w-6 animate-bounce" />
                    <div>
                      <p className="text-sm font-bold uppercase tracking-wider">Signature Verification Failed</p>
                      <p className="text-xs text-[#A8ADB2] mt-0.5">Warning: Content may have been tampered with or signing key mismatch detected.</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SignatureCenter;
