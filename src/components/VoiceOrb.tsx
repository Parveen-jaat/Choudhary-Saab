import React, { useEffect, useState } from 'react';
import { Mic, MicOff, Volume2, Sparkles, RefreshCw, Send, HelpCircle, Lightbulb, Compass, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AssistantConfig } from '../types';

interface VoiceOrbProps {
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  transcript: string;
  onToggleListening: () => void;
  onSelectPrompt: (promptText: string) => void;
  config: AssistantConfig;
  errorMsg: string | null;
}

export const VoiceOrb: React.FC<VoiceOrbProps> = ({
  isListening,
  isProcessing,
  isSpeaking,
  transcript,
  onToggleListening,
  onSelectPrompt,
  config,
  errorMsg,
}) => {
  const [quickPrompts, setQuickPrompts] = useState<string[]>([]);

  useEffect(() => {
    if (config.language === 'hindi') {
      setQuickPrompts([
        "मेरी दिनचर्या और काम को कैसे व्यवस्थित करूँ?",
        "मैं टाइम मैनेज नहीं कर पा रहा, व्यावहारिक समाधान बताओ",
        "आज के महत्वपूर्ण कामों की प्राथमिकता सूची बनाओ",
        "काम में फोकस और एकाग्रता बढ़ाने के 3 अचूक उपाय",
        "तनाव और बर्नआउट कम करने के लिए क्या करूँ?",
      ]);
    } else if (config.language === 'english') {
      setQuickPrompts([
        "Help me organize my personal daily work routine",
        "I am struggling with time management, give me a practical fix",
        "Create a prioritized action plan for today",
        "How can I eliminate distractions and boost deep focus?",
        "Help me brainstorm ideas for my personal project",
      ]);
    } else {
      // Hinglish
      setQuickPrompts([
        "Meri daily routine aur work organize karne me help karo",
        "Main time manage nahi kar pa raha, practical solution batao",
        "Aaj ke main high-priority tasks ka action plan banao",
        "Kaam me focus aur productivity badhane ke solid tips",
        "Work stress aur procrastination kaise overcome karein?",
      ]);
    }
  }, [config.language]);

  // Determine current status state
  let statusText = "माइक दबाकर बात करें (Click mic to speak)";
  let statusColor = "text-slate-400";
  let orbGradient = "from-cyan-500/20 via-indigo-600/30 to-purple-600/20";
  let pulseSpeed = 3;

  if (isListening) {
    statusText = "मैं सुन रहा हूँ... बोलिए (Listening...)";
    statusColor = "text-emerald-400 font-semibold";
    orbGradient = "from-emerald-500/50 via-teal-500/40 to-cyan-500/50";
    pulseSpeed = 1;
  } else if (isProcessing) {
    statusText = "सोच रहा हूँ और समाधान तैयार कर रहा हूँ... (Thinking...)";
    statusColor = "text-amber-400 font-semibold";
    orbGradient = "from-amber-500/40 via-indigo-600/50 to-pink-500/40";
    pulseSpeed = 1.2;
  } else if (isSpeaking) {
    statusText = "उत्तर बोल रहा हूँ... (Speaking response...)";
    statusColor = "text-cyan-400 font-semibold";
    orbGradient = "from-cyan-400/50 via-blue-600/50 to-indigo-500/50";
    pulseSpeed = 1.5;
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-b from-slate-900/60 via-slate-900/90 to-slate-950 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
      {/* Background ambient glow */}
      <div
        className={`absolute w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700 bg-gradient-to-tr ${orbGradient}`}
      />

      {/* Main Interactive Orb */}
      <div className="relative flex items-center justify-center my-4">
        {/* Animated outer radiating rings */}
        <AnimatePresence>
          {(isListening || isSpeaking || isProcessing) && (
            <>
              <motion.div
                initial={{ scale: 0.8, opacity: 0.8 }}
                animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.1, 0.6] }}
                transition={{ repeat: Infinity, duration: pulseSpeed, ease: "easeInOut" }}
                className={`absolute w-44 h-44 rounded-full border-2 ${
                  isListening
                    ? 'border-emerald-400/50'
                    : isSpeaking
                    ? 'border-cyan-400/50'
                    : 'border-amber-400/50'
                }`}
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0.6 }}
                animate={{ scale: [1.1, 1.6, 1.1], opacity: [0.4, 0.05, 0.4] }}
                transition={{ repeat: Infinity, duration: pulseSpeed + 0.5, ease: "easeInOut" }}
                className={`absolute w-52 h-52 rounded-full border ${
                  isListening
                    ? 'border-emerald-400/30'
                    : isSpeaking
                    ? 'border-cyan-400/30'
                    : 'border-amber-400/30'
                }`}
              />
            </>
          )}
        </AnimatePresence>

        {/* Central Orb Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggleListening}
          className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 ${
            isListening
              ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/40 text-white ring-4 ring-emerald-400/40 animate-pulse'
              : isSpeaking
              ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/40 text-white ring-4 ring-cyan-400/40'
              : isProcessing
              ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/40 text-white ring-4 ring-amber-400/40'
              : 'bg-gradient-to-br from-slate-800 to-slate-900 border-2 border-slate-700/80 hover:border-cyan-500/60 text-slate-300 hover:text-white shadow-cyan-500/10'
          }`}
          title={isListening ? "Listening - Click to send/stop" : "Click to speak"}
        >
          {isListening ? (
            <Mic className="w-10 h-10 sm:w-12 sm:h-12 text-white animate-bounce" />
          ) : isSpeaking ? (
            <Volume2 className="w-10 h-10 sm:w-12 sm:h-12 text-white animate-pulse" />
          ) : isProcessing ? (
            <RefreshCw className="w-10 h-10 sm:w-12 sm:h-12 text-white animate-spin" />
          ) : (
            <Mic className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-400 group-hover:scale-110 transition" />
          )}

          <span className="text-[11px] font-semibold tracking-wide uppercase mt-1 text-slate-200">
            {isListening ? 'Stop' : isSpeaking ? 'Speaking' : isProcessing ? 'Thinking' : 'Talk'}
          </span>
        </motion.button>
      </div>

      {/* Dynamic Status Text */}
      <div className="text-center mt-2 mb-3">
        <p className={`text-sm ${statusColor} transition-colors flex items-center justify-center gap-1.5`}>
          {isListening && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>}
          {isSpeaking && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>}
          {isProcessing && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>}
          {statusText}
        </p>

        {/* Live speech recognition transcription feedback */}
        {isListening && transcript && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 px-4 py-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-sm max-w-md mx-auto italic font-medium"
          >
            "{transcript}"
          </motion.div>
        )}

        {/* Error message alert */}
        {errorMsg && (
          <p className="mt-2 text-xs text-rose-400 bg-rose-950/40 px-3 py-1.5 rounded-lg border border-rose-800/40 max-w-md mx-auto">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Quick Prompt Pills for Instant Personal Problem Solving */}
      <div className="w-full max-w-2xl mt-4 pt-4 border-t border-slate-800/70">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            <span>सुझाव / Quick Problem Starters</span>
          </span>
          <span className="text-[11px] text-slate-500">क्लिक करके तुरंत पूछें</span>
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onSelectPrompt(prompt)}
              className="text-xs text-left px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-cyan-300 border border-slate-700/60 hover:border-cyan-500/40 transition flex items-center gap-1.5 shadow-sm"
            >
              <Zap className="w-3 h-3 text-cyan-400 shrink-0" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
