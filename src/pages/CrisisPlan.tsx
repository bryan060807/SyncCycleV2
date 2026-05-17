import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ShieldAlert, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function CrisisPlan() {
  const { user } = useAuth();
  const [plan, setPlan] = useState({
    warningSigns: '',
    triggers: '',
    groundingSteps: '',
    copingStrategies: '',
    partnerDos: '',
    partnerDonts: '',
    safeWord: '',
    emergencyText: '',
  });

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      try {
        const docRef = doc(db, `users/${user.uid}/crisisPlan/main`);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          setPlan(prev => ({...prev, ...snapshot.data()}));
        }
      } catch(e) {
        handleFirestoreError(e, OperationType.GET, `users/${user.uid}/crisisPlan/main`);
      }
    };
    fetch();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    try {
      const docRef = doc(db, `users/${user.uid}/crisisPlan/main`);
      await setDoc(docRef, {
        ...plan,
        sharePartnerSummary: false,
        updatedAt: serverTimestamp()
      });
      toast.success("Crisis plan saved safely.");
    } catch(e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}/crisisPlan/main`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-red-950/30 border border-red-500/20 rounded-3xl p-6 shadow-inner backdrop-blur-md flex gap-4 items-start">
        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex flex-shrink-0 items-center justify-center border border-red-500/30">
          <ShieldAlert className="w-5 h-5 text-red-500" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-100 tracking-tight">Private Crisis Plan</h1>
          <p className="text-red-300 text-sm mt-1 leading-relaxed">
            Fill this out when you are calm (Green signal). It is completely private to you unless you explicitly share parts of it with your partner later.
          </p>
        </div>
      </div>

      <Card className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
        <CardHeader className="pb-4 border-b border-white/5">
          <CardTitle className="text-gray-100 text-lg">My Triggers & Warning Signs</CardTitle>
          <CardDescription className="text-gray-400">How to tell I'm heading towards the red zone.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">Warning Signs (e.g. pacing, quiet, short breaths)</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" value={plan.warningSigns} onChange={e=>setPlan({...plan, warningSigns: e.target.value})} />
          </div>
          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">Triggers (e.g. feeling ignored, raised voices)</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" value={plan.triggers} onChange={e=>setPlan({...plan, triggers: e.target.value})} />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
        <CardHeader className="pb-4 border-b border-white/5">
          <CardTitle className="text-gray-100 text-lg">Regulation Strategy</CardTitle>
          <CardDescription className="text-gray-400">What physically and mentally helps me return to baseline.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">Top Grounding Steps (e.g. ice water, TIPP skills)</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" value={plan.groundingSteps} onChange={e=>setPlan({...plan, groundingSteps: e.target.value})} />
          </div>
          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">Coping Strategies</Label>
            <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" value={plan.copingStrategies} onChange={e=>setPlan({...plan, copingStrategies: e.target.value})} />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-emerald-950/20 border border-emerald-500/20 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
        <CardHeader className="pb-4 border-b border-emerald-500/20 bg-emerald-900/10">
           <CardTitle className="text-emerald-400 text-lg">Partner Guidelines</CardTitle>
           <CardDescription className="text-emerald-200/70">What helps and hurts during dysregulation.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="space-y-3">
            <Label className="text-emerald-200 font-medium">Partner Do's</Label>
            <Input className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl h-12 text-white placeholder:text-emerald-500/40 focus-visible:ring-emerald-500 px-4" value={plan.partnerDos} onChange={e=>setPlan({...plan, partnerDos: e.target.value})} />
          </div>
          <div className="space-y-3">
            <Label className="text-emerald-200 font-medium">Partner Don'ts</Label>
            <Input className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl h-12 text-white placeholder:text-emerald-500/40 focus-visible:ring-emerald-500 px-4" value={plan.partnerDonts} onChange={e=>setPlan({...plan, partnerDonts: e.target.value})} />
          </div>
          <div className="space-y-3">
            <Label className="text-emerald-200 font-medium">Stop/Safe Word</Label>
            <Input className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl h-12 text-white placeholder:text-emerald-500/40 focus-visible:ring-emerald-500 px-4" value={plan.safeWord} onChange={e=>setPlan({...plan, safeWord: e.target.value})} />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="w-full bg-red-600 hover:bg-red-500 text-white rounded-2xl h-14 font-bold tracking-wide shadow-lg shadow-red-900/40" variant="default">
        <Save className="w-5 h-5 mr-2" /> Save Private Plan
      </Button>
    </div>
  );
}
