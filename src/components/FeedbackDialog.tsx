import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, collection, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Lightbulb, Bug, MessageSquarePlus, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function FeedbackDialog() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'bug' | 'feature' | 'general'>('feature');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !content.trim()) return;
    
    setIsSubmitting(true);
    try {
      const feedbackRef = doc(collection(db, 'feedback'));
      await setDoc(feedbackRef, {
        userId: user.uid,
        content: content.trim(),
        type,
        status: 'open',
        createdAt: serverTimestamp()
      });

      // Send email notification
      try {
        await fetch('/api/feedback/email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.uid,
            userEmail: user.email,
            type,
            content: content.trim()
          })
        });
      } catch (emailErr) {
        console.error("Failed to trigger email notification", emailErr);
      }

      toast.success("Feedback submitted! Thanks for helping improve SyncCycle.");
      setOpen(false);
      setContent('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'feedback');
      toast.error("Failed to submit feedback.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger 
        render={
          <Button variant="ghost" size="icon" title="Feedback & Support" className="text-gray-400 hover:text-white hover:bg-white/10">
            <MessageSquarePlus className="w-5 h-5" />
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[425px] bg-[#1a1b26] border-white/10 text-gray-100">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            Share Feedback
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Found a bug? Have an idea? Let us know so we can improve SyncCycle for everyone.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setType('feature')}
              className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                type === 'feature'
                  ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400'
                  : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              <Lightbulb className="w-5 h-5" />
              <span className="text-xs font-semibold">Idea</span>
            </button>
            <button
              type="button"
              onClick={() => setType('bug')}
              className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                type === 'bug'
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                  : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              <Bug className="w-5 h-5" />
              <span className="text-xs font-semibold">Bug</span>
            </button>
            <button
              type="button"
              onClick={() => setType('general')}
              className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                type === 'general'
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                  : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              <MessageSquarePlus className="w-5 h-5" />
              <span className="text-xs font-semibold">General</span>
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content" className="text-gray-300">
              Details
            </Label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                type === 'bug' ? "What went wrong? Steps to reproduce?" 
                : type === 'feature' ? "What would you like to see added?"
                : "Tell us what's on your mind..."
              }
              className="w-full min-h-[120px] p-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
              required
              maxLength={2000}
            />
          </div>

          <Button 
            type="submit" 
            disabled={!content.trim() || isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-12 rounded-xl"
          >
            {isSubmitting ? 'Sending...' : 'Send Feedback'}
            {!isSubmitting && <Send className="w-4 h-4 ml-2" />}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
