// React context provider for voice recognition lifecycle

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { speechRecognition } from './speechRecognition';
import { autofillEngine } from './autofillEngine';
import type { ListeningStatus, TranscriptPayload, AutofillContext, VoiceError } from './voiceTypes';
import { toast } from 'sonner';

interface VoiceContextValue {
  listeningStatus: ListeningStatus;
  lastTranscript: string;
  lastError: VoiceError | null;
  startListening: () => Promise<void>;
  stopListening: () => void;
  registerContext: (context: AutofillContext) => void;
  unregisterContext: (contextId: string) => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [listeningStatus, setListeningStatus] = useState<ListeningStatus>('idle');
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastError, setLastError] = useState<VoiceError | null>(null);
  const [contexts, setContexts] = useState<Map<string, AutofillContext>>(new Map());
  
  const recognitionRef = useRef<any>(null);
  const isStartingRef = useRef(false);
  const listeningStatusRef = useRef<ListeningStatus>('idle');

  // Keep ref in sync with state
  useEffect(() => {
    listeningStatusRef.current = listeningStatus;
  }, [listeningStatus]);

  const registerContext = useCallback((context: AutofillContext) => {
    setContexts(prev => {
      const next = new Map(prev);
      next.set(context.contextId, context);
      return next;
    });
  }, []);

  const unregisterContext = useCallback((contextId: string) => {
    setContexts(prev => {
      const next = new Map(prev);
      next.delete(contextId);
      return next;
    });
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
      recognitionRef.current = null;
    }
    setListeningStatus('stopped');
    autofillEngine.reset();
  }, []);

  const startListening = useCallback(async () => {
    // Prevent concurrent starts
    if (isStartingRef.current || listeningStatusRef.current === 'listening') {
      return;
    }

    isStartingRef.current = true;
    setListeningStatus('requesting-permission');
    setLastError(null);

    try {
      // Check if speech recognition is supported
      if (!speechRecognition.isSupported()) {
        const error: VoiceError = {
          code: 'not-supported',
          message: 'Speech recognition not supported',
          userMessage: 'Voice recognition is not supported in your browser. Please use Chrome, Edge, or Safari.',
        };
        setLastError(error);
        setListeningStatus('error');
        toast.error(error.userMessage);
        isStartingRef.current = false;
        return;
      }

      // Request microphone permission
      const permissionResult = await speechRecognition.requestMicrophonePermission();
      
      if (!permissionResult.granted) {
        setLastError(permissionResult.error!);
        setListeningStatus('error');
        toast.error(permissionResult.error!.userMessage);
        isStartingRef.current = false;
        return;
      }

      // Start recognition
      const recognition = speechRecognition.getRecognition();
      
      if (!recognition) {
        const error: VoiceError = {
          code: 'not-supported',
          message: 'Recognition not available',
          userMessage: 'Voice recognition could not be initialized.',
        };
        setLastError(error);
        setListeningStatus('error');
        toast.error(error.userMessage);
        isStartingRef.current = false;
        return;
      }

      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setListeningStatus('listening');
        isStartingRef.current = false;
        toast.success('Voice recognition started');
      };

      recognition.onresult = (event: any) => {
        const results = event.results;
        const lastResult = results[results.length - 1];
        const transcript = lastResult[0].transcript;
        const isFinal = lastResult.isFinal;

        setLastTranscript(transcript);

        const payload: TranscriptPayload = {
          text: transcript,
          isFinal,
          timestamp: Date.now(),
        };

        // Process autofill for all registered contexts
        if (isFinal) {
          const sortedContexts = Array.from(contexts.values()).sort((a, b) => b.priority - a.priority);
          
          for (const context of sortedContexts) {
            const filled = autofillEngine.parseAndFill(payload, context.targets);
            if (filled) {
              break; // Stop after first successful fill
            }
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        
        let error: VoiceError;
        
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          error = {
            code: 'permission-denied',
            message: 'Microphone permission denied',
            userMessage: 'Microphone access was denied. Please enable microphone permissions in your browser settings.',
          };
        } else if (event.error === 'network') {
          error = {
            code: 'network-error',
            message: 'Network error',
            userMessage: 'Network error occurred. Voice recognition may require an internet connection.',
          };
        } else {
          error = {
            code: 'unknown',
            message: event.error || 'Unknown error',
            userMessage: 'An error occurred with voice recognition. Please try again.',
          };
        }

        setLastError(error);
        setListeningStatus('error');
        toast.error(error.userMessage);
        isStartingRef.current = false;
      };

      recognition.onend = () => {
        // Use ref to get current status
        if (listeningStatusRef.current === 'listening') {
          // Auto-restart if it stops unexpectedly
          try {
            recognition.start();
          } catch (e) {
            setListeningStatus('stopped');
            isStartingRef.current = false;
          }
        } else {
          isStartingRef.current = false;
        }
      };

      recognition.start();
    } catch (error: any) {
      const voiceError: VoiceError = {
        code: 'unknown',
        message: error.message || 'Unknown error',
        userMessage: 'Failed to start voice recognition. Please try again.',
      };
      setLastError(voiceError);
      setListeningStatus('error');
      toast.error(voiceError.userMessage);
      isStartingRef.current = false;
    }
  }, [contexts]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore
        }
      }
    };
  }, []);

  const value: VoiceContextValue = {
    listeningStatus,
    lastTranscript,
    lastError,
    startListening,
    stopListening,
    registerContext,
    unregisterContext,
  };

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useVoice() {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within VoiceProvider');
  }
  return context;
}
