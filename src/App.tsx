import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { VoiceOrb } from './components/VoiceOrb';
import { ChatView } from './components/ChatView';
import { ProblemSolverTab } from './components/ProblemSolverTab';
import { TaskManagerTab } from './components/TaskManagerTab';
import { VoiceNotesTab } from './components/VoiceNotesTab';
import { SettingsModal } from './components/SettingsModal';
import { AssistantConfig, ChatMessage, TaskItem, VoiceNote, PriorityType } from './types';
import { sendChatMessage, fetchGeminiTTSAudio, transcribeAudioBlob } from './services/api';
import { playPcmAudio, speakBrowserText, stopAllAudio, playChime } from './utils/audio';

const STORAGE_KEYS = {
  CONFIG: 'ai_voice_assistant_config_v1',
  MESSAGES: 'ai_voice_assistant_messages_v1',
  TASKS: 'ai_voice_assistant_tasks_v1',
  NOTES: 'ai_voice_assistant_notes_v1',
};

const DEFAULT_CONFIG: AssistantConfig = {
  language: 'hinglish',
  persona: 'mentor',
  voiceName: 'Zephyr',
  autoSpeak: true,
  speechRate: 1.0,
  useGeminiTTS: true,
  userName: 'Bhajan Lal',
  userProfession: 'Personal Work & Projects',
};

