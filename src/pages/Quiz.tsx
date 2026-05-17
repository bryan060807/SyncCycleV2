import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Gamepad2, CheckCircle, ArrowRight, ArrowLeft, Heart, Award, RefreshCw, Lock, Sparkles, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { motion } from 'motion/react';

const allGames = [
  {
    id: 'level_1_warmup',
    level: 1,
    title: 'The Warmup',
    desc: 'Lightweight questions to get started.',
    color: 'from-blue-500 to-indigo-500',
    iconColor: 'text-blue-400',
    questions: [
      { q: "What is your partner's absolute favorite comfort food?", hint: "Think cozy.", options: ["Pizza", "Mac & Cheese", "Soup", "Ice Cream", "Other"] },
      { q: "How would your partner spend a totally free afternoon?", hint: "Indoors or outdoors?", options: ["Sleeping", "Reading", "Playing games", "Outside", "Watching TV"] },
      { q: "What's a movie or show your partner can rewatch endlessly?", hint: "Guilty pleasure or classic?" },
    ]
  },
  {
    id: 'level_2_memories',
    level: 2,
    title: 'Down Memory Lane',
    desc: 'Testing your memory of our history together.',
    color: 'from-purple-500 to-fuchsia-500',
    iconColor: 'text-purple-400',
    questions: [
      { q: "What was your partner's first impression of you?", hint: "Be honest!" },
      { q: "What does your partner remember most about your first date?", hint: "Where did you go?" },
      { q: "When does your partner think they knew they were falling for you?", hint: "A specific moment or a gradual realization?" }
    ]
  },
  {
    id: 'level_3_intimacy',
    level: 3,
    title: 'Sweet & Spicy',
    desc: 'Deepening emotional and physical intimacy.',
    color: 'from-rose-500 to-pink-500',
    iconColor: 'text-rose-400',
    questions: [
      { q: "What is your partner's favorite physical feature of yours?", hint: "Eyes, smile, something else?" },
      { q: "What is a quirk of your partner's that they think you secretly find cute?", hint: "A habit, a phrase, a look?" },
      { q: "What makes your partner feel most desired by you?", hint: "Words, touch, actions?" }
    ]
  },
  {
    id: 'level_4_future',
    level: 4,
    title: 'Our Future Map',
    desc: 'Dreams, goals, and bucket lists for us.',
    color: 'from-amber-500 to-orange-500',
    iconColor: 'text-amber-400',
    questions: [
      { q: "Which activity does your partner think sounds best for a date night?", hint: "We need options!", options: ["Movie night 🍿", "Cook together 🍝", "Go for a walk 🌙", "Try something new ✨"] },
      { q: "Where is one place your partner definitely wants to travel to with you?", hint: "Near or far?" },
      { q: "What is a big personal goal your partner has for the next 5 years?", hint: "Career, hobby, lifestyle?" }
    ]
  },
  {
    id: 'level_5_conflict',
    level: 5,
    title: 'Navigating Storms',
    desc: 'Understanding how we handle stress and repair.',
    color: 'from-emerald-500 to-teal-500',
    iconColor: 'text-emerald-400',
    questions: [
      { q: "What is your partner's biggest tell when they are overwhelmed and need a break?", hint: "A physical tick? A tone?" },
      { q: "What is the most comforting thing your partner needs from you after an argument?", hint: "Space? A hug? An apology?" },
      { q: "What is a boundary of your partner's that they sometimes struggle to enforce?", hint: "Time? Energy? Family?" }
    ]
  },
  {
    id: 'level_6_deep',
    level: 6,
    title: 'Into the Depths',
    desc: 'Profound questions for a stronger bond.',
    color: 'from-cyan-500 to-blue-600',
    iconColor: 'text-cyan-400',
    questions: [
      { q: "What is a fear your partner has that they rarely talk about?", hint: "Is it related to work, family, or health?" },
      { q: "What is something your partner is incredibly proud of overcoming?", hint: "A life event or habit?" },
      { q: "How does your partner define a 'successful' life?", hint: "Money, happiness, family, peace?" }
    ]
  }
];

