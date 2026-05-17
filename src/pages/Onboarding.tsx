import React, { useState } from 'react';
import { useAuth, UserDoc } from '../contexts/AuthContext';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Heart, User, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import Pair from './Pair';

export default function Onboarding() {
  const { user, userDoc } = useAuth();
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(userDoc?.displayName || '');

  const finishStep1 = async () => {
    if (!user || !displayName.trim()) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: displayName.trim(),
        updatedAt: serverTimestamp()
      });
      setStep(2);
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const completeOnboarding = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        onboardingComplete: true,
        updatedAt: serverTimestamp()
      });
      toast.success("Welcome to SyncCycle!");
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  if (step === 1) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-4">
        <Card className="w-full max-w-md bg-white/5 border-white/10 rounded-[40px] shadow-2xl backdrop-blur-md overflow-hidden">
          <CardHeader className="text-center pt-8">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                <User className="w-8 h-8 text-indigo-400" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-white">First, your profile</CardTitle>
            <CardDescription className="text-gray-400 mt-2">How should your partner see you?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-4 pb-8">
            <div className="space-y-3">
              <Label className="text-gray-300 font-medium ml-1">Your Name</Label>
              <Input 
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Enter your name"
                className="bg-white/5 border-white/10 rounded-2xl h-14 text-white px-6 focus-visible:ring-indigo-500"
              />
            </div>
            <Button 
                onClick={finishStep1} 
                disabled={!displayName.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl h-14 font-bold tracking-wide shadow-lg shadow-indigo-900/40"
            >
              Continue <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2 mb-4">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                <Users className="w-8 h-8 text-emerald-400" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white">Connect with Partner</h2>
            <p className="text-gray-400">SyncCycle is built for two. Link your accounts now or skip for now.</p>
          </div>
          
          <Pair />
          
          {!userDoc?.coupleId ? (
            <div className="pt-2">
               <Button 
                  variant="ghost" 
                  onClick={() => setStep(3)}
                  className="w-full text-gray-500 hover:text-white h-12"
               >
                  Skip for now
               </Button>
            </div>
          ) : (
            <div className="pt-2">
                <Button 
                  onClick={() => setStep(3)}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl h-14 font-bold tracking-wide flex items-center justify-center gap-2"
                >
                  Everything looks good <ArrowRight className="w-5 h-5" />
                </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-4">
      <Card className="w-full max-w-md bg-white/5 border-white/10 rounded-[40px] shadow-2xl backdrop-blur-md overflow-hidden text-center">
        <CardHeader className="pt-12">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/40 animate-bounce">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-white">All Set!</CardTitle>
          <CardDescription className="text-gray-400 mt-3 px-6">
            You're ready to start your journey towards better emotional regulation and deeper connection.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8 pb-12">
          <Button 
            onClick={completeOnboarding}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl h-16 text-lg font-bold shadow-xl shadow-indigo-900/50"
          >
            Enter Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
