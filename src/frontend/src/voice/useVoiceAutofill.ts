// Hook for registering autofill targets per page/dialog

import { useEffect, useCallback } from 'react';
import { useVoice } from './VoiceProvider';
import type { AutofillTarget, AutofillContext } from './voiceTypes';

export function useVoiceAutofill(context: AutofillContext | null) {
  const { registerContext, unregisterContext } = useVoice();

  useEffect(() => {
    if (context) {
      registerContext(context);
      return () => unregisterContext(context.contextId);
    }
  }, [context, registerContext, unregisterContext]);
}

export function createAutofillTarget(
  fieldName: string,
  setValue: (value: string) => void,
  currentValue: string,
  isUserEdited: boolean,
  fieldType: AutofillTarget['fieldType'],
  selectOptions?: Array<{ label: string; value: string }>
): AutofillTarget {
  return {
    fieldName,
    setValue,
    currentValue,
    isUserEdited,
    fieldType,
    selectOptions,
  };
}
