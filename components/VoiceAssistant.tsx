import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Loader2, StopCircle, User } from 'lucide-react';
import { processVoiceInteraction } from '../services/geminiService';
import { UserProfile } from '../types';

interface VoiceAssistantProps {
    userProfile: UserProfile;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ userProfile }) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize Web Speech API for recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'ar-SA'; // Arabic

      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        handleVoiceInput(text);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      alert('متصفحك لا يدعم خاصية التعرف على الصوت. يرجى استخدام Chrome أو Edge.');
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      setResponse('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleVoiceInput = async (text: string) => {
    setIsProcessing(true);
    try {
      const { text: aiText, audio } = await processVoiceInteraction(text, userProfile);
      setResponse(aiText);
      playAudio(audio);
    } catch (error) {
      console.error(error);
      setResponse('حدث خطأ في المعالجة. حاول مرة أخرى.');
    } finally {
      setIsProcessing(false);
    }
  };

  const playAudio = async (arrayBuffer: ArrayBuffer) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      // Resume context if suspended (browser policy)
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => setIsSpeaking(false);
      
      setIsSpeaking(true);
      source.start(0);
    } catch (e) {
      console.error("Audio Playback Error", e);
      setIsSpeaking(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[600px] animate-fade-in relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-3xl p-8 text-white shadow-2xl">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-20 w-64 h-64 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center space-y-8 w-full max-w-2xl">
        <div>
          <h2 className="text-3xl font-bold mb-2">المساعد الصوتي الذكي</h2>
          <p className="text-purple-200">أهلاً {userProfile.name}، تحدث معي حول طقس {userProfile.city}...</p>
        </div>

        {/* Visualizer / Status Area */}
        <div className="h-40 flex items-center justify-center">
            {isListening ? (
                <div className="flex gap-2 items-center">
                    {[1,2,3,4,5].map(i => (
                        <div key={i} className="w-2 bg-pink-400 rounded-full animate-bounce" style={{height: `${Math.random() * 40 + 20}px`, animationDelay: `${i * 0.1}s`}}></div>
                    ))}
                </div>
            ) : isProcessing ? (
                <Loader2 size={64} className="animate-spin text-purple-300" />
            ) : isSpeaking ? (
                 <div className="relative">
                    <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-25"></div>
                    <Volume2 size={64} className="text-blue-300 relative z-10" />
                 </div>
            ) : (
                <div className="text-6xl cursor-pointer hover:scale-110 transition-transform" onClick={toggleListening}>
                    🎙️
                </div>
            )}
        </div>

        {/* Transcripts */}
        <div className="space-y-4 min-h-[100px]">
          {transcript && (
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20">
              <p className="text-sm text-purple-200 mb-1 flex items-center justify-center gap-1">
                 <User size={12} /> {userProfile.name}:
              </p>
              <p className="text-lg">{transcript}</p>
            </div>
          )}
          {response && (
            <div className="bg-black/30 backdrop-blur-md p-4 rounded-xl border border-white/10">
              <p className="text-sm text-green-300 mb-1">الرد:</p>
              <p className="text-lg leading-relaxed">{response}</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <button
          onClick={toggleListening}
          className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform hover:scale-105 ${
            isListening 
              ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
              : 'bg-gradient-to-r from-secondary to-pink-600 hover:from-pink-600 hover:to-secondary'
          }`}
        >
          {isListening ? <StopCircle size={32} /> : <Mic size={32} />}
        </button>
        <p className="text-sm text-purple-300 mt-4">
            {isListening ? 'جاري الاستماع...' : 'اضغط على الميكروفون للتحدث'}
        </p>
      </div>
    </div>
  );
};

export default VoiceAssistant;
