import React from 'react';
import { X, Volume2, Bot, Sparkles, User, Globe, Check } from 'lucide-react';
import { AssistantConfig, LanguageType, PersonaType, VoiceNameType } from '../types';

interface SettingsModalProps {
  config: AssistantConfig;
  onUpdateConfig: (newConfig: Partial<AssistantConfig>) => void;
  onClose: () => void;
  onTestVoice: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  config,
  onUpdateConfig,
  onClose,
  onTestVoice,
}) => {
  const personas = [
    {
      id: 'mentor',
      title: 'गाइड & मेंटर (Supportive Mentor)',
      desc: 'धैर्यवान, सहायक और वास्तविक जीवन की सलाह देने वाला साथी।',
    },
    {
      id: 'solver',
      title: 'समस्या समाधानकर्ता (Sharp Problem Solver)',
      desc: 'सीधा कारण खोजकर तुरंत 3-5 चरणों में एक्शन प्लान देने वाला।',
    },
    {
      id: 'assistant',
      title: 'पर्सनल असिस्टेंट (Executive Work Assistant)',
      desc: 'काम व्यवस्थित करने वाला, टू-डू लिस्ट और सारांश बनाने में माहिर।',
    },
    {
      id: 'brainstormer',
      title: 'आइडिया पार्टनर (Creative Brainstormer)',
      desc: 'नए नज़रिए, रणनीतियाँ और रचनात्मक विचार प्रस्तुत करने वाला।',
    },
  ];

  const languages = [
    { id: 'hinglish', name: 'Hinglish (हिंदी + English Mix)', desc: 'स्वाभाविक बोलचाल की भाषा' },
    { id: 'hindi', name: 'हिंदी (Pure Hindi)', desc: 'शुद्ध देवनागरी हिंदी में संवाद' },
    { id: 'english', name: 'English', desc: 'Fluent global English' },
  ];

  const voices = [
    { id: 'Zephyr', name: 'Zephyr', tone: 'Calm & Warm (संतुलित और मधुर)' },
    { id: 'Kore', name: 'Kore', tone: 'Clear & Professional (स्पष्ट और पेशेवर)' },
    { id: 'Puck', name: 'Puck', tone: 'Energetic & Cheerful (उत्साही और तेज़)' },
    { id: 'Fenrir', name: 'Fenrir', tone: 'Deep & Authoritative (गंभीर और स्पष्ट)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <Bot className="w-5 h-5 text-cyan-400" />
            <span>असिस्टेंट सेटिंग्स (Voice & Persona Settings)</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-slate-200 text-sm">
          {/* User Personalization */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              <span>आपकी जानकारी (Personal Context)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">आपका नाम (Your Name)</span>
                <input
                  type="text"
                  value={config.userName}
                  onChange={(e) => onUpdateConfig({ userName: e.target.value })}
                  placeholder="उदा. भजन लाल"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">पेशा / मुख्य लक्ष्य (Work Focus)</span>
                <input
                  type="text"
                  value={config.userProfession}
                  onChange={(e) => onUpdateConfig({ userProfession: e.target.value })}
                  placeholder="उदा. Personal Projects & Work"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Language Selection */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>बातचीत की भाषा (Conversation Language)</span>
            </label>
            <div className="grid grid-cols-1 gap-2">
              {languages.map((l) => (
                <button
                  key={l.id}
                  onClick={() => onUpdateConfig({ language: l.id as LanguageType })}
                  className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                    config.language === l.id
                      ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-xs text-white">{l.name}</div>
                    <div className="text-[11px] text-slate-400">{l.desc}</div>
                  </div>
                  {config.language === l.id && <Check className="w-4 h-4 text-cyan-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Persona Tone Selection */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>असिस्टेंट का स्वभाव (Assistant Persona)</span>
            </label>
            <div className="grid grid-cols-1 gap-2">
              {personas.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onUpdateConfig({ persona: p.id as PersonaType })}
                  className={`p-3 rounded-xl border text-left transition flex items-center justify-between ${
                    config.persona === p.id
                      ? 'bg-indigo-500/15 border-indigo-500 text-indigo-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-xs text-white">{p.title}</div>
                    <div className="text-[11px] text-slate-400">{p.desc}</div>
                  </div>
                  {config.persona === p.id && <Check className="w-4 h-4 text-indigo-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Voice & Speech Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" />
                <span>वॉयस आवाज़ व गति (Voice Settings)</span>
              </label>

              <button
                onClick={onTestVoice}
                className="flex items-center gap-1 text-xs text-cyan-400 hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>आवाज़ टेस्ट करें (Test)</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {voices.map((v) => (
                <button
                  key={v.id}
                  onClick={() => onUpdateConfig({ voiceName: v.id as VoiceNameType })}
                  className={`p-2.5 rounded-xl border text-left text-xs transition ${
                    config.voiceName === v.id
                      ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-white">{v.name}</div>
                  <div className="text-[10px] text-slate-400 truncate">{v.tone}</div>
                </button>
              ))}
            </div>

            {/* Auto Read Switch */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 mt-2">
              <div>
                <span className="font-semibold text-xs text-white block">उत्तर अपने आप बोलकर बताएं (Auto-Speak)</span>
                <span className="text-[11px] text-slate-400">हर जवाब के बाद आवाज़ में समाधान सुनाएं</span>
              </div>
              <button
                onClick={() => onUpdateConfig({ autoSpeak: !config.autoSpeak })}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition ${
                  config.autoSpeak ? 'bg-cyan-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                    config.autoSpeak ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold text-xs shadow-md"
          >
            सेव करें व बंद करें (Save & Close)
          </button>
        </div>
      </div>
    </div>
  );
};
