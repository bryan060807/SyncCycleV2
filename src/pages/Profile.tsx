import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { User, Settings, Sparkles, Bell, Shield, Palette, Save, Loader2, Wand2, Moon, Sun, Monitor } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Slider } from '../components/ui/slider';

export default function Profile() {
  const { userDoc, setLiveSparkleIntensity } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    displayName: userDoc?.displayName || '',
    defaultShareLevel: userDoc?.defaultShareLevel || 'partner',
    sparkleIntensity: userDoc?.sparkleIntensity ?? 30,
    theme: 'dark',
    notifications: {
      checkIns: true,
      partnerUpdates: true,
      milestones: true
    }
  });

  // Sync with userDoc once it loads
  React.useEffect(() => {
    if (userDoc) {
      setFormData(prev => ({
        ...prev,
        displayName: userDoc.displayName || prev.displayName,
        defaultShareLevel: userDoc.defaultShareLevel || prev.defaultShareLevel,
        sparkleIntensity: userDoc.sparkleIntensity ?? prev.sparkleIntensity,
      }));
    }
  }, [userDoc]);

  // Clean up live preview on unmount
  React.useEffect(() => {
    return () => setLiveSparkleIntensity(null);
  }, [setLiveSparkleIntensity]);

  const handleSave = async () => {
    if (!userDoc) return;
    setIsSaving(true);
    try {
      const userRef = doc(db, 'users', userDoc.id);
      await updateDoc(userRef, {
        displayName: formData.displayName,
        defaultShareLevel: formData.defaultShareLevel,
        sparkleIntensity: formData.sparkleIntensity,
        updatedAt: serverTimestamp(),
      });
      setLiveSparkleIntensity(null); // Reset live preview to use saved value
      toast.success('Profile updated successfully! ✨');
    } catch (error: any) {
      console.error('Failed to update profile', error);
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-2xl mx-auto pb-12"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-fuchsia-500/20 border border-indigo-500/30 flex items-center justify-center shadow-lg shadow-indigo-500/10 backdrop-blur-sm relative overflow-hidden group">
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          >
            <User className="w-8 h-8 text-indigo-400" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            Settings
            <Sparkles className="w-5 h-5 text-fuchsia-400 animate-pulse" />
          </h1>
          <p className="text-gray-400">Customize your SyncCycle experience.</p>
        </div>
      </div>

      <div className="grid gap-6">
        <Card className="bg-[#18181b]/40 border-white/5 rounded-[32px] backdrop-blur-xl overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <CardHeader className="border-b border-white/5">
            <CardTitle className="text-lg flex items-center gap-2 text-white">
              <User className="w-5 h-5 text-indigo-400" />
              Personal Info
            </CardTitle>
            <CardDescription className="text-gray-500">How you appear in the app.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName" className="text-gray-400 ml-1">Display Name</Label>
              <Input 
                id="displayName"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="bg-white/5 border-white/10 text-white rounded-2xl h-12 focus:ring-indigo-500/50"
                placeholder="Your Name"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-400 ml-1">Account Email</Label>
              <div className="px-4 py-3 bg-white/5 border border-white/5 rounded-2xl text-gray-500 cursor-not-allowed text-sm">
                {userDoc?.email}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#18181b]/40 border-white/5 rounded-[32px] backdrop-blur-xl overflow-hidden">
          <CardHeader className="border-b border-white/5">
            <CardTitle className="text-lg flex items-center gap-2 text-white">
              <Palette className="w-5 h-5 text-fuchsia-400" />
              Preferences
            </CardTitle>
            <CardDescription className="text-gray-500">Adjust the way you interact with SyncCycle.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="defaultShareLevel" className="text-gray-400 ml-1">Default Sharing Level</Label>
              <Select 
                value={formData.defaultShareLevel} 
                onValueChange={(val: any) => setFormData({ ...formData, defaultShareLevel: val })}
              >
                <SelectTrigger className="bg-white/5 border-white/10 text-white rounded-2xl h-12">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent className="bg-[#18181b] border-white/10 text-white rounded-2xl">
                  <SelectItem value="private">Private (Only You)</SelectItem>
                  <SelectItem value="partner">Partner (Shared with Partner)</SelectItem>
                  <SelectItem value="therapist">Clinician/Therapist (Shared for Care)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex justify-between items-center ml-1">
                <Label htmlFor="sparkle" className="text-gray-400">Sparkle Intensity</Label>
                <span className="text-xs font-mono text-fuchsia-400">{formData.sparkleIntensity}%</span>
              </div>
              <div className="px-1 flex items-center gap-4">
                <Wand2 className="w-4 h-4 text-fuchsia-500/50" />
                <Slider 
                  id="sparkle"
                  value={[formData.sparkleIntensity]} 
                  onValueChange={(val) => {
                    const newValue = Array.isArray(val) ? val[0] : val;
                    setFormData({ ...formData, sparkleIntensity: newValue });
                    setLiveSparkleIntensity(newValue);
                  }}
                  max={100} 
                  step={1}
                />
                <Sparkles className="w-4 h-4 text-fuchsia-500" />
              </div>
              <p className="text-[10px] text-gray-500 italic ml-1">Adjust the magic in the air (particle density).</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <Label className="text-gray-400 ml-1">Interface Theme</Label>
              <div className="grid grid-cols-3 gap-2">
                {['light', 'dark', 'system'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setFormData({ ...formData, theme: t as any })}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${
                      formData.theme === t 
                        ? 'bg-white/10 border-white/20 text-white ring-1 ring-white/10' 
                        : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white/8 hover:text-gray-300'
                    }`}
                  >
                    {t === 'light' && <Sun className="w-4 h-4" />}
                    {t === 'dark' && <Moon className="w-4 h-4" />}
                    {t === 'system' && <Monitor className="w-4 h-4" />}
                    <span className="text-[10px] font-bold uppercase tracking-widest">{t}</span>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#18181b]/40 border-white/5 rounded-[32px] backdrop-blur-xl">
          <CardHeader className="border-b border-white/5">
            <CardTitle className="text-lg flex items-center gap-2 text-white italic">
              <Bell className="w-5 h-5 text-amber-400" />
              Notifications
            </CardTitle>
            <CardDescription className="text-gray-500">Stay synchronized with your partner.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-gray-200">Daily Check-ins</Label>
                <p className="text-xs text-gray-500">Reminder to log your emotional state.</p>
              </div>
              <Switch checked={formData.notifications.checkIns} onCheckedChange={(val) => setFormData({ ...formData, notifications: { ...formData.notifications, checkIns: val } })} />
            </div>
            <div className="flex items-center justify-between pointer-events-none opacity-50">
              <div className="space-y-0.5">
                <Label className="text-gray-200">Partner Pulse Updates</Label>
                <p className="text-xs text-gray-500">Get notified when your partner shifts signals.</p>
              </div>
              <Switch checked={formData.notifications.partnerUpdates} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pt-4">
          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl px-10 h-14 font-bold shadow-xl shadow-indigo-900/40 transition-all hover:scale-[1.02] active:scale-95 group"
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <Save className="w-5 h-5 mr-2 group-hover:animate-bounce" />
            )}
            Save Changes
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
