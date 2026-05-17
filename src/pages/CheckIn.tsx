import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Slider } from '../components/ui/slider';
import { Switch } from '../components/ui/switch';
import { toast } from 'sonner';
import { Brain, Heart, Sparkles, Smile, Meh, Frown, Angry, Laugh, CloudRain, HeartCrack, Annoyed } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const painScale = [
  { value: 0, label: "0 - No Hurt", icon: Laugh, color: "text-emerald-400", bgColor: "bg-emerald-400/10", border: "border-emerald-500/20", solidBg: "bg-emerald-400" },
  { value: 1, label: "1 - Very Mild", icon: Smile, color: "text-emerald-300", bgColor: "bg-emerald-400/10", border: "border-emerald-500/20", solidBg: "bg-emerald-300" },
  { value: 2, label: "2 - Hurts A Bit", icon: Smile, color: "text-lime-400", bgColor: "bg-lime-400/10", border: "border-lime-500/20", solidBg: "bg-lime-400" },
  { value: 3, label: "3 - Tolerable", icon: Meh, color: "text-lime-300", bgColor: "bg-lime-400/10", border: "border-lime-500/20", solidBg: "bg-lime-300" },
  { value: 4, label: "4 - Hurts More", icon: Meh, color: "text-yellow-400", bgColor: "bg-yellow-400/10", border: "border-yellow-500/20", solidBg: "bg-yellow-400" },
  { value: 5, label: "5 - Distracting", icon: Frown, color: "text-yellow-500", bgColor: "bg-yellow-500/10", border: "border-yellow-500/20", solidBg: "bg-yellow-500" },
  { value: 6, label: "6 - Hurts Even More", icon: Frown, color: "text-orange-400", bgColor: "bg-orange-400/10", border: "border-orange-500/20", solidBg: "bg-orange-400" },
  { value: 7, label: "7 - Unmanageable", icon: Annoyed, color: "text-orange-500", bgColor: "bg-orange-500/10", border: "border-orange-500/20", solidBg: "bg-orange-500" },
  { value: 8, label: "8 - Hurts Whole Lot", icon: Angry, color: "text-red-400", bgColor: "bg-red-400/10", border: "border-red-500/20", solidBg: "bg-red-400" },
  { value: 9, label: "9 - Severe", icon: Angry, color: "text-red-500", bgColor: "bg-red-500/10", border: "border-red-500/20", solidBg: "bg-red-500" },
  { value: 10, label: "10 - Hurts Worst", icon: HeartCrack, color: "text-rose-500", bgColor: "bg-rose-500/10", border: "border-rose-500/20", solidBg: "bg-rose-500" },
];

