import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, 
  Battery, 
  Plug, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  LocateFixed,
  ArrowRight,
  Info,
  Wrench,
  Cpu,
  MapPin,
  Loader2,
  Navigation,
  Globe
} from 'lucide-react';
import { cn } from '../../lib/utils';

type EWasteType = 'phone' | 'battery' | 'charger' | 'other';

interface Step {
  title: string;
  desc: string;
  critical?: boolean;
}

interface DisposalNode {
  id: string;
  name: string;
  type: 'Certified R2' | 'e-Stewards' | 'Municipal Hub';
  distance: number;
  address: string;
}

const MASTER_NODES: DisposalNode[] = [
  { id: '1', name: 'TechCycle Center', type: 'Certified R2', distance: 1.2, address: '128 Industrial Way' },
  { id: '2', name: 'Eco-Electric Hub', type: 'e-Stewards', distance: 2.5, address: '45 Green St' },
  { id: '3', name: 'PureVolt Recycling', type: 'Certified R2', distance: 3.8, address: '99 Silicon Rd' },
  { id: '4', name: 'Battery Safe Vault', type: 'e-Stewards', distance: 0.8, address: '12 Energy Ave' },
  { id: '5', name: 'Metro E-Station', type: 'Municipal Hub', distance: 5.2, address: '500 Public Plaza' },
];

const eWasteProtocols: Record<EWasteType, {
  title: string;
  icon: any;
  color: string;
  description: string;
  steps: Step[];
  recyclingValue: 'High' | 'Medium' | 'Critical';
}> = {
  phone: {
    title: 'Mobile Devices',
    icon: Smartphone,
    color: 'emerald',
    description: 'Contains precious metals (gold, silver, copper) and hazardous lithium-ion batteries.',
    recyclingValue: 'High',
    steps: [
      { title: 'Data Deletion', desc: 'Perform a factory reset and remove your SIM card/eSIM profiles.', critical: true },
      { title: 'Screen Integrity', desc: 'If the screen is shattered, place in a sealed bag to contain micro-glass.', critical: false },
      { title: 'Battery State', desc: 'If the device is swollen, do not charge it. Treat as a fire hazard.', critical: true },
    ]
  },
  battery: {
    title: 'Batteries',
    icon: Battery,
    color: 'amber',
    description: 'Highly reactive materials. Can cause chemical fires if damaged or short-circuited.',
    recyclingValue: 'Critical',
    steps: [
      { title: 'Terminal Protection', desc: 'Cover contacts with clear tape to prevent accidental discharge.', critical: true },
      { title: 'Leakage Check', desc: 'Place leaking batteries in a double bag with sand or cat litter.', critical: true },
      { title: 'Zero Trash Policy', desc: 'Never dispose of batteries in general waste. Even AA batteries.', critical: true },
    ]
  },
  charger: {
    title: 'Cables & Power',
    icon: Plug,
    color: 'blue',
    description: 'Valuable copper and plastic insulation. Often the easiest e-waste to process.',
    recyclingValue: 'Medium',
    steps: [
      { title: 'Coil & Secure', desc: 'Tie cables to prevent tangling in recycling machinery.', critical: false },
      { title: 'Plug Check', desc: 'Check if the transformer (the brick) is getting unusually hot.', critical: false },
      { title: 'Port Inspection', desc: 'Clean ports to see if the cable is actually broken or just dirty.', critical: false },
    ]
  },
  other: {
    title: 'Miscellaneous Tech',
    icon: Cpu,
    color: 'slate',
    description: 'Laptops, tablets, and circuit boards from household appliances.',
    recyclingValue: 'High',
    steps: [
      { title: 'Storage Removal', desc: 'Physically destroy or wipe hard drives and SSDs.', critical: true },
      { title: 'Cord Removal', desc: 'Cut cords off if possible (for non-battery units) for separate processing.', critical: false },
      { title: 'Peripheral Check', desc: 'Remove AA/AAA batteries from remote controls or mice.', critical: true },
    ]
  }
};

