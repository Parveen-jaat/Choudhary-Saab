import React, { useState, useRef } from 'react';
import {
  FileText,
  Mic,
  MicOff,
  Sparkles,
  Trash2,
  Copy,
  Check,
  Plus,
  Volume2,
  VolumeX,
  ListTodo,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VoiceNote, AssistantConfig } from '../types';
import { transcribeAudioBlob } from '../services/api';

interface VoiceNotesTabProps {
  notes: VoiceNote[];
  onAddNote: (title: string, transcript: string, summary: string, actionItems: string[]) => void;
  onDeleteNote: (id: string) => void;
  onAddTasks: (tasks: string[]) => void;
  onPlaySpeech: (text: string, id: string) => void;
  onStopSpeech: () => void;
  activePlayingId: string | null;
  config: AssistantConfig;
}

export const VoiceNotesTab: React.FC<VoiceNotesTabProps> = ({
  notes,
  onAddNote,
  onDeleteNote,
  onAddTasks,
  onPlaySpeech,
  onStopSpeech,
  activePlayingId,
  config,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [recordingStatus, setRecordingStatus] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  const startVoiceDictation = async () => {
    setRecordingStatus(null);
    audioChunksRef.current = [];

    // 1. Start MediaRecorder
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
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
      } catch (err) {
        console.warn('Mic access issue:', err);
      }
    }

    setIsRecording(true);

    // 2. Try starting Web Speech API for live transcription
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = config.language === 'hindi' ? 'hi-IN' : 'en-IN';

        recognition.onresult = (event: any) => {
          let current = '';
          for (let i = 0; i < event.results.length; i++) {
            current += event.results[i][0].transcript + ' ';
          }
          setTranscript(current);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.warn('Speech recognition start failed:', err);
      }
    }
  };

  const stopVoiceDictation = async () => {
    setIsRecording(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;

    if (audioStreamRef.current) {
      try {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      } catch {}
      audioStreamRef.current = null;
    }

    await new Promise((r) => setTimeout(r, 200));

    // If transcript was empty, transcribe with Gemini
    if (!transcript.trim() && audioChunksRef.current.length > 0) {
      try {
        setProcessing(true);
        setRecordingStatus('ऑडियो ट्रांसक्राइब हो रहा है...');
        const blob = new Blob(audioChunksRef.current, {
          type: audioChunksRef.current[0]?.type || 'audio/webm',
        });
        audioChunksRef.current = [];

        if (blob.size > 2000) {
          const text = await transcribeAudioBlob(blob, config.language);
          if (text) {
            setTranscript(text);
          }
        }
      } catch (e) {
        console.warn('Transcription error:', e);
      } finally {
        setProcessing(false);
        setRecordingStatus(null);
      }
    }
  };

  const handleSaveAndSummarize = async () => {
    if (!transcript.trim()) return;

    setProcessing(true);
    try {
      // Call backend chat to extract summary and action items
      const res = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Please summarize this voice note and extract key action items:\n\n"${transcript}"`,
          language: config.language,
          persona: 'assistant',
        }),
      });

      const json = await res.json();
      const summary = json.data?.summary || transcript.slice(0, 100);
      const actionItems = json.data?.actionItems || [];
      const title = manualTitle.trim() || `Voice Note (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;

      onAddNote(title, transcript, summary, actionItems);
      setTranscript('');
      setManualTitle('');
    } catch (err) {
      onAddNote(
        manualTitle.trim() || 'Quick Voice Note',
        transcript,
        transcript.slice(0, 120),
        []
      );
      setTranscript('');
      setManualTitle('');
    } finally {
      setProcessing(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 inline-block mb-2">
              Voice Dictation & Smart Notes
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              वॉयस नोट्स व मेमो (Voice Notes & Scratchpad)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              अपने विचारों और मीटिंग्स को बोलकर रिकॉर्ड करें। AI अपने आप इसका मुख्य सारांश और टास्क निकाल देगा।
            </p>
          </div>
        </div>
      </div>

      {/* Dictation Box */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <input
            type="text"
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="नोट का शीर्षक (वैकल्पिक)..."
            className="bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none w-64"
          />

          <button
            onClick={isRecording ? stopVoiceDictation : startVoiceDictation}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition ${
              isRecording
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white'
            }`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isRecording ? 'रिकॉर्डिंग रोकें (Stop)' : 'बोलना शुरू करें (Record Voice)'}</span>
          </button>
        </div>

        {recordingStatus && (
          <div className="p-2.5 rounded-lg bg-cyan-950/60 border border-cyan-800/60 text-cyan-300 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>{recordingStatus}</span>
          </div>
        )}

        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={4}
          placeholder="यहाँ अपने विचार बोलें या लिखें... रिकॉर्डिंग ऑन करने पर आपकी आवाज़ अपने आप टाइप होगी।"
          className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-3.5 text-sm text-white placeholder-slate-500 outline-none transition resize-none"
        />

        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={() => setTranscript('')}
            disabled={!transcript}
            className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 transition disabled:opacity-30"
          >
            Clear
          </button>

          <button
            onClick={handleSaveAndSummarize}
            disabled={!transcript.trim() || processing}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5 shadow-md shadow-cyan-500/20"
          >
            {processing ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>सारांश बना रहा हूँ...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>AI सारांश बनाएं और सेव करें</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Saved Notes List */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-cyan-400" />
          <span>सहेजे गए वॉयस नोट्स ({notes.length})</span>
        </h3>

        {notes.length === 0 ? (
          <div className="text-center py-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-500 text-xs">
            कोई वॉयस नोट नहीं है। ऊपर माइक चालू करके अपने विचार रिकॉर्ड करें।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notes.map((note) => {
              const isPlayingThis = activePlayingId === `note-${note.id}`;

              return (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between shadow-sm hover:border-slate-700 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">{note.title}</h4>
                        <span className="text-[11px] text-slate-500">{note.createdAt}</span>
                      </div>

                      <button
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Summary badge */}
                    {note.summary && (
                      <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/40 text-xs text-cyan-200">
                        <span className="font-semibold text-cyan-400">💡 सारांश: </span>
                        {note.summary}
                      </div>
                    )}

                    {/* Raw transcript */}
                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                      {note.transcript}
                    </p>

                    {/* Action Items if extracted */}
                    {note.actionItems && note.actionItems.length > 0 && (
                      <div className="pt-2 border-t border-slate-800">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] font-semibold text-amber-300 flex items-center gap-1">
                            <ListTodo className="w-3 h-3" />
                            <span>Tasks:</span>
                          </span>
                          <button
                            onClick={() => onAddTasks(note.actionItems)}
                            className="text-[10px] text-cyan-400 hover:underline flex items-center gap-0.5"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Save to Tasks</span>
                          </button>
                        </div>
                        <ul className="space-y-1">
                          {note.actionItems.map((item, idx) => (
                            <li key={idx} className="text-[11px] text-slate-400 flex items-start gap-1.5">
                              <span className="text-amber-400">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Actions footer */}
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                    <button
                      onClick={() => {
                        if (isPlayingThis) {
                          onStopSpeech();
                        } else {
                          onPlaySpeech(note.summary || note.transcript, `note-${note.id}`);
                        }
                      }}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition ${
                        isPlayingThis
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-medium animate-pulse'
                          : 'bg-slate-800 hover:bg-slate-750 text-slate-300'
                      }`}
                    >
                      {isPlayingThis ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
                      <span>{isPlayingThis ? 'Stop' : 'सुनें (Listen)'}</span>
                    </button>

                    <button
                      onClick={() => handleCopy(`${note.title}\n\nSummary:\n${note.summary}\n\nTranscript:\n${note.transcript}`, note.id)}
                      className="flex items-center gap-1 text-slate-400 hover:text-slate-200"
                    >
                      {copiedId === note.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === note.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
