// Voice transcript parsing and field autofill logic

import type { AutofillTarget, TranscriptPayload } from './voiceTypes';
import { toast } from 'sonner';

export class AutofillEngine {
  private lastProcessedTranscript = '';

  parseAndFill(transcript: TranscriptPayload, targets: AutofillTarget[]): boolean {
    // Only process final transcripts to avoid duplicate fills
    if (!transcript.isFinal) {
      return false;
    }

    // Avoid processing the same transcript twice
    if (transcript.text === this.lastProcessedTranscript) {
      return false;
    }

    this.lastProcessedTranscript = transcript.text;
    const text = transcript.text.toLowerCase().trim();
    
    if (!text) {
      return false;
    }

    let filledAny = false;

    // Try to fill each target
    for (const target of targets) {
      // Skip if user has manually edited this field
      if (target.isUserEdited && target.currentValue) {
        continue;
      }

      const filled = this.tryFillTarget(target, text);
      if (filled) {
        filledAny = true;
      }
    }

    if (!filledAny) {
      toast.info('Could not match voice input to any field', {
        description: `Heard: "${transcript.text}"`,
        duration: 3000,
      });
    }

    return filledAny;
  }

  private tryFillTarget(target: AutofillTarget, text: string): boolean {
    switch (target.fieldType) {
      case 'text':
        return this.fillTextField(target, text);
      case 'number':
        return this.fillNumberField(target, text);
      case 'phone':
        return this.fillPhoneField(target, text);
      case 'select':
        return this.fillSelectField(target, text);
      default:
        return false;
    }
  }

  private fillTextField(target: AutofillTarget, text: string): boolean {
    // For text fields, try to extract relevant words
    const fieldName = target.fieldName.toLowerCase();
    
    // Category name, product name, customer name, supplier
    if (fieldName.includes('name') || fieldName.includes('category') || fieldName.includes('supplier')) {
      // Extract capitalized words or quoted text
      const words = text.split(/\s+/).filter(w => w.length > 2);
      
      if (words.length > 0) {
        // Capitalize first letter of each word
        const value = words
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        
        target.setValue(value);
        return true;
      }
    }

    return false;
  }

  private fillNumberField(target: AutofillTarget, text: string): boolean {
    const fieldName = target.fieldName.toLowerCase();
    
    // Extract numbers from text
    const numbers = text.match(/\d+/g);
    
    if (!numbers || numbers.length === 0) {
      return false;
    }

    // For quantity fields, look for quantity-related keywords
    if (fieldName.includes('quantity') || fieldName.includes('units')) {
      const quantityMatch = text.match(/(\d+)\s*(units?|pieces?|packets?|items?)?/i);
      if (quantityMatch) {
        target.setValue(quantityMatch[1]);
        return true;
      }
    }

    // For price fields
    if (fieldName.includes('price') || fieldName.includes('cost')) {
      const priceMatch = text.match(/(\d+)\s*(rupees?|rs\.?|₹)?/i);
      if (priceMatch) {
        target.setValue(priceMatch[1]);
        return true;
      }
    }

    // Default: use first number found
    target.setValue(numbers[0]);
    return true;
  }

  private fillPhoneField(target: AutofillTarget, text: string): boolean {
    // Extract phone number (10 digits)
    const phoneMatch = text.match(/\b\d{10}\b/);
    
    if (phoneMatch) {
      target.setValue(phoneMatch[0]);
      return true;
    }

    return false;
  }

  private fillSelectField(target: AutofillTarget, text: string): boolean {
    if (!target.selectOptions || target.selectOptions.length === 0) {
      return false;
    }

    // Try to match against select options
    for (const option of target.selectOptions) {
      const optionLabel = option.label.toLowerCase();
      const optionValue = option.value.toLowerCase();
      
      if (text.includes(optionLabel) || text.includes(optionValue)) {
        target.setValue(option.value);
        return true;
      }
    }

    // Try fuzzy matching for payment modes
    if (target.fieldName.toLowerCase().includes('payment')) {
      if (text.includes('cash')) {
        target.setValue('cash');
        return true;
      }
      if (text.includes('upi') || text.includes('online') || text.includes('digital')) {
        target.setValue('upi');
        return true;
      }
      if (text.includes('credit') || text.includes('udhar') || text.includes('later')) {
        target.setValue('credit');
        return true;
      }
    }

    return false;
  }

  reset() {
    this.lastProcessedTranscript = '';
  }
}

export const autofillEngine = new AutofillEngine();