export default function App() {
  // State from LocalStorage or Defaults
  const [config, setConfig] = useState<AssistantConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
      return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'welcome-1',
        role: 'assistant',
        text: `नमस्ते Bhajan Lal जी! 🙏 मैं आपका पर्सनल AI Voice Assistant हूँ।\n\nआप मुझसे बात कर सकते हैं, अपने दिनचर्या के काम व्यवस्थित कर सकते हैं, या किसी भी समस्या (Time management, Work planning, Focus, Decision making) का तुरंत समाधान निकाल सकते हैं।\n\n🎤 बोलने के लिए बीच के माइक बटन को दबाएं या नीचे टाइप करें!`,
        speechText: 'Namaste Bhajan Lal ji! Main aapka personal AI Voice Assistant hoon. Aap mujhse bolkar baat kar sakte hain aur apni kisi bhi problem ka solution nikaal sakte hain.',
        category: 'Introduction',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: 'task-1',
        title: 'आज के मुख्य 3 प्राथमिक काम तय करें (Set 3 Key Priorities)',
        completed: false,
        priority: 'high',
        category: 'Personal Work',
        createdAt: 'Today',
      },
      {
        id: 'task-2',
        title: '15 मिनट बिना फोन के डीप वर्क फोकस सेशन (Deep Work)',
        completed: true,
        priority: 'medium',
        category: 'Productivity',
        createdAt: 'Today',
      },
    ];
  });

  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NOTES);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // UI State
  const [activeTab, setActiveTab] = useState<'chat' | 'solver' | 'tasks' | 'notes'>('chat');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Recognition and Audio Recorder refs
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);

  // Save changes to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    } catch {}
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch {}
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(voiceNotes));
    } catch {}
  }, [voiceNotes]);

  // Handle Speech Output (TTS + Fallback)
  const handlePlaySpeech = async (text: string, msgId: string) => {
    if (!text.trim()) return;

    // Stop existing audio
    handleStopSpeech();

    setIsSpeaking(true);
    setActivePlayingId(msgId);

    // Try Gemini TTS first
    if (config.useGeminiTTS) {
      try {
        const audioPcmBase64 = await fetchGeminiTTSAudio(text, config.voiceName);
        if (audioPcmBase64) {
          await playPcmAudio(audioPcmBase64, 24000, () => {
            setIsSpeaking(false);
            setActivePlayingId(null);
          });
          return;
        }
      } catch (err) {
        console.warn('Gemini TTS failed, falling back to browser speech synthesis:', err);
      }
    }

    // Fallback to browser Web Speech Synthesis
    speakBrowserText(
      text,
      config.language,
      config.speechRate,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        setActivePlayingId(null);
      }
    );
  };

  const handleStopSpeech = () => {
    stopAllAudio();
    setIsSpeaking(false);
    setActivePlayingId(null);
  };

  // Send Message to AI Assistant
  const handleSendMessage = async (userText: string) => {
    if (!userText.trim() || isProcessing) return;

    handleStopSpeech();

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setIsProcessing(true);
    setErrorMsg(null);
    setTranscript('');

    try {
      const response = await sendChatMessage(userText, messages, config);
      if (response.success && response.data) {
        const assistantMsg: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          role: 'assistant',
          text: response.data.responseText,
          speechText: response.data.speechText,
          actionItems: response.data.actionItems,
          summary: response.data.summary,
          category: response.data.category,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        setMessages((prev) => [...prev, assistantMsg]);
        playChime('success');

        // Automatically read aloud if enabled
        if (config.autoSpeak && response.data.speechText) {
          handlePlaySpeech(response.data.speechText, assistantMsg.id);
        }
      } else {
        throw new Error(response.error || 'Failed to get response');
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMsg(err.message || 'उत्तर प्राप्त करने में त्रुटि हुई। कृपया पुनः प्रयास करें।');
    } finally {
      setIsProcessing(false);
    }
  };

  // Toggle Voice Recognition
  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const startListening = async () => {
    handleStopSpeech();
    setErrorMsg(null);
    setTranscript('');
    audioChunksRef.current = [];

    // 1. Try to start MediaRecorder on microphone for fallback / audio transcription
    let stream: MediaStream | null = null;
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;

        const mimeType = MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';

        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };
        mediaRecorderRef.current = recorder;
        recorder.start(250);
      } catch (err: any) {
        console.warn('Microphone access warning:', err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setErrorMsg('माइक्रोफ़ोन की अनुमति अस्वीकार है। कृपया ब्राउज़र सेटिंग्स में माइक की अनुमति दें या नीचे टाइप करें।');
          return;
        }
      }
    }

    setIsListening(true);
    playChime('start');

    // 2. Try starting Web Speech API for real-time live transcript display
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang =
          config.language === 'hindi' ? 'hi-IN' : config.language === 'hinglish' ? 'hi-IN' : 'en-US';

        recognition.onresult = (event: any) => {
          let current = '';
          for (let i = 0; i < event.results.length; i++) {
            current += event.results[i][0].transcript;
          }
          setTranscript(current);
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition warning:', event.error);
          // Don't show scary error if we have media recorder running; it will transcribe via Gemini
          if (event.error === 'not-allowed') {
            setErrorMsg('माइक की अनुमति दें (Please allow microphone access).');
          }
        };

        recognition.onend = () => {
          // If stopped naturally, trigger stop listening logic
          if (isListening) {
            stopListening();
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.warn('Speech recognition failed to start:', err);
      }
    }
  };

  const stopListening = async () => {
    setIsListening(false);
    playChime('stop');

    // Stop Web Speech Recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    // Stop MediaRecorder and audio stream
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;

    if (audioStreamRef.current) {
      try {
        audioStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch {}
      audioStreamRef.current = null;
    }

    // Wait short moment for last audio chunk
    await new Promise((r) => setTimeout(r, 200));

    // Determine user text: check live transcript first
    const currentTranscript = transcript.trim();
    if (currentTranscript) {
      setTranscript('');
      handleSendMessage(currentTranscript);
      return;
    }

    // Fallback: If live speech recognition produced no text but we captured audio chunks, transcribe via Gemini
    if (audioChunksRef.current.length > 0) {
      try {
        setIsProcessing(true);
        const audioBlob = new Blob(audioChunksRef.current, {
          type: audioChunksRef.current[0]?.type || 'audio/webm',
        });
        audioChunksRef.current = [];

        if (audioBlob.size > 2000) {
          const transcribed = await transcribeAudioBlob(audioBlob, config.language);
          if (transcribed && transcribed.trim()) {
            setTranscript('');
            handleSendMessage(transcribed.trim());
            return;
          }
        }
      } catch (err: any) {
        console.warn('Fallback transcription error:', err);
      } finally {
        setIsProcessing(false);
      }
    }

    setTranscript('');
  };

  // Task Handlers
  const handleAddTask = (title: string, priority: PriorityType, dueDate?: string, category: string = 'Personal Work') => {
    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title,
      completed: false,
      priority,
      dueDate,
      category,
      createdAt: 'Today',
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleAddMultipleTasks = (taskTitles: string[]) => {
    const newItems: TaskItem[] = taskTitles.map((t, idx) => ({
      id: `task-${Date.now()}-${idx}`,
      title: t,
      completed: false,
      priority: 'medium',
      category: 'From Assistant',
      createdAt: 'Today',
    }));
    setTasks((prev) => [...newItems, ...prev]);
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearCompletedTasks = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  // Note Handlers
  const handleAddNote = (title: string, transcript: string, summary: string, actionItems: string[]) => {
    const newNote: VoiceNote = {
      id: `note-${Date.now()}`,
      title,
      transcript,
      summary,
      actionItems,
      createdAt: new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    };
    setVoiceNotes((prev) => [newNote, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setVoiceNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // Test voice greeting
  const handleTestVoice = () => {
    const greeting =
      config.language === 'hindi'
        ? 'नमस्ते! मैं आपका पर्सनल AI Voice Assistant हूँ। आपकी आवाज़ बहुत अच्छी आ रही है।'
        : config.language === 'english'
        ? 'Hello! I am your personal AI Voice Assistant. Audio playback is working perfectly.'
        : 'Namaste! Main aapka personal AI Voice Assistant hoon. Audio ekdum sahi se chal raha hai.';

    handlePlaySpeech(greeting, 'test-voice');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-cyan-500 selection:text-white">
      {/* Top Header */}
      <Header
        config={config}
        onOpenSettings={() => setShowSettings(true)}
        isSpeaking={isSpeaking}
        onStopAudio={handleStopSpeech}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        taskCount={tasks.filter((t) => !t.completed).length}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Voice Interaction Orb Centerpiece (Visible across tabs or prominent in Chat) */}
        {activeTab === 'chat' && (
          <VoiceOrb
            isListening={isListening}
            isProcessing={isProcessing}
            isSpeaking={isSpeaking}
            transcript={transcript}
            onToggleListening={handleToggleListening}
            onSelectPrompt={(prompt) => {
              setActiveTab('chat');
              handleSendMessage(prompt);
            }}
            config={config}
            errorMsg={errorMsg}
          />
        )}

        {/* Tab 1: Voice Chat & Problem Resolution View */}
        {activeTab === 'chat' && (
          <ChatView
            messages={messages}
            onSendMessage={handleSendMessage}
            isListening={isListening}
            onToggleListening={handleToggleListening}
            onPlaySpeech={handlePlaySpeech}
            onStopSpeech={handleStopSpeech}
            activePlayingId={activePlayingId}
            onAddTasks={handleAddMultipleTasks}
            onClearChat={() => setMessages([])}
            config={config}
            isProcessing={isProcessing}
          />
        )}

        {/* Tab 2: Deep Problem Solver */}
        {activeTab === 'solver' && (
          <ProblemSolverTab
            config={config}
            onAddTasks={handleAddMultipleTasks}
            onPlaySpeech={handlePlaySpeech}
            onStopSpeech={handleStopSpeech}
            activePlayingId={activePlayingId}
          />
        )}

        {/* Tab 3: Personal Work Tasks */}
        {activeTab === 'tasks' && (
          <TaskManagerTab
            tasks={tasks}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onClearCompleted={handleClearCompletedTasks}
            onPlaySpeech={handlePlaySpeech}
            config={config}
          />
        )}

        {/* Tab 4: Voice Notes & Dictation */}
        {activeTab === 'notes' && (
          <VoiceNotesTab
            notes={voiceNotes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
            onAddTasks={handleAddMultipleTasks}
            onPlaySpeech={handlePlaySpeech}
            onStopSpeech={handleStopSpeech}
            activePlayingId={activePlayingId}
            config={config}
          />
        )}
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          config={config}
          onUpdateConfig={(updates) => setConfig((prev) => ({ ...prev, ...updates }))}
          onClose={() => setShowSettings(false)}
          onTestVoice={handleTestVoice}
        />
      )}
    </div>
  );
}
