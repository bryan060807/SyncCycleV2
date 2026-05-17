import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Gift, Lock, MessageSquare } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { toast } from 'sonner';

const packs = [
  { id: '1', title: 'Long Distance Connection', desc: 'Questions to close the gap.', color: 'from-blue-500 to-cyan-500', iconColor: 'text-blue-400', questions: ["What is a small detail about my face you remember perfectly?", "What are you most excited to do together next time we meet?"] },
  { id: '2', title: 'Conflict Repair', desc: 'Gentle ways to reconnect after a storm.', color: 'from-emerald-500 to-teal-500', iconColor: 'text-emerald-400', questions: ["What is something I did today that made you feel safe?", "How can I better support you when you are stressed?"] },
  { id: '3', title: 'Affection & Intimacy', desc: 'Sparks and deep appreciation.', color: 'from-rose-500 to-pink-500', iconColor: 'text-rose-400', questions: ["What was my outfit on our best date?", "What is one way you wish I would show affection more often?"] },
  { id: '4', title: 'Hard Conversations', desc: 'Breaking down walls safely.', color: 'from-purple-500 to-indigo-500', iconColor: 'text-purple-400', questions: ["What is a fear you have about our relationship you haven't shared?", "What is something from your past that still hurts to think about?"] }
];

export default function PromptPacks() {
  const { user, coupleDoc } = useAuth();
  const [activePack, setActivePack] = useState<typeof packs[0] | null>(null);

  const assignPrompt = async (question: string) => {
    if (!coupleDoc) return toast.error("Must be paired");
    try {
      const dateKey = new Date().toISOString().split('T')[0];
      const category = activePack?.title || 'General';
      
      // Usually we use ID, for simplicity we push as addDoc if we had a list, or we use setDoc for one per day. 
      // But we just show the prompt here for now as a fun manual thing, or we can add it to 'dailyPrompts'
      // We will just let them answer it mentally for now, or Toast it.
      toast.success("Prompt selected! Discuss it together tonight.");
    } catch(e) {
      console.error(e);
      toast.error("Error doing that.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-950/20 border border-blue-500/20 rounded-3xl p-6 shadow-inner backdrop-blur-md flex gap-4 items-center">
        <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex flex-shrink-0 items-center justify-center border border-blue-500/30">
          <Gift className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-100 tracking-tight">Prompt Packs</h1>
          <p className="text-blue-200/70 text-sm mt-1 leading-relaxed">
            Curated questions to deepen your connection depending on your current focus.
          </p>
        </div>
      </div>

      {!activePack ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {packs.map(pack => (
            <Card key={pack.id} className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md cursor-pointer hover:bg-white/10 transition-all overflow-hidden relative group" onClick={() => setActivePack(pack)}>
              <div className={`absolute inset-0 bg-gradient-to-br ${pack.color} opacity-0 group-hover:opacity-10 transition-opacity`}></div>
              <CardContent className="pt-6 relative z-10">
                 <div className="flex justify-between items-start mb-3">
                   <div className={`w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10 ${pack.iconColor}`}>
                     <MessageSquare className="w-4 h-4" />
                   </div>
                 </div>
                 <h3 className="font-bold text-gray-100 mb-1">{pack.title}</h3>
                 <p className="text-sm text-gray-400">{pack.desc}</p>
                 <div className="text-xs font-bold text-gray-500 mt-4 uppercase tracking-widest flex items-center gap-1">
                   {pack.questions.length} Prompts
                 </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
           <Button onClick={() => setActivePack(null)} variant="ghost" className="text-gray-400 hover:text-white -ml-2 h-8 px-3">← Back to Packs</Button>
           <h2 className="text-2xl font-bold text-white mb-4">{activePack.title}</h2>
           
           {activePack.questions.map((q, i) => (
             <Card key={i} className="bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md hover:bg-white/10 transition-colors">
               <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                 <div className="text-gray-200 font-medium font-serif leading-relaxed text-lg flex-1">
                   "{q}"
                 </div>
                 <Button onClick={() => assignPrompt(q)} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shrink-0 w-full sm:w-auto">
                   Pick This Prompt
                 </Button>
               </CardContent>
             </Card>
           ))}
        </div>
      )}
    </div>
  );
}
