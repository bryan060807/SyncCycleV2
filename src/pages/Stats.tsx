import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Share, Flame, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

const MOCK_ACTIVITY_DATA = [
  { day: 'S', activities: 2, completed: true },
  { day: 'M', activities: 4, completed: true },
  { day: 'T', activities: 3, completed: true },
  { day: 'W', activities: 6, completed: true },
  { day: 'T', activities: 5, completed: false }, // Today
  { day: 'F', activities: 0, completed: false },
  { day: 'S', activities: 0, completed: false },
];

const MOCK_MOOD_DATA = [
  { day: '1', score: 8, intensity: 'High' },
  { day: '2', score: 6, intensity: 'Med' },
  { day: '3', score: 9, intensity: 'High' },
  { day: '4', score: 5, intensity: 'Low' },
  { day: '5', score: 7, intensity: 'Med' },
  { day: '6', score: 8, intensity: 'High' },
  { day: '7', score: 4, intensity: 'Low' },
];

const MOCK_PIE_DATA = [
  { name: 'Check-ins', value: 35, fill: '#a3e635' }, // lime-400
  { name: 'Exercises', value: 25, fill: '#c084fc' }, // purple-400
  { name: 'Quizzes', value: 18, fill: '#f472b6' },   // pink-400
];

type TimeRange = 'D' | 'W' | 'M' | '3M' | '6M' | 'Y';
type MetricType = 'Habits' | 'Mood' | 'Connection';

export default function Stats() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState<TimeRange>('W');
  const [metric, setMetric] = useState<MetricType>('Habits');

  return (
    <motion.div 
      initial="hidden"
      animate="show"
      variants={{
        show: {
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
      className="space-y-6 pb-12"
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          Insights <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
        </h1>
        <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
          <Share className="w-5 h-5" />
        </Button>
      </div>

      {/* Time Range Selector */}
      <div className="flex justify-between items-center bg-[#18181b]/80 border border-white/5 rounded-full p-1 max-w-[300px] mx-auto shadow-xl">
        {(['D', 'W', 'M', '3M', '6M', 'Y'] as TimeRange[]).map(t => (
          <button
            key={t}
            onClick={() => setTimeRange(t)}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
               timeRange === t 
                ? 'bg-lime-400 text-black shadow-[0_0_15px_rgba(163,230,53,0.5)]' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Metric Type Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {(['Habits', 'Mood', 'Connection'] as MetricType[]).map(m => (
          <button
            key={m}
            onClick={() => setMetric(m)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
              metric === m
                ? 'bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#18181b]/80 text-gray-400 border border-white/5 hover:bg-white/5'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Primary Chart Block */}
      <Card className="bg-lime-400 border-none shadow-[0_0_30px_rgba(163,230,53,0.15)] overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-black/80 text-lg font-bold">Total Activities</CardTitle>
          <div className="text-4xl font-black text-black tracking-tighter">86%</div>
        </CardHeader>
        <CardContent className="h-44 px-2 pb-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_ACTIVITY_DATA} margin={{ top: 10, right: 0, left: 0, bottom: 0 }} barSize={16}>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'rgba(0,0,0,0.6)', fontSize: 12, fontWeight: 700 }}
                dy={5}
              />
              <Tooltip cursor={{ fill: 'rgba(0,0,0,0.1)' }} contentStyle={{ borderRadius: 8, border: 'none', background: '#000', color: '#fff' }} />
              <Bar dataKey="activities" radius={[8, 8, 8, 8]}>
                {MOCK_ACTIVITY_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.completed ? '#000000' : 'rgba(0,0,0,0.2)'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-[#18181b]/80 border-white/5 shadow-xl">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="text-xl">👍</div>
            <div className="mt-4">
              <div className="text-xs text-gray-400 font-bold mb-1">Habits Done</div>
              <div className="text-2xl font-black text-white">16</div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#18181b]/80 border-white/5 shadow-xl">
          <CardContent className="p-4 flex flex-col justify-between h-full">
            <div className="text-xl">⛔</div>
            <div className="mt-4">
              <div className="text-xs text-gray-400 font-bold mb-1">Habits Skipped</div>
              <div className="text-2xl font-black text-white">1</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Composition Chart */}
      <Card className="bg-[#18181b]/80 border-white/5 shadow-xl">
        <CardHeader>
           <CardTitle className="text-white text-lg font-bold">Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <div className="flex-1 space-y-4">
            {MOCK_PIE_DATA.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.fill }} />
                  <span className="text-sm font-medium text-gray-300">{item.name}</span>
                </div>
                <span className="text-white font-bold">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="w-32 h-32 relative">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_PIE_DATA}
                  innerRadius={30}
                  outerRadius={50}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {MOCK_PIE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      {/* Mood Chart */}
      <Card className="bg-[#18181b]/80 border-white/5 shadow-xl">
        <CardHeader>
           <CardTitle className="text-white text-lg font-bold">Mood & Emotions</CardTitle>
           <CardDescription className="text-gray-400">Your average emotional intensity over time</CardDescription>
        </CardHeader>
        <CardContent className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_MOOD_DATA} margin={{ top: 10, right: 0, left: 0, bottom: 0 }} barSize={10} barGap={4}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#71717a', fontSize: 10 }} allowDecimals={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ borderRadius: 8, border: 'none', background: '#18181b', color: '#fff' }} />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {MOCK_MOOD_DATA.map((entry, index) => {
                  const color = entry.score > 7 ? '#f472b6' : entry.score > 5 ? '#c084fc' : '#a3e635';
                  return <Cell key={`cell-${index}`} fill={color} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      {...props}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
