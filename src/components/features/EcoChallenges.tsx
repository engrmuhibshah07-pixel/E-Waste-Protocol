import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Target, 
  Flame, 
  Award, 
  CheckCircle2, 
  Lock, 
  ArrowRight,
  Zap,
  Globe,
  Sparkles,
  Star,
  Timer
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { doc, onSnapshot, updateDoc, increment, arrayUnion } from 'firebase/firestore';

interface Badge {
  id: string;
  name: string;
  icon: string;
  desc: string;
  unlocked: boolean;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  goal: number;
  current: number;
  points: number;
  type: 'recycle' | 'scan' | 'community' | 'upcycle';
  icon: any;
  color: string;
}

const GLOBAL_BADGES: Badge[] = [
  { id: 'first_scan', name: 'Neural Eye', icon: '🔍', desc: 'Identify your first piece of waste using AI.', unlocked: false },
  { id: 'recycle_10', name: 'Circular Hero', icon: '♻️', desc: 'Successfully recycle 10 complex items.', unlocked: false },
  { id: 'community_star', name: 'Local Legend', icon: '🌟', desc: 'Receive 50 likes on your community posts.', unlocked: false },
  { id: 'master_crafter', name: 'Artisan', icon: '⚒️', desc: 'Complete 5 upcycling projects.', unlocked: false },
];

