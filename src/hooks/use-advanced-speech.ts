"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { MoodEngine, MoodType } from '@/lib/mood-engine';

interface UseAdvancedSpeechProps {
  moodEngine: MoodEngine;
  onTranscript: (transcript: string, tone: 'positive' | 'negative' | 'neutral') => void;
  onSpeakingStart?: () => void;
  onSpeakingEnd?: () => void;
}

export function useAdvancedSpeech({
  moodEngine,
  onTranscript,
  onSpeakingStart,
  onSpeakingEnd
}: UseAdvancedSpeechProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [tone, setTone] = useState<'positive' | 'negative' | 'neutral'>('neutral');
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'hi-IN'; // Hindi

        recognitionRef.current.onstart = () => {
          setIsListening(true);
          startToneAnalysis();
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
          stopToneAnalysis();
        };

        recognitionRef.current.onresult = (event) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript) {
            setTranscript(finalTranscript);
            const analyzedTone = analyzeTone(finalTranscript);
            setTone(analyzedTone);
            moodEngine.processVoiceInput(finalTranscript, analyzedTone);
            onTranscript(finalTranscript, analyzedTone);
          }
        };

        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
      }

      // Initialize speech synthesis
      synthesisRef.current = window.speechSynthesis;
    }
  }, [moodEngine, onTranscript]);

  // Tone analysis using audio analysis
  const startToneAnalysis = useCallback(() => {
    if (typeof window !== 'undefined' && navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
          analyserRef.current = audioContextRef.current.createAnalyser();
          microphoneRef.current = audioContextRef.current.createMediaStreamSource(stream);
          
          analyserRef.current.fftSize = 256;
          const bufferLength = analyserRef.current.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          
          microphoneRef.current.connect(analyserRef.current);
          
          const analyzeAudio = () => {
            if (analyserRef.current && isListening) {
              analyserRef.current.getByteFrequencyData(dataArray);
              
              // Simple tone analysis based on frequency distribution
              const lowFreq = dataArray.slice(0, 8).reduce((a, b) => a + b, 0) / 8;
              const midFreq = dataArray.slice(8, 16).reduce((a, b) => a + b, 0) / 8;
              const highFreq = dataArray.slice(16, 24).reduce((a, b) => a + b, 0) / 8;
              
              // Analyze tone based on frequency characteristics
              if (highFreq > 150 && midFreq > 100) {
                setTone('positive');
              } else if (lowFreq > 200) {
                setTone('negative');
              } else {
                setTone('neutral');
              }
              
              requestAnimationFrame(analyzeAudio);
            }
          };
          
          analyzeAudio();
        })
        .catch((error) => {
          console.error('Error accessing microphone:', error);
        });
    }
  }, [isListening]);

  const stopToneAnalysis = useCallback(() => {
    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
      microphoneRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  // Text-based tone analysis
  const analyzeTone = useCallback((text: string): 'positive' | 'negative' | 'neutral' => {
    const lowerText = text.toLowerCase();
    
    const positiveWords = [
      'accha', 'bahut', 'wonderful', 'amazing', 'great', 'good', 'nice', 'love', 'pyaar',
      'thank', 'thanks', 'dhanyawad', 'shukriya', 'awesome', 'excellent', 'perfect'
    ];
    
    const negativeWords = [
      'bad', 'bura', 'galat', 'wrong', 'stupid', 'idiot', 'useless', 'bekar',
      'hate', 'ghrina', 'dislike', 'problem', 'issue', 'error', 'fail'
    ];
    
    const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
    const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }, []);

  // Start listening
  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
      }
    }
  }, [isListening]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
      }
    }
  }, [isListening]);

  // Speak with mood-based voice
  const speak = useCallback((text: string) => {
    if (!synthesisRef.current) return;

    // Cancel any ongoing speech
    synthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Set Hindi voice
    const voices = synthesisRef.current.getVoices();
    const hindiVoice = voices.find(voice => 
      voice.lang.includes('hi') || voice.lang.includes('IN')
    );
    
    if (hindiVoice) {
      utterance.voice = hindiVoice;
    }

    // Apply mood-based voice settings
    const currentMood = moodEngine.getCurrentMood();
    const voiceStyle = moodEngine.getTTSVoiceStyle();
    
    // Parse voice style and apply
    if (voiceStyle.includes('slow')) {
      utterance.rate = 0.8;
    } else if (voiceStyle.includes('fast')) {
      utterance.rate = 1.3;
    } else {
      utterance.rate = 1.0;
    }

    if (voiceStyle.includes('soft')) {
      utterance.volume = 0.7;
    } else if (voiceStyle.includes('sharp')) {
      utterance.volume = 1.0;
    } else {
      utterance.volume = 0.9;
    }

    // Mood-specific pitch adjustments
    const pitchAdjustments: Record<MoodType, number> = {
      "Lazy": 0.8,
      "Romantic": 1.1,
      "Sarcastic": 0.9,
      "Shy": 0.7,
      "Angry": 1.2,
      "Sleepy": 0.6,
      "Happy": 1.1,
      "Annoyed": 1.0,
      "Excited": 1.3
    };

    utterance.pitch = pitchAdjustments[currentMood] || 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      onSpeakingStart?.();
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      onSpeakingEnd?.();
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
      onSpeakingEnd?.();
    };

    synthesisRef.current.speak(utterance);
  }, [moodEngine, onSpeakingStart, onSpeakingEnd]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
      setIsSpeaking(false);
      onSpeakingEnd?.();
    }
  }, [onSpeakingEnd]);

  // Cleanup
  useEffect(() => {
    return () => {
      stopToneAnalysis();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
      }
    };
  }, [stopToneAnalysis]);

  return {
    isListening,
    isSpeaking,
    transcript,
    confidence,
    tone,
    startListening,
    stopListening,
    speak,
    stopSpeaking
  };
} 