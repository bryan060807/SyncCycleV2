import React, { useState, useEffect } from 'react';
import { useAuth, UserDoc } from '../contexts/AuthContext';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

export default function Pair() {
  const { user, userDoc } = useAuth();
  const [partnerEmail, setPartnerEmail] = useState('');
  const [inviteId, setInviteId] = useState<string | null>(null);
  const [receivedInvite, setReceivedInvite] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    // Check for sent invites
    const qSent = query(
      collection(db, 'partnerInvites'),
      where('senderId', '==', user.uid),
      where('status', '==', 'pending')
    );
    const unsubSent = onSnapshot(qSent, (snap) => {
      if (!snap.empty) {
        setInviteId(snap.docs[0].id);
      } else {
        setInviteId(null);
      }
    }, err => handleFirestoreError(err, OperationType.LIST, 'partnerInvites'));

    // Check for received invites
    if (userDoc?.email) {
      const qReceived = query(
        collection(db, 'partnerInvites'),
        where('receiverEmail', '==', userDoc.email),
        where('status', '==', 'pending')
      );
      const unsubRec = onSnapshot(qReceived, (snap) => {
        if (!snap.empty) {
          setReceivedInvite({ id: snap.docs[0].id, ...snap.docs[0].data() });
        } else {
          setReceivedInvite(null);
        }
      }, err => handleFirestoreError(err, OperationType.LIST, 'partnerInvites'));
      
      return () => {
        unsubSent();
        unsubRec();
      };
    }
    return () => unsubSent();
  }, [user, userDoc]);

  const handleSendInvite = async () => {
    if (!user || (!partnerEmail.includes('@'))) return;
    try {
      const newInviteRef = doc(collection(db, 'partnerInvites'));
      await setDoc(newInviteRef, {
        senderId: user.uid,
        senderEmail: user.email,
        receiverEmail: partnerEmail,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      toast.success("Invite sent!");
      setPartnerEmail('');
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'partnerInvites');
    }
  };

  const handleAcceptInvite = async () => {
    if (!user || !userDoc || !receivedInvite) return;
    try {
      const coupleId = `couple_${Date.now()}_${Math.floor(Math.random()*1000)}`;
      
      // 1. Create Couple
      await setDoc(doc(db, 'couples', coupleId), {
        id: coupleId,
        memberIds: [receivedInvite.senderId, user.uid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      // 2. Update Invite
      await updateDoc(doc(db, 'partnerInvites', receivedInvite.id), {
        status: 'accepted',
        coupleId: coupleId,
        respondedAt: serverTimestamp()
      });

      // 3. Update both users
      await updateDoc(doc(db, 'users', user.uid), {
        coupleId: coupleId,
        partnerId: receivedInvite.senderId,
        updatedAt: serverTimestamp()
      });
      await updateDoc(doc(db, 'users', receivedInvite.senderId), {
        coupleId: coupleId,
        partnerId: user.uid,
        updatedAt: serverTimestamp()
      });

      toast.success("You are now paired!");
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'partnerInvites/couples');
    }
  };

  if (userDoc?.coupleId) {
    return (
      <div className="space-y-4">
        <Card className="bg-emerald-950/20 border border-emerald-500/20 rounded-3xl shadow-inner backdrop-blur-md overflow-hidden">
          <CardHeader className="pb-4">
            <CardTitle className="text-emerald-400 text-xl font-bold">You're connected!</CardTitle>
            <CardDescription className="text-emerald-200">Your account is paired with your partner.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
        <CardHeader className="pb-4 border-b border-white/5">
          <CardTitle className="text-gray-100 text-lg">Invite Your Partner</CardTitle>
          <CardDescription className="text-gray-400">Enter their email address to link your accounts.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-3">
            <Label className="text-gray-300 font-medium">Partner's Email</Label>
            <Input 
              type="email" 
              placeholder="partner@example.com" 
              value={partnerEmail} 
              onChange={e => setPartnerEmail(e.target.value)} 
              className="bg-white/5 border-white/10 rounded-xl h-12 text-white placeholder:text-gray-600 focus-visible:ring-indigo-500 px-4"
            />
          </div>
          <Button onClick={handleSendInvite} disabled={!partnerEmail || !!inviteId} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl h-14 font-bold tracking-wide shadow-lg shadow-indigo-600/20">
            {inviteId ? "Invite Pending" : "Send Invite"}
          </Button>
        </CardContent>
      </Card>

      {receivedInvite && (
        <Card className="bg-emerald-950/30 border border-emerald-500/30 rounded-3xl backdrop-blur-md shadow-inner overflow-hidden">
          <CardHeader className="pb-4 border-b border-emerald-500/20">
            <CardTitle className="text-emerald-400 text-lg">You have an invite!</CardTitle>
            <CardDescription className="text-emerald-200">{receivedInvite.senderEmail} wants to pair with you.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Button onClick={handleAcceptInvite} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl h-14 font-bold tracking-wide shadow-lg shadow-emerald-900/40">
              Accept Invitation
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
