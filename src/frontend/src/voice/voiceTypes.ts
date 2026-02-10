// Voice system types and interfaces

export type ListeningStatus = 'idle' | 'requesting-permission' | 'listening' | 'stopped' | 'error';

export type PermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export interface TranscriptPayload {
  text: string;
  isFinal: boolean;
  timestamp: number;
}

export interface AutofillTarget {
  fieldName: string;
  setValue: (value: string) => void;
  currentValue: string;
  isUserEdited: boolean;
  fieldType: 'text' | 'number' | 'select' | 'phone';
  selectOptions?: Array<{ label: string; value: string }>;
}

export interface AutofillContext {
  contextId: string;
  targets: AutofillTarget[];
  priority: number;
}

export interface VoiceError {
  code: 'permission-denied' | 'not-supported' | 'network-error' | 'unknown';
  message: string;
  userMessage: string;
}
