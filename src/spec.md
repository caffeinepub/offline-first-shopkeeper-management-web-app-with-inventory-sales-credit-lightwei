# Specification

## Summary
**Goal:** Make the nav-bar “Voice” option reliably start voice listening with microphone permission handling, and use speech-to-text to autofill relevant fields across key forms.

**Planned changes:**
- Add a browser-compatible microphone permission request flow, including clear error/fallback messaging for denied/unavailable permissions or unsupported APIs.
- Update the nav-bar “Voice” action to initiate permission flow (if needed), start listening immediately, navigate to the Voice page, and prevent multiple concurrent listeners.
- Refactor the VoiceCommandPage to remove reliance on a manual start button for core operation while keeping status (Listening/Stopped), transcript preview, and a stop control.
- Implement speech-recognition transcript capture and route recognized text into an autofill mechanism that “tries all fields” in the active context.
- Wire voice autofill into existing Categories, Products, New Sale, and credit-sale Customer flows via safe composition (e.g., context/hook + per-page field registration) without breaking existing manual CRUD/sale interactions.

**User-visible outcome:** Clicking “Voice” in the nav bar immediately starts listening (after requesting mic access if needed), shows an active listening state on the Voice page, and spoken input can autofill supported fields in Categories, Products, New Sale, and credit-customer forms with clear feedback when no field match is found.
