import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Home from './pages/Home';
import Pair from './pages/Pair';
import CrisisPlan from './pages/CrisisPlan';
import PauseCycle from './pages/PauseCycle';
import CheckIn from './pages/CheckIn';
import Journeys from './pages/Journeys';
import Quiz from './pages/Quiz';
import Timeline from './pages/Timeline';
import DateIdeas from './pages/DateIdeas';
import PromptPacks from './pages/PromptPacks';
import Onboarding from './pages/Onboarding';
import Stats from './pages/Stats';
import Profile from './pages/Profile';
import Layout from './components/Layout';
import { Toaster } from './components/ui/sonner';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center p-4 bg-[#0a0b10] text-gray-400">Loading Auth...</div>;
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
};

function AppContent() {
  const { user, userDoc, loading, signIn } = useAuth();
  
  if (loading) {
    return <div className="flex h-screen items-center justify-center font-sans tracking-widest uppercase text-xs font-bold bg-[#0a0b10] text-indigo-400 relative overflow-hidden">
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse"></div>
      <div className="relative z-10 animate-pulse">Loading SyncCycle...</div>
    </div>;
  }
  
  if (!user) {
    return (
      <div className="flex min-h-screen bg-[#09090b] flex-col items-center justify-center p-4 font-sans text-gray-100 relative overflow-hidden">
        {/* Immersive glowing orbs */}
        <div className="fixed top-[-100px] right-[-100px] w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
        <div className="fixed bottom-[-100px] left-[-100px] w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
        
        <div className="max-w-md text-center space-y-8 relative z-10 p-8 bg-[#18181b]/50 border border-white/5 rounded-[48px] shadow-2xl backdrop-blur-xl">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center shadow-[0_0_20px_var(--color-fuchsia-500)] shadow-fuchsia-500/30">
              <div className="w-8 h-8 border-4 border-white rounded-full"></div>
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">SyncCycle</h1>
          <p className="text-sm text-gray-400">A supportive space for emotional regulation and connection.</p>
          <button 
            onClick={signIn}
            className="w-full bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold py-4 px-4 rounded-2xl transition-all shadow-lg mt-8"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (userDoc && !userDoc.onboardingComplete) {
    return <Onboarding />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pair" element={<Pair />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/pause" element={<PauseCycle />} />
        <Route path="/crisis" element={<CrisisPlan />} />
        <Route path="/journeys" element={<Journeys />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/dates" element={<DateIdeas />} />
        <Route path="/prompts" element={<PromptPacks />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/settings" element={<Profile />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
        <Toaster />
      </BrowserRouter>
    </AuthProvider>
  );
}
