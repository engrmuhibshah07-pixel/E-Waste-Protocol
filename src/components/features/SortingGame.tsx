import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { Trash2, Recycle, Leaf, Zap, Trophy, RefreshCcw, AlertCircle, CheckCircle2, ArrowRight, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Item {
  id: string;
  name: string;
  type: 'recyclable' | 'organic' | 'general' | 'electronic';
  icon: string;
}

const GAME_ITEMS: Item[] = [
  { id: '1', name: 'Plastic Bottle', type: 'recyclable', icon: '🧴' },
  { id: '2', name: 'Banana Peel', type: 'organic', icon: '🍌' },
  { id: '3', name: 'Used Napkin', type: 'general', icon: '🧻' },
  { id: '4', name: 'Old Battery', type: 'electronic', icon: '🔋' },
  { id: '5', name: 'Aluminium Can', type: 'recyclable', icon: '🥫' },
  { id: '6', name: 'Apple Core', type: 'organic', icon: '🍎' },
  { id: '7', name: 'Broken Phone', type: 'electronic', icon: '📱' },
  { id: '8', name: 'Coffee Cup', type: 'general', icon: '☕' },
];

export default function SortingGame() {
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');
  const [feedBack, setFeedBack] = useState<{ correct: boolean; message: string } | null>(null);

  const currentItem = GAME_ITEMS[currentItemIndex];

  const handleSort = (type: Item['type']) => {
    const isCorrect = currentItem.type === type;
    if (isCorrect) {
      setScore(s => s + 10);
      setFeedBack({ correct: true, message: 'Great job! That belongs there.' });
    } else {
      setFeedBack({ correct: false, message: `Oops! Actually, ${currentItem.name} belongs in ${currentItem.type}.` });
    }

    setTimeout(() => {
      setFeedBack(null);
      if (currentItemIndex < GAME_ITEMS.length - 1) {
        setCurrentItemIndex(i => i + 1);
      } else {
        setGameState('end');
      }
    }, 1500);
  };

  const resetGame = () => {
    setCurrentItemIndex(0);
    setScore(0);
    setGameState('playing');
    setFeedBack(null);
  };

  const bins: { type: Item['type']; label: string; color: string; icon: any }[] = [
    { type: 'recyclable', label: 'Recyclable', color: 'blue', icon: Recycle },
    { type: 'organic', label: 'Organic', color: 'emerald', icon: Leaf },
    { type: 'general', label: 'General', color: 'slate', icon: Trash2 },
    { type: 'electronic', label: 'E-Waste', color: 'amber', icon: Zap },
  ];

  return (
    <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-12 min-h-[70vh] flex flex-col items-center justify-center relative overflow-hidden group">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {gameState === 'start' && (
            <motion.div 
              key="start"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="text-center space-y-10"
            >
              <div className="relative inline-block">
                 <div className="w-32 h-32 bg-slate-900 rounded-[40px] flex items-center justify-center text-emerald-400 mx-auto shadow-2xl shadow-emerald-900/10 ring-8 ring-slate-50">
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-full animate-pulse absolute border border-emerald-500/20" />
                    <Zap className="w-12 h-12" />
                 </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-5xl font-black text-slate-900 tracking-tighter">Sort_Protocol</h3>
                <p className="text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">Execute material segregation cycles with precision. Accuracy contributes to neural training credits.</p>
              </div>
              <button 
                onClick={() => setGameState('playing')}
                className="bg-emerald-600 text-white px-12 py-5 rounded-[24px] font-black text-xs uppercase tracking-[0.3em] shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95 group/btn flex items-center gap-3 mx-auto"
              >
                Launch_Session
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div 
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="flex items-center justify-between bg-slate-50 p-6 rounded-3xl border border-slate-100">
                 <div className="space-y-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Batch_Progress</span>
                    <div className="flex gap-1.5">
                       {GAME_ITEMS.map((_, i) => (
                         <div key={i} className={cn(
                           "h-1.5 rounded-full transition-all duration-500",
                           i < currentItemIndex ? "bg-emerald-500 w-4" : (i === currentItemIndex ? "bg-slate-900 w-8" : "bg-slate-200 w-4")
                         )} />
                       ))}
                    </div>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Reputation_Yield</p>
                    <p className="text-4xl font-black text-emerald-600 tracking-tight">{score}</p>
                 </div>
              </div>

              <div className="flex flex-col items-center py-8">
                 <AnimatePresence mode="wait">
                    <motion.div 
                      key={currentItem.id}
                      initial={{ y: -40, opacity: 0, scale: 0.9, rotate: -5 }}
                      animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ y: 40, opacity: 0, scale: 1.1, rotate: 5 }}
                      className="w-56 h-56 bg-white rounded-[56px] border-8 border-slate-50 shadow-2xl flex flex-col items-center justify-center relative group"
                    >
                       <span className="text-8xl group-hover:scale-110 transition-transform duration-500 block mb-2">{currentItem.icon}</span>
                       <div className="h-1 w-8 bg-slate-100 rounded-full" />
                       
                       {feedBack && (
                         <motion.div 
                           initial={{ opacity: 0, scale: 0.5 }}
                           animate={{ opacity: 1, scale: 1 }}
                           className={cn(
                             "absolute inset-0 rounded-[48px] flex flex-col items-center justify-center backdrop-blur-md z-20",
                             feedBack.correct ? "bg-emerald-500/90" : "bg-rose-500/90"
                           )}
                         >
                           {feedBack.correct ? <CheckCircle2 className="w-20 h-20 text-white" /> : <AlertTriangle className="w-20 h-20 text-white" />}
                           <p className="text-[10px] font-black text-white uppercase tracking-widest mt-4">Verified</p>
                         </motion.div>
                       )}
                    </motion.div>
                 </AnimatePresence>
                 <div className="mt-10 text-center">
                    <h4 className="text-3xl font-black text-slate-900 tracking-tighter mb-2">{currentItem.name}</h4>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] animate-pulse">Assign Terminal</span>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                 {bins.map((bin) => (
                    <button
                      key={bin.type}
                      disabled={!!feedBack}
                      onClick={() => handleSort(bin.type)}
                      className={cn(
                        "p-6 rounded-[32px] border-2 transition-all active:scale-95 group relative overflow-hidden",
                        bin.color === 'blue' ? "bg-slate-50 border-blue-50 hover:border-blue-400" :
                        bin.color === 'emerald' ? "bg-slate-50 border-emerald-50 hover:border-emerald-400" :
                        bin.color === 'slate' ? "bg-slate-50 border-slate-50 hover:border-slate-800" :
                        "bg-slate-50 border-amber-50 hover:border-amber-400"
                      )}
                    >
                       <div className={cn(
                         "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:translate-y-[-4px] shadow-sm mb-3",
                         bin.color === 'blue' ? "bg-white text-blue-500" :
                         bin.color === 'emerald' ? "bg-white text-emerald-500" :
                         bin.color === 'slate' ? "bg-white text-slate-800" :
                         "bg-white text-amber-500"
                       )}>
                          <bin.icon className="w-6 h-6" />
                       </div>
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-left block w-full">{bin.label}</span>
                    </button>
                 ))}
              </div>
            </motion.div>
          )}

          {gameState === 'end' && (
            <motion.div 
              key="end"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-10"
            >
              <div className="relative inline-block">
                 <div className="w-40 h-40 bg-amber-50 rounded-[48px] flex items-center justify-center text-amber-500 mx-auto shadow-inner ring-12 ring-amber-50/50">
                   <div className="absolute inset-0 bg-amber-500/5 rounded-full animate-ping" />
                   <Trophy className="w-20 h-20 relative z-10" />
                 </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-4xl font-black text-slate-900 tracking-tighter">Yield_Finalized</h3>
                <p className="text-slate-500 font-medium">Accumulated rewards: <span className="font-black text-emerald-600 text-lg">{score} CREDITS</span></p>
              </div>
              <div className="flex gap-4 justify-center">
                 <button 
                  onClick={resetGame}
                  className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                 >
                   <RefreshCcw className="w-4 h-4" />
                   Re-Sync
                 </button>
                 <button 
                  className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100"
                 >
                   Claim_Asset
                 </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Gamepad2({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><circle cx="15" cy="13" r="1"/><circle cx="18" cy="11" r="1"/><rect width="20" height="12" x="2" y="6" rx="2"/></svg>
  )
}
