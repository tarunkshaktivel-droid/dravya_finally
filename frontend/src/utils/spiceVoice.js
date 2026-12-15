export function isVoiceSupported() {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function selectPreferredVoice() {
  if (!isVoiceSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en-in")) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en")) ||
    voices[0]
  );
}

export function stopSpiceVoice() {
  if (!isVoiceSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cleanup errors
  }
}

export function speakText(text, onSpeakingChange) {
  if (!isVoiceSupported() || !text) {
    if (onSpeakingChange) onSpeakingChange(false);
    return;
  }

  stopSpiceVoice();

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = selectPreferredVoice();
    if (voice) utterance.voice = voice;
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      if (onSpeakingChange) onSpeakingChange(true);
    };
    utterance.onend = () => {
      if (onSpeakingChange) onSpeakingChange(false);
    };
    utterance.onerror = () => {
      if (onSpeakingChange) onSpeakingChange(false);
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    if (onSpeakingChange) onSpeakingChange(false);
  }
}

export function speakSpiceIdentification(
  { displayName, origin, alsoKnownAs, isRecognized },
  onSpeakingChange,
) {
  if (!isRecognized) {
    speakText(
      "Please scan or upload a valid spice from the supported Indian spice varieties.",
      onSpeakingChange,
    );
    return;
  }

  const aliasPart = alsoKnownAs ? `, also known as ${alsoKnownAs.split("·")[0].trim()}` : "";
  const originPart = origin ? `. ${origin}` : "";
  speakText(`Identified ${displayName}${aliasPart}${originPart}`, onSpeakingChange);
}
