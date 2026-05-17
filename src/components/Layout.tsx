import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { Activity, HeartHandshake, Home, PauseCircle, ShieldAlert, LogOut, BookOpen, BarChart3, Sparkles, Gamepad2, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import SparklesBackground from './SparklesBackground';
import FeedbackDialog from './FeedbackDialog';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { userDoc, signOut, liveSparkleIntensity } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/', icon: <Home className="w-5 h-5" /> },
    { name: 'Pair', path: '/pair', icon: <HeartHandshake className="w-5 h-5" /> },
    { name: 'Check-In', path: '/checkin', icon: <Activity className="w-5 h-5" /> },
    { name: 'Pause', path: '/pause', icon: <PauseCircle className="w-5 h-5" /> },
    { name: 'Stats', path: '/stats', icon: <BarChart3 className="w-5 h-5" /> },
    { name: 'Learn', path: '/journeys', icon: <BookOpen className="w-5 h-5" /> },
    { name: 'Games', path: '/quiz', icon: <Gamepad2 className="w-5 h-5" /> },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#09090b] text-gray-100 font-sans relative text-sm">
      <SparklesBackground intensity={liveSparkleIntensity !== null ? liveSparkleIntensity : (userDoc?.sparkleIntensity ?? 25)} />
      {/* Immersive glowing orbs */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
          x: [0, 50, 0],
          y: [0, 30, 0]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="fixed top-[-100px] right-[-100px] w-[500px] h-[500px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none z-0"
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.1, 0.15, 0.1],
          x: [0, -40, 0],
          y: [0, -20, 0]
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        className="fixed bottom-[-100px] left-[-100px] w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none z-0"
      />
      
      <header className="sticky top-0 z-50 bg-[#09090b]/40 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center relative z-10">
          <Link to="/" className="text-xl font-bold tracking-tight text-white flex items-center gap-2 group">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Sparkles className="w-6 h-6 text-fuchsia-400 drop-shadow-[0_0_8px_var(--color-fuchsia-500)]" />
            </motion.div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400 font-serif italic group-hover:from-fuchsia-400 group-hover:to-purple-400 transition-all duration-500">
              SyncCycle
            </span>
          </Link>
          
          <div className="flex items-center gap-2">
            {userDoc && (
              <>
                <Link to="/crisis" className="hidden sm:flex text-rose-200 hover:text-white bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 px-3 py-1.5 rounded-full items-center gap-1.5 font-medium text-[10px] uppercase tracking-wider transition-all hover:scale-105 shadow-[0_0_10px_var(--color-rose-500)] shadow-rose-500/20">
                  <ShieldAlert className="w-3.5 h-3.5" /> Crisis Plan
                </Link>
                <Link to="/settings" className={`p-2 rounded-xl transition-all ${location.pathname === '/settings' ? 'bg-fuchsia-500/20 text-fuchsia-400 ring-1 ring-fuchsia-500/50' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
                  <User className="w-5 h-5" />
                </Link>
              </>
            )}
            <div className="h-4 w-[1px] bg-white/10 mx-1" />
            <FeedbackDialog />
            <Button variant="ghost" size="icon" onClick={signOut} title="Sign Out" className="text-gray-400 hover:text-white hover:bg-white/10">
                 <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 w-full max-w-4xl mx-auto p-4 pb-24 relative z-10">
        {children}
      </main>
      
      <nav className="fixed bottom-0 left-0 right-0 bg-[#09090b]/80 backdrop-blur-2xl border-t border-white/10 pb-safe z-50">
        <div className="flex justify-between sm:justify-around items-center min-w-[320px] max-w-4xl mx-auto h-16 px-2 gap-1 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative flex flex-col items-center justify-center min-w-[3.5rem] w-full h-full space-y-1 transition-all duration-300 ${
                  isActive ? 'text-fuchsia-400' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-fuchsia-500 shadow-[0_0_10px_var(--color-fuchsia-500)]" />
                )}
                <div className={`relative ${isActive ? 'scale-110 drop-shadow-[0_0_8px_var(--color-fuchsia-400)]' : ''}`}>
                   {item.icon}
                </div>
                <span className={`text-[10px] font-medium tracking-wide ${isActive ? 'text-fuchsia-100' : ''}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
