/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Recycle, 
  Camera, 
  Lightbulb, 
  BarChart3, 
  Users, 
  Gamepad2, 
  MessageSquare, 
  Settings,
  Menu,
  X,
  Trophy,
  ShoppingBag,
  Info,
  MapPin,
  Truck,
  Zap,
  Globe,
  Sparkles,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { cn } from './lib/utils';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { onAuthStateChanged, signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

// Internal Components
import WasteScanner from './components/features/WasteScanner';
import UpcyclingHub from './components/features/UpcyclingHub';
import EcoDashboard from './components/features/EcoDashboard';
import CommunityHub from './components/features/CommunityHub';
import SortingGame from './components/features/SortingGame';
import EcoChatbot from './components/features/EcoChatbot';
import EWasteModule from './components/features/EWasteModule';
import EcoChallenges from './components/features/EcoChallenges';
import { WasteAnalysis } from './services/geminiService';

type Tab = 'scanner' | 'upcycling' | 'impact' | 'community' | 'game' | 'chat' | 'marketplace' | 'locator' | 'ewaste' | 'challenges';

import AuthModal from './components/ui/AuthModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('scanner');
  const [user, setUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Ensure user profile exists in Firestore
        const userRef = doc(db, 'users', user.uid);
        try {
          const docSnap = await getDoc(userRef);
          if (!docSnap.exists()) {
            await setDoc(userRef, {
              uid: user.uid,
              displayName: user.displayName,
              email: user.email,
              photoURL: user.photoURL,
              reputation: 1250,
              level: 1,
              badges: [],
              challengeProgress: {
                recycle: 0,
                scan: 0,
                community: 0
              },
              impactStats: {
                co2Saved: 0,
                waterSaved: 0,
                wasteDiverted: 0,
                energySaved: 0,
                itemsRecycled: 0,
                moneySaved: 0
              },
              createdAt: serverTimestamp()
            });
            setEcoScore(1250);
          } else {
            const data = docSnap.data();
            if (data.reputation !== undefined) {
              setEcoScore(data.reputation);
            }
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = () => setIsAuthModalOpen(true);
  const handleLogout = () => signOut(auth);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [ecoScore, setEcoScore] = useState(1250);
  const [lastAnalysis, setLastAnalysis] = useState<WasteAnalysis | null>(null);

  const navItems: { id: Tab; label: string; icon: any }[] = [
    { id: 'scanner', label: 'AI Scanner', icon: Camera },
    { id: 'ewaste', label: 'E-Waste Protocol', icon: Zap },
    { id: 'upcycling', label: 'Upcycling DIY', icon: Lightbulb },
    { id: 'impact', label: 'My Impact', icon: BarChart3 },
    { id: 'challenges', label: 'Missions', icon: Trophy },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'game', label: 'Eco Game', icon: Gamepad2 },
    { id: 'chat', label: 'AI Assistant', icon: MessageSquare },
  ];

  const handleAnalysisComplete = (analysis: WasteAnalysis) => {
    setLastAnalysis(analysis);
    setEcoScore(s => s + 20); // Bonus for scanning
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
      {/* Sidebar for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-white p-6 shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="bg-emerald-600 p-2 rounded-lg">
                    <Recycle className="text-white w-6 h-6" />
                  </div>
                  <span className="font-bold text-xl tracking-tight">WasteValue</span>
                </div>
                <button onClick={() => setIsSidebarOpen(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsSidebarOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                      activeTab === item.id 
                        ? "bg-emerald-50 text-emerald-700 font-semibold" 
                        : "text-slate-500 hover:bg-slate-100"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="mt-8 px-2 border-t border-slate-100 pt-8">
                {user ? (
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100">
                         {user.photoURL ? (
                            <img src={user.photoURL} alt="profile" className="w-full h-full object-cover" />
                         ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold bg-slate-100">
                               {user.displayName?.charAt(0) || 'U'}
                            </div>
                         )}
                      </div>
                      <div className="flex-1">
                         <p className="font-bold text-slate-800">{user.displayName || 'Eco Hero'}</p>
                         <button 
                          onClick={() => {
                            handleLogout();
                            setIsSidebarOpen(false);
                          }}
                          className="text-xs font-bold text-rose-500 uppercase tracking-widest mt-1"
                         >
                            Disconnect Session
                         </button>
                      </div>
                   </div>
                ) : (
                   <button 
                    onClick={() => {
                      handleLogin();
                      setIsSidebarOpen(false);
                    }}
                    className="w-full bg-slate-900 text-white p-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                   >
                      Sign In / Join
                   </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Layout */}
      <div className="flex h-screen overflow-hidden">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden lg:flex w-64 flex-col bg-white border-r border-slate-200 p-6 flex-shrink-0">
          <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer" onClick={() => setActiveTab('scanner')}>
            <div className="bg-emerald-600 p-2 rounded-lg text-white font-bold flex items-center justify-center w-8 h-8">W</div>
            <span className="text-xl font-bold tracking-tight text-slate-900">WasteValue AI</span>
          </div>

          <nav className="flex-1 flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "p-3 rounded-xl flex items-center gap-3 transition-all duration-200 font-medium",
                  activeTab === item.id 
                    ? "bg-emerald-50 text-emerald-700 shadow-sm" 
                    : "text-slate-500 hover:bg-slate-100"
                )}
              >
                <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-emerald-600" : "text-slate-400")} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-8 mb-6 px-2">
            {user ? (
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-emerald-100 border border-emerald-200">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-emerald-700 font-black">
                      {user.displayName?.charAt(0) || 'U'}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-slate-800 truncate">{user.displayName || 'Eco Hero'}</p>
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <LogOut className="w-3 h-3" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="w-full flex items-center gap-3 p-3 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all font-black text-[10px] uppercase tracking-widest"
              >
                <UserIcon className="w-4 h-4" />
                Sign In
              </button>
            )}
          </div>

          <div className="mt-auto">
            <div className="p-4 bg-slate-900 rounded-2xl text-white shadow-xl">
              <p className="text-xs text-slate-400 mb-1">Current Eco Score</p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{ecoScore}</p>
                <span className="text-xs text-emerald-400 font-bold">+12%</span>
              </div>
              <div className="w-full bg-slate-700 h-1.5 rounded-full mt-3 overflow-hidden">
                <motion.div 
                  className="h-full bg-emerald-500" 
                  initial={{ width: 0 }}
                  animate={{ width: `${(ecoScore % 1000) / 10}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-tight">Level {Math.floor(ecoScore/1000) + 1}: Planet Guardian</p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
          {/* Header */}
          <header className="px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 bg-slate-50/80 backdrop-blur-md z-30">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 leading-tight">
                {activeTab === 'scanner' ? 'Welcome back, Eco-Maker' : navItems.find(i => i.id === activeTab)?.label}
              </h1>
              <p className="text-slate-500 text-sm">Real-time insights for a circular future.</p>
            </div>

            <div className="flex items-center gap-3">
              {!user && (
                <button 
                  onClick={handleLogin}
                  className="hidden sm:flex px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 font-bold transition-all items-center gap-2"
                >
                  <UserIcon className="w-4 h-4" />
                  Sign In
                </button>
              )}
              <div className="hidden sm:flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm text-xs font-semibold text-slate-600">
                <Globe className="w-4 h-4 text-emerald-600" />
                12,450 Tons Diverted
              </div>
              <button 
                onClick={() => setActiveTab('scanner')}
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl shadow-md shadow-emerald-200 hover:bg-emerald-700 font-bold transition-all flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                Scan Item
              </button>
            </div>
          </header>

          {/* Tab Content */}
          <div className="px-8 pb-8 max-w-7xl mx-auto w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              >
                 {activeTab === 'scanner' && (
                    <div className="space-y-6">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <WasteScanner onAnalysisComplete={handleAnalysisComplete} />

                          <div className="space-y-6">
                             {lastAnalysis ? (
                               <motion.div 
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="bg-emerald-600 text-white p-6 rounded-3xl shadow-xl shadow-emerald-200"
                               >
                                  <div className="flex items-center gap-3 mb-4">
                                     <Sparkles className="w-6 h-6" />
                                     <h4 className="font-bold text-lg">Next Step Recommendation</h4>
                                  </div>
                                  <p className="text-emerald-50 mb-6">We've identified this as <b>{lastAnalysis.materialType}</b>. You should dispose of it in the <b>{lastAnalysis.segregationBin}</b> bin.</p>
                                  <button 
                                    onClick={() => setActiveTab('upcycling')}
                                    className="w-full bg-white text-emerald-700 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-100 transition-all"
                                  >
                                     View Upcycling Ideas
                                     <ArrowRight className="w-4 h-4" />
                                  </button>
                               </motion.div>
                             ) : (
                               <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                                 <div className="flex items-center gap-3 mb-4">
                                    <Truck className="w-5 h-5 text-emerald-600" />
                                    <h4 className="font-bold">Next Local Pickup</h4>
                                 </div>
                                 <div className="flex justify-between items-end">
                                    <div>
                                       <p className="text-3xl font-bold text-slate-800">Tomorrow</p>
                                       <p className="text-sm text-slate-500 italic">09:00 AM - 11:00 AM</p>
                                    </div>
                                    <button className="text-emerald-600 text-sm font-semibold hover:underline">Schedule Custom</button>
                                 </div>
                               </div>
                             )}

                             <div className="bg-gradient-to-br from-indigo-600 to-teal-700 p-6 rounded-3xl text-white shadow-xl">
                                <Zap className="w-6 h-6 mb-3" />
                                <h4 className="font-bold text-lg mb-1">Instant Value Tip</h4>
                                <p className="text-emerald-100 text-sm leading-relaxed">Did you know that copper in old electronics is worth 10x its weight in plastic? Check our E-waste module for salvage tips.</p>
                             </div>
                          </div>
                       </div>

                       {/* Stats Row */}
                       <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            { label: 'CO2 Saved', value: '14.2kg', sub: '+2.1kg today', color: 'emerald' },
                            { label: 'Water Saved', value: '450L', sub: '3 baths approx', color: 'blue' },
                            { label: 'Points', value: ecoScore.toString(), sub: 'To next level', color: 'amber' },
                            { label: 'Rank', value: '#42', sub: 'In Neighborhood', color: 'indigo' },
                          ].map((stat, i) => (
                            <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                               <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                               <p className={cn("text-2xl font-bold", `text-${stat.color}-600`)}>{stat.value}</p>
                               <p className="text-[10px] text-slate-500 mt-1">{stat.sub}</p>
                            </div>
                          ))}
                       </div>
                    </div>
                 )}

                 {activeTab === 'upcycling' && <UpcyclingHub material={lastAnalysis?.materialType || "Plastic Bottle"} />}
                 {activeTab === 'impact' && <EcoDashboard />}
                 {activeTab === 'challenges' && <EcoChallenges />}
                 {activeTab === 'community' && <CommunityHub onAuthRequired={handleLogin} />}
                 {activeTab === 'game' && <SortingGame />}
                 {activeTab === 'chat' && <EcoChatbot />}
                 {activeTab === 'ewaste' && <EWasteModule />}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Quick Action Button Mobile */}
       <button 
        onClick={() => {
          setActiveTab('scanner');
          setIsSidebarOpen(false);
        }}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-2xl z-40 active:scale-90 transition-transform"
       >
          <Camera className="w-6 h-6" />
       </button>
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
  )
}
