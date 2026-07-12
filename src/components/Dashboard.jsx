import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import {
  collection, query, where, orderBy, limit,
  onSnapshot, doc
} from 'firebase/firestore';
import {
  Lock, HelpCircle, FileText, Key, Clock,
  Database, RefreshCw, TrendingUp
} from 'lucide-react';

const Dashboard = ({ setCurrentTab }) => {
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [stats, setStats] = useState({
    filesProtected: 0,
    signaturesGenerated: 0,
    auditOperations: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // ── 1. Listen to dedicated stats counter document ──────────────────────
    const statsRef = doc(db, 'users', user.uid, 'stats', 'counters');
    const unsubStats = onSnapshot(statsRef, (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setStats({
          filesProtected:      d.filesProtected      ?? 0,
          signaturesGenerated: d.signaturesGenerated  ?? 0,
          auditOperations:     d.auditOperations      ?? 0,
        });
      } else {
        setStats({ filesProtected: 0, signaturesGenerated: 0, auditOperations: 0 });
      }
      setLoadingStats(false);
    }, (err) => {
      console.error('Stats listener error:', err);
      setLoadingStats(false);
    });

    // ── 2. Listen to latest 5 activity log entries ─────────────────────────
    const q = query(
      collection(db, 'activities'),
      where('uid', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsubActivities = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          formattedTime: data.timestamp?.toDate().toLocaleString() ?? 'Pending…'
        };
      });
      setActivities(list);
      setLoadingActivities(false);
    }, (err) => {
      console.error('Activities listener error:', err);
      setLoadingActivities(false);
    });

    return () => {
      unsubStats();
      unsubActivities();
    };
  }, []);

  const statsItems = [
    {
      title: 'Algorithms Active',
      value: 8,
      desc: 'Classical & Modern ciphers available',
      icon: HelpCircle,
      color: 'text-[#F4A261]',
      bgColor: 'bg-[#F4A261]/10',
      actionText: 'Explore Algorithms',
      tabId: 'explorer',
      isStatic: true,
    },
    {
      title: 'Files Secured',
      value: loadingStats ? '—' : stats.filesProtected,
      desc: 'Symmetric & Hybrid vault protection',
      icon: FileText,
      color: 'text-[#E76F51]',
      bgColor: 'bg-[#E76F51]/10',
      actionText: 'Open File Vault',
      tabId: 'file',
    },
    {
      title: 'Signatures Generated',
      value: loadingStats ? '—' : stats.signaturesGenerated,
      desc: 'Authenticity & integrity signatures',
      icon: Key,
      color: 'text-[#2A9D8F]',
      bgColor: 'bg-[#2A9D8F]/10',
      actionText: 'Sign a Document',
      tabId: 'signature',
    },
    {
      title: 'Audit Operations',
      value: loadingStats ? '—' : stats.auditOperations,
      desc: 'Total cryptographic events logged',
      icon: Database,
      color: 'text-[#E9C46A]',
      bgColor: 'bg-[#E9C46A]/10',
      actionText: 'Use Text Studio',
      tabId: 'text',
    }
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="glass-panel p-8 rounded-2xl border border-[#E76F51]/10 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-gradient font-sans">
            Welcome to Your Encryption Hub
          </h1>
          <p className="text-sm text-[#A8ADB2] max-w-xl">
            You are securely logged into your personal cryptographic workspace. All stat counters are persisted in real-time via Firestore.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#E76F51]/10 rounded-xl border border-[#E76F51]/20">
            <Lock className="h-6 w-6 text-[#E76F51]" />
          </div>
          <div>
            <p className="text-xs text-[#A8ADB2] uppercase tracking-wider font-semibold">Security Clearance</p>
            <p className="text-sm font-semibold text-[#F8F9FA] font-mono">ENCRYPTED_SHA256</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 flex flex-col justify-between space-y-4 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-[#A8ADB2] uppercase tracking-wider">{item.title}</p>
                  <p className="text-3xl font-extrabold text-[#F8F9FA] mt-1 font-mono">
                    {item.value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${item.bgColor} ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div>
                <p className="text-xs text-[#A8ADB2]">{item.desc}</p>
                {!item.isStatic && (
                  <div className="flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3 text-[#2A9D8F]" />
                    <span className="text-[10px] text-[#2A9D8F] font-mono">LIVE FIRESTORE COUNTER</span>
                  </div>
                )}
                <button
                  onClick={() => setCurrentTab(item.tabId)}
                  className="text-xs font-semibold text-[#E76F51] hover:text-[#F4A261] flex items-center gap-1 mt-3 transition-colors cursor-pointer"
                >
                  {item.actionText} &rarr;
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Audit Log */}
      <div className="glass-panel p-6 rounded-2xl border border-[#E76F51]/10 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E76F51]/10 pb-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-[#E76F51]" />
            <h3 className="font-semibold text-lg text-[#F8F9FA]">Session Audit Log</h3>
          </div>
          <span className="text-xs text-[#A8ADB2] font-mono">REALTIME FIRESTORE SYNC</span>
        </div>

        {loadingActivities ? (
          <div className="py-12 flex justify-center items-center gap-2 text-sm text-[#A8ADB2]">
            <RefreshCw className="h-4 w-4 animate-spin text-[#E76F51]" />
            Syncing logs…
          </div>
        ) : activities.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#A8ADB2]">
            No cryptographic events registered yet. Start encrypting!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E76F51]/5 text-[#A8ADB2]">
                  <th className="py-3 px-4 font-semibold">Event Action</th>
                  <th className="py-3 px-4 font-semibold">Details</th>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E76F51]/5">
                {activities.map((act) => (
                  <tr key={act.id} className="hover:bg-[#171717]/40 transition-colors">
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold font-mono ${
                        act.action?.includes('Encryption')
                          ? 'bg-[#E76F51]/10 text-[#E76F51] border border-[#E76F51]/20'
                          : act.action?.includes('Decryption')
                          ? 'bg-[#2A9D8F]/10 text-[#2A9D8F] border border-[#2A9D8F]/20'
                          : 'bg-[#F4A261]/10 text-[#F4A261] border border-[#F4A261]/20'
                      }`}>
                        {act.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#A8ADB2] max-w-xs truncate font-sans text-xs">{act.details}</td>
                    <td className="py-3 px-4 text-[#A8ADB2] font-mono text-xs">{act.formattedTime}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#2A9D8F] font-mono font-semibold">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2A9D8F]"></span>
                        VERIFIED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
