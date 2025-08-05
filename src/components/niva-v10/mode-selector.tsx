"use client";

import { useState } from 'react';
import { Mic, Code, Bug, MessageCircle, Heart, BrainCircuit } from 'lucide-react';

export type NivaMode = "live" | "code" | "debug" | "chat" | "emo";

interface ModeSelectorProps {
  currentMode: NivaMode;
  onModeChange: (mode: NivaMode) => void;
}

const modes = [
  {
    id: "live" as NivaMode,
    name: "Live Mode",
    description: "Voice-only conversation",
    icon: Mic,
    color: "bg-cyan-600 hover:bg-cyan-500"
  },
  {
    id: "code" as NivaMode,
    name: "Code Mode", 
    description: "Ask coding questions",
    icon: Code,
    color: "bg-green-600 hover:bg-green-500"
  },
  {
    id: "debug" as NivaMode,
    name: "Debug Mode",
    description: "Fix code errors",
    icon: Bug,
    color: "bg-red-600 hover:bg-red-500"
  },
  {
    id: "chat" as NivaMode,
    name: "Chat Mode",
    description: "Casual conversation",
    icon: MessageCircle,
    color: "bg-blue-600 hover:bg-blue-500"
  },
  {
    id: "emo" as NivaMode,
    name: "Emo Mode",
    description: "Emotional & sensitive",
    icon: Heart,
    color: "bg-pink-600 hover:bg-pink-500"
  }
];

export function ModeSelector({ currentMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="absolute top-4 left-4 z-40">
      <div className="bg-black/50 backdrop-blur-sm rounded-lg p-2">
        <div className="flex flex-col gap-2">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isActive = currentMode === mode.id;
            
            return (
              <button
                key={mode.id}
                onClick={() => onModeChange(mode.id)}
                className={`
                  flex items-center gap-3 px-4 py-2 rounded-lg text-white text-sm font-medium
                  transition-all duration-200 transform hover:scale-105
                  ${isActive ? mode.color + ' shadow-lg' : 'bg-gray-700/50 hover:bg-gray-600/50'}
                `}
                title={mode.description}
              >
                <Icon className="w-5 h-5" />
                <span className="hidden md:block">{mode.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
} 