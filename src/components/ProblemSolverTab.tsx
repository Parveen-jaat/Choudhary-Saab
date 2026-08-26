import React, { useState } from 'react';
import {
  HelpCircle,
  Sparkles,
  Mic,
  MicOff,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Plus,
  Volume2,
  VolumeX,
  Zap,
  Target,
  Clock,
  ShieldAlert,
  Lightbulb,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ProblemSolution, AssistantConfig } from '../types';
import { solveProblemDeep } from '../services/api';

interface ProblemSolverTabProps {
  config: AssistantConfig;
  onAddTasks: (tasks: string[]) => void;
  onPlaySpeech: (text: string, id: string) => void;
  onStopSpeech: () => void;
  activePlayingId: string | null;
}

export const ProblemSolverTab: React.FC<ProblemSolverTabProps> = ({
  config,
  onAddTasks,
  onPlaySpeech,
  onStopSpeech,
  activePlayingId,
}) => {
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [category, setCategory] = useState('Personal Work');
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<ProblemSolution | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addedTasks, setAddedTasks] = useState(false);

  // Quick Problem Templates
  const sampleProblems = [
    {
      title: "Procrastination और काम टालने की आदत",
      details: "महत्वपूर्ण काम होते हुए भी फोन चलाने या गैर-ज़रूरी चीज़ों में समय बर्बाद हो जाता है।",
      category: "Personal Productivity",
    },
    {
      title: "दिन भर में समय की कमी और बिखरा हुआ शेड्यूल",
      details: "बहुत सारे काम एक साथ आ जाते हैं और समझ नहीं आता कहाँ से शुरू करूँ।",
      category: "Time Management",
    },
    {
      title: "नए प्रोजेक्ट की शुरुआत में कन्फ्यूजन",
      details: "नया विचार तो है लेकिन पहले 3 ठोस कदम क्या होने चाहिए ताकि काम सच में शुरू हो सके।",
      category: "Personal Work",
    },
    {
      title: "काम के दबाव में मानसिक तनाव और बर्नआउट",
      details: "लगातार काम करने से थकान और डिमोटिवेशन महसूस हो रहा है।",
      category: "Well-being & Focus",
    },
  ];

  const handleSolve = async (problemTitle?: string, problemDetails?: string, problemCat?: string) => {
    const t = problemTitle || title;
    const d = problemDetails || details;
    const c = problemCat || category;

    if (!t.trim() && !d.trim()) return;

    setLoading(true);
    setError(null);
    setAddedTasks(false);

    try {
      const result = await solveProblemDeep(t, d, c, config.language);
      setSolution(result);
      // Auto speak speech summary if autoSpeak is enabled
      if (config.autoSpeak && result.speechSummary) {
        onPlaySpeech(result.speechSummary, 'problem-solution');
      }
    } catch (err: any) {
      setError(err.message || 'समस्या का समाधान प्राप्त करने में त्रुटि हुई।');
    } finally {
      setLoading(false);
    }
  };

  const handleConvertTasks = () => {
    if (!solution) return;
    const taskNames = solution.solutionSteps.map(
      (s) => s.actionableTask || `${s.title}: ${s.description.slice(0, 60)}`
    );
    onAddTasks(taskNames);
    setAddedTasks(true);
    setTimeout(() => setAddedTasks(false), 3500);
  };

  const isPlayingThis = activePlayingId === 'problem-solution';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-semibold border border-cyan-500/20 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Dedicated Problem Solving Engine</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              समस्या समाधान केंद्र (Problem Solver)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              अपने किसी भी व्यक्तिगत काम, दुविधा, या समस्या का गहराई से विश्लेषण करवाएं और सीधा चरण-दर-चरण (Step-by-Step) एक्शन प्लान प्राप्त करें।
            </p>
          </div>
        </div>
      </div>

      {/* Input Form */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              समस्या / दुविधा का शीर्षक (Problem Title)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="उदा. मैं समय पर काम पूरा नहीं कर पाता..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none transition"
            >
              <option value="Personal Work">Personal Work & Planning</option>
              <option value="Time Management">Time Management</option>
              <option value="Personal Productivity">Productivity & Focus</option>
              <option value="Decision Making">Decision Making</option>
              <option value="Communication">Communication & Drafting</option>
              <option value="Well-being & Focus">Stress & Well-being</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            विस्तृत जानकारी / क्या रुकावट आ रही है? (Context & Details)
          </label>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={3}
            placeholder="विस्तार से बताएं कि समस्या क्या है, आप क्या हासिल करना चाहते हैं और कहाँ कठिनाई हो रही है..."
            className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="text-xs text-slate-400">
            💡 टिप: जितना स्पष्ट लिखेंगे, उतना सटीक एक्शन प्लान मिलेगा।
          </div>

          <button
            onClick={() => handleSolve()}
            disabled={(!title.trim() && !details.trim()) || loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>विश्लेषण कर रहा हूँ...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>समाधान व एक्शन प्लान निकालें (Solve Problem)</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Problem Templates */}
        <div className="pt-4 border-t border-slate-800/80">
          <div className="text-xs font-medium text-slate-400 mb-2 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>अक्सर आने वाली समस्याएं (क्लिक करके तुरंत हल करें):</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {sampleProblems.map((sp, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setTitle(sp.title);
                  setDetails(sp.details);
                  setCategory(sp.category);
                  handleSolve(sp.title, sp.details, sp.category);
                }}
                className="text-left p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800 hover:border-cyan-500/40 transition group"
              >
                <div className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 flex items-center justify-between">
                  <span>{sp.title}</span>
                  <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition" />
                </div>
                <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{sp.details}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-800/50 text-rose-300 text-sm flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Solution Display Canvas */}
      {solution && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Solution Header & Actions */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-slate-900 to-indigo-950/40 border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>समस्या का संरचित समाधान (Structured Solution)</span>
              </div>
              <h3 className="text-lg font-bold text-white mt-1">
                {solution.problemSummary}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (isPlayingThis) {
                    onStopSpeech();
                  } else {
                    onPlaySpeech(solution.speechSummary || solution.problemSummary, 'problem-solution');
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isPlayingThis
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse'
                    : 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40'
                }`}
              >
                {isPlayingThis ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isPlayingThis ? 'Stop Voice' : 'समाधान सुनें (Listen)'}</span>
              </button>

              <button
                onClick={handleConvertTasks}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition"
              >
                {addedTasks ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Tasks Added!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Add to My Tasks</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Root Cause Card */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Target className="w-4 h-4" />
              <span>मुख्य कारण विश्लेषण (Root Cause Analysis)</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {solution.rootCauseAnalysis}
            </p>
          </div>

          {/* Step by Step Action Plan */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
                <Clock className="w-4 h-4" />
                <span>चरण-दर-चरण एक्शन प्लान (Step-by-Step Action Plan)</span>
              </div>
              <span className="text-xs text-slate-500">{solution.solutionSteps.length} Steps</span>
            </div>

            <div className="space-y-3">
              {solution.solutionSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition flex gap-3.5"
                >
                  <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {step.step || idx + 1}
                  </div>
                  <div className="space-y-1 flex-1">
                    <h4 className="text-sm font-semibold text-white">
                      {step.title}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {step.description}
                    </p>
                    {step.actionableTask && (
                      <div className="inline-flex items-center gap-1 mt-1 text-[11px] font-medium text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/40">
                        <span>टास्क: {step.actionableTask}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pro Tips & Pitfalls Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pro Tips */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-4 h-4" />
                <span>सफल टिप्स (Pro-Tips)</span>
              </div>
              <ul className="space-y-2">
                {solution.proTips.map((tip, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Pitfalls to Avoid */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-3">
                <ShieldAlert className="w-4 h-4" />
                <span>गलतियों से बचें (Pitfalls to Avoid)</span>
              </div>
              <ul className="space-y-2">
                {solution.pitfallsToAvoid.map((pitfall, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-rose-400 font-bold">•</span>
                    <span>{pitfall}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
