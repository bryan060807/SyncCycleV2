import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CalendarHeart, Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DateIdeas() {
  const { userDoc, coupleDoc } = useAuth();
  const [ideas, setIdeas] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const generateIdeas = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/date-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signal: userDoc?.currentSignal }) // We can send signals to make it context-aware
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setIdeas(data.ideas || []);
    } catch (e: any) {
      toast.error(e.message || "Failed to generate ideas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-rose-950/20 border border-rose-500/20 rounded-3xl p-6 shadow-inner backdrop-blur-md flex gap-4 items-start">
        <div className="w-10 h-10 rounded-xl bg-rose-500/20 flex flex-shrink-0 items-center justify-center border border-rose-500/30">
          <CalendarHeart className="w-5 h-5 text-rose-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-100 tracking-tight">AI Date Ideas</h1>
          <p className="text-rose-200/70 text-sm mt-1 leading-relaxed">
            Get low-stress, connection-building date ideas based on your current energy levels.
          </p>
        </div>
      </div>

      {!coupleDoc ? (
        <Card className="bg-white/5 border-white/10 rounded-3xl backdrop-blur-md">
          <CardContent className="pt-6 text-center text-gray-400">
            You need to be paired with a partner to generate shared date ideas.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {ideas.length === 0 ? (
            <Button onClick={generateIdeas} disabled={loading} className="w-full bg-rose-600 hover:bg-rose-500 text-white rounded-2xl h-14 font-bold tracking-wide shadow-lg shadow-rose-900/40">
              {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Sparkles className="w-5 h-5 mr-2" />}
              Generate Ideas
            </Button>
          ) : (
            <>
              {ideas.map((idea, i) => (
                <Card key={i} className="bg-white/5 border-white/10 rounded-3xl backdrop-blur-md shadow-2xl overflow-hidden">
                  <CardContent className="pt-6 text-gray-200 leading-relaxed">
                    {idea}
                  </CardContent>
                </Card>
              ))}
              <Button onClick={generateIdeas} variant="outline" disabled={loading} className="w-full bg-white/5 text-gray-300 hover:text-white hover:bg-white/10 border-white/10 rounded-2xl h-14 font-bold tracking-wide mt-4">
                {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Sparkles className="w-5 h-5 mr-2" />} Get More Ideas
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
