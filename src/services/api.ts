import { AssistantConfig, ChatMessage, ProblemSolution } from '../types';

export interface ChatApiResponse {
  success: boolean;
  data: {
    speechText: string;
    responseText: string;
    actionItems: string[];
    summary: string;
    category: string;
  };
  error?: string;
  fallbackText?: string;
}

export async function sendChatMessage(
  message: string,
  history: ChatMessage[],
  config: AssistantConfig
): Promise<ChatApiResponse> {
  const payload = {
    message,
    history: history.map(h => ({
      role: h.role,
      text: h.text,
    })),
    language: config.language,
    persona: config.persona,
    userContext: `User: ${config.userName || 'Bhajan Lal'}, Profession/Goals: ${config.userProfession || 'Personal Productivity & Work'}`,
  };

  const response = await fetch('/api/assistant/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Server responded with ${response.status}`);
  }

  return await response.json();
}

export async function solveProblemDeep(
  problemTitle: string,
  problemDetails: string,
  category: string,
  language: string
): Promise<ProblemSolution> {
  const response = await fetch('/api/assistant/solve-problem', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      problemTitle,
      problemDetails,
      category,
      language,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to analyze problem');
  }

  const json = await response.json();
  return json.data;
}

export async function fetchGeminiTTSAudio(text: string, voice: string = 'Zephyr'): Promise<string | null> {
  try {
    const response = await fetch('/api/assistant/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice }),
    });

    if (!response.ok) return null;
    const json = await response.json();
    if (json.success && json.audio) {
      return json.audio;
    }
    return null;
  } catch (err) {
    console.warn('TTS request error:', err);
    return null;
  }
}

export async function transcribeAudioBlob(blob: Blob, language: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64Audio = (reader.result as string).split(',')[1];
        const res = await fetch('/api/assistant/transcribe-audio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioData: base64Audio,
            mimeType: blob.type || 'audio/webm',
            language,
          }),
        });
        if (!res.ok) throw new Error('Transcription failed');
        const data = await res.json();
        resolve(data.data?.transcript || '');
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
