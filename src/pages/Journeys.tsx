import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BookOpen, ArrowRight, CheckCircle2, ChevronLeft, Brain, HeartPulse, Sparkles, ActivitySquare, ShieldAlert, Waves } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

type Lesson = {
  id: string;
  title: string;
  content: string[];
  reflectionPrompt?: string;
};

type Journey = {
  id: string;
  category: 'BPD' | 'Bipolar & Depression' | 'Core Skills';
  title: string;
  description: string;
  icon: any;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  lessons: Lesson[];
};

const JOURNEYS: Journey[] = [
  {
    id: 'bpd-1',
    category: 'BPD',
    title: 'Understanding "Splitting"',
    description: 'Learn why your partner might suddenly shift from idealization to devaluation, and how to stay grounded.',
    icon: Brain,
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10',
    borderClass: 'border-emerald-500/20',
    lessons: [
      {
        id: 'L1',
        title: 'What is Splitting?',
        content: [
          'Splitting (black-and-white thinking) is a defense mechanism common in Borderline Personality Disorder (BPD).',
          'It means the brain struggles to hold opposing thoughts or feelings at the same time. People and situations are often seen in extreme terms: all good or all bad, perfect or terrible.',
          'When stress or fear of abandonment is triggered, a partner who was "the best thing ever" can suddenly be seen as "the enemy". This happens unconsciously to protect them from nuanced, complex emotional pain.'
        ],
        reflectionPrompt: 'Can you recall a recent moment where your partner seemed to flip abruptly in how they viewed you? How did it feel in your body?'
      },
      {
         id: 'L2',
         title: 'Don\'t Take the Bait',
         content: [
           'The most crucial rule during a split: Do not JADE (Justify, Argue, Defend, or Explain).',
           'During a split, the emotional brain is entirely in control. Logic will be perceived as invalidation or a threat.',
           'Instead, stay calm and grounded. Your stability is the anchor. You can validate the emotion ("I see how much pain you are in right now") without agreeing with the "facts".'
         ],
         reflectionPrompt: 'What is your usual reaction when you feel unfairly accused? How could you pause before responding next time?'
      }
    ]
  },
  {
     id: 'bpd-2',
     category: 'BPD',
     title: 'Fear of Abandonment',
     description: 'How to provide deep reassurance without sacrificing your own boundaries or burning out.',
     icon: HeartPulse,
     colorClass: 'text-rose-400',
     bgClass: 'bg-rose-500/10',
     borderClass: 'border-rose-500/20',
     lessons: [
       {
         id: 'L1',
         title: 'The Core Wound',
         content: [
           'A frantic effort to avoid real or imagined abandonment is a defining characteristic of BPD.',
           'A delayed text message, a tired sigh, or asking for alone time can trigger an intense fear response that feels exactly like a life-or-death crisis to their nervous system.'
         ]
       },
       {
         id: 'L2',
         title: 'Constant Reassurance vs Boundaries',
         content: [
           'You cannot love away the fear of abandonment via constant text messages or giving up your separate life.',
           'In fact, removing all your own boundaries can make things worse by building resentment.',
           'The key is consistency. State your boundaries clearly but warmly. "I love you, and I am going to see my friends now. I will text you when I get home at 10 PM." And then follow through exactly as promised.'
         ],
         reflectionPrompt: 'Where might you be over-accommodating out of fear of triggering an abandonment panic? What is one small boundary you can warmly re-establish?'
       }
     ]
  },
  {
      id: 'bipolar-1',
      category: 'Bipolar & Depression',
      title: 'Holding Space for Deep Lows',
      description: 'How to support your partner during severe depressive episodes without trying to "fix" them.',
      icon: Waves,
      colorClass: 'text-blue-400',
      bgClass: 'bg-blue-500/10',
      borderClass: 'border-blue-500/20',
      lessons: [
        {
          id: 'L1',
          title: 'The "Fix It" Trap',
          content: [
            'Watching someone you love sink into a depressive episode is incredibly painful. Our instinct is to try to fix it, cheer them up, or offer solutions.',
            'However, severe depression cannot be solved with a walk outside or positive thinking. Unsolicited advice often makes the depressed partner feel fundamentally broken or misunderstood.'
          ],
          reflectionPrompt: 'When your partner is down, do you jump immediately to offering solutions? How does that usually go?'
        },
        {
          id: 'L2',
          title: 'Compassionate Presence',
          content: [
            'Sometimes the most powerful thing you can do is just sit in the dark with them.',
            'Use phrases like: "I know you\'re hurting, I\'m right here with you." or "You don\'t have to be okay right now."',
            'Separate the illness from the person. The depression is lying to them. It is a heavy cloud, but it is not who they are.'
          ]
        }
      ]
  },
  {
      id: 'bipolar-2',
      category: 'Bipolar & Depression',
      title: 'Riding the Highs (Mania)',
      description: 'Establishing safety nets and recognizing early warning signs of mania or hypomania.',
      icon: ActivitySquare,
      colorClass: 'text-amber-400',
      bgClass: 'bg-amber-500/10',
      borderClass: 'border-amber-500/20',
      lessons: [
        {
          id: 'L1',
          title: 'Spotting the Escalation',
          content: [
            'Mania and hypomania often start with decreased need for sleep, rapid speech, grandiosity, or taking on many new projects.',
            'While it may temporarily feel good to the person experiencing it, the fallout from reckless spending, impulsivity, or the inevitable crash can be devastating.'
          ]
        },
        {
          id: 'L2',
          title: 'The Safety Net Protocol',
          content: [
            'The best time to plan for mania is when your partner is completely stable.',
            'Work together to agree on a "safe word" or signal when you notice warning signs.',
            'Agree in advance on rules for credit cards, big life decisions, or contacting their care team if symptoms escalate.'
          ],
          reflectionPrompt: 'Do you have a clear, agreed-upon plan for when you notice manic symptoms? If not, when is a good time to bring it up gently?'
        }
      ]
  },
  {
      id: 'core-1',
      category: 'Core Skills',
      title: 'Validating the Invalid',
      description: 'The secret to de-escalation: acknowledging the emotional truth even if the facts are wrong.',
      icon: ShieldAlert,
      colorClass: 'text-fuchsia-400',
      bgClass: 'bg-fuchsia-500/10',
      borderClass: 'border-fuchsia-500/20',
      lessons: [
        {
          id: 'L1',
          title: 'Feelings vs Facts',
          content: [
            'When a dysregulated partner says "You never listen to me and you hate me!", arguing back with evidence of your love will not work.',
            'Their nervous system is in fight-or-flight. They need to feel heard before they can access logic.',
            'Validation is not agreement. You are validating the EMOTIONAL pain they are feeling, not the facts they are presenting.'
          ],
          reflectionPrompt: 'Can you think of a phrase to validate an emotion without agreeing to a false accusation? (e.g. "I can see you are feeling incredibly lonely right now")'
        }
      ]
  },
  {
    id: 'bpd-3',
    category: 'BPD',
    title: 'Navigating Idealization & Devaluation',
    description: 'Surviving the whiplash of the pedestal and the pit.',
    icon: Brain,
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10',
    borderClass: 'border-emerald-500/20',
    lessons: [
       {
         id: 'L1',
         title: 'The Pedestal is a Trap',
         content: [
           'During idealization, you might be told you are "the only one who understands" or that you are perfect.',
           'While this feels profoundly good and validating, it is a setup for a fall. Nobody is perfect.',
           'When you inevitably make a mistake (like being late or forgetting a minor detail), the fall will be dramatic because it fractures the illusion of perfection.'
         ]
       },
       {
         id: 'L2',
         title: 'How to Respond to Idealization',
         content: [
           'The goal is to gently ground the idealization. Do not reject their love, but gently remind them of your human flaws.',
           'You might say: "I love you too, and I want to remind you that I will sometimes make mistakes, and I hope we can work through them together."',
           'This creates a safer, reality-based foundation for love.'
         ],
         reflectionPrompt: 'How do you typically react when told you are perfect or a savior? Can you recognize the pressure it puts on you?'
       }
    ]
  },
  {
    id: 'bipolar-3',
    category: 'Bipolar & Depression',
    title: 'The Anatomy of a Mixed Episode',
    description: 'When mania and depression collide, creating the most dangerous state of bipolar disorder.',
    icon: Waves,
    colorClass: 'text-amber-400',
    bgClass: 'bg-amber-500/10',
    borderClass: 'border-amber-500/20',
    lessons: [
       {
         id: 'L1',
         title: 'Energy with Despair',
         content: [
           'A mixed episode features the high energy and racing thoughts of mania, combined with the dark, hopeless thoughts of depression.',
           'This is often described as feeling "tired and wired" or having a sense of crawling out of one\'s skin.',
           'It is considered the most critical phase of Bipolar Disorder because the individual has the energy and impulsivity to act on depressive and suicidal thoughts.'
         ]
       },
       {
         id: 'L2',
         title: 'Supporting Someone in a Mixed State',
         content: [
           'This is a medical emergency. You cannot "talk them down" or wait for it to pass safely without professional help.',
           'Focus entirely on harm reduction. Remove access to weapons, medications, or high-risk situations.',
           'Contact their psychiatrist, care team, or in crisis, emergency services immediately.'
         ],
         reflectionPrompt: 'Are you aware of the crisis numbers or your partner\'s care team contacts? Do you have them saved in your phone?'
       }
    ]
  },
  {
      id: 'bipolar-4',
      category: 'Bipolar & Depression',
      title: 'Medication Compliance and Support',
      description: 'Navigating the complex feelings around medication without becoming a parole officer.',
      icon: ActivitySquare,
      colorClass: 'text-blue-400',
      bgClass: 'bg-blue-500/10',
      borderClass: 'border-blue-500/20',
      lessons: [
        {
          id: 'L1',
          title: 'The "I Feel Better" Trap',
          content: [
            'It is incredibly common for people with Bipolar Disorder to stop taking their medication once it starts working.',
            'They may believe they are "cured," miss the energy of hypomania, or be frustrated by side effects like emotional numbing or weight gain.',
            'Stopping medication abruptly is dangerous and usually triggers an immediate, severe relapse.'
          ]
        },
        {
          id: 'L2',
          title: 'Partner, Not Parent',
          content: [
            'If you take on the role of counting their pills and forcing them to medicate, it will destroy the romantic dynamic and foster resentment.',
            'Have conversations about medication when they are stable. Frame it as a boundary for your own safety in the relationship: "I can only be in this relationship if we are both actively managing our mental health, which includes following a doctor\'s plan."',
            'If they struggle to remember pills, ask how you can help them set up a system (alarms, pillboxes), rather than managing it for them.'
          ],
          reflectionPrompt: 'Does talking about medication feel like parenting to you? How can you reframe this to be about mutual partnership?'
        }
      ]
  },
  {
      id: 'core-2',
      category: 'Core Skills',
      title: 'The DEAR MAN Technique',
      description: 'A powerful DBT framework for asking for what you want while protecting the relationship.',
      icon: ShieldAlert,
      colorClass: 'text-fuchsia-400',
      bgClass: 'bg-fuchsia-500/10',
      borderClass: 'border-fuchsia-500/20',
      lessons: [
        {
          id: 'L1',
          title: 'What is DEAR MAN?',
          content: [
            'DEAR MAN is a Dialectical Behavior Therapy (DBT) skill for interpersonal effectiveness.',
            'It helps you communicate your needs clearly and assertively, without getting defensive or aggressive.',
            'It stands for: Describe, Express, Assert, Reinforce, Mindful, Appear confident, and Negotiate.'
          ]
        },
        {
          id: 'L2',
          title: 'DEAR: The Setup',
          content: [
            'Describe: Stick to the facts. "You told me you would be home at 6, and it is 8."',
            'Express: State your feelings using "I" statements. "I felt anxious and disrespected when I didn\'t hear from you."',
            'Assert: Ask clearly for what you want. "I need you to text me if you are going to be late."',
            'Reinforce: Explain the positive outcome. "If you do that, I will feel much more secure and we can have a peaceful evening."'
          ]
        },
        {
          id: 'L3',
          title: 'MAN: The Delivery',
          content: [
            'Mindful: Stay focused on your goal. If they try to change the subject or attack you, gently return to your point. "I hear you are upset about yesterday, but right now I am talking about tonight."',
            'Appear confident: Maintain eye contact, use a clear tone, and keep your body language open.',
            'Negotiate: Be willing to compromise. "If texting is hard, can we agree on a 5-minute check-in call before you leave work?"'
          ],
          reflectionPrompt: 'Think of a boundary you need to set. Outline your DEAR script: Describe, Express, Assert, Reinforce.'
        }
      ]
  },
  {
      id: 'core-3',
      category: 'Core Skills',
      title: 'Radical Acceptance',
      description: 'Finding peace when you cannot change the reality of your partner\'s illness.',
      icon: HeartPulse,
      colorClass: 'text-emerald-400',
      bgClass: 'bg-emerald-500/10',
      borderClass: 'border-emerald-500/20',
      lessons: [
        {
          id: 'L1',
          title: 'What is Radical Acceptance?',
          content: [
            'Radical Acceptance means accepting reality fully, without fighting it or throwing a tantrum that it "shouldn\'t be this way."',
            'It does NOT mean you agree with the reality, approve of it, or give up on trying to improve things safely. It just means you stop suffering over the fact that reality is what it is.',
            'Fighting the reality that your partner has a severe mental illness only increases your own exhaustion and bitterness.'
          ]
        },
        {
          id: 'L2',
          title: 'Acceptance is Power',
          content: [
            'When you say, "My partner has limited emotional regulation today, and that is just the facts right now," you stop trying to force them to be "normal."',
            'Once you accept the facts, you are empowered to make a choice. "Given that they cannot regulate right now, what is my safest, healthiest move?"',
            'You move from being a victim of their mood to an active agent in your own life.'
          ],
          reflectionPrompt: 'What is one hard truth about your relationship that you are currently fighting? What would change if you radically accepted it right now?'
        }
      ]
  }
];