export default function CheckIn() {
  const { user, userDoc } = useAuth();
  const [emotion, setEmotion] = useState('');
  const [intensity, setIntensity] = useState([0]);
  const [trigger, setTrigger] = useState('');
  const [bodyCue, setBodyCue] = useState('');
  const [need, setNeed] = useState('');
  const [privateNote, setPrivateNote] = useState('');
  const [sharePartner, setSharePartner] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!user || !emotion) return;
    setIsSubmitting(true);
    try {
      const checkinRef = doc(collection(db, `users/${user.uid}/checkins`));
      await setDoc(checkinRef, {
        userId: user.uid,
        coupleId: userDoc?.coupleId || '',
        intensity: intensity[0],
        emotion,
        trigger,
        bodyCue,
        need,
        privateNote,
        shareLevel: sharePartner ? 'partner' : 'private',
        recommendedSkill: '',
        aiSummary: '', // Kept for schema backwards compatibility
        createdAt: serverTimestamp()
      });
      toast.success("Emotional check-in saved safely.");
      // reset
      setEmotion(''); setTrigger(''); setNeed(''); setBodyCue(''); setPrivateNote(''); setIntensity([0]);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}/checkins`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getActiveScale = () => {
    return painScale.find(p => p.value === intensity[0]) || painScale[0];
  };

  const activeScale = getActiveScale();
  const ActiveIcon = activeScale.icon;

  return (
    <div className="space-y-6 text-sm">
      <div className="flex bg-indigo-950/30 border border-indigo-500/20 rounded-3xl p-6 gap-4 items-start shadow-inner backdrop-blur-md">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex flex-shrink-0 items-center justify-center border border-indigo-500/30">
          <Brain className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-100 tracking-tight">Emotional Check-In</h2>
          <p className="text-sm text-indigo-200 mt-1 leading-relaxed">Naming our emotions helps shift us back into regulation. Take your time.</p>
        </div>
      </div>

      <Card className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
        <CardContent className="pt-8 space-y-8">
          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">Top Emotion right now</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" placeholder="e.g. Overwhelmed, numb, anxious..." value={emotion} onChange={e=>setEmotion(e.target.value)} />
          </div>

          <div className="space-y-6 bg-gradient-to-br from-white/5 to-transparent p-6 rounded-3xl border border-white/10 relative overflow-hidden">
            {/* Background glow to add "glitter" / mood color */}
            <div className={`absolute inset-0 opacity-20 blur-3xl transition-colors duration-1000 ${activeScale.bgColor}`} pointer-events-none="true" />
            
            <div className="flex justify-between items-center relative z-10">
              <Label className="text-gray-300 font-medium">Emotional Intensity</Label>
              <span className={`font-bold text-lg px-3 py-1 rounded-full border shadow-lg transition-colors ${activeScale.bgColor} ${activeScale.border} ${activeScale.color}`}>
                {intensity[0]} / 10
              </span>
            </div>
            
            <div className="flex flex-col items-center py-6 relative z-10 mt-4">
               <motion.div 
                 animate={{
                   backgroundColor: activeScale.bgColor,
                   borderColor: activeScale.border,
                   rotate: (intensity[0] - 5) * 2, // Slight rotate tilt based on scale 0-10
                   scale: 1 + (intensity[0] * 0.015)
                 }}
                 transition={{ type: 'spring', bounce: 0.5 }}
                 className={`w-32 h-32 rounded-[2.5rem] flex items-center justify-center mb-6 shadow-2xl relative border-2 ${activeScale.bgColor} ${activeScale.border}`}
               >
                 <AnimatePresence mode="wait">
                   <motion.div
                     key={activeScale.value}
                     initial={{ scale: 0.8, opacity: 0, rotate: -20 }}
                     animate={{ scale: 1, opacity: 1, rotate: 0 }}
                     exit={{ scale: 0.8, opacity: 0, rotate: 20 }}
                     transition={{ duration: 0.2 }}
                     className="absolute inset-0 flex items-center justify-center"
                   >
                     <ActiveIcon className={`w-16 h-16 transition-colors duration-500 ${activeScale.color} drop-shadow-[0_0_15px_currentColor]`} />
                     
                     {/* Dynamic Sparkles representing intensity */}
                     {intensity[0] > 0 && Array.from({length: Math.max(3, intensity[0] * 2)}).map((_, i) => (
                        <motion.div 
                          key={`glit-${i}`} 
                          initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                          animate={{ 
                            opacity: [0, 1, 0], 
                            scale: [0, 1.5, 0],
                            x: (Math.random() - 0.5) * 120,
                            y: (Math.random() - 0.5) * 120
                          }}
                          transition={{
                            duration: Math.random() * 1.5 + 0.5,
                            repeat: Infinity,
                            repeatDelay: Math.random() * 2
                          }}
                          className={`absolute w-1.5 h-1.5 ${activeScale.solidBg} rounded-full blur-[1px]`} 
                        />
                     ))}
                   </motion.div>
                 </AnimatePresence>
               </motion.div>
               <motion.span 
                 key={activeScale.label}
                 initial={{ y: 5, opacity: 0 }}
                 animate={{ y: 0, opacity: 1 }}
                 className={`text-xl font-black tracking-tight drop-shadow-md ${activeScale.color}`}
               >
                 {activeScale.label}
               </motion.span>
            </div>

            <div className="relative z-10 px-2 mt-4 space-y-4">
              <Slider
                value={intensity}
                onValueChange={(val) => setIntensity(Array.isArray(val) ? val as number[] : [val as number])}
                max={10}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between w-full text-xs font-bold text-gray-500/80 px-1">
                 {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                   <span key={n} className={intensity[0] === n ? activeScale.color : "text-gray-600 transition-colors"}>
                     {n}
                   </span>
                 ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">Where do you feel it in your body?</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" placeholder="e.g. Tight chest, spinning head..." value={bodyCue} onChange={e=>setBodyCue(e.target.value)} />
          </div>

          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">What is the trigger? (If known)</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" placeholder="e.g. Change of plans..." value={trigger} onChange={e=>setTrigger(e.target.value)} />
          </div>

          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">What do you need right now?</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" placeholder="e.g. Space, words of affirmation, quiet..." value={need} onChange={e=>setNeed(e.target.value)} />
          </div>

          <div className="space-y-3">
            <Label className="text-emerald-400 font-medium uppercase tracking-widest text-[10px]">Private Journal Note</Label>
            <Input className="bg-emerald-950/20 border-emerald-500/20 rounded-xl h-12 text-white placeholder:text-emerald-500/50 focus-visible:ring-emerald-500 px-4" placeholder="This will never be shared." value={privateNote} onChange={e=>setPrivateNote(e.target.value)} />
          </div>

          <div className="flex items-center space-x-3 pt-6 border-t border-white/10">
            <Switch checked={sharePartner} onCheckedChange={setSharePartner} id="share" className="data-[state=checked]:bg-indigo-500" disabled={!userDoc?.coupleId} />
            <Label htmlFor="share" className="flex items-center gap-2 cursor-pointer text-gray-300">
              <Heart className="w-4 h-4 text-emerald-500" /> Share non-private fields with partner
            </Label>
          </div>

          <Button disabled={!emotion || isSubmitting} onClick={handleSave} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl h-14 font-bold tracking-wide shadow-lg shadow-indigo-600/20 mt-4">
            Save Check-In
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
