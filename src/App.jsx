import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { RefreshCw } from 'lucide-react';

// Components
import Layout from './components/Layout';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import TextEncryption from './components/TextEncryption';
import FileVault from './components/FileVault';
import SignatureCenter from './components/SignatureCenter';
import CryptoVisualizer from './components/CryptoVisualizer';
import AlgorithmExplorer from './components/AlgorithmExplorer';

const App = () => {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authView, setAuthView] = useState('login'); // login / register
  
  // Navigation State
  const [currentTab, setCurrentTab] = useState('dashboard');
  
  // Shared state for the visualizer
  const [visualizerData, setVisualizerData] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0D0D0D] flex flex-col items-center justify-center text-[#F8F9FA] gap-4 font-sans">
        <RefreshCw className="h-10 w-10 text-[#E76F51] animate-spin" />
        <p className="text-xs text-[#A8ADB2] uppercase tracking-widest font-semibold">Initiating Secure Handshake...</p>
      </div>
    );
  }

  // Auth Guard
  if (!user) {
    return authView === 'login' 
      ? <Login onToggleView={() => setAuthView('register')} />
      : <Register onToggleView={() => setAuthView('login')} />;
  }

  // Authenticated Dashboard Layout Routing
  return (
    <Layout currentTab={currentTab} setCurrentTab={setCurrentTab}>
      {currentTab === 'dashboard' && (
        <Dashboard setCurrentTab={setCurrentTab} />
      )}
      {currentTab === 'text' && (
        <TextEncryption 
          setVisualizerData={setVisualizerData} 
          setCurrentTab={setCurrentTab} 
        />
      )}
      {currentTab === 'file' && (
        <FileVault />
      )}
      {currentTab === 'signature' && (
        <SignatureCenter />
      )}
      {currentTab === 'visualizer' && (
        <CryptoVisualizer visualizerData={visualizerData} />
      )}
      {currentTab === 'explorer' && (
        <AlgorithmExplorer />
      )}
    </Layout>
  );
};

export default App;
