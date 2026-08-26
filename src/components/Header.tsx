import React from 'react';
import { Bot, Mic, Volume2, VolumeX, Settings, Sparkles, HelpCircle, CheckSquare, FileText, MessageSquare } from 'lucide-react';
import { AssistantConfig } from '../types';

interface HeaderProps {
  config: AssistantConfig;
  onOpenSettings: () => void;
  isSpeaking: boolean;
  onStopAudio: () => void;
  activeTab: 'chat' | 'solver' | 'tasks' | 'notes';
  setActiveTab: (tab: 'chat' | 'solver' | 'tasks' | 'notes') => void;
  taskCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  onOpenSettings,
  isSpeaking,
  onStopAudio,
  activeTab,
  setActiveTab,
  taskCount,
}) => {
  const getPersonaLabel = () => {
    switch (config.persona) {
      case 'mentor': return 'गाइड & मेंटर';
      case 'solver': return 'समस्या समाधानकर्ता';
      case 'assistant': return 'पर्सनल असिस्टेंट';
      case 'brainstormer': return 'आइडिया पार्टनर';
      default: return 'असिस्टेंट';
    }
  };

  const getLanguageLabel = () => {
    switch (config.language) {
      case 'hindi': return 'हिंदी';
      case 'hinglish': return 'Hinglish';
      case 'english': return 'English';
      default: return 'Hinglish';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white px-4 py-3 sm:px-6 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Brand & Assistant State */}
        <div className="flex items-center justify-between w-full sm:w-auto">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-md shadow-cyan-500/20 text-white font-bold">
              <Bot className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                  Voice Assistant <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-medium">AI साथी</span>
                </h1>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <span>{getPersonaLabel()}</span>
                <span>•</span>
                <span className="text-slate-300 font-medium">{getLanguageLabel()}</span>
              </p>
            </div>
          </div>

          {/* Mobile Settings button */}
          <div className="flex sm:hidden items-center gap-2">
            {isSpeaking && (
              <button
                onClick={onStopAudio}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/40 text-xs font-medium animate-pulse"
                title="Stop Audio"
              >
                <VolumeX className="w-3.5 h-3.5" />
                <span>Stop</span>
              </button>
            )}
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800/80 w-full sm:w-auto justify-center overflow-x-auto">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Voice Chat (बातचीत)</span>
          </button>

          <button
            onClick={() => setActiveTab('solver')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'solver'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Problem Solver (समाधान)</span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'tasks'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>My Tasks (काम)</span>
            {taskCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 rounded-full text-[10px] font-bold border border-cyan-500/30">
                {taskCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'notes'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Voice Notes (मेमो)</span>
          </button>
        </div>

        {/* Desktop Controls */}
        <div className="hidden sm:flex items-center gap-2.5">
          {isSpeaking && (
            <button
              onClick={onStopAudio}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/40 text-xs font-medium transition animate-pulse"
              title="Stop voice output"
            >
              <VolumeX className="w-4 h-4" />
              <span>Stop Speaking</span>
            </button>
          )}

          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-medium transition"
          >
            <Settings className="w-4 h-4 text-cyan-400" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    </header>
  );
};
