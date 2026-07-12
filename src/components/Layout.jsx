import React from 'react';
import { auth } from '../firebase';
import { 
  ShieldAlert, 
  LayoutDashboard, 
  Type, 
  FolderLock, 
  PenTool, 
  Eye, 
  HelpCircle, 
  LogOut,
  ChevronRight
} from 'lucide-react';

const Layout = ({ currentTab, setCurrentTab, children }) => {
  const handleLogout = () => {
    auth.signOut();
  };

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'text', name: 'Text Studio', icon: Type },
    { id: 'file', name: 'File Vault', icon: FolderLock },
    { id: 'signature', name: 'Signature Center', icon: PenTool },
    { id: 'visualizer', name: 'Crypto Visualizer', icon: Eye },
    { id: 'explorer', name: 'Algorithm Explorer', icon: HelpCircle },
  ];

  return (
    <div className="flex min-h-screen bg-[#0D0D0D] text-[#F8F9FA] overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#E76F51]/20 bg-[#171717]/80 backdrop-blur-md flex flex-col justify-between p-6 z-20 shrink-0">
        <div>
          {/* Logo & Header */}
          <div className="flex items-center gap-3 mb-10 pb-6 border-b border-[#E76F51]/10">
            <img src="/logo.png" alt="CryptoVault Logo" className="h-10 w-10 object-contain" />
            <div>
              <h1 className="text-xl font-bold font-sans tracking-wider text-gradient">CRYPTOVAULT</h1>
              <p className="text-[10px] text-[#A8ADB2] uppercase tracking-widest">Secure Ledger</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm transition-all duration-300 group ${
                    isActive 
                      ? 'bg-[#E76F51] text-[#F8F9FA] shadow-lg shadow-[#E76F51]/25 border border-[#F4A261]/30 font-medium'
                      : 'text-[#A8ADB2] hover:text-[#F8F9FA] hover:bg-[#E76F51]/10 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`h-5 w-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="h-4 w-4" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User / Logout */}
        <div className="pt-6 border-t border-[#E76F51]/10">
          <div className="flex items-center justify-between mb-4">
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-[#F8F9FA] truncate">{auth.currentUser?.email}</p>
              <p className="text-[10px] text-[#2A9D8F] font-mono">CLIENT_SECURE_MODE</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#D62828]/30 text-[#D62828] hover:bg-[#D62828]/10 hover:border-[#D62828] text-sm transition-all duration-300 font-medium cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto relative bg-[#0D0D0D]">
        {/* Subtle top banner/watermark */}
        <div className="absolute top-0 right-0 p-8 pointer-events-none opacity-[0.03]">
          <img src="/logo.png" alt="watermark" className="w-80 h-80 object-contain" />
        </div>

        {/* Header */}
        <header className="h-16 border-b border-[#E76F51]/10 bg-[#171717]/40 backdrop-blur-sm flex items-center justify-between px-8 z-10 shrink-0">
          <h2 className="text-lg font-semibold tracking-wide capitalize text-gradient">
            {navItems.find(n => n.id === currentTab)?.name || currentTab}
          </h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2A9D8F]/10 border border-[#2A9D8F]/20 text-[#2A9D8F] text-[11px] font-mono">
              <span className="h-2 w-2 rounded-full bg-[#2A9D8F] animate-pulse"></span>
              SECURE CONNECTED
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-grow p-8 max-w-7xl w-full mx-auto z-10">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#E76F51]/10 bg-[#171717]/40 backdrop-blur-sm py-6 px-8 z-10 text-center text-xs text-[#A8ADB2] shrink-0 mt-auto">
          <div className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>&copy; {new Date().getFullYear()} CryptoVault. Created by Khalid Hussain.</p>
            <div className="flex flex-wrap items-center justify-center gap-6">
              <a href="https://play.google.com/store/apps/developer?id=13+Dimensions+Studio" target="_blank" rel="noopener noreferrer" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">
                Play Store
              </a>
              <a href="https://www.linkedin.com/in/khalid-hussain-dev" target="_blank" rel="noopener noreferrer" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">
                LinkedIn
              </a>
              <a href="https://github.com/khalid-hussain-dev" target="_blank" rel="noopener noreferrer" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">
                GitHub
              </a>
              <a href="mailto:sheikhkhalidhussain1234@gmail.com" className="hover:text-[#F4A261] transition-colors duration-300 font-medium">
                Email
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Layout;
