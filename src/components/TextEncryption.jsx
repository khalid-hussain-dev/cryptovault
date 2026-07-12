import React, { useState } from 'react';
import { 
  encryptClassical, decryptClassical,
  encryptAesText, decryptAesText,
  generateRsaKeys, encryptRsaText, decryptRsaText
} from '../services/apiService';
import { 
  Copy, 
  Check, 
  RefreshCw, 
  Eye, 
  ShieldCheck, 
  HelpCircle,
  AlertTriangle
} from 'lucide-react';

const TextEncryption = ({ setVisualizerData, setCurrentTab }) => {
  const [algorithm, setAlgorithm] = useState('caesar');
  const [mode, setMode] = useState('encrypt'); // encrypt / decrypt
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // Classical Configs
  const [shift, setShift] = useState(3);
  const [multKey, setMultKey] = useState(5);
  const [affineA, setAffineA] = useState(5);
  const [affineB, setAffineB] = useState(8);
  const [vigKey, setVigKey] = useState('CIPHER');
  const [rails, setRails] = useState(3);
  const [cipherSteps, setCipherSteps] = useState(null);

  // Symmetric AES Configs
  const [aesPassphrase, setAesPassphrase] = useState('');
  const [aesSalt, setAesSalt] = useState('');
  const [aesNonce, setAesNonce] = useState('');
  const [aesTag, setAesTag] = useState('');

  // Asymmetric RSA Configs
  const [rsaPublicKey, setRsaPublicKey] = useState('');
  const [rsaPrivateKey, setRsaPrivateKey] = useState('');
  const [keyGenLoading, setKeyGenLoading] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenRsaKeys = async () => {
    setKeyGenLoading(true);
    setError('');
    try {
      const keys = await generateRsaKeys(2048);
      setRsaPublicKey(keys.public_key);
      setRsaPrivateKey(keys.private_key);
    } catch (err) {
      setError(err.message);
    } finally {
      setKeyGenLoading(false);
    }
  };

  const handleSendToVisualizer = () => {
    if (!cipherSteps || !input) return;
    setVisualizerData({
      algorithm,
      mode,
      inputText: input,
      outputText: output,
      steps: cipherSteps
    });
    setCurrentTab('visualizer');
  };

  const handleExecute = async () => {
    setError('');
    setOutput('');
    setCipherSteps(null);
    if (!input) {
      setError('Please provide text input.');
      return;
    }

    setLoading(true);
    try {
      if (['caesar', 'additive', 'multiplicative', 'affine', 'vigenere', 'railfence'].includes(algorithm)) {
        let params = {};
        if (algorithm === 'caesar' || algorithm === 'additive') params = { shift: parseInt(shift) };
        else if (algorithm === 'multiplicative') params = { key: parseInt(multKey) };
        else if (algorithm === 'affine') params = { a: parseInt(affineA), b: parseInt(affineB) };
        else if (algorithm === 'vigenere') {
          if (!vigKey.match(/^[a-zA-Z]+$/)) throw new Error('Vigenère key must contain only alphabetic characters.');
          params = { key: vigKey };
        }
        else if (algorithm === 'railfence') params = { rails: parseInt(rails) };

        const res = mode === 'encrypt' 
          ? await encryptClassical(input, algorithm === 'additive' ? 'caesar' : algorithm, params)
          : await decryptClassical(input, algorithm === 'additive' ? 'caesar' : algorithm, params);
        
        setOutput(res.result);
        setCipherSteps(res.steps);
      }
      else if (algorithm === 'aes') {
        if (mode === 'encrypt') {
          if (!aesPassphrase) throw new Error('Passphrase is required for AES encryption.');
          const res = await encryptAesText(input, aesPassphrase);
          setOutput(res.ciphertext);
          setAesSalt(res.salt);
          setAesNonce(res.nonce);
          setAesTag(res.tag);
        } else {
          if (!aesPassphrase || !aesSalt || !aesNonce || !aesTag) {
            throw new Error('All parameters (Passphrase, Salt, Nonce, Tag, Ciphertext) are required for AES decryption.');
          }
          const res = await decryptAesText(input, aesPassphrase, aesSalt, aesNonce, aesTag);
          setOutput(res.plaintext);
        }
      }
      else if (algorithm === 'rsa') {
        if (mode === 'encrypt') {
          if (!rsaPublicKey) throw new Error('Public key is required for RSA encryption.');
          const res = await encryptRsaText(input, rsaPublicKey);
          setOutput(res.ciphertext);
        } else {
          if (!rsaPrivateKey) throw new Error('Private key is required for RSA decryption.');
          const res = await decryptRsaText(input, rsaPrivateKey);
          setOutput(res.plaintext);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const coprimes = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
      
      {/* Configuration Side panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-6">
          <h3 className="font-semibold text-lg border-b border-[#E76F51]/10 pb-3 text-gradient">Crypto Settings</h3>
          
          {/* Mode Selector */}
          <div className="flex gap-2 p-1 bg-[#0D0D0D] rounded-xl border border-[#E76F51]/10">
            <button
              onClick={() => { setMode('encrypt'); setOutput(''); }}
              className={`flex-1 py-2 text-center rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                mode === 'encrypt'
                  ? 'bg-gradient-to-r from-[#E76F51] to-[#F4A261] text-[#F8F9FA] shadow'
                  : 'text-[#A8ADB2] hover:text-[#F8F9FA]'
              }`}
            >
              ENCRYPT MODE
            </button>
            <button
              onClick={() => { setMode('decrypt'); setOutput(''); }}
              className={`flex-1 py-2 text-center rounded-lg text-xs font-semibold tracking-wider transition-all cursor-pointer ${
                mode === 'decrypt'
                  ? 'bg-gradient-to-r from-[#E76F51] to-[#F4A261] text-[#F8F9FA] shadow'
                  : 'text-[#A8ADB2] hover:text-[#F8F9FA]'
              }`}
            >
              DECRYPT MODE
            </button>
          </div>

          {/* Algorithm Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Algorithm</label>
            <select
              value={algorithm}
              onChange={(e) => { setAlgorithm(e.target.value); setError(''); setOutput(''); setCipherSteps(null); }}
              className="w-full px-4 py-2.5 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51] cursor-pointer"
            >
              <optgroup label="Classical Ciphers" className="bg-[#171717] text-[#F8F9FA]">
                <option value="caesar">Caesar Cipher</option>
                <option value="additive">Additive Cipher</option>
                <option value="multiplicative">Multiplicative Cipher</option>
                <option value="affine">Affine Cipher</option>
                <option value="vigenere">Vigenère Cipher</option>
                <option value="railfence">Rail Fence Cipher</option>
              </optgroup>
              <optgroup label="Modern Cryptography" className="bg-[#171717] text-[#F8F9FA]">
                <option value="aes">AES-256-GCM (Symmetric)</option>
                <option value="rsa">RSA (Asymmetric)</option>
              </optgroup>
            </select>
          </div>

          {/* Dynamic Configuration Fields */}
          <div className="space-y-4 pt-2 border-t border-[#E76F51]/5">
            {/* Caesar & Additive */}
            {(algorithm === 'caesar' || algorithm === 'additive') && (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Shift (0-25)</label>
                  <span className="text-xs font-mono font-bold text-[#E76F51]">{shift}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  value={shift}
                  onChange={(e) => setShift(parseInt(e.target.value))}
                  className="w-full accent-[#E76F51] bg-[#0D0D0D] h-2 rounded-lg cursor-pointer"
                />
              </div>
            )}

            {/* Multiplicative */}
            {algorithm === 'multiplicative' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Key (Coprime to 26)</label>
                <select
                  value={multKey}
                  onChange={(e) => setMultKey(parseInt(e.target.value))}
                  className="w-full px-4 py-2.5 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                >
                  {coprimes.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
                <p className="text-[10px] text-[#A8ADB2]">Only numbers coprime to 26 have a modular inverse and are valid multiplicative keys.</p>
              </div>
            )}

            {/* Affine */}
            {algorithm === 'affine' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Key A (Coprime)</label>
                  <select
                    value={affineA}
                    onChange={(e) => setAffineA(parseInt(e.target.value))}
                    className="w-full px-4 py-2.5 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                  >
                    {coprimes.map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Key B (Shift)</label>
                  <input
                    type="number"
                    min="0"
                    max="25"
                    value={affineB}
                    onChange={(e) => setAffineB(parseInt(e.target.value))}
                    className="w-full px-4 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                  />
                </div>
              </div>
            )}

            {/* Vigenere */}
            {algorithm === 'vigenere' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Keyword</label>
                <input
                  type="text"
                  value={vigKey}
                  onChange={(e) => setVigKey(e.target.value.replace(/[^a-zA-Z]/g, ''))}
                  className="w-full px-4 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51] font-mono"
                  placeholder="SECRET"
                />
              </div>
            )}

            {/* Rail Fence */}
            {algorithm === 'railfence' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Rails (Depth)</label>
                <input
                  type="number"
                  min="2"
                  max="15"
                  value={rails}
                  onChange={(e) => setRails(Math.max(2, parseInt(e.target.value) || 2))}
                  className="w-full px-4 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                />
              </div>
            )}

            {/* AES-256-GCM */}
            {algorithm === 'aes' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">Passphrase</label>
                  <input
                    type="password"
                    value={aesPassphrase}
                    onChange={(e) => setAesPassphrase(e.target.value)}
                    className="w-full px-4 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51]"
                    placeholder="Shared secret key passphrase"
                  />
                </div>
                {mode === 'decrypt' && (
                  <div className="space-y-3 pt-2 border-t border-[#E76F51]/5">
                    <p className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Metadata Parameters</p>
                    <div className="space-y-2">
                      <label className="block text-[10px] text-[#A8ADB2]">Salt (Hex)</label>
                      <input
                        type="text"
                        value={aesSalt}
                        onChange={(e) => setAesSalt(e.target.value)}
                        className="w-full px-3 py-1 bg-[#0D0D0D] border border-[#E76F51]/10 rounded text-xs text-[#F8F9FA] font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[10px] text-[#A8ADB2]">Nonce (Hex)</label>
                      <input
                        type="text"
                        value={aesNonce}
                        onChange={(e) => setAesNonce(e.target.value)}
                        className="w-full px-3 py-1 bg-[#0D0D0D] border border-[#E76F51]/10 rounded text-xs text-[#F8F9FA] font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[10px] text-[#A8ADB2]">Tag (Hex)</label>
                      <input
                        type="text"
                        value={aesTag}
                        onChange={(e) => setAesTag(e.target.value)}
                        className="w-full px-3 py-1 bg-[#0D0D0D] border border-[#E76F51]/10 rounded text-xs text-[#F8F9FA] font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* RSA */}
            {algorithm === 'rsa' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-semibold text-[#A8ADB2] uppercase tracking-wider">Keys Management</span>
                  <button
                    onClick={handleGenRsaKeys}
                    disabled={keyGenLoading}
                    className="text-[10px] bg-[#E76F51]/10 hover:bg-[#E76F51]/20 text-[#E76F51] border border-[#E76F51]/20 px-2 py-1 rounded flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {keyGenLoading ? <RefreshCw className="h-3 w-3 animate-spin" /> : 'Generate New'}
                  </button>
                </div>
                
                {mode === 'encrypt' ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#A8ADB2]">Public Key (PEM)</label>
                    <textarea
                      value={rsaPublicKey}
                      onChange={(e) => setRsaPublicKey(e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-[10px] text-[#F8F9FA] font-mono focus:outline-none"
                      placeholder="-----BEGIN PUBLIC KEY-----"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#A8ADB2]">Private Key (PEM)</label>
                    <textarea
                      value={rsaPrivateKey}
                      onChange={(e) => setRsaPrivateKey(e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 bg-[#0D0D0D] border border-[#E76F51]/20 rounded-lg text-[10px] text-[#F8F9FA] font-mono focus:outline-none"
                      placeholder="-----BEGIN PRIVATE KEY-----"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={handleExecute}
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#E76F51] to-[#F4A261] rounded-xl text-sm font-bold text-[#F8F9FA] tracking-wider hover:opacity-95 shadow-lg shadow-[#E76F51]/10 hover:shadow-[#E76F51]/25 transition-all duration-300 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Processing cipher...' : `EXECUTE ${mode.toUpperCase()}`}
          </button>
        </div>
      </div>

      {/* Inputs and Output Area */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Error notification */}
        {error && (
          <div className="flex items-center gap-2.5 px-4 py-3 bg-[#D62828]/10 border border-[#D62828]/30 rounded-xl text-[#D62828] text-xs">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Input box */}
        <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-3">
          <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">
            {mode === 'encrypt' ? 'Plaintext Input' : 'Ciphertext Input'}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={5}
            className="w-full px-4 py-3 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51] transition-colors"
            placeholder={
              mode === 'encrypt' 
                ? 'Enter original text message here to encrypt...'
                : 'Enter encrypted cipher string here to decrypt...'
            }
          />
        </div>

        {/* Output box */}
        <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-4">
          <div className="flex justify-between items-center">
            <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">
              Output result
            </label>
            <div className="flex gap-2">
              {/* Copy button */}
              {output && (
                <button
                  onClick={handleCopy}
                  className="p-2 rounded-lg bg-[#0D0D0D] border border-[#E76F51]/20 hover:border-[#E76F51]/50 text-[#A8ADB2] hover:text-[#F8F9FA] transition-all cursor-pointer"
                  title="Copy output"
                >
                  {copied ? <Check className="h-4 w-4 text-[#2A9D8F]" /> : <Copy className="h-4 w-4" />}
                </button>
              )}
              {/* Send to Visualizer button */}
              {['caesar', 'additive', 'multiplicative', 'affine', 'vigenere', 'railfence'].includes(algorithm) && cipherSteps && (
                <button
                  onClick={handleSendToVisualizer}
                  className="px-3 py-1.5 rounded-lg bg-[#E76F51]/10 border border-[#E76F51]/30 hover:border-[#E76F51] text-[#E76F51] hover:text-[#F8F9FA] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  Visualize Steps
                </button>
              )}
            </div>
          </div>
          
          <div className="w-full min-h-[120px] px-4 py-3 bg-[#0D0D0D] border border-[#E76F51]/15 rounded-xl text-sm text-[#F8F9FA] font-mono break-all whitespace-pre-wrap select-all">
            {output || (
              <span className="text-[#A8ADB2]/40 italic">Result output will display here after execution...</span>
            )}
          </div>

          {/* Dynamic AES outputs metadata */}
          {algorithm === 'aes' && mode === 'encrypt' && output && (
            <div className="pt-4 border-t border-[#E76F51]/10 grid grid-cols-3 gap-4 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Salt</span>
                <div className="px-2.5 py-1 bg-[#0D0D0D] rounded border border-[#E76F51]/10 overflow-x-auto text-[10px]">{aesSalt}</div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Nonce</span>
                <div className="px-2.5 py-1 bg-[#0D0D0D] rounded border border-[#E76F51]/10 overflow-x-auto text-[10px]">{aesNonce}</div>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-[#A8ADB2] uppercase font-bold tracking-wider">Tag</span>
                <div className="px-2.5 py-1 bg-[#0D0D0D] rounded border border-[#E76F51]/10 overflow-x-auto text-[10px]">{aesTag}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TextEncryption;
