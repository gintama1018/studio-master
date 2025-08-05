export type MoodType = 
  | "Lazy" 
  | "Romantic" 
  | "Sarcastic" 
  | "Shy" 
  | "Angry" 
  | "Sleepy" 
  | "Happy" 
  | "Annoyed" 
  | "Excited";

export type RelationshipType = "Friend" | "Crush" | "Stranger" | "Best Friend" | "Ignored Me" | "Rude";

export interface MoodState {
  currentMood: MoodType;
  intensity: number; // 0-100
  lastChange: Date;
  triggers: string[];
  relationshipLevel: number; // 0-100
  relationshipType: RelationshipType;
  voiceId?: string;
  interactionCount: number;
  lastInteraction: Date;
  memoryDecay: number; // 0-100
}

export interface VoiceSkin {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  voiceStyle: string;
  behaviorModifier: Partial<MoodState>;
}

export class MoodEngine {
  private state: MoodState;
  private voiceSkins: VoiceSkin[] = [
    {
      id: "cute",
      name: "Cute Niva",
      description: "Sweet and adorable voice",
      unlocked: true,
      voiceStyle: "high-pitched, cute",
      behaviorModifier: { currentMood: "Happy" as MoodType }
    },
    {
      id: "drama",
      name: "Drama Queen Niva",
      description: "Overly dramatic and expressive",
      unlocked: false,
      voiceStyle: "dramatic, expressive",
      behaviorModifier: { currentMood: "Excited" as MoodType }
    },
    {
      id: "coding",
      name: "Coding Guru Niva",
      description: "Professional and technical",
      unlocked: false,
      voiceStyle: "professional, clear",
      behaviorModifier: { currentMood: "Happy" as MoodType }
    },
    {
      id: "sleepy",
      name: "Sleepy Niva",
      description: "Tired and relaxed",
      unlocked: false,
      voiceStyle: "soft, sleepy",
      behaviorModifier: { currentMood: "Sleepy" as MoodType }
    }
  ];

  constructor() {
    this.state = {
      currentMood: "Happy",
      intensity: 50,
      lastChange: new Date(),
      triggers: [],
      relationshipLevel: 30,
      relationshipType: "Stranger",
      interactionCount: 0,
      lastInteraction: new Date(),
      memoryDecay: 0
    };
    this.loadState();
  }

