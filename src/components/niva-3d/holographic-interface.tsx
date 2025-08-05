"use client";

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { MoodType } from '@/lib/mood-engine';
import { Live2DAvatar } from '@/components/niva-v10/live2d-avatar';

interface HolographicInterfaceProps {
  currentMood: MoodType;
  moodIntensity: number;
  isListening: boolean;
  isSpeaking: boolean;
}

export function HolographicInterface({ 
  currentMood, 
  moodIntensity, 
  isListening, 
  isSpeaking 
}: HolographicInterfaceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationRef = useRef<number | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const lightsRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x000000);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 5);

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });
    rendererRef.current = renderer;
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);

    // Create holographic container
    const containerGeometry = new THREE.BoxGeometry(3, 4, 0.1);
    const containerMaterial = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    });
    const container = new THREE.Mesh(containerGeometry, containerMaterial);
    scene.add(container);

    // Add edge glow
    const edges = new THREE.EdgesGeometry(containerGeometry);
    const edgeMaterial = new THREE.LineBasicMaterial({ 
      color: 0x00ffff,
      transparent: true,
      opacity: 0.8
    });
    const wireframe = new THREE.LineSegments(edges, edgeMaterial);
    scene.add(wireframe);

    // Create ambient lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    // Create mood-based lighting
    const lightsGroup = new THREE.Group();
    lightsRef.current = lightsGroup;
    scene.add(lightsGroup);

    // Add directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    lightsGroup.add(directionalLight);

    // Create particle system
    const particleCount = 1000;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 10;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      particleSizes[i] = Math.random() * 2;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('size', new THREE.BufferAttribute(particleSizes, 1));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0x00ffff,
      size: 0.05,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particlesRef.current = particles;
    scene.add(particles);

    // Animation loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      // Rotate container
      container.rotation.y += 0.005;
      wireframe.rotation.y += 0.005;

      // Animate particles
      if (particlesRef.current) {
        particlesRef.current.rotation.y += 0.002;
        particlesRef.current.rotation.x += 0.001;
      }

      // Mood-based animations
      updateMoodEffects();

      renderer.render(scene, camera);
    };

    const updateMoodEffects = () => {
      if (!lightsRef.current) return;

      const time = Date.now() * 0.001;
      
      switch (currentMood) {
        case "Romantic":
          // Pink hearts effect
          lightsRef.current.children.forEach((light, index) => {
            if (light instanceof THREE.PointLight) {
              light.color.setHex(0xff69b4);
              light.intensity = 1 + Math.sin(time + index) * 0.5;
            }
          });
          break;
        case "Angry":
          // Red glitch effect
          lightsRef.current.children.forEach((light, index) => {
            if (light instanceof THREE.PointLight) {
              light.color.setHex(0xff0000);
              light.intensity = 2 + Math.random() * 2;
            }
          });
          break;
        case "Sleepy":
          // Soft pulsing
          lightsRef.current.children.forEach((light, index) => {
            if (light instanceof THREE.PointLight) {
              light.color.setHex(0x87ceeb);
              light.intensity = 0.5 + Math.sin(time * 0.5) * 0.3;
            }
          });
          break;
        case "Happy":
          // Sparkles and beam trails
          lightsRef.current.children.forEach((light, index) => {
            if (light instanceof THREE.PointLight) {
              light.color.setHex(0xffff00);
              light.intensity = 1 + Math.sin(time + index) * 0.3;
            }
          });
          break;
        case "Excited":
          // Fast color changes
          lightsRef.current.children.forEach((light, index) => {
            if (light instanceof THREE.PointLight) {
              const hue = (time * 50 + index * 60) % 360;
              light.color.setHSL(hue / 360, 1, 0.5);
              light.intensity = 1.5;
            }
          });
          break;
        default:
          // Default blue glow
          lightsRef.current.children.forEach((light, index) => {
            if (light instanceof THREE.PointLight) {
              light.color.setHex(0x00ffff);
              light.intensity = 1;
            }
          });
      }
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current) return;
      
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Update mood effects when mood changes
  useEffect(() => {
    if (!lightsRef.current) return;

    // Add mood-specific lights
    lightsRef.current.clear();
    
    const addMoodLight = (color: number, position: [number, number, number], intensity: number = 1) => {
      const light = new THREE.PointLight(color, intensity);
      light.position.set(...position);
      lightsRef.current!.add(light);
    };

    switch (currentMood) {
      case "Romantic":
        addMoodLight(0xff69b4, [2, 2, 2], 2);
        addMoodLight(0xff1493, [-2, -2, 2], 1.5);
        break;
      case "Angry":
        addMoodLight(0xff0000, [3, 0, 0], 3);
        addMoodLight(0xff4500, [-3, 0, 0], 2);
        break;
      case "Sleepy":
        addMoodLight(0x87ceeb, [0, 2, 2], 1);
        addMoodLight(0x4682b4, [0, -2, 2], 0.8);
        break;
      case "Happy":
        addMoodLight(0xffff00, [2, 2, 2], 2);
        addMoodLight(0xffd700, [-2, -2, 2], 1.5);
        break;
      case "Excited":
        addMoodLight(0xff00ff, [2, 0, 2], 2.5);
        addMoodLight(0x00ff00, [-2, 0, 2], 2);
        break;
      default:
        addMoodLight(0x00ffff, [2, 2, 2], 1.5);
        addMoodLight(0x0080ff, [-2, -2, 2], 1);
    }
  }, [currentMood, moodIntensity]);

  // Voice reactivity
  useEffect(() => {
    if (!particlesRef.current) return;

    if (isListening) {
      gsap.to(particlesRef.current.material, {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out"
      });
    } else {
      gsap.to(particlesRef.current.material, {
        opacity: 0.6,
        duration: 0.3,
        ease: "power2.out"
      });
    }
  }, [isListening]);

  return (
    <div className="relative w-full h-full">
      <div 
        ref={containerRef} 
        className="w-full h-full rounded-lg overflow-hidden"
        style={{
          background: 'radial-gradient(circle at center, rgba(0, 255, 255, 0.1) 0%, transparent 70%)'
        }}
      />
      <Live2DAvatar 
        currentMood={currentMood}
        isListening={isListening}
        isSpeaking={isSpeaking}
      />
      
      {/* Mood indicator overlay */}
      <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-lg p-2 text-xs">
        <div className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full animate-pulse"
            style={{
              backgroundColor: getMoodColor(currentMood)
            }}
          />
          <span className="text-white">{currentMood}</span>
        </div>
      </div>

      {/* Voice status indicator */}
      {(isListening || isSpeaking) && (
        <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg p-2">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 h-4 bg-cyan-400 rounded-full animate-pulse"
                  style={{
                    animationDelay: `${i * 0.1}s`,
                    animationDuration: '0.6s'
                  }}
                />
              ))}
            </div>
            <span className="text-white text-xs">
              {isListening ? 'Listening...' : 'Speaking...'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function getMoodColor(mood: MoodType): string {
  const colors: Record<MoodType, string> = {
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
  return colors[mood] || "#00FFFF";
} 