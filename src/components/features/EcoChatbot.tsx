import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Sparkles, X, MessageSquare, Trash2, HelpCircle, Loader2 } from 'lucide-react';
import { geminiService } from '../../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function EcoChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hello! I'm your Waste-to-Value AI Assistant. Ask me anything about recycling, upcycling, or how to reduce your environmental footprint. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await geminiService.chatAssistant(userMessage, messages);
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "How do I recycle lithium batteries?",
    "Upcycling ideas for old denim jeans",
    "What is circular economy?",
    "Check my estimated salvage value"
  ];

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pointer-events-none px-2">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">EcoAI Assistant</h2>
          <p className="text-slate-500 font-medium tracking-tight">Zero-latency environmental knowledge engine.</p>
        </div>
        <div className="bg-white p-2 border border-slate-200 rounded-2xl shadow-sm pointer-events-auto">
           <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-xl text-emerald-700 text-[10px] font-black uppercase tracking-widest border border-emerald-100">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              SYSTEM_ONLINE
           </div>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-[40px] border border-slate-200 shadow-sm flex flex-col overflow-hidden relative group">
        <div className="absolute inset-0 bg-slate-50/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-10 relative z-10">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-8 opacity-40 grayscale-[0.5]">
               <div className="w-24 h-24 bg-slate-100 rounded-[32px] flex items-center justify-center text-slate-400 shadow-inner">
                  <Bot className="w-10 h-10" />
               </div>
               <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-2">Neural Link Idle</p>
                  <p className="text-xs font-bold text-slate-300 uppercase tracking-widest leading-relaxed">Query the circular economy database<br/>to initialize response protocol.</p>
               </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn(
                  "flex items-start gap-6 max-w-[85%]",
                  m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center text-xs font-black uppercase shadow-xl transition-all hover:scale-110",
                  m.role === 'user' ? "bg-slate-900 text-white shadow-slate-200" : "bg-emerald-600 text-white shadow-emerald-50"
                )}>
                  {m.role === 'user' ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
                </div>
                <div className={cn(
                  "p-8 rounded-[32px] shadow-sm relative group/msg backdrop-blur-sm",
                  m.role === 'user' 
                    ? "bg-slate-900 text-white rounded-tr-none shadow-2xl shadow-slate-900/5" 
                    : "bg-slate-50 text-slate-700 rounded-tl-none border border-slate-100"
                )}>
                  <div className="prose prose-sm prose-slate max-w-none text-[13px] leading-relaxed font-medium">
                     <div className="markdown-body">
                       <ReactMarkdown>{m.content}</ReactMarkdown>
                     </div>
                  </div>
                  {m.role === 'model' && (
                     <div className="absolute -bottom-6 left-2 opacity-0 group-hover/msg:opacity-100 transition-all flex items-center gap-4">
                        <button className="text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-emerald-600 transition-colors">Apply Procedure</button>
                        <div className="w-1 h-1 bg-slate-200 rounded-full" />
                        <button className="text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 transition-all">Reject_Response</button>
                     </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 className="flex gap-6 items-center bg-slate-50 px-8 py-4 rounded-3xl border border-slate-100 italic text-[10px] font-black text-slate-400 uppercase tracking-widest"
               >
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                  Processing_Logic...
               </motion.div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-8 bg-white border-t border-slate-100 relative z-10">
          {messages.length <= 2 && (
             <div className="mb-8 flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2">
                {suggestions.map((s, i) => (
                  <button 
                    key={i} 
                    onClick={() => setInput(s)}
                    className="bg-slate-50 hover:bg-emerald-600 hover:text-white border border-slate-100 hover:border-emerald-600 text-slate-400 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
                  >
                    {s}
                  </button>
                ))}
             </div>
          )}
          <form 
            onSubmit={handleSubmit}
            className="flex items-center gap-4 bg-slate-50 p-2.5 rounded-[28px] border border-slate-100 focus-within:border-emerald-300 focus-within:bg-white focus-within:ring-8 focus-within:ring-emerald-500/5 transition-all duration-300"
          >
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Query the environmental database..."
              className="flex-1 bg-transparent border-none outline-none px-6 font-bold text-slate-700 placeholder:text-slate-300 text-sm"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={isLoading || !input.trim()}
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-90 shadow-2xl group",
                isLoading || !input.trim() 
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none" 
                  : "bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700 hover:rotate-12"
              )}
            >
              <Send className="w-5 h-5 group-hover:scale-110" />
            </button>
          </form>
          <div className="mt-6 flex items-center justify-center gap-8 border-t border-slate-50 pt-6">
             <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Node: PRIMARY_SUSTAINABILITY_NETWORK</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Security: ZERO_TRUST_VERIFIED</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
