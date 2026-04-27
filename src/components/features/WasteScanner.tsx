import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, Loader2, CheckCircle2, AlertTriangle, Info, Recycle, ArrowRight } from 'lucide-react';
import { geminiService, WasteAnalysis } from '../../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface WasteScannerProps {
  onAnalysisComplete: (analysis: WasteAnalysis) => void;
}

export default function WasteScanner({ onAnalysisComplete }: WasteScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<WasteAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImage(reader.result as string);
        analyzeWaste(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeWaste = async (base64: string) => {
    setIsScanning(true);
    setAnalysis(null);
    setError(null);
    try {
      const result = await geminiService.identifyWaste(base64);
      setAnalysis(result);
      onAnalysisComplete(result);
    } catch (err) {
      setError("Failed to analyze image. Please try again.");
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const reset = () => {
    setImage(null);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white/50 backdrop-blur-sm">
           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">AI Vision Module</span>
           <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">LIVE_READY</span>
           </div>
        </div>

        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div 
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 space-y-6 px-6"
            >
              <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-inner">
                <Camera className="w-10 h-10" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Initialize Scanner</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto leading-relaxed">Point your device at any waste object for zero-latency material identification.</p>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 active:scale-95 transition-all flex items-center gap-3"
              >
                <Upload className="w-5 h-5" />
                Upload Context
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 space-y-6"
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-2xl group flex items-center justify-center">
                <img src={image} alt="Waste" className="w-full h-full object-cover opacity-60 grayscale-[0.2]" />
                <div className="absolute inset-0 border-[16px] border-white/5 pointer-events-none" />
                
                {isScanning ? (
                  <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-4">
                    <div className="relative w-24 h-24">
                       <Loader2 className="w-24 h-24 text-emerald-400 animate-spin absolute inset-0 opacity-20" />
                       <Camera className="w-10 h-10 absolute inset-0 m-auto text-emerald-400" />
                    </div>
                    <p className="font-black text-sm tracking-[0.3em] uppercase animate-pulse">Analyzing...</p>
                  </div>
                ) : (
                   <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
                      <div className="w-32 h-32 border-2 border-emerald-400/50 rounded-lg shadow-[0_0_20px_rgba(52,211,153,0.3)] p-2 backdrop-blur-sm bg-emerald-900/20">
                         <span className="text-[10px] text-emerald-300 font-black tracking-tighter uppercase">OBJ_DETECT_01</span>
                      </div>
                      <button 
                        onClick={reset}
                        className="pointer-events-auto bg-white/20 backdrop-blur-md p-2 rounded-xl text-white hover:bg-white/40 transition-all shadow-xl"
                      >
                        <X className="w-5 h-5" />
                      </button>
                   </div>
                )}
              </div>

              {analysis && (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-3xl font-black text-slate-800 tracking-tight">{analysis.materialType}</h4>
                      <div className="flex items-center gap-3 mt-1.5">
                         <span className="text-[10px] font-black px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-700 tracking-widest uppercase">
                           {analysis.isRecyclable ? 'RECYCLABLE' : 'NON-RECYCLABLE'}
                         </span>
                         <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Conf: {(analysis.confidenceScore * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Bin</p>
                       <p className="text-2xl font-black text-blue-600">{analysis.segregationBin}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-3 text-slate-400">
                           <Info className="w-4 h-4" />
                           <p className="text-[10px] font-black uppercase tracking-widest">Protocol</p>
                        </div>
                        <p className="text-sm text-slate-600 font-medium leading-relaxed">{analysis.disposalInstructions}</p>
                     </div>
                     {analysis.hazardWarnings && (
                        <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100">
                           <div className="flex items-center gap-2 mb-3 text-rose-800">
                              <AlertTriangle className="w-4 h-4" />
                              <p className="text-[10px] font-black uppercase tracking-widest">Hazards</p>
                           </div>
                           <p className="text-sm text-rose-700 font-medium leading-relaxed">{analysis.hazardWarnings}</p>
                        </div>
                     )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-600 p-4 rounded-xl border border-rose-100 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
  )
}
