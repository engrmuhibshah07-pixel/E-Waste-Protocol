import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Info, Leaf, Droplets, Wind, Zap, Trash2, Award, ArrowUpRight, ArrowDownRight, Smartphone, Banknote, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

const impactData = [
  { name: 'Mon', co2: 2.4, water: 45, waste: 1.2 },
  { name: 'Tue', co2: 1.8, water: 30, waste: 0.8 },
  { name: 'Wed', co2: 3.2, water: 60, waste: 2.1 },
  { name: 'Thu', co2: 2.1, water: 35, waste: 0.9 },
  { name: 'Fri', co2: 2.5, water: 50, waste: 1.4 },
  { name: 'Sat', co2: 0.8, water: 15, waste: 0.4 },
  { name: 'Sun', co2: 0.4, water: 10, waste: 0.2 },
];

const wasteComposition = [
  { name: 'Plastic', value: 40, color: '#10b981' },
  { name: 'Paper', value: 30, color: '#3b82f6' },
  { name: 'Metal', value: 15, color: '#6366f1' },
  { name: 'Glass', value: 10, color: '#f59e0b' },
  { name: 'Other', value: 5, color: '#94a3b8' },
];

export default function EcoDashboard() {
  const [stats, setStats] = useState({
    co2Saved: 12.4,
    waterSaved: 420,
    wasteDiverted: 18.2,
    energySaved: 89,
    itemsRecycled: 42,
    moneySaved: 156.50
  });
  const [reputation, setReputation] = useState(1250);

  useEffect(() => {
    if (!auth.currentUser) return;

    const userRef = doc(db, 'users', auth.currentUser.uid);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.impactStats) {
          setStats(prev => ({ ...prev, ...data.impactStats }));
        }
        if (data.reputation !== undefined) {
          setReputation(data.reputation);
        }
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser?.uid}`);
    });

    return () => unsubscribe();
  }, []);

  const statItems = [
    { label: 'Items Recycled', value: stats.itemsRecycled.toString(), unit: 'units', icon: Smartphone, color: 'emerald', trend: '+18%' },
    { label: 'CO2 Saved', value: stats.co2Saved.toString(), unit: 'kg', icon: Wind, color: 'blue', trend: '+12%' },
    { label: 'Waste Diverted', value: stats.wasteDiverted.toString(), unit: 'kg', icon: Trash2, color: 'amber', trend: '+24%' },
    { label: 'Money Saved', value: stats.moneySaved.toFixed(2), unit: '$', icon: Banknote, color: 'indigo', trend: '+35%' },
  ];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
           <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified Eco Account</span>
           </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Personal Dashboard</h2>
          <p className="text-slate-500 font-medium text-lg leading-tight">Quantum tracking of your planetary contribution.</p>
        </div>
        <div className="flex items-center gap-4">
           <div className="bg-slate-900 p-4 rounded-[32px] text-white shadow-xl flex items-center gap-4 px-8 border border-white/10">
              <div>
                 <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Eco Score</p>
                 <p className="text-2xl font-black tracking-tighter">{reputation.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                 <Award className="w-5 h-5 text-emerald-400" />
              </div>
           </div>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statItems.map((stat, i) => (
          <div key={i} className="bg-white p-7 rounded-[40px] border border-slate-200 shadow-sm relative overflow-hidden group hover:border-emerald-200 transition-colors">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-500/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700`} />
            <div className={`w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-${stat.color}-600 mb-6 shadow-sm`}>
               <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
            <div className="flex items-baseline gap-1 mt-1">
               <span className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</span>
               <span className="text-xs font-black text-slate-400 uppercase">{stat.unit}</span>
            </div>
            <div className="mt-6 flex items-center gap-2">
               <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 text-[10px] font-black px-2 py-0.5 rounded-lg border border-emerald-100">
                 <ArrowUpRight className="w-3 h-3" />
                 {stat.trend}
               </div>
               <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Growth Index</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
           <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                 <div className="w-2 h-8 bg-emerald-600 rounded-full" />
                 <h3 className="font-black text-xl text-slate-900 tracking-tight">Environmental Yield</h3>
              </div>
              <div className="flex items-center gap-6">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">CO2_EMISSIONS</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">H2O_RESOURCE</span>
                 </div>
              </div>
           </div>
           <div className="h-[300px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={impactData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                       <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                       </linearGradient>
                       <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}}
                      dy={15}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} 
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '24px', 
                        border: '1px solid #f1f5f9', 
                        boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)',
                        padding: '16px',
                        fontSize: '12px',
                        fontWeight: '800',
                        textTransform: 'uppercase'
                      }}
                      itemStyle={{ padding: '2px 0' }}
                    />
                    <Area type="monotone" dataKey="co2" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorCo2)" />
                    <Area type="monotone" dataKey="water" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorWater)" />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Global Goal Progress */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
           <h3 className="font-black text-xl text-slate-900 tracking-tight mb-2">Personal Goal</h3>
           <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-10">Target Completion</p>
           
           <div className="flex-1 flex flex-col items-center justify-center">
              <div className="relative w-48 h-48 mb-8">
                 <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                    <circle 
                      cx="50" cy="50" r="40" 
                      className="fill-none stroke-slate-100" strokeWidth="8"
                    />
                    <motion.circle 
                      cx="50" cy="50" r="40" 
                      className="fill-none stroke-emerald-500" 
                      strokeWidth="8" 
                      strokeLinecap="round"
                      strokeDasharray="251.2"
                      initial={{ strokeDashoffset: 251.2 }}
                      animate={{ strokeDashoffset: 251.2 * (1 - 0.72) }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                 </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-slate-900 tracking-tighter">72%</span>
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Achieved</span>
                 </div>
              </div>

              <div className="w-full space-y-4">
                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-400">Current Phase</span>
                    <span className="text-slate-900">Guardian Protocol</span>
                 </div>
                 <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-900 w-[72%]" />
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Neighborhood Leaderboard Preview */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
         <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <div className="bg-amber-100 p-2 rounded-lg">
                  <Award className="w-5 h-5 text-amber-600" />
               </div>
               <h3 className="font-bold text-xl">Top Eco Heroes</h3>
            </div>
            <button className="text-emerald-600 font-bold text-sm hover:underline">View All Leaders</button>
         </div>

         <div className="space-y-4">
            {[
              { rank: 1, name: 'Sarah Jenkins', score: 4850, level: 'Guardian', avatar: 'SJ' },
              { rank: 2, name: 'Eco Team A', score: 4210, level: 'Legend', avatar: 'TA' },
              { rank: 3, name: 'Marcus Wong', score: 3890, level: 'Advocate', avatar: 'MW' },
            ].map((leader, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-colors cursor-pointer">
                 <div className="flex items-center gap-4">
                    <span className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm",
                      leader.rank === 1 ? "bg-amber-100 text-amber-600" : "bg-slate-200 text-slate-500"
                    )}>
                      {leader.rank}
                    </span>
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                       {leader.avatar}
                    </div>
                    <div>
                       <p className="font-bold text-slate-800">{leader.name}</p>
                       <p className="text-xs text-slate-400 font-medium">{leader.level}</p>
                    </div>
                 </div>
                 <div className="text-right">
                    <p className="font-black text-emerald-600">{leader.score.toLocaleString()}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Points</p>
                 </div>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}