export default function EWasteModule() {
  const [selectedType, setSelectedType] = useState<EWasteType | null>(null);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [nearbyNodes, setNearbyNodes] = useState<DisposalNode[]>(MASTER_NODES.slice(0, 3));

  const findNearbyNodes = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          // Simulate processing
          setTimeout(() => {
            const localMatches = [...MASTER_NODES]
              .sort(() => Math.random() - 0.5)
              .slice(0, 3)
              .map(node => ({
                ...node,
                distance: parseFloat((Math.random() * 5 + 0.5).toFixed(1))
              }));
            setNearbyNodes(localMatches);
            setIsLocating(false);
          }, 1500);
        },
        (error) => {
          console.error("Location error:", error);
          setIsLocating(false);
        }
      );
    } else {
      setIsLocating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-2">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">E-Waste Protocol</h2>
          <p className="text-slate-500 font-medium tracking-tight">Technical disposal guides for hazardous electronics.</p>
        </div>
        <div className="flex items-center gap-4 bg-amber-50 border border-amber-100 px-6 py-3 rounded-2xl">
           <AlertTriangle className="w-5 h-5 text-amber-600 animate-pulse" />
           <div>
              <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest leading-none mb-1">Safety Warning</p>
              <p className="text-xs text-amber-700 font-medium">Never crush or puncture tech items.</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Selection Area */}
        <div className="lg:col-span-1 space-y-4">
           {Object.entries(eWasteProtocols).map(([key, info]) => {
             const Icon = info.icon;
             const isSelected = selectedType === key;
             return (
               <button
                 key={key}
                 onClick={() => setSelectedType(key as EWasteType)}
                 className={cn(
                   "w-full text-left p-6 rounded-[32px] border transition-all duration-300 group relative overflow-hidden",
                   isSelected 
                    ? "bg-slate-900 border-slate-900 text-white shadow-2xl scale-[1.02] z-10" 
                    : "bg-white border-slate-200 text-slate-600 hover:border-emerald-200 hover:bg-slate-50 shadow-sm"
                 )}
               >
                 {isSelected && (
                   <motion.div 
                    layoutId="active-bg"
                    className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-transparent pointer-events-none"
                   />
                 )}
                 <div className="flex items-center gap-5 relative z-10">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                      isSelected ? "bg-white/10 text-emerald-400" : "bg-slate-100 text-slate-400"
                    )}>
                       <Icon className="w-7 h-7" />
                    </div>
                    <div>
                       <h4 className="font-black text-lg tracking-tight leading-none mb-1">{info.title}</h4>
                       <span className={cn(
                         "text-[10px] font-black uppercase tracking-widest",
                         isSelected ? "text-emerald-400" : "text-slate-400"
                       )}>
                         Value: {info.recyclingValue}
                       </span>
                    </div>
                 </div>
               </button>
             );
           })}

           <div className="bg-slate-900 p-8 rounded-[40px] text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Globe className="w-20 h-20" />
              </div>
              <h4 className="font-black mb-2 flex items-center gap-2">
                 <Navigation className="w-4 h-4 text-emerald-400" />
                 Smart Locator
              </h4>
              <p className="text-xs text-slate-400 font-medium leading-relaxed mb-6">Active proximity scanning for certified hardware intake nodes.</p>
              <button 
                onClick={findNearbyNodes}
                disabled={isLocating}
                className="w-full py-4 bg-emerald-600 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-emerald-500 transition-all disabled:opacity-50"
              >
                 {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                 {isLocating ? 'Scanning Vector...' : 'Sync Location'}
              </button>
           </div>
        </div>

        {/* Details Area */}
        <div className="lg:col-span-2">
           <AnimatePresence mode="wait">
              {selectedType ? (
                <motion.div
                  key={selectedType}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-[48px] border border-slate-200 shadow-sm p-12 h-full sticky top-32 overflow-hidden"
                >
                   <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                      {React.createElement(eWasteProtocols[selectedType].icon, { className: "w-64 h-64" })}
                   </div>

                   <div className="relative z-10">
                      <div className="flex items-center gap-4 mb-8">
                         <div className="bg-slate-900 text-white p-3 rounded-xl">
                            <Info className="w-5 h-5" />
                         </div>
                         <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">
                            {eWasteProtocols[selectedType].title} Protocol
                         </h3>
                      </div>

                      <p className="text-slate-500 font-medium text-lg leading-relaxed mb-12 max-w-xl">
                         {eWasteProtocols[selectedType].description}
                      </p>

                      <div className="space-y-6 mb-12">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Safety Vectors</h4>
                         {eWasteProtocols[selectedType].steps.map((step, idx) => (
                           <div key={idx} className="flex gap-6 group">
                              <div className="flex flex-col items-center gap-2">
                                 <div className={cn(
                                   "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 transition-colors",
                                   step.critical ? "bg-rose-100 text-rose-600 group-hover:bg-rose-500 group-hover:text-white" : "bg-emerald-100 text-emerald-600"
                                 )}>
                                    {idx + 1}
                                 </div>
                                 {idx < eWasteProtocols[selectedType].steps.length - 1 && (
                                   <div className="w-px h-full bg-slate-100" />
                                 )}
                              </div>
                              <div className="pb-8">
                                 <h5 className="font-black text-slate-800 mb-1 flex items-center gap-2">
                                    {step.title}
                                    {step.critical && (
                                      <span className="bg-rose-50 text-rose-600 px-2 py-0.5 rounded-md text-[8px] uppercase tracking-widest border border-rose-100 italic">CRITICAL</span>
                                    )}
                                 </h5>
                                 <p className="text-sm text-slate-500 font-medium leading-relaxed">{step.desc}</p>
                              </div>
                           </div>
                         ))}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4 mb-12">
                         <button 
                           onClick={findNearbyNodes}
                           disabled={isLocating}
                           className="flex-1 bg-emerald-600 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                         >
                            {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                            Find Disposal Node
                         </button>
                         <button className="flex-1 bg-slate-900 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all flex items-center justify-center gap-3">
                            <CheckCircle2 className="w-4 h-4" />
                            Mark as Handled
                         </button>
                      </div>

                      <div className="bg-slate-50 border border-slate-100 rounded-[32px] p-8">
                         <div className="flex items-center justify-between mb-6">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                               <MapPin className="w-3 h-3" />
                               Nearby Verified Nodes
                            </h5>
                            {location && (
                               <span className="text-[8px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                                  LAT: {location.lat.toFixed(2)} LNG: {location.lng.toFixed(2)}
                               </span>
                            )}
                         </div>
                         <div className="space-y-4">
                            {nearbyNodes.map((node) => (
                              <div key={node.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 transition-all cursor-pointer group shadow-sm hover:shadow-md">
                                 <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-emerald-600 transition-colors">
                                       <Navigation className="w-5 h-5" />
                                    </div>
                                    <div>
                                       <p className="text-sm font-black text-slate-900 tracking-tight">{node.name}</p>
                                       <div className="flex items-center gap-2">
                                          <p className="text-[10px] text-slate-400 font-bold">{node.type}</p>
                                          <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                          <p className="text-[10px] text-slate-500 font-medium truncate max-w-[120px]">{node.address}</p>
                                       </div>
                                    </div>
                                 </div>
                                 <div className="text-right">
                                    <span className="text-xs font-black text-slate-900 group-hover:text-emerald-600 transition-colors">{node.distance}km</span>
                                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Route</p>
                                 </div>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </motion.div>
              ) : (
                <div className="h-full bg-slate-100/50 rounded-[48px] border-4 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 text-center">
                   <motion.div 
                    initial={{ rotate: 0 }}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="w-24 h-24 bg-white rounded-[32px] shadow-sm flex items-center justify-center text-slate-200 mb-8"
                   >
                      <Cpu className="w-10 h-10" />
                   </motion.div>
                   <div className="max-w-sm space-y-4">
                      <h3 className="text-3xl font-black text-slate-800 tracking-tighter uppercase italic">Ready for Disposal?</h3>
                      <p className="text-slate-500 font-medium leading-relaxed">Select a terminal-stage hardware category from the control panel to initiate safety protocols and retrieve geolocation nodes.</p>
                      <div className="flex items-center justify-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 py-2 px-4 rounded-full border border-emerald-100 border-dashed">
                         <ShieldCheck className="w-3 h-3" />
                         Certified Process Guaranteed
                      </div>
                   </div>
                </div>
              )}
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