export default function EcoChallenges() {
  const [userData, setUserData] = useState<any>(null);
  const [activeChallenges, setActiveChallenges] = useState<Challenge[]>([]);

  useEffect(() => {
    if (!auth.currentUser) return;

    const userRef = doc(db, 'users', auth.currentUser.uid);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setUserData(data);

        // Dynamically build challenges based on user progress
        const currentProgress = data.challengeProgress || {};
        
        const challenges: Challenge[] = [
          {
            id: 'daily_recycle',
            title: 'Material Recovery',
            description: 'Recycle 5 items today',
            goal: 5,
            current: currentProgress['recycle'] || 0,
            points: 250,
            type: 'recycle',
            icon: Zap,
            color: 'emerald'
          },
          {
            id: 'neural_training',
            title: 'AI Training',
            description: 'Analyze 3 new materials',
            goal: 3,
            current: currentProgress['scan'] || 0,
            points: 150,
            type: 'scan',
            icon: Target,
            color: 'blue'
          },
          {
            id: 'community_voice',
            title: 'Knowledge Bridge',
            description: 'Share a new upcycling idea',
            goal: 1,
            current: currentProgress['community'] || 0,
            points: 500,
            type: 'community',
            icon: Globe,
            color: 'indigo'
          }
        ];
        setActiveChallenges(challenges);
      }
    });

    return () => unsubscribe();
  }, []);

  const levelProgress = userData ? (userData.reputation % 1000) / 10 : 45;
  const currentLevel = userData ? Math.floor(userData.reputation / 1000) + 1 : 1;

  return (
    <div className="space-y-8 pb-12">
      {/* Header Level Map */}
      <div className="bg-slate-900 rounded-[48px] p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 via-transparent to-indigo-500/10" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
            <div className="relative">
                <div className="w-40 h-40 rounded-full border-4 border-white/10 flex items-center justify-center p-4">
                    <div className="w-full h-full bg-emerald-500 rounded-full flex flex-col items-center justify-center shadow-2xl shadow-emerald-500/40">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Level</span>
                        <span className="text-6xl font-black tracking-tighter">{currentLevel}</span>
                    </div>
                </div>
                <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="absolute -inset-2 border-2 border-dashed border-emerald-400/50 rounded-full"
                />
            </div>

            <div className="flex-1 space-y-6 text-center md:text-left">
                <div>
                    <h2 className="text-4xl font-black tracking-tighter mb-2 italic">Quantum Evolution</h2>
                    <p className="text-slate-400 font-medium max-w-sm italic">You are currently in the 98th percentile of urban circularity agents.</p>
                </div>
                
                <div className="space-y-3">
                    <div className="flex justify-between items-end px-1">
                        <span className="text-xs font-black uppercase tracking-widest text-emerald-400">Progression Vector</span>
                        <span className="text-xs font-black text-white">{userData?.reputation || 0} / {(currentLevel * 1000)} XP</span>
                    </div>
                    <div className="h-4 bg-white/5 rounded-full overflow-hidden p-1 border border-white/10">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${levelProgress}%` }}
                            className="h-full bg-emerald-500 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                        />
                    </div>
                </div>
            </div>

            <div className="hidden lg:grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-3xl border border-white/10 backdrop-blur-sm">
                    <Flame className="w-5 h-5 text-orange-400 mb-2" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Streak</p>
                    <p className="text-xl font-black">12 Days</p>
                </div>
                <div className="bg-white/5 p-4 rounded-3xl border border-white/10 backdrop-blur-sm">
                    <Trophy className="w-5 h-5 text-amber-400 mb-2" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Global</p>
                    <p className="text-xl font-black">#412</p>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Challenges */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">Active Missions</h3>
              <p className="text-slate-500 text-sm font-medium">Weekly operational objectives for impact maximization.</p>
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm text-slate-500">
               <Timer className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase tracking-widest">4d 12h Left</span>
            </div>
          </div>

          <div className="grid gap-4">
            {activeChallenges.map((challenge) => {
              const Icon = challenge.icon;
              const progress = (challenge.current / challenge.goal) * 100;
              const isComplete = challenge.current >= challenge.goal;

              return (
                <div key={challenge.id} className={cn(
                  "p-8 bg-white rounded-[40px] border transition-all relative overflow-hidden group",
                  isComplete ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200"
                )}>
                  <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                    <div className={cn(
                      "w-20 h-20 rounded-3xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform",
                      `bg-${challenge.color}-500 shadow-2xl shadow-${challenge.color}-200`
                    )}>
                      <Icon className="w-10 h-10" />
                    </div>
                    
                    <div className="flex-1 space-y-4 w-full">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-black text-xl text-slate-900 tracking-tight leading-none mb-1">{challenge.title}</h4>
                          <p className="text-slate-500 font-medium text-sm">{challenge.description}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-emerald-600">+{challenge.points} XP</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                          <span>Progress Vector</span>
                          <span className={cn(isComplete ? "text-emerald-600" : "")}>
                            {challenge.current} / {challenge.goal} {isComplete ? '(Complete)' : ''}
                          </span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(progress, 100)}%` }}
                            className={cn(
                              "h-full rounded-full",
                              isComplete ? "bg-emerald-500" : `bg-${challenge.color}-500`
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                       {isComplete ? (
                         <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6" />
                         </div>
                       ) : (
                         <button className="w-12 h-12 bg-slate-50 text-slate-300 rounded-2xl flex items-center justify-center hover:bg-slate-100 hover:text-slate-600 transition-colors">
                            <ArrowRight className="w-6 h-6" />
                         </button>
                       )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badges Collection */}
        <div className="space-y-6">
           <div className="px-2">
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">Hall of Badges</h3>
              <p className="text-slate-500 text-sm font-medium">Permanent proof of your circular legacy.</p>
           </div>

           <div className="grid grid-cols-2 gap-4">
              {GLOBAL_BADGES.map((badge) => {
                const isUnlocked = userData?.badges?.some((b: any) => b.id === badge.id);
                return (
                  <div key={badge.id} className={cn(
                    "p-6 rounded-[32px] border text-center relative overflow-hidden group transition-all",
                    isUnlocked 
                      ? "bg-white border-emerald-200 shadow-lg shadow-emerald-500/5 cursor-pointer hover:border-emerald-400" 
                      : "bg-slate-50 border-slate-200 opacity-60 grayscale"
                  )}>
                    {isUnlocked && (
                      <div className="absolute top-2 right-2">
                         <Sparkles className="w-3 h-3 text-emerald-400 animate-pulse" />
                      </div>
                    )}
                    <div className={cn(
                      "w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-4 transition-transform group-hover:scale-110",
                      isUnlocked ? "bg-emerald-50 shadow-inner shadow-emerald-100/50" : "bg-slate-100"
                    )}>
                      {isUnlocked ? badge.icon : <Lock className="w-6 h-6 text-slate-300" />}
                    </div>
                    <h5 className="font-black text-slate-800 text-xs tracking-tight mb-1">{badge.name}</h5>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-tight">{badge.desc}</p>
                  </div>
                );
              })}
           </div>

           <div className="bg-indigo-600 rounded-[40px] p-8 text-white relative overflow-hidden">
              <div className="absolute -bottom-10 -left-10 opacity-20">
                 <Star className="w-40 h-40" />
              </div>
              <h4 className="font-black text-xl mb-4 flex items-center gap-2">
                 <Award className="w-6 h-6" />
                 Rare Archive
              </h4>
              <p className="text-xs text-indigo-100 font-medium leading-relaxed mb-6">These artifacts are earned through multi-stage seasonal events.</p>
              <button className="w-full py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/20 transition-all flex items-center justify-center gap-2">
                 View Catalogue
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}
