// Web Speech API wrapper with microphone permission handling

import type { VoiceError, PermissionState } from './voiceTypes';

export class SpeechRecognitionWrapper {
  private recognition: any = null;
  private isInitialized = false;

  constructor() {
    this.initRecognition();
  }

  private initRecognition() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      this.isInitialized = false;
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-IN';
    this.isInitialized = true;
  }

  async requestMicrophonePermission(): Promise<{ granted: boolean; error?: VoiceError }> {
    // Check if speech recognition is supported
    if (!this.isInitialized) {
      return {
        granted: false,
        error: {
          code: 'not-supported',
          message: 'Speech recognition not supported',
          userMessage: 'Voice recognition is not supported in your browser. Please use Chrome, Edge, or Safari.',
        },
      };
    }

    // Check if getUserMedia is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return {
        granted: false,
        error: {
          code: 'not-supported',
          message: 'Microphone API not supported',
          userMessage: 'Microphone access is not supported in your browser. Please use a modern browser.',
        },
      };
    }

    try {
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Stop the stream immediately - we just needed permission
      stream.getTracks().forEach(track => track.stop());
      
      return { granted: true };
    } catch (error: any) {
      const errorName = error.name || '';
      
      if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
        return {
          granted: false,
          error: {
            code: 'permission-denied',
            message: 'Microphone permission denied',
            userMessage: 'Microphone access was denied. Please enable microphone permissions in your browser settings and try again.',
          },
        };
      }
      
      return {
        granted: false,
        error: {
          code: 'unknown',
          message: error.message || 'Unknown error',
          userMessage: 'Failed to access microphone. Please check your browser settings and try again.',
        },
      };
    }
  }

  async checkPermissionState(): Promise<PermissionState> {
    if (!this.isInitialized) {
      return 'unsupported';
    }

    try {
      if (navigator.permissions && navigator.permissions.query) {
        const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
        return result.state as PermissionState;
      }
    } catch (e) {
      // Permissions API not available, fall back to prompt
    }

    return 'prompt';
  }

  getRecognition() {
    return this.recognition;
  }

  isSupported(): boolean {
    return this.isInitialized;
  }
}

export const speechRecognition = new SpeechRecognitionWrapper();
