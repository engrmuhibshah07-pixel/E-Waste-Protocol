import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Plus, 
  Search, 
  Filter, 
  Tag, 
  ShoppingBag, 
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  Trophy
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  increment, 
  updateDoc, 
  doc 
} from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

interface Post {
  id: string;
  user: string;
  avatar: string;
  title: string;
  image: string;
  likes: number;
  commentsCount: number;
  category: string;
  authorId: string;
}

interface Listing {
  id: string;
  name: string;
  price: string;
  location: string;
  image: string;
  status: string;
}

interface CommunityHubProps {
  onAuthRequired?: () => void;
}

export default function CommunityHub({ onAuthRequired }: CommunityHubProps) {
  const [activeSubTab, setActiveSubTab] = useState<'feed' | 'marketplace'>('feed');
  const [posts, setPosts] = useState<Post[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const postsQuery = query(collection(db, 'community_posts'), orderBy('createdAt', 'desc'));
    const unsubscribePosts = onSnapshot(postsQuery, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
      setPosts(postsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'community_posts');
    });

    const listingsQuery = query(collection(db, 'marketplace_listings'), orderBy('createdAt', 'desc'));
    const unsubscribeListings = onSnapshot(listingsQuery, (snapshot) => {
      const listingsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
      setListings(listingsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'marketplace_listings');
    });

    return () => {
      unsubscribePosts();
      unsubscribeListings();
    };
  }, []);

  const handleLogin = async () => {
    if (onAuthRequired) {
      onAuthRequired();
    } else {
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } catch (error) {
        console.error("Login failed:", error);
      }
    }
  };

  const createDemoPost = async () => {
    if (!auth.currentUser) {
      handleLogin();
      return;
    }

    const path = 'community_posts';
    try {
      await addDoc(collection(db, path), {
        authorId: auth.currentUser.uid,
        user: auth.currentUser.displayName || 'Anonymous',
        avatar: (auth.currentUser.displayName || 'A').charAt(0).toUpperCase(),
        title: 'New Circular Discovery: ' + new Date().toLocaleTimeString(),
        image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600',
        likes: 0,
        commentsCount: 0,
        category: 'Discovery',
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleLike = async (postId: string) => {
    if (!auth.currentUser) {
      handleLogin();
      return;
    }
    const path = `community_posts/${postId}`;
    try {
      const postRef = doc(db, 'community_posts', postId);
      await updateDoc(postRef, {
        likes: increment(1)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const createDemoListing = async () => {
    if (!auth.currentUser) {
      handleLogin();
      return;
    }
    const path = 'marketplace_listings';
    try {
      await addDoc(collection(db, path), {
        ownerId: auth.currentUser.uid,
        name: 'Circular Material #' + Math.floor(Math.random() * 1000),
        price: 'FREE',
        location: 'Local Node',
        image: 'https://images.unsplash.com/photo-1536631835427-bc0ca296746a?auto=format&fit=crop&q=80&w=200',
        status: 'active',
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Community Hub</h2>
          <p className="text-slate-500 font-medium tracking-tight">Connect with the global circular movement.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-slate-200 overflow-hidden shadow-sm">
                 <img src={`https://i.pravatar.cc/100?img=${i+20}`} alt="user" className="w-full h-full object-cover" />
              </div>
            ))}
            <div className="w-10 h-10 rounded-full border-4 border-white bg-emerald-600 flex items-center justify-center text-[10px] font-black text-white shadow-sm">+42</div>
          </div>
          <button 
            onClick={createDemoPost}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-2"
          >
             <Plus className="w-4 h-4" />
             New Post
          </button>
        </div>
      </div>

      <div className="flex bg-white p-1.5 rounded-[24px] border border-slate-200 w-fit mx-auto lg:mx-2 shadow-sm">
         <button 
          onClick={() => setActiveSubTab('feed')}
          className={cn(
            "px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            activeSubTab === 'feed' ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "text-slate-400 hover:text-slate-600"
          )}
         >
           Idea Feed
         </button>
         <button 
          onClick={() => setActiveSubTab('marketplace')}
          className={cn(
            "px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            activeSubTab === 'marketplace' ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "text-slate-400 hover:text-slate-600"
          )}
         >
           Marketplace
         </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
           {activeSubTab === 'feed' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {posts.map((post) => (
                    <motion.div 
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm group hover:shadow-2xl hover:border-emerald-200 transition-all duration-500"
                    >
                       <div className="h-56 overflow-hidden relative">
                          <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                          <div className="absolute top-4 left-4 bg-white/30 backdrop-blur-md border border-white/40 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white shadow-xl">
                             {post.category}
                          </div>
                       </div>
                       <div className="p-8">
                          <div className="flex items-center gap-3 mb-4">
                             <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-lg shadow-slate-200">
                                {post.avatar}
                             </div>
                             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none pt-1">@{post.user}</span>
                          </div>
                          <h3 className="font-black text-xl mb-6 text-slate-800 leading-tight tracking-tight h-14 line-clamp-2">{post.title}</h3>
                          <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                             <div className="flex items-center gap-6">
                                <button 
                                  onClick={() => handleLike(post.id)}
                                  className="flex items-center gap-2 text-slate-400 hover:text-rose-500 transition-colors"
                                >
                                   <Heart className="w-5 h-5" />
                                   <span className="text-[10px] font-black uppercase tracking-widest">{post.likes}</span>
                                </button>
                                <button className="flex items-center gap-2 text-slate-400 hover:text-emerald-500 transition-colors">
                                   <MessageCircle className="w-5 h-5" />
                                   <span className="text-[10px] font-black uppercase tracking-widest">{post.commentsCount || 0}</span>
                                </button>
                             </div>
                             <button className="text-slate-300 hover:text-slate-500 transition-colors">
                                <Share2 className="w-5 h-5" />
                             </button>
                          </div>
                       </div>
                    </motion.div>
                 ))}
              </div>
           ) : (
              <div className="space-y-6">
                 {listings.map((item) => (
                    <motion.div 
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-8 hover:shadow-xl hover:border-emerald-200 transition-all duration-500 cursor-pointer group"
                    >
                       <div className="w-full sm:w-40 h-40 rounded-2xl overflow-hidden flex-shrink-0 bg-slate-100">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                       </div>
                       <div className="flex-1 flex flex-col justify-between py-2">
                          <div>
                             <div className="flex items-start justify-between">
                                <div>
                                   <h3 className="font-black text-2xl text-slate-900 tracking-tighter leading-tight mb-2">{item.name}</h3>
                                   <div className="flex items-center gap-4 text-slate-400">
                                      <div className="flex items-center gap-1.5">
                                         <MapPin className="w-4 h-4" />
                                         <span className="text-[10px] font-black uppercase tracking-widest">{item.location}</span>
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                         <Clock className="w-4 h-4" />
                                         <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Active Now</span>
                                      </div>
                                   </div>
                                </div>
                                <div className="bg-emerald-900 text-white px-5 py-2 rounded-xl text-xs font-black shadow-lg shadow-emerald-100">
                                   {item.price}
                                </div>
                             </div>
                          </div>
                          <div className="flex gap-4 mt-6">
                             <button className="flex-1 bg-emerald-600 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-50">Exchange Request</button>
                             <button className="bg-slate-50 text-slate-400 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 hover:text-slate-600 transition-all border border-slate-200">Archive</button>
                          </div>
                       </div>
                    </motion.div>
                 ))}
                 <div className="bg-slate-900 p-12 rounded-[40px] flex flex-col items-center text-center space-y-6 relative overflow-hidden shadow-2xl border border-slate-800">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-20" />
                    <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-[24px] flex items-center justify-center text-emerald-400 border border-white/10 shadow-xl mb-2">
                       <ShoppingBag className="w-10 h-10" />
                    </div>
                    <div>
                       <h4 className="font-black text-2xl text-white tracking-tight mb-2">Initialize Local Exchange</h4>
                       <p className="text-slate-400 font-medium max-w-sm mx-auto leading-relaxed">Broadcast your redundant materials to our hyper-local network of creators and upcyclers.</p>
                    </div>
                    <button 
                      onClick={createDemoListing}
                      className="bg-emerald-500 text-emerald-950 px-12 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-400 transition-all active:scale-95 shadow-xl shadow-emerald-500/10 mt-2"
                    >
                      Deploy Listing
                    </button>
                 </div>
              </div>
           )}
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
           <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                 <TrendingUp className="w-4 h-4 text-emerald-600" />
                 Hot Protocols
              </h4>
              <div className="flex flex-wrap gap-2.5">
                 {['#ZeroWaste', '#Upcycling', '#PlasticFree', '#EcoArt', '#CircularEconomy', '#DIY'].map((tag) => (
                    <span key={tag} className="text-[10px] font-black text-slate-500 bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl hover:bg-emerald-600 hover:text-white hover:border-emerald-600 cursor-pointer transition-all shadow-sm">
                       {tag}
                    </span>
                 ))}
              </div>
           </div>

           <div className="bg-emerald-900 p-8 rounded-[32px] text-white shadow-2xl relative overflow-hidden group border border-emerald-800">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
              <div className="relative z-10">
                 <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-emerald-950 mb-6 shadow-xl shadow-emerald-950/20 group-hover:scale-110 transition-transform">
                    <Trophy className="w-6 h-6" />
                 </div>
                 <h4 className="font-black text-xl mb-2 tracking-tight group-hover:text-emerald-400 transition-colors">Zero Waste Mission</h4>
                 <p className="text-emerald-300/80 font-medium text-sm mb-8 leading-relaxed italic">"Complete the 'Pure-7' protocol to earn elite reputation status."</p>
                 <button className="w-full bg-white text-emerald-950 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-100 transition-all shadow-xl shadow-emerald-950/40">
                    Join Node
                    <ArrowRight className="w-4 h-4" />
                 </button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
