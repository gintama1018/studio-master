"use client";

import { useEffect, useRef, useState } from "react";
import { MoodEngine, MoodType, RelationshipType } from "@/lib/mood-engine";
import { HolographicInterface } from "@/components/niva-3d/holographic-interface";
import { useAdvancedSpeech } from "@/hooks/use-advanced-speech";
import { ModeSelector, NivaMode } from "./mode-selector";
import { VoiceSkinSelector } from "./voice-skin-selector";
import { APIIntegration } from "@/lib/api-integration";

const moodEngine = new MoodEngine();

export default function NivaMainInterface() {
  const [currentMood, setCurrentMood] = useState<MoodType>(moodEngine.getCurrentMood());
  const [moodIntensity, setMoodIntensity] = useState<number>(moodEngine.getMoodIntensity());
  const [relationship, setRelationship] = useState<RelationshipType>(moodEngine.getRelationshipType());
  const [relationshipLevel, setRelationshipLevel] = useState<number>(moodEngine.getRelationshipLevel());
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [greeting, setGreeting] = useState("");
  const [dailyTip, setDailyTip] = useState("");
  const [showTip, setShowTip] = useState(true);
  const [isFirst, setIsFirst] = useState(true);
  const [currentMode, setCurrentMode] = useState<NivaMode>("live");
  const [currentSkinId, setCurrentSkinId] = useState<string>("cute");
  const apiIntegration = APIIntegration.getInstance();

  // Advanced speech hook
  const {
    isListening,
    isSpeaking,
    transcript,
    tone,
    startListening,
    stopListening,
    speak
  } = useAdvancedSpeech({
    moodEngine,
    onTranscript: (text, tone) => handleUserVoice(text, tone)
  });

  // On mount: greet and tip
  useEffect(() => {
    setGreeting(moodEngine.getTimeBasedGreeting());
    setDailyTip(moodEngine.getDailyTip());
    setShowTip(true);
    setIsFirst(true);
    setTimeout(() => setShowTip(false), 8000);
  }, []);

  // Mood/relationship update
  useEffect(() => {
    setCurrentMood(moodEngine.getCurrentMood());
    setMoodIntensity(moodEngine.getMoodIntensity());
    setRelationship(moodEngine.getRelationshipType());
    setRelationshipLevel(moodEngine.getRelationshipLevel());
  }, [messages]);

  // Speak greeting and tip on first load
  useEffect(() => {
    if (isFirst) {
      speak(greeting + " " + dailyTip);
      setIsFirst(false);
    }
  }, [greeting, dailyTip, isFirst, speak]);

  // Handle user voice input
  function handleUserVoice(text: string, tone: 'positive' | 'negative' | 'neutral') {
    // Mood/relationship update
    setCurrentMood(moodEngine.getCurrentMood());
    setMoodIntensity(moodEngine.getMoodIntensity());
    setRelationship(moodEngine.getRelationshipType());
    setRelationshipLevel(moodEngine.getRelationshipLevel());

    // Refuse to answer if moody
    if (moodEngine.shouldRefuseRequest()) {
      const refuse = moodEngine.getMoodBasedResponse(text);
      setMessages(msgs => [...msgs, {role: 'assistant', content: refuse}]);
      speak(refuse);
      return;
    }

    // Handle special voice triggers
    if (text.toLowerCase().includes("tip")) {
      const tip = await apiIntegration.getCodingTip();
      setMessages(msgs => [...msgs, {role: 'assistant', content: tip}]);
      speak(tip);
      return;
    }

    if (text.toLowerCase().includes("news") || text.toLowerCase().includes("trending")) {
      const news = await apiIntegration.getDailyTechNews();
      setMessages(msgs => [...msgs, {role: 'assistant', content: news}]);
      speak(news);
      return;
    }

    // Mode-based responses
    let response = "";
    switch (currentMode) {
      case "code":
        response = `Code mode: ${moodEngine.getMoodBasedResponse(text)} Main aapke coding questions ka jawab de sakti hoon! 💻`;
        break;
      case "debug":
        response = `Debug mode: ${moodEngine.getMoodBasedResponse(text)} Main aapke code errors fix kar sakti hoon! 🐛`;
        break;
      case "chat":
        response = `Chat mode: ${moodEngine.getMoodBasedResponse(text)} Chalo baat karte hain! 💬`;
        break;
      case "emo":
        response = `Emo mode: ${moodEngine.getMoodBasedResponse(text)} Main bahut sensitive hoon... 🥺`;
        break;
      default: // live mode
        // Relationship-based response
        if (relationship === "Friend") {
          response = moodEngine.getMoodBasedResponse(text) + " (Friend mode)";
        } else if (relationship === "Crush") {
          response = moodEngine.getMoodBasedResponse(text) + " (Crush mode)";
        } else if (relationship === "Best Friend") {
          response = moodEngine.getMoodBasedResponse(text) + " (Best Friend mode)";
        } else if (relationship === "Rude") {
          response = "Tum thoda rude ho rahe ho... main ignore kar rahi hoon 😒";
        } else {
          response = moodEngine.getMoodBasedResponse(text);
        }
    }
    setMessages(msgs => [...msgs, {role: 'user', content: text}, {role: 'assistant', content: response}]);
    speak(response);
  }

  // If ignored too long, Niva says something
  useEffect(() => {
    const timer = setInterval(() => {
      const lastMsg = messages.length > 0 ? messages[messages.length-1] : null;
      if (!isListening && !isSpeaking && (!lastMsg || lastMsg.role !== 'assistant')) {
        const ignoreMsg = moodEngine.getMoodBasedResponse("");
        setMessages(msgs => [...msgs, {role: 'assistant', content: ignoreMsg}]);
        speak(ignoreMsg);
      }
    }, 120000); // every 2 min
    return () => clearInterval(timer);
  }, [isListening, isSpeaking, messages, speak]);

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center bg-black">
      <ModeSelector currentMode={currentMode} onModeChange={setCurrentMode} />
      <VoiceSkinSelector 
        moodEngine={moodEngine} 
        onSkinChange={setCurrentSkinId} 
        currentSkinId={currentSkinId} 
      />
      <div className="absolute top-0 left-0 w-full flex flex-col items-center z-20">
        <div className="mt-6 text-2xl text-cyan-200 font-bold drop-shadow-lg animate-fade-in">
          {greeting}
        </div>
        {showTip && (
          <div className="mt-2 text-base text-pink-200 bg-black/60 px-4 py-2 rounded-xl shadow animate-fade-in">
            {dailyTip}
          </div>
        )}
        <div className="mt-4 flex gap-4 items-center">
          <span className="text-cyan-300 text-sm">Mood: <b>{currentMood}</b></span>
          <span className="text-pink-300 text-sm">Relationship: <b>{relationship}</b> ({relationshipLevel})</span>
          <span className="text-green-300 text-sm">Mode: <b>{currentMode.toUpperCase()}</b></span>
        </div>
      </div>
      <div className="flex-1 w-full flex items-center justify-center">
        <div className="w-[400px] h-[600px] md:w-[500px] md:h-[700px]">
          <HolographicInterface
            currentMood={currentMood}
            moodIntensity={moodIntensity}
            isListening={isListening}
            isSpeaking={isSpeaking}
          />
        </div>
      </div>
      <div className="absolute bottom-10 left-0 w-full flex flex-col items-center z-30">
        <button
          className={`px-8 py-3 rounded-full bg-cyan-700 text-white text-lg font-bold shadow-lg hover:bg-cyan-500 transition-all animate-fade-in ${isListening ? 'animate-pulse' : ''}`}
          onClick={isListening ? stopListening : startListening}
        >
          {isListening ? '🎤 Listening... (Speak to Niva)' : '🎧 Talk to Niva'}
        </button>
        <div className="mt-4 w-full max-w-xl">
          {messages.slice(-4).map((msg, i) => (
            <div key={i} className={`my-1 px-4 py-2 rounded-xl text-base ${msg.role === 'assistant' ? 'bg-cyan-900 text-cyan-100' : 'bg-pink-900 text-pink-100'} animate-fade-in`}>
              {msg.content}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}