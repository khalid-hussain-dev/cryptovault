import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Shield, Mail, Lock, AlertCircle } from 'lucide-react';

const Register = ({ onToggleView }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passphrases do not match.');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Store user metadata in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        createdAt: serverTimestamp(),
        role: 'standard_user'
      });
      
    } catch (err) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background visual circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#E76F51]/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#F4A261]/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Main card */}
      <div className="w-full max-w-md glass-panel p-8 rounded-2xl border border-[#E76F51]/20 shadow-2xl relative z-10 transition-all duration-500">
        
        {/* Logo and branding */}
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="CryptoVault logo" className="h-16 w-16 mb-4 object-contain animate-pulse" />
          <h1 className="text-3xl font-extrabold tracking-wider text-gradient font-sans">CRYPTOVAULT</h1>
          <p className="text-xs text-[#A8ADB2] uppercase tracking-widest mt-1">Deploy New Profile</p>
        </div>

        {/* Error / Info messages */}
        {error && (
          <div className="mb-5 flex items-center gap-2 px-4 py-3 rounded-lg bg-[#D62828]/10 border border-[#D62828]/30 text-[#D62828] text-xs">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-[#A8ADB2]/60" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-[#171717]/80 border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51] focus:ring-1 focus:ring-[#E76F51] transition-all font-sans"
                placeholder="client@vault.local"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider mb-1">Choose Passphrase</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-[#A8ADB2]/60" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-[#171717]/80 border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51] focus:ring-1 focus:ring-[#E76F51] transition-all font-sans"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider mb-1">Confirm Passphrase</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-[#A8ADB2]/60" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-[#171717]/80 border border-[#E76F51]/20 rounded-lg text-sm text-[#F8F9FA] focus:outline-none focus:border-[#E76F51] focus:ring-1 focus:ring-[#E76F51] transition-all font-sans"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-4 rounded-lg bg-gradient-to-r from-[#E76F51] to-[#F4A261] hover:opacity-90 font-semibold text-sm text-[#F8F9FA] shadow-lg shadow-[#E76F51]/20 hover:shadow-[#E76F51]/30 transition-all duration-300 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Registering Profile...' : 'Deploy Credentials'}
          </button>
        </form>

        {/* Login redirection */}
        <div className="mt-8 text-center text-xs text-[#A8ADB2]">
          Already have credentials?{' '}
          <button
            onClick={onToggleView}
            className="text-[#E76F51] hover:text-[#F4A261] font-bold transition-colors cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </div>

      {/* Footer socials */}
      <footer className="absolute bottom-4 left-0 right-0 text-center text-[11px] text-[#A8ADB2] z-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6">
        <span>&copy; {new Date().getFullYear()} CryptoVault. Created by Khalid Hussain.</span>
        <div className="flex gap-4">
          <a href="https://play.google.com/store/apps/developer?id=13+Dimensions+Studio" target="_blank" rel="noopener noreferrer" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">Play Store</a>
          <a href="https://www.linkedin.com/in/khalid-hussain-dev" target="_blank" rel="noopener noreferrer" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">LinkedIn</a>
          <a href="https://github.com/khalid-hussain-dev" target="_blank" rel="noopener noreferrer" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">GitHub</a>
          <a href="mailto:sheikhkhalidhussain1234@gmail.com" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">Email</a>
        </div>
      </footer>
    </div>
  );
};

export default Register;
