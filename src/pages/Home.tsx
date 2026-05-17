import React, { useState, useEffect } from 'react';
import { useAuth, CoupleDoc } from '../contexts/AuthContext';
import { doc, getDoc, updateDoc, setDoc, collection, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ShieldAlert, Info, MessageSquare, Plus, Clock, CalendarHeart, Gamepad2, Gift, Heart, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function Home() {
  const { user, userDoc, coupleDoc, authError } = useAuth();
  const [partnerDoc, setPartnerDoc] = useState<any>(null);
  const [dailyAnswer, setDailyAnswer] = useState('');
  const [showDailyInput, setShowDailyInput] = useState(false);
  const [isSubmittingPrompt, setIsSubmittingPrompt] = useState(false);
  
  useEffect(() => {
    if (!userDoc?.partnerId) return;
    const unsub = onSnapshot(doc(db, 'users', userDoc.partnerId), snap => {
      if (snap.exists()) setPartnerDoc(snap.data());
    }, err => handleFirestoreError(err, OperationType.GET, `users/${userDoc.partnerId}`));
    return () => unsub();
  }, [userDoc]);

  const updateSignal = async (signal: 'green' | 'yellow' | 'red') => {
    if (!user || (!userDoc)) return;
    try {
      if (userDoc.coupleId) {
        await setDoc(doc(db, `couples/${userDoc.coupleId}/signals/${user.uid}`), {
          userId: user.uid,
          status: signal,
          shareNote: true,
          updatedAt: serverTimestamp()
        });
      }
      await updateDoc(doc(db, 'users', user.uid), {
        currentSignal: signal,
        updatedAt: serverTimestamp()
      });
      toast.success(`Signal updated to ${signal}`);
    } catch(e) {
      handleFirestoreError(e, OperationType.UPDATE, 'users/signals');
    }
  };

  const submitDailyPrompt = async () => {
    if (!user || !dailyAnswer.trim()) return;
    setIsSubmittingPrompt(true);
    try {
      const promptRef = doc(collection(db, 'daily_responses'));
      await setDoc(promptRef, {
        userId: user.uid,
        coupleId: userDoc?.coupleId || '',
        question: "What made you smile today?",
        answer: dailyAnswer,
        createdAt: serverTimestamp()
      });
      toast.success("Answer shared with your partner! ✨", {
        icon: '💖'
      });
      setDailyAnswer('');
      setShowDailyInput(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'daily_responses');
    } finally {
      setIsSubmittingPrompt(false);
    }
  };

  if (authError) return (
    <div className="flex justify-center p-8 text-red-500">
      Error loading profile: {authError}
    </div>
  );

  if (!userDoc) return (
    <div className="flex justify-center p-8 text-gray-500 animate-pulse">
      Loading profile...
    </div>
  );

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      
      {/* Rhythm Streak */}
      {coupleDoc && (
        <motion.div variants={item} className="flex items-center justify-between bg-white/5 border border-white/5 p-4 rounded-3xl backdrop-blur-md relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-transparent to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          <div className="flex items-center gap-3 relative z-10">
             <motion.div 
               animate={{ scale: [1, 1.1, 1] }} 
               transition={{ duration: 2, repeat: Infinity }}
               className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/20"
             >
               <Heart className="w-5 h-5 text-white fill-white" />
             </motion.div>
             <div>
               <div className="text-[10px] font-bold uppercase tracking-widest text-pink-300/70">Connection Rhythm</div>
               <div className="text-xl font-bold text-gray-100">{coupleDoc.currentRhythmStreak || 0} Days Syncing</div>
             </div>
          </div>
          <Sparkles className="w-4 h-4 text-pink-400 opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
        </motion.div>
      )}

      {/* Current Signal */}
      <motion.div variants={item}>
        <Card className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">
          <CardHeader className="pb-3 border-b border-white/5">
            <CardTitle className="text-gray-100 italic">My Signal</CardTitle>
            <CardDescription className="text-gray-400">How regulated are you feeling right now?</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 grid grid-cols-3 gap-2 sm:gap-3">
            <button 
              onClick={() => updateSignal('green')}
              className={`flex-1 p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${userDoc.currentSignal === 'green' ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/20' : 'border-white/10 hover:border-emerald-500/50 bg-white/5'}`}
            >
              <div className={`w-8 h-8 rounded-full shadow-sm ${userDoc.currentSignal === 'green' ? 'bg-emerald-500 shadow-[0_0_12px_rgba(52,211,153,0.8)]' : 'bg-gray-600'}`} />
              <span className={`font-semibold ${userDoc.currentSignal === 'green' ? 'text-emerald-400' : 'text-gray-400'}`}>Green</span>
              <span className="text-[10px] text-gray-500 text-center uppercase tracking-tighter leading-none">Regulated</span>
            </button>
            
            <button 
              onClick={() => updateSignal('yellow')}
              className={`flex-1 p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${userDoc.currentSignal === 'yellow' ? 'border-yellow-500 bg-yellow-500/10 ring-2 ring-yellow-500/20' : 'border-white/10 hover:border-yellow-500/50 bg-white/5'}`}
            >
              <div className={`w-8 h-8 rounded-full shadow-sm ${userDoc.currentSignal === 'yellow' ? 'bg-yellow-500 shadow-[0_0_12px_rgba(234,179,8,0.8)]' : 'bg-gray-600'}`} />
              <span className={`font-semibold ${userDoc.currentSignal === 'yellow' ? 'text-yellow-400' : 'text-gray-400'}`}>Yellow</span>
              <span className="text-[10px] text-gray-500 text-center uppercase tracking-tighter leading-none">Struggling</span>
            </button>
            
            <button 
              onClick={() => updateSignal('red')}
              className={`flex-1 p-4 rounded-2xl border transition-all flex flex-col items-center gap-2 ${userDoc.currentSignal === 'red' ? 'border-red-500 bg-red-500/10 ring-2 ring-red-500/20' : 'border-white/10 hover:border-red-500/50 bg-white/5'}`}
            >
              <div className={`w-8 h-8 rounded-full shadow-sm ${userDoc.currentSignal === 'red' ? 'bg-red-500 shadow-[0_0_12px_rgba(248,113,113,0.8)]' : 'bg-gray-600'}`} />
              <span className={`font-semibold ${userDoc.currentSignal === 'red' ? 'text-red-400' : 'text-gray-400'}`}>Red</span>
              <span className="text-[10px] text-gray-500 text-center uppercase tracking-tighter leading-none">Pause</span>
            </button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Partner Signal */}
      {partnerDoc && (
        <motion.div variants={item}>
          <Card className="bg-white/2 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-md relative">
            <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-10 rounded-full ${
               partnerDoc.currentSignal === 'green' ? 'bg-emerald-500' :
               partnerDoc.currentSignal === 'yellow' ? 'bg-yellow-500' :
               partnerDoc.currentSignal === 'red' ? 'bg-red-500' : 'bg-gray-600'
            }`} />
            <CardHeader className="pb-3 border-b border-white/5">
               <CardTitle className="text-gray-100 flex items-center gap-2 text-sm italic">
                 <div className={`w-2 h-2 rounded-full animate-pulse ${
                    partnerDoc.currentSignal === 'green' ? 'bg-emerald-500' :
                    partnerDoc.currentSignal === 'yellow' ? 'bg-yellow-500' :
                    partnerDoc.currentSignal === 'red' ? 'bg-red-500' : 'bg-gray-600'
                 }`} />
                 Partner's Signal
               </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 flex items-center gap-4">
               <div className={`w-8 h-8 rounded-full shadow-sm flex items-center justify-center ${
                 partnerDoc.currentSignal === 'green' ? 'bg-emerald-500/20 border border-emerald-500/30' :
                 partnerDoc.currentSignal === 'yellow' ? 'bg-yellow-500/20 border border-yellow-500/30' :
                 partnerDoc.currentSignal === 'red' ? 'bg-red-500/20 border border-red-500/30' : 'bg-gray-600/20 border border-white/10'
               }`}>
                  <div className={`w-3 h-3 rounded-full ${
                    partnerDoc.currentSignal === 'green' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.8)]' :
                    partnerDoc.currentSignal === 'yellow' ? 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.8)]' :
                    partnerDoc.currentSignal === 'red' ? 'bg-red-500 shadow-[0_0_8px_rgba(248,113,113,0.8)]' : 'bg-gray-400'
                  }`} />
               </div>
               <span className={`font-black uppercase tracking-widest text-xs ${
                 partnerDoc.currentSignal === 'green' ? 'text-emerald-400' :
                 partnerDoc.currentSignal === 'yellow' ? 'text-yellow-400' :
                 partnerDoc.currentSignal === 'red' ? 'text-red-400' : 'text-gray-400'
               }`}>{partnerDoc.currentSignal || 'Not Set'}</span>
            </CardContent>
          </Card>
        </motion.div>
      )}
      
      {userDoc.currentSignal === 'red' && (
        <motion.div variants={item} className="bg-red-950/20 border border-red-500/20 rounded-[32px] p-6 flex flex-col gap-3 shadow-inner relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center gap-2 text-red-500 font-black uppercase tracking-widest text-[10px]">
            <ShieldAlert className="w-5 h-5 animate-bounce" />
            Red State Active
          </div>
          <p className="text-red-200/80 text-sm leading-relaxed font-serif italic">Please do not engage in heavy communication. Use your grounding steps or start a Pause Cycle if you are in conflict.</p>
        </motion.div>
      )}

      {/* Daily Prompt Sample */}
      {userDoc.currentSignal !== 'red' && (!partnerDoc || partnerDoc.currentSignal !== 'red') && (
        <motion.div 
          variants={item}
          whileHover={{ scale: 1.01 }}
          className="relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[34px] opacity-10 group-hover:opacity-20 transition-opacity blur-sm" />
          <Card className="bg-[#18181b]/60 border border-white/5 rounded-[32px] shadow-2xl backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4">
              <Sparkles className="w-5 h-5 text-indigo-400/50 group-hover:text-indigo-400 animate-pulse transition-colors" />
            </div>
            <CardHeader className="pb-2">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400/80 mb-2">Daily Journey</div>
              <CardTitle className="text-gray-100 leading-tight text-xl font-serif italic">What made you smile today?</CardTitle>
            </CardHeader>
            <CardContent>
              <AnimatePresence mode="wait">
                {!showDailyInput ? (
                  <motion.div
                    key="button"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Button 
                      onClick={() => setShowDailyInput(true)}
                      className="w-full bg-white text-black hover:bg-gray-200 rounded-2xl h-14 font-black uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] group/btn"
                    >
                      <MessageSquare className="w-4 h-4 mr-2 group-hover/btn:rotate-12 transition-transform" /> Share Answer
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="input"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="space-y-3"
                  >
                    <textarea
                      autoFocus
                      value={dailyAnswer}
                      onChange={(e) => setDailyAnswer(e.target.value)}
                      placeholder="Type your answer..."
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[100px] resize-none"
                    />
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => setShowDailyInput(false)}
                        variant="ghost" 
                        className="flex-1 text-gray-400 hover:text-white rounded-xl h-12"
                      >
                        Cancel
                      </Button>
                      <Button 
                        disabled={!dailyAnswer.trim() || isSubmittingPrompt}
                        onClick={submitDailyPrompt}
                        className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-12 font-bold"
                      >
                        {isSubmittingPrompt ? 'Sharing...' : 'Share Now'}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Couple Tools Grid */}
      <div className="grid grid-cols-2 gap-3">
        <ToolCard to="/timeline" icon={<Clock className="text-orange-400" />} bg="bg-orange-500/10" color="text-orange-400" title="Timeline" desc="Milestones" />
        <ToolCard to="/dates" icon={<CalendarHeart className="text-rose-400" />} bg="bg-rose-500/10" color="text-rose-400" title="Date Creator" desc="AI Activities" />
        <ToolCard to="/quiz" icon={<Gamepad2 className="text-purple-400" />} bg="bg-purple-500/10" color="text-purple-400" title="The Leveler" desc="How well do you know?" />
        <ToolCard to="/prompts" icon={<Gift className="text-blue-400" />} bg="bg-blue-500/10" color="text-blue-400" title="Sync Cards" desc="Deep Prompts" />
      </div>

    </motion.div>
  );
}

function ToolCard({ to, icon, bg, color, title, desc }: any) {
  return (
    <motion.div variants={item}>
      <Link to={to} className="group relative block">
        <div className={`absolute inset-0 rounded-[32px] bg-gradient-to-br ${color.replace('text-', 'from-')}/5 opacity-0 group-hover:opacity-100 transition-opacity blur-lg`} />
        <div className="bg-white/2 border border-white/5 p-5 rounded-[32px] hover:bg-white/5 transition-all shadow-xl backdrop-blur-md flex flex-col gap-4 relative z-10 h-full">
          <div className={`w-12 h-12 rounded-2xl ${bg} border border-white/5 flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}>
            {React.cloneElement(icon, { className: 'w-6 h-6' })}
          </div>
          <div>
            <div className="font-bold text-gray-100 group-hover:text-white transition-colors">{title}</div>
            <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest mt-1">{desc}</div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