export default function Quiz() {
  const { user, userDoc } = useAuth();
  const [activeGame, setActiveGame] = useState<typeof allGames[0] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [done, setDone] = useState(false);
  const [partnerAnswers, setPartnerAnswers] = useState<string[] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingPartner, setIsLoadingPartner] = useState(false);
  const [completedGames, setCompletedGames] = useState<Set<string>>(new Set());
  const [isLoadingProgress, setIsLoadingProgress] = useState(true);

  useEffect(() => {
    if (!userDoc?.coupleId || !user?.uid) {
      setIsLoadingProgress(false);
      return;
    }
    
    const loadProgress = async () => {
       try {
         const promises = allGames.map(async (g) => {
            const docSnap = await getDoc(doc(db, 'couples', userDoc.coupleId, 'quizRuns', g.id, 'answers', user.uid));
            return docSnap.exists() ? g.id : null;
         });
         const results = await Promise.all(promises);
         setCompletedGames(new Set(results.filter(Boolean) as string[]));
       } catch (err) {
         console.error("Failed to load game progress", err);
       } finally {
         setIsLoadingProgress(false);
       }
    };
    
    loadProgress();
  }, [userDoc?.coupleId, user?.uid]);

  const startGame = async (game: typeof allGames[0]) => {
    setActiveGame(game);
    setIndex(0);
    setAnswers({});
    setDone(false);
    setPartnerAnswers(null);

    // Check if we already answered
    if (user && userDoc?.coupleId) {
      try {
        const myAnswersDoc = await getDoc(
          doc(db, 'couples', userDoc.coupleId, 'quizRuns', game.id, 'answers', user.uid)
        );
        if (myAnswersDoc.exists()) {
           const ans = myAnswersDoc.data().answers;
           const obj: Record<number, string> = {};
           ans.forEach((a: string, i: number) => obj[i] = a);
           setAnswers(obj);
           setDone(true);
           loadPartnerAnswers(game.id);
        }
      } catch (e) {
         console.error(e)
      }
    }
  };

  const loadPartnerAnswers = async (gameId: string) => {
    if (!userDoc?.coupleId || !userDoc?.partnerId) return;
    setIsLoadingPartner(true);
    try {
      const partnerAnsDoc = await getDoc(
        doc(db, 'couples', userDoc.coupleId, 'quizRuns', gameId, 'answers', userDoc.partnerId)
      );
      if (partnerAnsDoc.exists()) {
        setPartnerAnswers(partnerAnsDoc.data().answers);
      } else {
        setPartnerAnswers(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingPartner(false);
    }
  };

  const handleNext = async () => {
    const currentAnswer = answers[index];
    if (!currentAnswer?.trim() || currentAnswer === 'Other') {
      toast.error('Please provide a complete answer before continuing.');
      return;
    }
    
    if (activeGame && index < activeGame.questions.length - 1) {
      setIndex(index + 1);
    } else if (activeGame) {
      if (!user || !userDoc?.coupleId) {
        setDone(true);
        return;
      }
      
      setIsSubmitting(true);
      try {
        const answersArray = Array.from({ length: activeGame.questions.length }).map((_, i) => answers[i] || '');
        
        const quizRunRef = doc(db, 'couples', userDoc.coupleId, 'quizRuns', activeGame.id);
        const quizRunDoc = await getDoc(quizRunRef);
        
        if (!quizRunDoc.exists()) {
          // Create the run only if it doesn't exist
          await setDoc(quizRunRef, {
            title: activeGame.title,
            category: 'games',
            questions: activeGame.questions,
            status: 'completed',
            createdAt: serverTimestamp()
          });
        }
        
        const myAnswerRef = doc(db, 'couples', userDoc.coupleId, 'quizRuns', activeGame.id, 'answers', user.uid);
        const myAnswerDoc = await getDoc(myAnswerRef);
        
        if (myAnswerDoc.exists()) {
           await setDoc(myAnswerRef, {
             userId: user.uid,
             answers: answersArray,
             createdAt: myAnswerDoc.data().createdAt
           });
        } else {
           await setDoc(myAnswerRef, {
             userId: user.uid,
             answers: answersArray,
             createdAt: serverTimestamp()
           });
        }
        
        setCompletedGames(prev => new Set(prev).add(activeGame.id));
        toast.success("Answers saved!");
        await loadPartnerAnswers(activeGame.id);
        setDone(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'quizRuns');
        toast.error("Failed to save answers.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (!activeGame) {
    // Calculate the current recommended level (the first level where the game is not completed)
    let currentLevel = 1;
    for (const game of allGames) {
       if (!completedGames.has(game.id)) {
           currentLevel = game.level;
           break;
       }
    }
    
    // If all completed, they are max level
    if (completedGames.size === allGames.length) {
       currentLevel = Math.max(...allGames.map(g => g.level)) + 1;
    }

    const recommendedGame = allGames.find(g => g.level === currentLevel);

    return (
      <div className="space-y-8 pb-12">
        <div className="flex items-center gap-4 mb-4 pt-2">
          <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-purple-500/20 to-fuchsia-500/20 border border-purple-500/30 flex items-center justify-center shadow-lg shadow-purple-500/10 backdrop-blur-sm">
            <Gamepad2 className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">The Journey</h1>
            <p className="text-purple-200/70 text-sm mt-1">
              Play games to unlock deeper levels of connection.
            </p>
          </div>
        </div>

        {/* Current Recommended Game / Journey Focus */}
        {recommendedGame && !isLoadingProgress && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative mb-10">
             <div className={`absolute -inset-1 rounded-[2.5rem] bg-gradient-to-r ${recommendedGame.color} opacity-20 blur-xl animate-pulse`} />
             <Card 
               onClick={() => startGame(recommendedGame)}
               className="bg-gray-900/80 border border-white/20 rounded-[2rem] overflow-hidden relative group cursor-pointer hover:border-white/40 transition-colors backdrop-blur-xl"
             >
               <div className={`absolute inset-0 bg-gradient-to-br ${recommendedGame.color} opacity-5 group-hover:opacity-10 transition-opacity`} />
               <CardContent className="p-8 relative z-10 flex flex-col items-center text-center">
                 <div className={`w-14 h-14 rounded-full bg-white/10 flex items-center justify-center border border-white/20 mb-4 shadow-xl`}>
                   <Sparkles className={`w-6 h-6 ${recommendedGame.iconColor} drop-shadow-[0_0_8px_currentColor]`} />
                 </div>
                 <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Up Next: Level {recommendedGame.level}</div>
                 <h2 className="text-2xl font-black text-white mb-2">{recommendedGame.title}</h2>
                 <p className="text-gray-300 w-full max-w-sm px-4">{recommendedGame.desc}</p>
                 <Button className="mt-6 w-full sm:w-auto bg-white text-black hover:bg-gray-200 rounded-full px-8 py-6 font-bold shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 transition-all">
                   Start Level {recommendedGame.level} <ArrowRight className="w-5 h-5 ml-2" />
                 </Button>
               </CardContent>
             </Card>
          </motion.div>
        )}

        {isLoadingProgress && (
          <div className="h-40 flex items-center justify-center text-purple-400/50 flex-col gap-2">
             <div className="w-8 h-8 rounded-full border-2 border-purple-500/50 border-t-purple-400 animate-spin" />
             <span className="text-sm font-bold uppercase tracking-widest">Loading Journey</span>
          </div>
        )}

        {!isLoadingProgress && (
          <div>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              All Levels
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {allGames.map(game => {
                const isCompleted = completedGames.has(game.id);
                const isLocked = game.level > currentLevel;
                const isPlayable = !isLocked;

                return (
                  <Card 
                    key={game.id} 
                    onClick={() => isPlayable && startGame(game)}
                    className={`rounded-3xl border transition-all overflow-hidden relative ${
                      isLocked 
                        ? 'bg-black/40 border-white/5 opacity-60 cursor-not-allowed filter grayscale-[0.8]' 
                        : isCompleted
                          ? 'bg-emerald-950/20 border-emerald-500/30 hover:bg-emerald-900/30 cursor-pointer shadow-none'
                          : 'bg-white/5 border-white/10 hover:border-white/30 cursor-pointer hover:bg-white/10'
                    }`}
                  >
                    {!isLocked && <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 hover:opacity-5 transition-opacity`}></div>}
                    <CardContent className="p-6 relative z-10 flex flex-col h-full">
                      <div className="flex justify-between items-start mb-3">
                        <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 shadow-sm`}>
                          {isLocked ? (
                            <Lock className="w-5 h-5 text-gray-500" />
                          ) : isCompleted ? (
                            <CheckCircle className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Gamepad2 className={`w-5 h-5 ${game.iconColor}`} />
                          )}
                        </div>
                        <div className="text-[10px] font-black uppercase tracking-widest bg-black/40 px-3 py-1 rounded-full border border-white/5 text-gray-400">
                          Lvl {game.level}
                        </div>
                      </div>
                      <h3 className={`font-bold mb-1 ${isLocked ? 'text-gray-500' : isCompleted ? 'text-emerald-100' : 'text-gray-100'}`}>{game.title}</h3>
                      <p className={`text-sm flex-1 ${isLocked ? 'text-gray-600' : 'text-gray-400'}`}>{game.desc}</p>
                      <div className={`text-[10px] font-bold mt-4 uppercase tracking-widest flex items-center gap-1 ${isLocked ? 'text-gray-600' : 'text-gray-500'}`}>
                        {game.questions.length} Questions
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (done) {
    let matchCount = 0;
    let optionBasedQuestions = 0;

    activeGame.questions.forEach((q, i) => {
      if (q.options) {
        optionBasedQuestions++;
        if (partnerAnswers && answers[i] === partnerAnswers[i]) {
          matchCount++;
        }
      }
    });

    const hasPartnerResponded = !!partnerAnswers;

    return (
      <div className="space-y-6">
        <Button onClick={() => setActiveGame(null)} variant="ghost" className="text-gray-400 hover:text-white -ml-2 h-8 px-3">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Journey
        </Button>

        <Card className={`bg-gradient-to-br ${activeGame.color} border-0 rounded-3xl shadow-2xl relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
          <CardHeader className="pb-4 relative z-10 text-center pt-10">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center border-2 border-white/30 mx-auto mb-4 animate-bounce">
               <Trophy className="w-8 h-8 text-white drop-shadow-md" />
            </div>
            <CardTitle className="flex items-center justify-center text-white font-black text-2xl sm:text-3xl drop-shadow-md">
               Level {activeGame.level} Complete!
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-2 space-y-8 relative z-10 pb-10 px-8">
            <div className="text-center">
               {!hasPartnerResponded ? (
                 <p className="text-white/90 leading-relaxed text-lg font-medium drop-shadow">
                   Level fully unlocked. Waiting for your partner to finish their run to see matches.
                 </p>
               ) : (
                 <div className="space-y-4">
                   <p className="text-white/90 leading-relaxed text-lg font-medium drop-shadow">
                     Your partner has also finished! Let's see how well you aligned.
                   </p>
                   {optionBasedQuestions > 0 && (
                     <div className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold shadow-xl shadow-black/20">
                       <Award className="w-6 h-6" />
                       Matches: {matchCount} / {optionBasedQuestions}
                     </div>
                   )}
                 </div>
               )}
            </div>

            <div className="space-y-4">
              {activeGame.questions.map((q, i) => {
                const isMatch = partnerAnswers && answers[i] === partnerAnswers[i];
                return (
                  <div key={i} className="bg-black/30 border border-white/20 p-5 rounded-2xl backdrop-blur-md">
                    <div className="text-sm font-medium text-white/90 mb-4 font-serif italic text-lg leading-snug drop-shadow-sm">Q: {q.q}</div>
                    
                    {!hasPartnerResponded ? (
                      <div>
                        <div className="text-xs text-white/60 uppercase font-black tracking-widest mb-2">Your Answer</div>
                        <div className="text-white font-medium whitespace-pre-wrap bg-white/10 p-4 rounded-xl border border-white/10 shadow-inner">{answers[i]}</div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="text-[10px] text-white/60 uppercase font-black tracking-widest mb-2">You</div>
                          <div className={`font-medium whitespace-pre-wrap p-4 rounded-xl border shadow-inner ${isMatch ? 'bg-emerald-500/30 border-emerald-400/50 text-white' : 'bg-white/10 border-white/10 text-white/90'}`}>
                            {answers[i]}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] text-white/60 uppercase font-black tracking-widest mb-2">Partner</div>
                          <div className={`font-medium whitespace-pre-wrap p-4 rounded-xl border shadow-inner ${isMatch ? 'bg-emerald-500/30 border-emerald-400/50 text-white' : 'bg-white/10 border-white/10 text-white/90'}`}>
                            {partnerAnswers[i]}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 pt-4 flex-col sm:flex-row">
              {hasPartnerResponded ? (
                <Button onClick={() => setActiveGame(null)} className="w-full flex-1 bg-white hover:bg-gray-200 text-black rounded-2xl h-14 font-black tracking-widest uppercase text-xs sm:text-sm shadow-xl hover:scale-105 transition-transform">
                  Continue Journey
                </Button>
              ) : (
                <>
                  <Button onClick={() => loadPartnerAnswers(activeGame.id)} disabled={isLoadingPartner} className="w-full flex-1 bg-black/40 hover:bg-black/60 text-white rounded-2xl h-14 font-bold tracking-wide border border-white/20 backdrop-blur-md">
                    <RefreshCw className={`w-5 h-5 mr-2 ${isLoadingPartner ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                  <Button onClick={() => setActiveGame(null)} className="w-full flex-1 bg-white hover:bg-gray-200 text-black rounded-2xl h-14 font-black tracking-widest uppercase text-xs sm:text-sm shadow-xl hover:scale-105 transition-transform">
                    Continue Journey
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 px-2 max-w-lg mx-auto">
      <Button onClick={() => setActiveGame(null)} variant="ghost" className="text-gray-400 hover:text-white -ml-2 h-8 px-3">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Journey
      </Button>
      
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <Card className="bg-white/5 border border-white/10 rounded-[2.5rem] backdrop-blur-md shadow-2xl overflow-hidden relative">
          <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${activeGame.color} rounded-full blur-[80px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none`} />
          <div className="flex items-center justify-between px-8 pt-8 pb-4">
             <div className="text-sm font-bold text-gray-400 tracking-wider">Level {activeGame.level}</div>
             <div className="text-xs font-black text-white tracking-widest uppercase bg-white/10 px-4 py-1.5 rounded-full border border-white/10 shadow-inner">
              {index + 1} of {activeGame.questions.length}
            </div>
          </div>
          <CardHeader className="pt-6 pb-8 text-center relative z-10 px-8">
             <CardTitle className="text-gray-100 text-2xl sm:text-3xl font-serif italic leading-relaxed drop-shadow-md">
               "{activeGame.questions[index].q}"
             </CardTitle>
             <CardDescription className={`font-bold mt-6 tracking-widest uppercase text-xs ${activeGame.iconColor} drop-shadow-sm`}>
               Hint: {activeGame.questions[index].hint}
             </CardDescription>
          </CardHeader>
          <CardContent className="pb-10 px-8 space-y-8 relative z-10">
             {activeGame.questions[index].options ? (
               <div className="space-y-4">
                 <div className="space-y-3">
                   {activeGame.questions[index].options?.map((opt) => {
                     const isOther = opt === 'Other';
                     const optionsList = activeGame.questions[index].options || [];
                     const isSelected = isOther 
                       ? (answers[index] !== undefined && (answers[index] === 'Other' || !optionsList.filter(o => o !== 'Other').includes(answers[index])))
                       : (answers[index] === opt);
                     
                     return (
                       <button
                         key={opt}
                         onClick={() => setAnswers(prev => ({ ...prev, [index]: opt }))}
                         className={`w-full flex items-center justify-between p-5 rounded-2xl border transition-all duration-300 ${
                           isSelected 
                            ? `bg-black/60 border-white/40 shadow-inner text-white scale-[1.02]` 
                            : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:border-white/20'
                         }`}
                       >
                         <span className={`font-semibold text-lg ${isSelected ? activeGame.iconColor : ''}`}>{opt}</span>
                         <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                           isSelected ? 'border-white' : 'border-gray-600'
                         }`}>
                           {isSelected && <div className="w-3 h-3 bg-white rounded-full scale-in-center" />}
                         </div>
                       </button>
                     );
                   })}
                 </div>

                 {/* Custom "Other" Input field */}
                 {activeGame.questions[index].options?.includes('Other') && (
                   (() => {
                     const optionsList = activeGame.questions[index].options || [];
                     const isOtherSelected = answers[index] !== undefined && (answers[index] === 'Other' || !optionsList.filter(o => o !== 'Other').includes(answers[index]));
                     
                     if (isOtherSelected) {
                       return (
                         <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                           <textarea 
                             className="w-full bg-black/40 border border-white/20 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-white/50 min-h-[100px] resize-none text-base p-4 shadow-inner transition-all"
                             placeholder="Tell us more..."
                             value={answers[index] === 'Other' ? '' : answers[index]}
                             onChange={(e) => setAnswers(prev => ({ ...prev, [index]: e.target.value }))}
                             autoFocus
                           />
                         </motion.div>
                       );
                     }
                     return null;
                   })()
                 )}
               </div>
             ) : (
               <textarea 
                 className="w-full bg-black/40 border border-white/10 rounded-2xl text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-white/50 min-h-[140px] resize-none text-lg p-5 shadow-inner transition-all"
                 placeholder="Type your answer honestly..."
                 value={answers[index] || ''}
                 onChange={(e) => setAnswers(prev => ({ ...prev, [index]: e.target.value }))}
               />
             )}
             
             <div className="pt-4">
               <Button disabled={isSubmitting} onClick={handleNext} className="w-full bg-white hover:bg-gray-200 text-black rounded-full h-16 font-black tracking-widest uppercase text-sm shadow-[0_0_20px_rgba(255,255,255,0.2)] opacity-100 disabled:opacity-50 hover:scale-[1.02] transition-transform">
                 {isSubmitting ? "Finishing..." : (index === activeGame.questions.length - 1 ? "Finish Level" : "Next Question")} {!isSubmitting && <ArrowRight className="w-5 h-5 ml-2" />}
               </Button>
             </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