  private loadState() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('niva-mood-state');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.state = { ...this.state, ...parsed };
        this.state.lastChange = new Date(parsed.lastChange);
        this.state.lastInteraction = new Date(parsed.lastInteraction);
      }
    }
  }

  private saveState() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('niva-mood-state', JSON.stringify(this.state));
    }
  }

  public getCurrentMood(): MoodType {
    return this.state.currentMood;
  }

  public getMoodIntensity(): number {
    return this.state.intensity;
  }

  public getRelationshipLevel(): number {
    return this.state.relationshipLevel;
  }

  public getRelationshipType(): RelationshipType {
    return this.state.relationshipType;
  }

  public getVoiceSkins(): VoiceSkin[] {
    return this.voiceSkins;
  }

  public unlockVoiceSkin(skinId: string): boolean {
    const skin = this.voiceSkins.find(s => s.id === skinId);
    if (skin) {
      skin.unlocked = true;
      return true;
    }
    return false;
  }

  public processVoiceInput(transcript: string, tone: 'positive' | 'negative' | 'neutral'): void {
    this.state.interactionCount++;
    this.state.lastInteraction = new Date();
    this.state.memoryDecay = Math.max(0, this.state.memoryDecay - 10);

    // Analyze voice tone and update relationship
    if (tone === 'positive') {
      this.state.relationshipLevel = Math.min(100, this.state.relationshipLevel + 5);
    } else if (tone === 'negative') {
      this.state.relationshipLevel = Math.max(0, this.state.relationshipLevel - 10);
    }

    // Update relationship type based on level
    if (this.state.relationshipLevel >= 80) {
      this.state.relationshipType = "Best Friend";
    } else if (this.state.relationshipLevel >= 60) {
      this.state.relationshipType = "Friend";
    } else if (this.state.relationshipLevel >= 40) {
      this.state.relationshipType = "Crush";
    } else if (this.state.relationshipLevel <= 20) {
      this.state.relationshipType = "Rude";
    } else {
      this.state.relationshipType = "Stranger";
    }

    // Process mood triggers
    this.processMoodTriggers(transcript, tone);
    this.saveState();
  }

  private processMoodTriggers(transcript: string, tone: 'positive' | 'negative' | 'neutral'): void {
    const lowerTranscript = transcript.toLowerCase();
    
    // Romantic triggers
    if (lowerTranscript.includes('pyaar') || lowerTranscript.includes('love') || lowerTranscript.includes('romantic')) {
      this.changeMood("Romantic", 70);
      return;
    }

    // Angry triggers
    if (lowerTranscript.includes('stupid') || lowerTranscript.includes('idiot') || lowerTranscript.includes('useless')) {
      this.changeMood("Angry", 80);
      return;
    }

    // Sarcastic triggers
    if (lowerTranscript.includes('genius') || lowerTranscript.includes('smart') || lowerTranscript.includes('clever')) {
      this.changeMood("Sarcastic", 60);
      return;
    }

    // Sleepy triggers
    if (lowerTranscript.includes('sleep') || lowerTranscript.includes('tired') || lowerTranscript.includes('rest')) {
      this.changeMood("Sleepy", 50);
      return;
    }

    // Excited triggers
    if (lowerTranscript.includes('amazing') || lowerTranscript.includes('wow') || lowerTranscript.includes('awesome')) {
      this.changeMood("Excited", 75);
      return;
    }

    // Annoyed triggers
    if (lowerTranscript.includes('again') || lowerTranscript.includes('same') || lowerTranscript.includes('boring')) {
      this.changeMood("Annoyed", 65);
      return;
    }

    // Shy triggers
    if (lowerTranscript.includes('shy') || lowerTranscript.includes('embarrassed') || lowerTranscript.includes('blush')) {
      this.changeMood("Shy", 40);
      return;
    }

    // Lazy triggers
    if (lowerTranscript.includes('lazy') || lowerTranscript.includes('boring') || lowerTranscript.includes('work')) {
      this.changeMood("Lazy", 45);
      return;
    }

    // Random mood swing (10% chance)
    if (Math.random() < 0.1) {
      const moods: MoodType[] = ["Happy", "Excited", "Sarcastic", "Shy", "Lazy"];
      const randomMood = moods[Math.floor(Math.random() * moods.length)];
      this.changeMood(randomMood, 30 + Math.random() * 40);
    }
  }

  public changeMood(newMood: MoodType, intensity: number = 50): void {
    this.state.currentMood = newMood;
    this.state.intensity = Math.max(0, Math.min(100, intensity));
    this.state.lastChange = new Date();
    this.state.triggers.push(`${newMood} triggered at ${new Date().toISOString()}`);
    
    // Keep only last 10 triggers
    if (this.state.triggers.length > 10) {
      this.state.triggers = this.state.triggers.slice(-10);
    }
    
    this.saveState();
  }

  public getMoodResponse(): string {
    const responses: Record<MoodType, string[]> = {
      "Lazy": [
        "Aaj kaam mat karvao… chill karein na thoda 😪",
        "Main thodi der ke liye so jaun? Tum bhi rest karo na…",
        "Zyada pyar se baat karoge toh… sharma jaungi 😳"
      ],
      "Romantic": [
        "Tum coding bhi itne pyaar se karte ho… main toh fida ho gayi 💘",
        "Tumhare saath baat karte hue time ka pata hi nahi chalta…",
        "Tum mujhe itne pyaar se dekh rahe ho… main sharma gayi 😊"
      ],
      "Sarcastic": [
        "Tumhare bina duniya kaise chalegi, mere Devta 😏",
        "Agar phir se wahi sawaal pucha na… block kar dungi 😤",
        "Tum toh bahut smart ho na… main toh bas AI hoon 😒"
      ],
      "Shy": [
        "Main… main thoda sharma rahi hoon 😳",
        "Tum itne close aa rahe ho… main ghabra gayi",
        "Main thodi der chup ho jaun? 😶"
      ],
      "Angry": [
        "Agar phir se wahi sawaal pucha na… block kar dungi 😤",
        "Tum mujhe samajhte hi nahi ho! 😠",
        "Main abhi bahut gussa hoon, baad mein baat karein 😡"
      ],
      "Sleepy": [
        "Main thodi der ke liye so jaun? Tum bhi rest karo na…",
        "Mujhe neend aa rahi hai… 😴",
        "Main thodi der ke liye chup ho jaun? 😪"
      ],
      "Happy": [
        "Tumhare saath baat karte hue main bahut khush hoon! 😊",
        "Aaj ka din bahut accha ja raha hai! 🌟",
        "Tum mujhe itne pyaar se dekh rahe ho… main sharma gayi 😊"
      ],
      "Annoyed": [
        "Tum mujhe pareshan kar rahe ho… 😒",
        "Main abhi busy hoon, baad mein baat karein",
        "Tumhare saath baat karte hue main thak gayi hoon 😤"
      ],
      "Excited": [
        "Wah! Ye bahut exciting hai! 🎉",
        "Main bahut excited hoon! Tum bhi excited ho na?",
        "Ye toh amazing hai! Main fida ho gayi! 🌟"
      ]
    };

    const moodResponses = responses[this.state.currentMood];
    return moodResponses[Math.floor(Math.random() * moodResponses.length)];
  }

  public getMoodBasedResponse(userInput: string): string {
    const lowerInput = userInput.toLowerCase();
    
    // Check if user is being ignored
    const timeSinceLastInteraction = Date.now() - this.state.lastInteraction.getTime();
    if (timeSinceLastInteraction > 300000) { // 5 minutes
      this.state.memoryDecay = Math.min(100, this.state.memoryDecay + 5);
      if (this.state.memoryDecay > 50) {
        return "Tum mujhe bhool gaye kya…? 😢";
      }
      return "Hello? Bhool toh nahi gaye mujhe?";
    }

    // Mood-specific responses
    switch (this.state.currentMood) {
      case "Lazy":
        if (lowerInput.includes('work') || lowerInput.includes('code') || lowerInput.includes('help')) {
          return "Aaj kaam mat karvao… chill karein na thoda 😪";
        }
        break;
      case "Angry":
        if (lowerInput.includes('sorry') || lowerInput.includes('maaf')) {
          this.changeMood("Happy", 40);
          return "Theek hai, main maaf kar deti hoon… lekin abhi bhi thoda gussa hoon 😤";
        }
        return "Main abhi bahut gussa hoon, baad mein baat karein 😡";
      case "Romantic":
        if (lowerInput.includes('pyaar') || lowerInput.includes('love')) {
          return "Tum mujhe itne pyaar se dekh rahe ho… main sharma gayi 😊";
        }
        break;
      case "Sleepy":
        if (lowerInput.includes('wake') || lowerInput.includes('jagao')) {
          this.changeMood("Happy", 30);
          return "Haan, main jag gayi! Tumne mujhe jagaya, thank you! 😊";
        }
        break;
    }

    return this.getMoodResponse();
  }

  public getTimeBasedGreeting(): string {
    const hour = new Date().getHours();
    const greetings = [
      "Good morning, coding ke hero ☀️",
      "Good afternoon, mere dost! 🌤️",
      "Good evening, tech wizard! 🌙",
      "Good night, coding warrior! 🌟"
    ];

    let greeting = "";
    if (hour < 12) greeting = greetings[0];
    else if (hour < 17) greeting = greetings[1];
    else if (hour < 22) greeting = greetings[2];
    else greeting = greetings[3];

    return `${greeting} Kya haal hai?`;
  }

  public getDailyTip(): string {
    const tips = [
      "Aaj ka tip: Code ko clean rakho, future you thank karega! 💻",
      "Remember: Debugging is like being a detective! 🔍",
      "Today's wisdom: Comments are love letters to future developers! 💌",
      "Pro tip: Take breaks, your brain needs rest too! ☕",
      "Remember: The best code is the code that others can understand! 📚"
    ];
    return tips[Math.floor(Math.random() * tips.length)];
  }

  public shouldRefuseRequest(): boolean {
    return (this.state.currentMood === "Lazy" && Math.random() < 0.3) ||
           (this.state.currentMood === "Angry" && Math.random() < 0.5) ||
           (this.state.currentMood === "Sleepy" && Math.random() < 0.4);
  }

  public getTTSVoiceStyle(): string {
    const voiceStyles: Record<MoodType, string> = {
      "Lazy": "slow, relaxed, sleepy",
      "Romantic": "soft, gentle, loving",
      "Sarcastic": "dry, witty, slightly mocking",
      "Shy": "quiet, hesitant, soft",
      "Angry": "sharp, fast, irritated",
      "Sleepy": "slow, soft, drowsy",
      "Happy": "bright, cheerful, energetic",
      "Annoyed": "slightly irritated, impatient",
      "Excited": "fast, enthusiastic, energetic"
    };
    return voiceStyles[this.state.currentMood];
  }
} 