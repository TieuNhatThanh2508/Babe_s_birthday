/**
 * Sound System for Babe's Birthday Game
 * Handles audio playback, volume control, and sound effects
 */

export interface SoundConfig {
  volume: number;
  loop: boolean;
  preload: boolean;
}

export interface SoundAction {
  type: 'click' | 'dragndrop' | 'falling' | 'chop' | 'flip' | 'frog' | 'keyboard' | 'tree' | 'watering' | 'fish_bgm' | 'main_bgm';
  file: string;
  config?: Partial<SoundConfig>;
}

class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, HTMLAudioElement> = new Map();
  private globalVolume: number = 0.7;
  private isMuted: boolean = false;
  private isInitialized: boolean = false;
  private currentlyPlaying: string | null = null;
  private currentBGM: string | null = null;

  // Sound action mappings
  private soundActions: Record<string, SoundAction> = {
    click: {
      type: 'click',
      file: '/sfx/click.wav',
      config: { volume: 0.6, loop: false, preload: true }
    },
    dragndrop: {
      type: 'dragndrop',
      file: '/sfx/dragndrop.wav',
      config: { volume: 0.5, loop: false, preload: true }
    },
    falling: {
      type: 'falling',
      file: '/sfx/falling.wav',
      config: { volume: 0.4, loop: false, preload: true }
    },
    chop: {
      type: 'chop',
      file: '/sfx/chop.ogg',
      config: { volume: 0.7, loop: false, preload: true }
    },
    flip: {
      type: 'flip',
      file: '/sfx/flip.wav',
      config: { volume: 0.5, loop: false, preload: true }
    },
    frog: {
      type: 'frog',
      file: '/sfx/frog.wav',
      config: { volume: 0.6, loop: false, preload: true }
    },
    keyboard: {
      type: 'keyboard',
      file: '/sfx/keyboard.wav',
      config: { volume: 0.4, loop: false, preload: true }
    },
    tree: {
      type: 'tree',
      file: '/sfx/tree.wav',
      config: { volume: 0.5, loop: false, preload: true }
    },
    watering: {
      type: 'watering',
      file: '/sfx/watering.mp3',
      config: { volume: 0.6, loop: false, preload: true }
    },
    fish_bgm: {
      type: 'fish_bgm',
      file: '/songs/fish_bgm.mp3',
      config: { volume: 0.3, loop: true, preload: true }
    },
    main_bgm: {
      type: 'main_bgm',
      file: '/songs/main_bgm.mp3',
      config: { volume: 0.3, loop: true, preload: true }
    }
  };

  constructor() {
    this.initializeAudioContext();
    console.log('SoundManager: Initialized with sound actions:', Object.keys(this.soundActions));
  }

  private async initializeAudioContext(): Promise<void> {
    try {
      // Create AudioContext (required for modern browsers)
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      console.log('SoundManager: AudioContext created, state:', this.audioContext.state);
      
      // Resume AudioContext if suspended (required for autoplay policies)
      if (this.audioContext.state === 'suspended') {
        console.log('SoundManager: AudioContext suspended, attempting to resume...');
        await this.audioContext.resume();
        console.log('SoundManager: AudioContext resumed, new state:', this.audioContext.state);
      }
      
      this.isInitialized = true;
      console.log('SoundManager: Audio context initialized successfully');
    } catch (error) {
      console.warn('SoundManager: Failed to initialize audio context:', error);
    }
  }

  /**
   * Preload all sound files for better performance
   */
  async preloadSounds(): Promise<void> {
    if (!this.isInitialized) {
      await this.initializeAudioContext();
    }

    const loadPromises = Object.values(this.soundActions).map(async (action) => {
      try {
        const audio = new Audio(action.file);
        audio.preload = 'auto';
        audio.volume = (action.config?.volume || 1) * this.globalVolume;
        
        // Wait for audio to be ready
        await new Promise((resolve, reject) => {
          audio.addEventListener('canplaythrough', resolve, { once: true });
          audio.addEventListener('error', reject, { once: true });
        });

        this.sounds.set(action.type, audio);
        console.log(`SoundManager: Preloaded ${action.type} sound`);
      } catch (error) {
        console.warn(`SoundManager: Failed to preload ${action.type} sound:`, error);
      }
    });

    await Promise.all(loadPromises);
    console.log('SoundManager: All sounds preloaded');
  }

  /**
   * Play a sound by action type
   */
  async playSound(actionType: string): Promise<void> {
    if (this.isMuted) return;

    const action = this.soundActions[actionType];
    if (!action) {
      console.warn(`SoundManager: Unknown sound action: ${actionType}`);
      return;
    }

    try {
      // Stop currently playing sound if any
      if (this.currentlyPlaying && this.currentlyPlaying !== actionType) {
        this.stopSound(this.currentlyPlaying);
      }

      // Get or create audio element
      let audio = this.sounds.get(actionType);
      if (!audio) {
        audio = new Audio(action.file);
        audio.volume = (action.config?.volume || 1) * this.globalVolume;
        this.sounds.set(actionType, audio);
      }

      // Reset audio to beginning and play
      audio.currentTime = 0;
      await audio.play();
      
      // Track currently playing sound
      this.currentlyPlaying = actionType;
      
      // Clear tracking when sound ends
      audio.addEventListener('ended', () => {
        if (this.currentlyPlaying === actionType) {
          this.currentlyPlaying = null;
        }
      }, { once: true });
      
      console.log(`SoundManager: Playing ${actionType} sound`);
    } catch (error) {
      console.warn(`SoundManager: Failed to play ${actionType} sound:`, error);
    }
  }

  /**
   * Play multiple sounds in sequence
   */
  async playSoundSequence(actionTypes: string[], delay: number = 100): Promise<void> {
    for (let i = 0; i < actionTypes.length; i++) {
      await this.playSound(actionTypes[i]);
      if (i < actionTypes.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  /**
   * Set global volume (0.0 to 1.0)
   */
  setVolume(volume: number): void {
    this.globalVolume = Math.max(0, Math.min(1, volume));
    
    // Update all existing audio elements
    this.sounds.forEach((audio, actionType) => {
      const action = this.soundActions[actionType];
      if (action) {
        audio.volume = (action.config?.volume || 1) * this.globalVolume;
      }
    });
  }

  /**
   * Get current global volume
   */
  getVolume(): number {
    return this.globalVolume;
  }

  /**
   * Mute/unmute all sounds
   */
  setMuted(muted: boolean): void {
    this.isMuted = muted;
    
    if (muted) {
      // Stop all currently playing sounds
      this.sounds.forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
      });
    }
  }

  /**
   * Check if sounds are muted
   */
  isMutedState(): boolean {
    return this.isMuted;
  }

  /**
   * Stop a specific sound
   */
  stopSound(actionType: string): void {
    const audio = this.sounds.get(actionType);
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    if (this.currentlyPlaying === actionType) {
      this.currentlyPlaying = null;
    }
  }

  /**
   * Stop all currently playing sounds
   */
  stopAllSounds(): void {
    this.sounds.forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });
    this.currentlyPlaying = null;
  }

  /**
   * Get available sound actions
   */
  getAvailableSounds(): string[] {
    return Object.keys(this.soundActions);
  }

  /**
   * Check if a sound action exists
   */
  hasSound(actionType: string): boolean {
    return actionType in this.soundActions;
  }

  /**
   * Play background music (BGM)
   */
  async playBGM(bgmType: 'fish_bgm' | 'main_bgm'): Promise<void> {
    console.log(`SoundManager: Attempting to play BGM ${bgmType}`);
    console.log(`SoundManager: Is muted: ${this.isMuted}`);
    
    if (this.isMuted) {
      console.log('SoundManager: BGM blocked - sound is muted');
      return;
    }

    // Stop current BGM if different
    if (this.currentBGM && this.currentBGM !== bgmType) {
      console.log(`SoundManager: Stopping current BGM ${this.currentBGM} to play ${bgmType}`);
      this.stopBGM();
    }

    // If same BGM is already playing, don't restart
    if (this.currentBGM === bgmType) {
      console.log(`SoundManager: BGM ${bgmType} is already playing`);
      return;
    }

    try {
      const action = this.soundActions[bgmType];
      if (!action) {
        console.warn(`SoundManager: Unknown BGM type: ${bgmType}`);
        return;
      }

      console.log(`SoundManager: BGM file path: ${action.file}`);
      console.log(`SoundManager: BGM config:`, action.config);

      // Get or create audio element
      let audio = this.sounds.get(bgmType);
      if (!audio) {
        console.log(`SoundManager: Creating new audio element for ${bgmType}`);
        audio = new Audio(action.file);
        audio.loop = true; // BGM should always loop
        audio.volume = (action.config?.volume || 1) * this.globalVolume;
        this.sounds.set(bgmType, audio);
        
        // Add error listener
        audio.addEventListener('error', (e) => {
          console.error(`SoundManager: Audio error for ${bgmType}:`, e);
        });
        
        // Add load event listener
        audio.addEventListener('canplaythrough', () => {
          console.log(`SoundManager: Audio ${bgmType} can play through`);
        });
      }

      // Set loop and volume
      audio.loop = true;
      audio.volume = (action.config?.volume || 1) * this.globalVolume;
      console.log(`SoundManager: Set volume to ${audio.volume}`);

      // Play BGM
      console.log(`SoundManager: Attempting to play audio for ${bgmType}`);
      await audio.play();
      this.currentBGM = bgmType;
      
      console.log(`SoundManager: Successfully playing BGM ${bgmType}`);
    } catch (error) {
      console.error(`SoundManager: Failed to play BGM ${bgmType}:`, error);
    }
  }

  /**
   * Stop current background music
   */
  stopBGM(): void {
    if (this.currentBGM) {
      const audio = this.sounds.get(this.currentBGM);
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      console.log(`SoundManager: Stopped BGM ${this.currentBGM}`);
      this.currentBGM = null;
    }
  }

  /**
   * Get current BGM
   */
  getCurrentBGM(): string | null {
    return this.currentBGM;
  }

  /**
   * Set BGM volume (separate from SFX volume)
   */
  setBGMVolume(bgmType: 'fish_bgm' | 'main_bgm', volume: number): void {
    const audio = this.sounds.get(bgmType);
    if (audio) {
      const action = this.soundActions[bgmType];
      if (action) {
        audio.volume = volume * this.globalVolume;
        // Update config for future instances
        if (action.config) {
          action.config.volume = volume;
        }
      }
    }
  }
}

// Create singleton instance
export const soundManager = new SoundManager();

// Export convenience functions
export const playSound = (actionType: string) => soundManager.playSound(actionType);
export const playSoundSequence = (actionTypes: string[], delay?: number) => soundManager.playSoundSequence(actionTypes, delay);
export const setSoundVolume = (volume: number) => soundManager.setVolume(volume);
export const setSoundMuted = (muted: boolean) => soundManager.setMuted(muted);
export const stopSound = (actionType: string) => soundManager.stopSound(actionType);
export const stopAllSounds = () => soundManager.stopAllSounds();
export const preloadSounds = () => soundManager.preloadSounds();

// BGM functions
export const playBGM = (bgmType: 'fish_bgm' | 'main_bgm') => soundManager.playBGM(bgmType);
export const stopBGM = () => soundManager.stopBGM();
export const getCurrentBGM = () => soundManager.getCurrentBGM();
export const setBGMVolume = (bgmType: 'fish_bgm' | 'main_bgm', volume: number) => soundManager.setBGMVolume(bgmType, volume);