export default function Journeys() {
  const [activeJourney, setActiveJourney] = useState<Journey | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [reflectionText, setReflectionText] = useState('');
  
  // A simple state to visually track which journeys are "completed" in this session
  const [completedJourneys, setCompletedJourneys] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'BPD', 'Bipolar & Depression', 'Core Skills'];
  const filteredJourneys = selectedCategory === 'All' 
     ? JOURNEYS 
     : JOURNEYS.filter(j => j.category === selectedCategory);

  const handleStart = (journey: Journey) => {
    setActiveJourney(journey);
    setCurrentLessonIndex(0);
    setReflectionText('');
    window.scrollTo(0, 0);
  };

  const handleNextLesson = () => {
    if (!activeJourney) return;
    
    // If it's the last lesson
    if (currentLessonIndex === activeJourney.lessons.length - 1) {
      setCompletedJourneys(prev => new Set(prev).add(activeJourney.id));
      setActiveJourney(null);
      toast.success('Journey completed. Great work.', { icon: '🎓' });
      window.scrollTo(0, 0);
    } else {
      setCurrentLessonIndex(prev => prev + 1);
      setReflectionText('');
      window.scrollTo(0, 0);
    }
  };

  if (activeJourney) {
    const lesson = activeJourney.lessons[currentLessonIndex];
    const isLast = currentLessonIndex === activeJourney.lessons.length - 1;
    const progressPercent = ((currentLessonIndex + 1) / activeJourney.lessons.length) * 100;

    return (
      <AnimatePresence mode="wait">
        <motion.div 
          key="lesson-view"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-6 pb-12"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={() => setActiveJourney(null)}
              className="text-gray-400 hover:text-white flex items-center gap-1 transition-colors text-sm font-medium"
            >
              <ChevronLeft className="w-5 h-5" /> Back to Library
            </button>
            <div className="text-xs font-bold tracking-widest text-gray-500 uppercase">
              Lesson {currentLessonIndex + 1} of {activeJourney.lessons.length}
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full ${activeJourney.bgClass.replace('/10', '')} transition-all duration-500`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <Card className={`${activeJourney.bgClass} ${activeJourney.borderClass} border rounded-3xl shadow-2xl backdrop-blur-md overflow-hidden relative`}>
            {/* Background design */}
            <div className={`absolute top-0 right-0 w-64 h-64 ${activeJourney.bgClass.replace('10', '20')} rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none`} />
            
            <CardHeader className="pb-6 relative z-10">
              <div className="flex items-center gap-3 mb-3">
                 <div className={`w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm shadow-sm`}>
                    <activeJourney.icon className={`w-5 h-5 ${activeJourney.colorClass}`} />
                 </div>
                 <span className={`text-xs font-bold uppercase tracking-wider ${activeJourney.colorClass}`}>
                    {activeJourney.category}
                 </span>
              </div>
              <CardTitle className="text-2xl text-gray-100">{lesson.title}</CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-8 relative z-10">
              <div className="space-y-6">
                {lesson.content.map((paragraph, idx) => (
                  <p key={idx} className="text-gray-300 leading-relaxed text-[15px]">
                    {paragraph}
                  </p>
                ))}
              </div>

              {lesson.reflectionPrompt && (
                <div className="bg-black/20 border border-white/5 p-5 rounded-2xl shadow-inner mt-8">
                   <h4 className="text-sm font-bold text-gray-200 mb-3 flex items-center gap-2">
                     <Sparkles className="w-4 h-4 text-fuchsia-400" /> Reflection
                   </h4>
                   <p className="text-sm text-gray-400 mb-4">{lesson.reflectionPrompt}</p>
                   <textarea 
                     value={reflectionText}
                     onChange={(e) => setReflectionText(e.target.value)}
                     className="w-full h-28 p-4 bg-white/5 border border-white/10 rounded-xl text-gray-100 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 resize-none transition-all" 
                     placeholder="Type your reflection here... (optional)"
                   />
                </div>
              )}

              <Button 
                onClick={handleNextLesson} 
                className={`w-full mt-4 h-14 rounded-2xl shadow-lg border-t border-white/20 font-bold text-base transition-all ${isLast ? 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white hover:scale-[1.02]' : 'bg-white/10 hover:bg-white/20 text-white'}`}
              >
                {isLast ? (
                  <>Finish Journey <CheckCircle2 className="w-5 h-5 ml-2" /></>
                ) : (
                  <>Continue <ArrowRight className="w-5 h-5 ml-2" /></>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center shadow-lg shadow-indigo-500/10 backdrop-blur-sm">
            <BookOpen className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Learn Library</h1>
            <p className="text-sm text-gray-400">Deepen your understanding.</p>
          </div>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
              selectedCategory === cat 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-gray-200 border border-white/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
      
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
        <AnimatePresence>
          {filteredJourneys.map(j => {
            const isCompleted = completedJourneys.has(j.id);
            const Icon = j.icon;
            
            return (
              <motion.div
                key={j.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Card 
                  onClick={() => handleStart(j)}
                  className={`h-full cursor-pointer bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden hover:border-indigo-500/50 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 backdrop-blur-md flex flex-col group`}
                >
                  <CardHeader className="pb-4 flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-2xl ${j.bgClass} ${j.borderClass} border shadow-inner`}>
                         <Icon className={`w-6 h-6 ${j.colorClass}`} />
                      </div>
                      {isCompleted && (
                        <div className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border border-emerald-500/20 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Done
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg text-gray-100 group-hover:text-indigo-300 transition-colors leading-tight mb-2">
                       {j.title}
                    </CardTitle>
                    <CardDescription className="text-gray-400 text-sm line-clamp-2 leading-relaxed">
                       {j.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest mt-2 group-hover:text-indigo-400 transition-colors duration-300">
                      <span>Begin</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
