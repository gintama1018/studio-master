"use client";

import { useEffect, useRef } from 'react';
import { MoodType } from '@/lib/mood-engine';

interface Live2DAvatarProps {
  currentMood: MoodType;
  isListening: boolean;
  isSpeaking: boolean;
}

export function Live2DAvatar({ currentMood, isListening, isSpeaking }: Live2DAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 300;
    canvas.height = 400;

    // Avatar state
    let blinkTimer = 0;
    let mouthTimer = 0;
    let expressionTimer = 0;

    const drawAvatar = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background glow based on mood
      const moodColors = {
        "Lazy": "#8B4513",
        "Romantic": "#FF69B4",
        "Sarcastic": "#FFD700",
        "Shy": "#FFB6C1",
        "Angry": "#FF0000",
        "Sleepy": "#87CEEB",
        "Happy": "#32CD32",
        "Annoyed": "#FF4500",
        "Excited": "#FF00FF"
      };

      const glowColor = moodColors[currentMood] || "#00FFFF";
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 20;
      ctx.fillStyle = glowColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.shadowBlur = 0;

      // Draw avatar (simplified anime-style girl)
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Hair
      ctx.fillStyle = "#8B4513";
      ctx.beginPath();
      ctx.ellipse(centerX, centerY - 20, 80, 100, 0, 0, Math.PI * 2);
      ctx.fill();

      // Face
      ctx.fillStyle = "#FFE4C4";
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, 60, 80, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      const eyeY = centerY - 10;
      const eyeSpacing = 25;
      
      // Left eye
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(centerX - eyeSpacing, eyeY, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Right eye
      ctx.beginPath();
      ctx.ellipse(centerX + eyeSpacing, eyeY, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Blinking animation
      if (blinkTimer < 0.1) {
        ctx.fillStyle = "#FFE4C4";
        ctx.fillRect(centerX - eyeSpacing - 8, eyeY - 12, 16, 24);
        ctx.fillRect(centerX + eyeSpacing - 8, eyeY - 12, 16, 24);
      }

      // Mouth based on mood and speaking
      ctx.fillStyle = "#FF69B4";
      const mouthY = centerY + 20;
      
      if (isSpeaking) {
        // Speaking animation
        const mouthOpen = Math.sin(mouthTimer * 10) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.ellipse(centerX, mouthY, 15, 8 * mouthOpen, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Mood-based mouth expressions
        switch (currentMood) {
          case "Happy":
            ctx.beginPath();
            ctx.arc(centerX, mouthY, 12, 0, Math.PI);
            ctx.stroke();
            break;
          case "Angry":
            ctx.beginPath();
            ctx.arc(centerX, mouthY + 5, 8, Math.PI, Math.PI * 2);
            ctx.stroke();
            break;
          case "Shy":
            ctx.beginPath();
            ctx.ellipse(centerX, mouthY, 6, 3, 0, 0, Math.PI * 2);
            ctx.fill();
            break;
          case "Romantic":
            ctx.beginPath();
            ctx.arc(centerX, mouthY, 10, 0, Math.PI);
            ctx.stroke();
            break;
          default:
            ctx.beginPath();
            ctx.ellipse(centerX, mouthY, 8, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }
      }

      // Mood-based expressions
      switch (currentMood) {
        case "Angry":
          // Angry eyebrows
          ctx.strokeStyle = "#000";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(centerX - 30, eyeY - 15);
          ctx.lineTo(centerX - 15, eyeY - 25);
          ctx.moveTo(centerX + 15, eyeY - 25);
          ctx.lineTo(centerX + 30, eyeY - 15);
          ctx.stroke();
          break;
        case "Shy":
          // Blush
          ctx.fillStyle = "#FFB6C1";
          ctx.globalAlpha = 0.6;
          ctx.beginPath();
          ctx.ellipse(centerX - 40, centerY + 10, 15, 8, 0, 0, Math.PI * 2);
          ctx.ellipse(centerX + 40, centerY + 10, 15, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          break;
        case "Excited":
          // Sparkles
          ctx.fillStyle = "#FFFF00";
          for (let i = 0; i < 5; i++) {
            const x = centerX + (Math.sin(expressionTimer + i) * 50);
            const y = centerY + (Math.cos(expressionTimer + i) * 30);
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          break;
      }

      // Voice reactivity
      if (isListening) {
        // Listening indicator
        ctx.strokeStyle = "#00FF00";
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const radius = 20 + i * 10;
          const alpha = 1 - (i * 0.3);
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Update timers
      blinkTimer += 0.016;
      if (blinkTimer > 3) blinkTimer = 0;
      
      mouthTimer += 0.016;
      expressionTimer += 0.016;

      animationRef.current = requestAnimationFrame(drawAvatar);
    };

    drawAvatar();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [currentMood, isListening, isSpeaking]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ zIndex: 10 }}
    />
  );
} 