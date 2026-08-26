import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Plus,
  Sparkles,
  Bot,
  User,
  Trash2,
  CheckCircle2,
  ListTodo,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage, AssistantConfig } from '../types';

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isListening: boolean;
  onToggleListening: () => void;
  onPlaySpeech: (text: string, msgId: string) => void;
  onStopSpeech: () => void;
  activePlayingId: string | null;
  onAddTasks: (tasks: string[]) => void;
  onClearChat: () => void;
  config: AssistantConfig;
  isProcessing: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  isListening,
  onToggleListening,
  onPlaySpeech,
  onStopSpeech,
  activePlayingId,
  onAddTasks,
  onClearChat,
  config,
  isProcessing,
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addedTaskMsgId, setAddedTaskMsgId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddActionItems = (actionItems: string[], id: string) => {
    onAddTasks(actionItems);
    setAddedTaskMsgId(id);
    setTimeout(() => setAddedTaskMsgId(null), 3000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/40 rounded-2xl border border-slate-800/80 overflow-hidden shadow-lg">
      {/* Header controls bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/80 border-b border-slate-800 text-xs text-slate-400">
        <span className="font-medium flex items-center gap-1.5">
          <Bot className="w-4 h-4 text-cyan-400" />
          <span>बातचीत व समाधान का इतिहास ({messages.length} संदेश)</span>
        </span>
        {messages.length > 0 && (
          <button
            onClick={onClearChat}
            className="flex items-center gap-1 text-slate-400 hover:text-rose-400 transition px-2 py-1 rounded hover:bg-slate-800"
            title="Clear conversation"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        )}
      </div>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[500px]">
        {messages.length === 0 ? (
          <div className="text-center py-12 px-4 text-slate-500">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-center mx-auto mb-3 text-cyan-400 shadow-inner">
              <Mic className="w-8 h-8 opacity-80" />
            </div>
            <h3 className="text-sm font-semibold text-slate-300 mb-1">
              नमस्ते! मैं आपका पर्सनल AI Voice Assistant हूँ
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              आप माइक बटन दबाकर बोल सकते हैं या नीचे टाइप करके अपनी किसी भी पर्सनल समस्या, टाइम मैनेजमेंट, दिनचर्या, या काम का समाधान पूछ सकते हैं।
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isAudioPlayingThis = activePlayingId === msg.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm relative ${
                    isUser
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-br-none'
                      : 'bg-slate-800/90 border border-slate-700 text-slate-200 rounded-bl-none'
                  }`}
                >
                  {/* Category tag */}
                  {msg.category && !isUser && (
                    <div className="inline-block px-2 py-0.5 mb-2 rounded bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-semibold text-cyan-300">
                      {msg.category}
                    </div>
                  )}

                  {/* Message body with linebreaks */}
                  <div className="text-sm leading-relaxed whitespace-pre-wrap select-text">
                    {msg.text}
                  </div>

                  {/* Action Items Box if generated */}
                  {msg.actionItems && msg.actionItems.length > 0 && !isUser && (
                    <div className="mt-3 p-3 bg-slate-900/80 rounded-xl border border-slate-700/80">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                          <ListTodo className="w-3.5 h-3.5" />
                          <span>सुझाए गए एक्शन स्टेप्स / Tasks:</span>
                        </span>
                        <button
                          onClick={() => handleAddActionItems(msg.actionItems!, msg.id)}
                          className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition"
                        >
                          {addedTaskMsgId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Added to Tasks!</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" />
                              <span>Save to My Tasks</span>
                            </>
                          )}
                        </button>
                      </div>
                      <ul className="space-y-1.5">
                        {msg.actionItems.map((item, idx) => (
                          <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                            <span className="text-amber-400 font-bold">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Controls & Timestamp */}
                  <div
                    className={`mt-2.5 pt-2 flex items-center justify-between text-[11px] border-t ${
                      isUser ? 'border-blue-400/30 text-blue-100' : 'border-slate-700/60 text-slate-400'
                    }`}
                  >
                    <span>{msg.timestamp}</span>

                    <div className="flex items-center gap-1.5">
                      {!isUser && (
                        <>
                          <button
                            onClick={() => {
                              if (isAudioPlayingThis) {
                                onStopSpeech();
                              } else {
                                onPlaySpeech(msg.speechText || msg.text, msg.id);
                              }
                            }}
                            className={`flex items-center gap-1 px-2 py-0.5 rounded transition ${
                              isAudioPlayingThis
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-medium animate-pulse'
                                : 'hover:bg-slate-700 text-slate-300'
                            }`}
                            title={isAudioPlayingThis ? "Stop Voice" : "Play Voice Solution"}
                          >
                            {isAudioPlayingThis ? (
                              <>
                                <VolumeX className="w-3 h-3" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3 text-cyan-400" />
                                <span>सुनें (Listen)</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleCopy(msg.text, msg.id)}
                            className="p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
                            title="Copy text"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-700 flex items-center justify-center text-slate-200 shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            );
          })
        )}

        {/* Loading / Thinking Indicator */}
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 justify-start"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3 bg-slate-800 rounded-2xl border border-slate-700 text-slate-300 rounded-bl-none flex items-center gap-2">
              <span className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </span>
              <span className="text-xs text-slate-400">आपकी बात का सर्वोत्तम समाधान तैयार हो रहा है...</span>
            </div>
          </motion.div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleListening}
          className={`p-2.5 rounded-xl border transition ${
            isListening
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 animate-pulse'
              : 'bg-slate-800 border-slate-700 text-cyan-400 hover:bg-slate-750 hover:text-cyan-300'
          }`}
          title={isListening ? "Stop listening" : "Click to speak voice message"}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isListening ? "Listening... आप बोल रहे हैं" : "यहाँ समस्या या काम लिखें (या ऊपर माइक दबाकर बोलें)..."}
          disabled={isProcessing}
          className="flex-1 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isProcessing}
          className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-cyan-500/20 transition"
          title="Send message"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
