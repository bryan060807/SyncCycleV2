import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc, query, collection, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { PauseCircle, HandHeart } from 'lucide-react';
import { toast } from 'sonner';

export default function PauseCycle() {
  const { user, userDoc } = useAuth();
  const [activePause, setActivePause] = useState<any>(null);

  // Form states
  const [reason, setReason] = useState('');
  const [timeoutMinutes, setTimeoutMinutes] = useState(20);
  const [reassurance, setReassurance] = useState("I need space right now, but I love you and we will figure this out.");

  useEffect(() => {
    if (!userDoc?.coupleId) return;
    const q = query(
      collection(db, `couples/${userDoc.coupleId}/pauseCycles`),
      where('status', '==', 'active')
    );
    const unsub = onSnapshot(q, snap => {
      if (!snap.empty) {
        setActivePause({ id: snap.docs[0].id, ...snap.docs[0].data() });
      } else {
        setActivePause(null);
      }
    }, err => handleFirestoreError(err, OperationType.LIST, 'pauseCycles'));
    return () => unsub();
  }, [userDoc]);

  const handleStartPause = async () => {
    if (!user || (!userDoc?.coupleId)) return;
    try {
      const pauseRef = doc(collection(db, `couples/${userDoc.coupleId}/pauseCycles`));
      await setDoc(pauseRef, {
        startedBy: user.uid,
        status: 'active',
        reason,
        requesterSignal: userDoc.currentSignal,
        timeoutMinutes,
        reconnectAt: Date.now() + (timeoutMinutes * 60000),
        reassuranceStatement: reassurance,
        partnerRequest: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast.success("Pause Cycle activated.");
    } catch(e) {
      handleFirestoreError(e, OperationType.CREATE, 'pauseCycles');
    }
  };

  if (activePause) {
    const isStarter = activePause.startedBy === user?.uid;
    return (
      <div className="space-y-6">
        <div className="bg-yellow-900/20 border border-yellow-500/20 rounded-3xl p-8 text-center shadow-inner backdrop-blur-md">
          <PauseCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4 animate-pulse drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
          <h2 className="text-3xl font-bold text-gray-100 mb-3 tracking-tight">Pause Cycle Active</h2>
          <p className="text-yellow-200/80 font-medium max-w-sm mx-auto text-sm">
            {isStarter ? "You called a timeout." : "Your partner called a timeout."}
          </p>
        </div>

        <Card className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
          <CardHeader className="pb-4 border-b border-white/5">
            <CardTitle className="flex items-center gap-3 text-gray-100 text-lg">
              <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex flex-shrink-0 items-center justify-center border border-indigo-500/30">
                <HandHeart className="w-4 h-4 text-indigo-400" />
              </div>
               Reassurance
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <blockquote className="text-xl italic text-gray-300 border-l-4 border-indigo-500 pl-5 py-2 font-serif leading-relaxed">
              "{activePause.reassuranceStatement}"
            </blockquote>
          </CardContent>
          <CardFooter className="bg-white/5 text-sm text-gray-400 rounded-b-3xl border-t border-white/5 flex flex-col items-start gap-2 pt-4 pb-5">
             <p><strong className="text-gray-300">Reason:</strong> {activePause.reason || "Overwhelmed"}</p>
             <p><strong className="text-gray-300">Reconnect Time:</strong> {new Date(activePause.reconnectAt).toLocaleTimeString()}</p>
          </CardFooter>
        </Card>

        {isStarter && (
          <Button variant="outline" className="w-full bg-white/5 text-gray-300 hover:text-white hover:bg-white/10 border-white/10 rounded-2xl h-14 font-bold tracking-wide">
            End Pause & Start Repair
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
      <CardHeader className="pb-6 border-b border-white/5">
        <CardTitle className="text-2xl flex items-center gap-3 text-gray-100 tracking-tight">
          <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex flex-shrink-0 items-center justify-center border border-indigo-500/30">
            <PauseCircle className="w-5 h-5 text-indigo-400" /> 
          </div>
          Start Pause
        </CardTitle>
        <CardDescription className="text-gray-400 text-sm mt-2">When interactions escalate, take a structured break. No blame, just regulation.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-8">
        <div className="space-y-3">
          <Label className="text-gray-300 font-medium">Why do you need space?</Label>
          <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" placeholder="e.g. Heart racing, feel defensive..." value={reason} onChange={e=>setReason(e.target.value)} />
        </div>
        
        <div className="space-y-3">
          <Label className="text-gray-300 font-medium">Minutes until reconnect attempt</Label>
          <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white focus-visible:ring-indigo-500 px-4" type="number" value={timeoutMinutes} onChange={e=>setTimeoutMinutes(parseInt(e.target.value) || 20)} />
        </div>

        <div className="space-y-3">
          <Label className="text-gray-300 font-medium">Reassurance Statement</Label>
          <Input className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4" value={reassurance} onChange={e=>setReassurance(e.target.value)} />
          <p className="text-[11px] text-gray-500 uppercase tracking-widest font-bold">Remind them you are just taking space, not abandoning them.</p>
        </div>

        <Button onClick={handleStartPause} className="w-full bg-yellow-600 hover:bg-yellow-500 text-white shadow-lg shadow-yellow-900/40 mt-8 rounded-2xl h-14 font-bold tracking-wide disabled:opacity-50" disabled={!userDoc?.coupleId}>
          Initiate Pause
        </Button>
        {!userDoc?.coupleId && <p className="text-sm text-center text-red-400 font-medium pt-2">You must be paired to use this feature.</p>}
      </CardContent>
    </Card>
  );
}
