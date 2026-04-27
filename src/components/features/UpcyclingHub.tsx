import React, { useState, useEffect } from 'react';
import { Lightbulb, Wrench, Clock, Gauge, ChevronRight, Hammer, Scissors, CheckCircle2, ShoppingBag, Sparkles } from 'lucide-react';
import { geminiService, UpcyclingIdea } from '../../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface UpcyclingHubProps {
  material?: string;
}

export default function UpcyclingHub({ material = "Plastic Bottle" }: UpcyclingHubProps) {
  const [ideas, setIdeas] = useState<UpcyclingIdea[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<UpcyclingIdea | null>(null);
  const [startupIdea, setStartupIdea] = useState<string | null>(null);

  useEffect(() => {
    fetchIdeas();
  }, [material]);

  const fetchIdeas = async () => {
    setIsLoading(true);
    setStartupIdea(null);
    try {
      const results = await geminiService.getUpcyclingIdeas(material);
      setIdeas(results);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getBusinessIdea = async () => {
    setIsLoading(true);
    try {
      const idea = await geminiService.getStartupIdea(material);
      setStartupIdea(idea);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">AI Upcycling Studio</h2>
          <p className="text-slate-500 font-medium tracking-tight">Giving a second life to {material}</p>
        </div>
        <button 
          onClick={getBusinessIdea}
          className="bg-emerald-900 text-white px-5 py-3 rounded-2xl font-bold shadow-xl shadow-emerald-200 hover:bg-emerald-950 transition-all active:scale-95 flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Innovation Lab
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm animate-pulse h-64" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ideas.map((idea, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all cursor-pointer group flex flex-col h-full"
              onClick={() => setSelectedIdea(idea)}
            >
              <div className="flex items-center justify-between mb-4">
                 <div className="bg-emerald-50 w-12 h-12 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform shadow-inner">
                   <Lightbulb className="w-6 h-6" />
                 </div>
                 <div className="bg-slate-50 px-2 py-1 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {idea.difficulty}
                 </div>
              </div>
              <h3 className="font-bold text-lg mb-3 text-slate-900 leading-snug group-hover:text-emerald-700 transition-colors">{idea.title}</h3>
              <p className="text-slate-500 text-sm line-clamp-3 mb-6 font-medium leading-relaxed">{idea.description}</p>
              
              <div className="flex items-center gap-4 mt-auto pt-5 border-t border-slate-50">
                 <div className="flex items-center gap-1.5 grayscale opacity-60">
                    <Clock className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-tight">{idea.timeEstimate}</span>
                 </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Startup Idea Section */}
      <AnimatePresence>
        {startupIdea && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-emerald-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl border border-emerald-800"
          >
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-emerald-800 rounded-full blur-3xl opacity-60" />
            <div className="relative z-10">
               <div className="flex items-center gap-3 mb-6">
                  <div className="bg-emerald-500 p-2.5 rounded-xl shadow-lg ring-4 ring-emerald-500/10">
                    <ShoppingBag className="w-6 h-6 text-emerald-950 font-bold" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">AI Startup Concept</h3>
                    <p className="text-emerald-300 text-xs font-bold uppercase tracking-[0.2em]">Innovation Lab Result</p>
                  </div>
               </div>
               <div className="p-6 bg-emerald-800/40 rounded-2xl border border-emerald-700/50 mb-8">
                  <p className="text-white whitespace-pre-wrap leading-relaxed italic text-lg font-medium">"{startupIdea}"</p>
               </div>
               <div className="flex flex-wrap gap-4">
                  <button className="bg-emerald-500 text-emerald-950 px-8 py-3 rounded-2xl font-black hover:bg-emerald-400 transition-all active:scale-95 shadow-xl shadow-emerald-950/20 uppercase tracking-wider text-sm">Launch Business Plan</button>
                  <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-3 rounded-2xl font-bold hover:bg-white/20 transition-all text-sm uppercase tracking-wider">Expert Consultation</button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DIY Detail Modal */}
      <AnimatePresence>
        {selectedIdea && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedIdea(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 40 }}
              className="bg-white w-full max-w-2xl rounded-[32px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] overflow-hidden relative z-10 border border-white/20"
            >
              <div className="h-48 bg-emerald-600 p-10 flex items-center justify-between relative overflow-hidden">
                 <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                 <h2 className="text-4xl font-black text-white leading-tight max-w-xs relative z-10 tracking-tighter">{selectedIdea.title}</h2>
                 <div className="relative z-10 bg-white/20 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex flex-col items-center">
                    <Clock className="w-5 h-5 text-white mb-1" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">{selectedIdea.timeEstimate}</span>
                 </div>
              </div>
              <div className="p-10 space-y-10 max-h-[60vh] overflow-y-auto">
                 <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                       <Wrench className="w-3 h-3" />
                       Necessary Components
                    </h4>
                    <div className="flex flex-wrap gap-2.5">
                       {selectedIdea.materialsNeeded.map((m, i) => (
                         <span key={i} className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 flex items-center gap-2 shadow-sm">
                           <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                           {m}
                         </span>
                       ))}
                    </div>
                 </div>

                 <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                       <Hammer className="w-3 h-3" />
                       Execution Protocol
                    </h4>
                    <div className="space-y-6">
                       {selectedIdea.steps.map((step, i) => (
                         <div key={i} className="flex gap-6 group">
                            <div className="flex-shrink-0 w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shadow-xl shadow-slate-200 group-hover:scale-110 transition-transform">
                              {i + 1}
                            </div>
                            <p className="text-slate-600 leading-relaxed font-medium pt-1">{step}</p>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="bg-emerald-50 p-6 rounded-[24px] flex items-center justify-between border border-emerald-100 shadow-inner">
                    <div className="flex items-center gap-4">
                       <div className="bg-white p-2 rounded-xl shadow-sm">
                          <CheckCircle2 className="text-emerald-500 w-6 h-6" />
                       </div>
                       <div>
                          <span className="text-sm font-black text-emerald-900 block">Eco impact verified</span>
                          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest underline cursor-pointer">View LCA breakdown</span>
                       </div>
                    </div>
                    <button className="bg-emerald-600 text-white text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest shadow-lg shadow-emerald-100 active:scale-95 transition-all">
                       Complete DIY
                    </button>
                 </div>
              </div>
              <div className="px-10 py-8 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
                 <button className="text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-widest">Mark as favorite</button>
                 <button 
                  onClick={() => setSelectedIdea(null)}
                  className="bg-slate-900 text-white px-10 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                 >
                   Terminate View
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
