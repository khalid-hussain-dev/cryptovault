import React, { useState } from 'react';
import { Shield, Sparkles, BookOpen, AlertTriangle, Cpu } from 'lucide-react';

const AlgorithmExplorer = () => {
  const [selectedAlgo, setSelectedAlgo] = useState('aes');

  const algorithms = [
    {
      id: 'caesar',
      name: 'Caesar Cipher',
      type: 'Symmetric (Classical Shift)',
      security: 'Extremely Low',
      keyLength: '1 Key (0-25)',
      advantages: 'Very simple to understand, fast to compute manually.',
      limitations: 'Vulnerable to brute-force (only 25 possible keys) and frequency analysis.',
      desc: 'Named after Julius Caesar, who used it to communicate secretly with his generals. Every letter in the plaintext is shifted by a fixed number of positions down the alphabet.'
    },
    {
      id: 'multiplicative',
      name: 'Multiplicative Cipher',
      type: 'Symmetric (Classical)',
      security: 'Low',
      keyLength: '1 Key (Coprime to 26)',
      advantages: 'Slightly more complex than Caesar cipher.',
      limitations: 'Only 12 valid keys. Vulnerable to frequency analysis and modular brute-force.',
      desc: 'A shift cipher where plaintext letters are multiplied by a key modulo 26. The key must be coprime to 26 so a modular inverse exists for decryption.'
    },
    {
      id: 'affine',
      name: 'Affine Cipher',
      type: 'Symmetric (Classical Monoalphabetic)',
      security: 'Low',
      keyLength: '2 Keys (a, b) - a coprime to 26',
      advantages: 'Combines multiplicative and additive properties for 312 key possibilities.',
      limitations: 'Still vulnerable to letter frequency analysis and cipher-only attacks.',
      desc: 'A monoalphabetic substitution cipher. Plaintext characters are mapped to ciphertext via the equation E(x) = (ax + b) mod 26.'
    },
    {
      id: 'vigenere',
      name: 'Vigenère Cipher',
      type: 'Symmetric (Classical Polyalphabetic)',
      security: 'Moderate-Low',
      keyLength: 'Variable length keyword',
      advantages: 'Resistant to simple frequency analysis because letters map to different ciphertexts.',
      limitations: 'Vulnerable to Kasiski examination and index of coincidence attacks.',
      desc: 'A polyalphabetic cipher that uses a keyword to execute a series of different Caesar shifts throughout the text message.'
    },
    {
      id: 'railfence',
      name: 'Rail Fence Cipher',
      type: 'Symmetric (Classical Transposition)',
      security: 'Extremely Low',
      keyLength: 'Integer rails (depth >= 2)',
      advantages: 'Scrambles letter positions rather than substituting letters.',
      limitations: 'Extremely easy to solve manually. Frequency of letters remains identical to plaintext.',
      desc: 'A transposition cipher. Plaintext characters are written in a zig-zag pattern on imaginary rails, then read row-by-row to produce ciphertext.'
    },
    {
      id: 'aes',
      name: 'AES-256-GCM',
      type: 'Symmetric Block Cipher',
      security: 'Military Grade (Extremely High)',
      keyLength: '256-bit key',
      advantages: 'Industry standard, resistant to all known cryptanalysis, authenticated encryption (GCM) guarantees integrity.',
      limitations: 'Requires secure key exchange mechanism (symmetric key distribution problem).',
      desc: 'The Advanced Encryption Standard (AES) is a block cipher adopted by the US government. GCM (Galois/Counter Mode) adds authentication, guaranteeing that data has not been modified.'
    },
    {
      id: 'rsa',
      name: 'RSA Asymmetric',
      type: 'Asymmetric (Public Key)',
      security: 'High (Standard)',
      keyLength: '1024 to 4096-bit key',
      advantages: 'Solves the key distribution problem. Supports digital signatures.',
      limitations: 'Computationally heavy, slower than symmetric ciphers, requires large keys (2048+ bits).',
      desc: 'Invented by Rivest, Shamir, and Adleman in 1977. Based on the practical difficulty of factoring the product of two large prime numbers. Public key encrypts, private key decrypts.'
    }
  ];

  const activeAlgo = algorithms.find(a => a.id === selectedAlgo) || algorithms[0];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Comparison Grid Table */}
      <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10">
        <h3 className="font-semibold text-lg border-b border-[#E76F51]/10 pb-4 text-gradient">Cryptographic Characteristics</h3>
        
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E76F51]/15 text-[#A8ADB2]">
                <th className="py-3 px-4 font-semibold">Algorithm</th>
                <th className="py-3 px-4 font-semibold">Cipher Type</th>
                <th className="py-3 px-4 font-semibold">Key Length / Size</th>
                <th className="py-3 px-4 font-semibold">Security Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E76F51]/5 text-xs">
              {algorithms.map((algo) => (
                <tr 
                  key={algo.id}
                  onClick={() => setSelectedAlgo(algo.id)}
                  className={`hover:bg-[#171717] transition-all cursor-pointer ${
                    selectedAlgo === algo.id ? 'bg-[#E76F51]/5 text-[#F8F9FA]' : 'text-[#A8ADB2]'
                  }`}
                >
                  <td className="py-4 px-4 font-bold text-[#F8F9FA]">{algo.name}</td>
                  <td className="py-4 px-4 font-sans">{algo.type}</td>
                  <td className="py-4 px-4 font-mono">{algo.keyLength}</td>
                  <td className="py-4 px-4 font-mono font-bold">
                    <span className={`inline-block px-2 py-0.5 rounded ${
                      algo.security.includes('High') 
                        ? 'bg-[#2A9D8F]/10 text-[#2A9D8F]'
                        : algo.security.includes('Moderate')
                        ? 'bg-[#E9C46A]/10 text-[#E9C46A]'
                        : 'bg-[#D62828]/10 text-[#D62828]'
                    }`}>
                      {algo.security}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed view of selected algorithm */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Core details card */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-6">
          <div className="flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-[#E76F51]" />
            <h3 className="font-semibold text-xl text-[#F8F9FA]">{activeAlgo.name} Overview</h3>
          </div>
          
          <div className="space-y-4 text-sm text-[#A8ADB2] leading-relaxed">
            <p>{activeAlgo.desc}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <div className="p-4 bg-[#2A9D8F]/5 border border-[#2A9D8F]/20 rounded-xl space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#2A9D8F] uppercase tracking-wider">
                  <Sparkles className="h-4 w-4" />
                  Key Advantages
                </div>
                <p className="text-xs text-[#A8ADB2] font-sans">{activeAlgo.advantages}</p>
              </div>

              <div className="p-4 bg-[#D62828]/5 border border-[#D62828]/20 rounded-xl space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D62828] uppercase tracking-wider">
                  <AlertTriangle className="h-4 w-4" />
                  Key Vulnerabilities
                </div>
                <p className="text-xs text-[#A8ADB2] font-sans">{activeAlgo.limitations}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Academic reference sidebar */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-[#E76F51]/10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#E9C46A]">
              <Cpu className="h-5 w-5" />
              <h4 className="font-semibold text-[#F8F9FA]">Course Reference Notes</h4>
            </div>
            <p className="text-xs text-[#A8ADB2] leading-relaxed">
              This comparison provides key insights for your <strong>Cryptography and Network Security</strong> course. Ensure you differentiate substitution ciphers (Caesar, Vigenère) from transposition ciphers (Rail Fence).
            </p>
            <p className="text-xs text-[#A8ADB2] leading-relaxed">
              Symmetric architectures use the same key for encryption and decryption, requiring a secure key agreement. Asymmetric ciphers use separate public/private key pairs, resolving key exchange but introducing substantial computational cost.
            </p>
          </div>
          
          <div className="p-3 bg-[#E76F51]/10 rounded-xl border border-[#E76F51]/20 text-[10px] text-[#A8ADB2] text-center font-mono">
            SECURE ACADEMIC LAB STUDY MANUAL
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlgorithmExplorer;
