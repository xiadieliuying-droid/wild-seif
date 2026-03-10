import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronRight, 
  History as HistoryIcon, 
  ArrowLeft, 
  RefreshCw, 
  Share2, 
  Info,
  Brain,
  Zap,
  Shield,
  Heart,
  Compass,
  User
} from "lucide-react";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  ResponsiveContainer 
} from "recharts";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { ANIMALS, QUESTIONS, Animal } from "./constants";
import { calculateScores, matchAnimals, saveResult, getHistory, TestResult } from "./utils";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Button = ({ 
  children, 
  onClick, 
  variant = "primary", 
  className,
  disabled 
}: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: "primary" | "secondary" | "outline" | "ghost";
  className?: string;
  disabled?: boolean;
}) => {
  const variants = {
    primary: "bg-accent text-white hover:bg-opacity-90",
    secondary: "bg-white text-ink border border-ink/10 hover:bg-gray-50",
    outline: "border-2 border-accent text-accent hover:bg-accent hover:text-white",
    ghost: "text-ink/60 hover:text-ink hover:bg-ink/5"
  };

  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "px-5 py-2.5 rounded-full font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-white rounded-3xl p-6 shadow-sm border border-black/5", className)}>
    {children}
  </div>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<"landing" | "nickname" | "quiz" | "result" | "history">("landing");
  const [nickname, setNickname] = useState("");
  const [activeQuestions, setActiveQuestions] = useState<typeof QUESTIONS>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [result, setResult] = useState<TestResult | null>(null);
  const [history, setHistory] = useState<TestResult[]>([]);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const handleStart = () => {
    // Shuffle and pick 60 questions
    const shuffled = [...QUESTIONS].sort(() => 0.5 - Math.random());
    setActiveQuestions(shuffled.slice(0, 60));
    setView("nickname");
  };
  
  const handleNicknameSubmit = () => {
    setView("quiz");
  };

  const handleAnswer = (optionIdx: number) => {
    const qId = activeQuestions[currentQuestionIdx].id;
    const newAnswers = { ...answers, [qId]: optionIdx };
    setAnswers(newAnswers);

    if (currentQuestionIdx < activeQuestions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      // Finish test
      const scores = calculateScores(newAnswers, activeQuestions);
      const matches = matchAnimals(scores, ANIMALS);
      
      const newResult: TestResult = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        nickname: nickname || "匿名探索者",
        scores,
        mainAnimalId: matches[0].id,
        subAnimalId: matches[1].id,
        consistency: 0.85 + Math.random() * 0.1, // Simulated consistency
      };

      setResult(newResult);
      saveResult(newResult);
      setHistory(getHistory());
      setView("result");
    }
  };

  const restart = () => {
    setAnswers({});
    setCurrentQuestionIdx(0);
    setResult(null);
    setView("landing");
  };

  const handleShare = async () => {
    const shareData = {
      title: 'WildSelf - 动物性格深度探索',
      text: result ? `我在 WildSelf 测出的主型人格是 ${ANIMALS.find(a => a.id === result.mainAnimalId)?.name}！快来测测你的灵魂动物。` : '快来测测你的灵魂动物！',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2000);
      }
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  const mainAnimal = useMemo(() => result ? ANIMALS.find(a => a.id === result.mainAnimalId) : null, [result]);
  const subAnimal = useMemo(() => result ? ANIMALS.find(a => a.id === result.subAnimalId) : null, [result]);

  return (
    <div className="min-h-screen max-w-md md:max-w-4xl lg:max-w-5xl mx-auto relative overflow-hidden flex flex-col bg-[#fcfaf7] md:shadow-2xl md:my-8 md:rounded-[3rem] md:min-h-[90vh]">
      <AnimatePresence mode="wait">
        {view === "landing" && (
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col p-8 relative"
          >
            {/* Decorative Elements */}
            <motion.div 
              animate={{ 
                y: [0, -12, 0],
                rotate: [0, 3, 0]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-24 right-12 text-5xl opacity-15 select-none"
            >
              🦅
            </motion.div>
            <motion.div 
              animate={{ 
                y: [0, 12, 0],
                rotate: [0, -3, 0]
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute bottom-48 left-8 text-5xl opacity-15 select-none"
            >
              🦦
            </motion.div>

            <div className="mt-20 mb-12 relative z-10 md:flex md:items-center md:justify-between md:gap-20">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="md:flex-1"
              >
                <span className="text-accent/60 font-medium tracking-[0.4em] uppercase text-[10px] mb-8 block border-b border-accent/10 pb-3 w-fit">
                  Inner Nature Discovery
                </span>
                <h1 className="text-[5rem] md:text-[7.5rem] serif leading-[0.9] mb-10 tracking-tight">
                  Wild<br/>
                  <span className="italic ml-8 text-accent/80">Self</span>
                </h1>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 1 }}
                className="max-w-[240px] md:max-w-[340px] md:mt-16"
              >
                <p className="text-ink/50 text-sm md:text-lg leading-relaxed serif italic border-l-2 border-accent/10 pl-6">
                  “在文明的表象之下，潜伏着古老的本能。探索你的行为原型，重拾内在的野性力量。”
                </p>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="space-y-4 mt-auto relative z-10 md:flex md:flex-row md:gap-6 md:space-y-0 md:justify-center"
            >
              <Button onClick={handleStart} className="w-full text-sm py-3 shadow-lg shadow-accent/10 md:w-64 tracking-widest uppercase text-[11px] font-semibold">
                开启探索之旅
              </Button>
              <Button onClick={() => setView("history")} variant="secondary" className="w-full flex items-center justify-center gap-3 py-3 bg-transparent border-ink/5 md:w-48 md:px-0 hover:border-accent/20 transition-all">
                <HistoryIcon size={16} className="text-ink/30" />
                <span className="text-ink/50 text-[10px] uppercase tracking-widest font-medium">习性档案馆</span>
              </Button>
            </motion.div>

            <div className="mt-12 pt-8 border-t border-ink/5 flex justify-between items-center text-[9px] text-ink/30 uppercase tracking-[0.2em] font-medium">
              <span>Behavioral Psychology</span>
              <span>20 Prototypes</span>
            </div>
          </motion.div>
        )}

        {view === "nickname" && (
          <motion.div 
            key="nickname"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col p-8 pt-20"
          >
            <button onClick={() => setView("landing")} className="mb-12 text-ink/40 hover:text-ink transition-colors w-fit">
              <ArrowLeft size={24} />
            </button>
            
            <div className="mb-12">
              <h2 className="text-4xl serif mb-4">你是谁？</h2>
              <p className="text-ink/50 text-sm">提供一个称呼，让这份报告更具个人色彩。你的数据将仅保存在本地。</p>
            </div>

            <div className="space-y-8">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="输入你的昵称..."
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full bg-transparent border-b border-ink/10 py-4 text-2xl serif focus:outline-none focus:border-accent transition-colors placeholder:text-ink/10"
                  autoFocus
                />
                <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-accent transition-all duration-500 group-focus-within:w-full" />
              </div>
              
              <div className="flex flex-col gap-4 md:items-center">
                <Button onClick={handleNicknameSubmit} className="py-3 md:w-64">
                  确认身份
                </Button>
                <button 
                  onClick={() => { setNickname(""); handleNicknameSubmit(); }} 
                  className="text-ink/30 text-xs hover:text-ink transition-colors uppercase tracking-widest"
                >
                  跳过，保持神秘
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {view === "quiz" && (
          <motion.div 
            key="quiz"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-ink/30 uppercase tracking-[0.2em] mb-1">Progress</span>
                <span className="text-xs font-medium text-accent">{currentQuestionIdx + 1} / {activeQuestions.length}</span>
              </div>
              <div className="w-24 h-[2px] bg-ink/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestionIdx + 1) / activeQuestions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex-1 flex flex-col md:grid md:grid-cols-2 md:gap-16 md:items-center">
              <h2 className="text-3xl md:text-5xl serif leading-[1.3] mb-12 md:mb-0 text-ink/90">
                {activeQuestions[currentQuestionIdx].text}
              </h2>

              <div className="space-y-4">
                {activeQuestions[currentQuestionIdx].options.map((opt, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ x: 6 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(idx)}
                    className="w-full text-left p-4 rounded-2xl bg-white border border-black/5 hover:border-accent/20 hover:shadow-xl hover:shadow-accent/5 transition-all group relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between relative z-10">
                      <span className="text-ink/70 group-hover:text-ink text-[13px] md:text-sm leading-relaxed">{opt.text}</span>
                      <ChevronRight size={14} className="text-ink/10 group-hover:text-accent transition-transform group-hover:translate-x-1" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {view === "result" && result && mainAnimal && subAnimal && (
          <motion.div 
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col p-6 pb-24 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-10">
              <button onClick={restart} className="text-ink/30 hover:text-ink transition-colors">
                <ArrowLeft size={20} />
              </button>
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-ink/40">Analysis Report</h2>
              <button onClick={restart} className="text-ink/30 hover:text-ink transition-colors">
                <RefreshCw size={18} />
              </button>
            </div>

            <div className="md:grid md:grid-cols-2 md:gap-12 md:items-start">
              <div className="text-center mb-16 md:mb-0 md:sticky md:top-0">
                <motion.div 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", damping: 12 }}
                  className="text-8xl md:text-9xl mb-6 drop-shadow-2xl"
                >
                  {mainAnimal.emoji}
                </motion.div>
                <h3 className="text-[10px] font-bold text-accent uppercase tracking-[0.4em] mb-3">Primary Nature</h3>
                <h1 className="text-5xl md:text-6xl serif mb-4 tracking-tight">{mainAnimal.name}</h1>
                <div className="flex justify-center gap-2 mb-6">
                  {mainAnimal.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-accent/5 text-accent text-[10px] font-bold uppercase tracking-wider rounded-full border border-accent/10">{tag}</span>
                  ))}
                </div>
                <p className="text-ink/40 italic serif text-sm px-8">“{mainAnimal.philosophy}”</p>
              </div>

              <div className="space-y-10">
                <Card className="p-0 overflow-hidden border-none shadow-2xl shadow-black/5">
                  <div className="bg-accent/[0.03] p-8 border-b border-black/5">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-4 flex items-center gap-2">
                      <User size={12} />
                      行为画像 / Profile
                    </h4>
                    <p className="text-ink/80 leading-relaxed serif text-lg">
                      一位{mainAnimal.tags[0]}的“{mainAnimal.name}”，内心驻守着一位“{subAnimal.name}”。
                      你善于{mainAnimal.description.slice(0, 20)}...，并带有{subAnimal.name}的{subAnimal.tags[0]}特质。
                    </p>
                  </div>
                  <div className="p-8">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-6 flex items-center gap-2">
                      <Compass size={12} />
                      维度分析 / Dimensions
                    </h4>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                          { subject: '能量', A: result.scores.A },
                          { subject: '决策', A: result.scores.B },
                          { subject: '压力', A: result.scores.C },
                          { subject: '关系', A: result.scores.D },
                          { subject: '恢复', A: result.scores.E },
                        ]}>
                          <PolarGrid stroke="#e5e7eb" strokeDasharray="3 3" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 600 }} />
                          <Radar
                            name="Score"
                            dataKey="A"
                            stroke="#5A5A40"
                            fill="#5A5A40"
                            fillOpacity={0.2}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </Card>

                <div className="space-y-12 px-2">
                  <section>
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-ink/30 mb-6 flex items-center gap-2">
                      <Zap size={14} className="text-accent" /> 优势与天赋
                    </h4>
                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <span className="text-2xl serif italic text-accent/20">01</span>
                        <div>
                          <h5 className="text-sm font-bold mb-1">{mainAnimal.name}的{mainAnimal.tags[0]}</h5>
                          <p className="text-xs text-ink/50 leading-relaxed">{mainAnimal.description}</p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <span className="text-2xl serif italic text-accent/20">02</span>
                        <div>
                          <h5 className="text-sm font-bold mb-1">{subAnimal.name}的{subAnimal.tags[0]}</h5>
                          <p className="text-xs text-ink/50 leading-relaxed">{subAnimal.description}</p>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-ink/30 mb-6 flex items-center gap-2">
                      <Shield size={14} className="text-accent" /> 潜在盲点
                    </h4>
                    <div className="bg-white p-6 rounded-3xl border border-black/5">
                      <p className="text-xs text-ink/60 leading-relaxed italic">
                        “{mainAnimal.challenge} 此外，由于副型{subAnimal.name}的影响，你可能在{subAnimal.challenge.slice(0, 30)}...”
                      </p>
                    </div>
                  </section>

                  <section>
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-ink/30 mb-6 flex items-center gap-2">
                      <Heart size={14} className="text-accent" /> 社交适配
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-5 rounded-3xl border border-black/5">
                        <span className="text-[9px] uppercase text-accent font-bold tracking-widest block mb-3">绝佳拍档</span>
                        <div className="flex flex-wrap gap-2">
                          {mainAnimal.social.friends.map(f => (
                            <span key={f} className="text-xs font-medium text-ink/70">{f}</span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-black/5">
                        <span className="text-[9px] uppercase text-red-800/40 font-bold tracking-widest block mb-3">容易冲突</span>
                        <div className="flex flex-wrap gap-2">
                          {mainAnimal.social.conflicts.map(f => (
                            <span key={f} className="text-xs font-medium text-ink/70">{f}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="text-center py-8 border-y border-ink/5">
                    <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-ink/30 mb-4">反差萌点</h4>
                    <p className="text-lg serif italic text-accent">
                      “{mainAnimal.cutePoint}”
                    </p>
                  </section>
                </div>
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#fcfaf7] via-[#fcfaf7] to-transparent z-20 max-w-md md:max-w-4xl lg:max-w-5xl mx-auto">
              <div className="flex gap-3 md:justify-center">
                <Button onClick={() => setView("history")} variant="secondary" className="flex-1 md:flex-none md:w-40 py-3 border-ink/10">
                  档案馆
                </Button>
                <Button onClick={handleShare} className="flex-1 md:flex-none md:w-64 flex items-center justify-center gap-2 py-3">
                  <Share2 size={18} />
                  分享报告
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {view === "history" && (
          <motion.div 
            key="history"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex-1 flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-4xl serif">习性记录</h2>
              <button onClick={() => setView("landing")} className="text-ink/30 hover:text-ink transition-colors">
                <ArrowLeft size={24} />
              </button>
            </div>

            {history.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-ink/20 space-y-6">
                <Compass size={64} strokeWidth={1} />
                <p className="text-sm tracking-widest uppercase">尚无探索记录</p>
                <Button onClick={handleStart} variant="outline" className="px-10">立即开始</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto flex-1 pb-10">
                {history.map((item, idx) => {
                  const animal = ANIMALS.find(a => a.id === item.mainAnimalId);
                  const sub = ANIMALS.find(a => a.id === item.subAnimalId);
                  return (
                    <motion.div 
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => {
                        setResult(item);
                        setView("result");
                      }}
                      className="bg-white p-6 rounded-[2rem] border border-black/5 flex items-center gap-5 cursor-pointer hover:shadow-2xl hover:shadow-black/5 transition-all group"
                    >
                      <div className="text-5xl group-hover:scale-110 transition-transform">{animal?.emoji}</div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold text-ink/80">{item.nickname}</h4>
                          <span className="text-[9px] font-mono text-ink/20">{new Date(item.timestamp).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[10px] text-ink/40 uppercase tracking-widest font-medium">
                          {animal?.name} × {sub?.name}
                        </p>
                      </div>
                      <ChevronRight size={14} className="text-ink/10 group-hover:text-accent group-hover:translate-x-1 transition-all" />
                    </motion.div>
                  );
                })}
              </div>
            )}
            
            {history.length > 1 && (
              <div className="mt-8 p-6 bg-accent/[0.03] rounded-[2rem] border border-accent/10">
                <h5 className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-3 flex items-center gap-2">
                  <Info size={12} /> 状态洞察 / Insight
                </h5>
                <p className="text-xs text-ink/50 leading-relaxed serif italic">
                  相比上一次记录，你的“{Object.keys(history[0].scores).sort((a,b) => history[0].scores[b] - history[0].scores[a])[0]}”维度得分有所波动，反映出你近期在应对环境变化时更加灵活。
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-ink text-white px-6 py-3 rounded-full text-xs font-medium tracking-widest z-50 shadow-2xl"
          >
            链接已复制到剪贴板
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] right-[-15%] w-[30rem] h-[30rem] md:w-[45rem] md:h-[45rem] bg-accent/[0.02] rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[25rem] h-[25rem] md:w-[55rem] md:h-[55rem] bg-accent/[0.015] rounded-full blur-[140px]" />
      </div>
    </div>
  );
}
