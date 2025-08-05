"use client";

import { useState } from 'react';
import { Volume2, Sparkles, Crown, Code, Moon } from 'lucide-react';
import { MoodEngine, VoiceSkin } from '@/lib/mood-engine';

interface VoiceSkinSelectorProps {
  moodEngine: MoodEngine;
  onSkinChange: (skinId: string) => void;
  currentSkinId: string;
}

export function VoiceSkinSelector({ moodEngine, onSkinChange, currentSkinId }: VoiceSkinSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const voiceSkins = moodEngine.getVoiceSkins();

  const getSkinIcon = (skinId: string) => {
    switch (skinId) {
      case "cute": return Sparkles;
      case "drama": return Crown;
      case "coding": return Code;
      case "sleepy": return Moon;
      default: return Volume2;
    }
  };

  const getSkinColor = (skinId: string) => {
    switch (skinId) {
      case "cute": return "bg-pink-500";
      case "drama": return "bg-purple-500";
      case "coding": return "bg-green-500";
      case "sleepy": return "bg-blue-500";
      default: return "bg-cyan-500";
    }
  };

  return (
    <div className="absolute top-4 right-4 z-40">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-black/50 backdrop-blur-sm rounded-lg p-3 text-white hover:bg-black/70 transition-all"
          title="Voice Skins"
        >
          <Volume2 className="w-5 h-5" />
        </button>
        
        {isOpen && (
          <div className="absolute top-full right-0 mt-2 bg-black/80 backdrop-blur-sm rounded-lg p-3 min-w-[200px]">
            <div className="text-white text-sm font-medium mb-2">Voice Skins</div>
            <div className="space-y-2">
              {voiceSkins.map((skin) => {
                const Icon = getSkinIcon(skin.id);
                const isActive = currentSkinId === skin.id;
                const isUnlocked = skin.unlocked;
                
                return (
                  <button
                    key={skin.id}
                    onClick={() => {
                      if (isUnlocked) {
                        onSkinChange(skin.id);
                        setIsOpen(false);
                      }
                    }}
                    disabled={!isUnlocked}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm
                      transition-all duration-200
                      ${isActive 
                        ? getSkinColor(skin.id) + ' text-white shadow-lg' 
                        : isUnlocked 
                          ? 'bg-gray-700/50 text-white hover:bg-gray-600/50' 
                          : 'bg-gray-800/30 text-gray-400 cursor-not-allowed'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    <div className="flex-1 text-left">
                      <div className="font-medium">{skin.name}</div>
                      <div className="text-xs opacity-75">{skin.description}</div>
                    </div>
                    {!isUnlocked && (
                      <div className="text-xs bg-yellow-600 text-white px-2 py-1 rounded">
                        Locked
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 