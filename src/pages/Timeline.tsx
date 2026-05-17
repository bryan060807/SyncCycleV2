import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Clock, Plus, Trash2, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function Timeline() {
  const { user, userDoc, coupleDoc } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('memory');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    if (!coupleDoc?.id) return;
    const q = query(collection(db, `couples/${coupleDoc.id}/timeline`), orderBy('date', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setEvents(snap.docs.map(d => ({...d.data(), id: d.id})));
    }, err => handleFirestoreError(err, OperationType.LIST, 'couples/timeline'));
    return () => unsub();
  }, [coupleDoc?.id]);

  const handleAdd = async () => {
    if (!title || !date) return toast.error("Title and date required");
    try {
      await addDoc(collection(db, `couples/${coupleDoc!.id}/timeline`), {
        title, date, type, description: desc,
        createdBy: user!.uid,
        createdAt: serverTimestamp()
      });
      setShowAdd(false);
      setTitle(''); setDate(''); setDesc(''); setType('memory');
      toast.success("Event added!");
    } catch(e) {
      handleFirestoreError(e, OperationType.CREATE, 'couples/timeline');
    }
  };

  const handleDelete = async (eventId: string) => {
    try {
      await deleteDoc(doc(db, `couples/${coupleDoc!.id}/timeline`, eventId));
      toast.success("Event removed");
    } catch(e) {
      handleFirestoreError(e, OperationType.DELETE, `couples/timeline/${eventId}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-orange-950/20 border border-orange-500/20 rounded-3xl p-6 shadow-inner backdrop-blur-md flex gap-4 items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex flex-shrink-0 items-center justify-center border border-orange-500/30">
            <Clock className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-100 tracking-tight">Timeline</h1>
            <p className="text-orange-200/70 text-sm mt-1 leading-relaxed">
              Your positive milestones, anniversaries, and memories.
            </p>
          </div>
        </div>
        <Button onClick={() => setShowAdd(!showAdd)} variant="ghost" size="icon" className="text-orange-300 hover:bg-orange-500/20 hover:text-orange-200 bg-orange-500/10 rounded-full h-10 w-10">
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      {showAdd && (
        <Card className="bg-white/5 border-white/10 rounded-3xl backdrop-blur-md">
          <CardHeader className="pb-4 border-b border-white/5">
            <CardTitle className="text-gray-100 text-lg">Add Memory</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div>
                  <label className="text-xs text-gray-400 mb-1 block">Title</label>
                  <Input className="bg-white/5 border-white/10 text-white rounded-xl" value={title} onChange={e=>setTitle(e.target.value)} placeholder="First Kiss" />
               </div>
               <div>
                  <label className="text-xs text-gray-400 mb-1 block">Date</label>
                  <Input type="date" className="bg-white/5 border-white/10 text-white rounded-xl" value={date} onChange={e=>setDate(e.target.value)} />
               </div>
            </div>
            <div>
               <label className="text-xs text-gray-400 mb-1 block">Type</label>
               <select className="flex h-10 w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-orange-500" value={type} onChange={e=>setType(e.target.value)}>
                 <option value="memory" className="bg-gray-900">Memory</option>
                 <option value="anniversary" className="bg-gray-900">Anniversary</option>
                 <option value="birthday" className="bg-gray-900">Birthday</option>
                 <option value="first_date" className="bg-gray-900">First Date</option>
                 <option value="therapy_milestone" className="bg-gray-900">Therapy Milestone</option>
                 <option value="recovery_win" className="bg-gray-900">Recovery Win</option>
               </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Description (Optional)</label>
              <Input className="bg-white/5 border-white/10 text-white rounded-xl" value={desc} onChange={e=>setDesc(e.target.value)} placeholder="It was raining and we were eating tacos..." />
            </div>
            <Button onClick={handleAdd} className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl mt-4">Save</Button>
          </CardContent>
        </Card>
      )}

      {events.length === 0 && !showAdd && coupleDoc ? (
        <Card className="bg-white/5 border-white/10 rounded-3xl backdrop-blur-md">
           <CardContent className="pt-6 text-center text-gray-400">
             No milestones yet. Click the + to add your first memory.
           </CardContent>
        </Card>
      ) : null}

      {!coupleDoc ? (
        <Card className="bg-white/5 border-white/10 rounded-3xl backdrop-blur-md">
           <CardContent className="pt-6 text-center text-gray-400">
             Pair with a partner to start your shared timeline.
           </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {events.map((ev, i) => (
             <div key={ev.id} className="relative pl-6 pb-6 border-l-2 border-white/10 last:border-0 last:pb-0">
               <div className="absolute w-4 h-4 rounded-full bg-orange-500 -left-[9px] top-1 shadow-[0_0_8px_rgba(249,115,22,0.8)] border border-[#0a0b10]"></div>
               <Card className="bg-white/5 border-white/10 rounded-2xl backdrop-blur-md">
                 <CardContent className="p-4 flex justify-between items-start">
                   <div>
                     <div className="flex items-center gap-2 text-xs text-orange-400 font-bold uppercase tracking-wider mb-1">
                       <Calendar className="w-3 h-3" /> {ev.date}
                     </div>
                     <h3 className="text-lg text-gray-100 font-semibold">{ev.title}</h3>
                     {ev.description && <p className="text-gray-400 text-sm mt-1">{ev.description}</p>}
                   </div>
                   <Button onClick={()=>handleDelete(ev.id)} variant="ghost" size="icon" className="text-gray-500 hover:text-red-400 h-8 w-8 hover:bg-white/5 rounded-xl shrink-0">
                     <Trash2 className="w-4 h-4" />
                   </Button>
                 </CardContent>
               </Card>
             </div>
          ))}
        </div>
      )}
    </div>
  );
}
