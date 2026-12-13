/**
 * Web Speech API Helper (TTS for English Interview Listening + Optional STT Dictation)
 */
(function (global) {
  let activeButtonId = null;
  let recognitionInstance = null;
  let isListening = false;

  function isTtsSupported() {
    return (
      typeof global.speechSynthesis !== "undefined" &&
      typeof global.SpeechSynthesisUtterance !== "undefined"
    );
  }

  function isSttSupported() {
    return Boolean(global.SpeechRecognition || global.webkitSpeechRecognition);
  }

  function pickEnglishVoice() {
    if (!isTtsSupported()) return null;
    const voices = global.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;

    const preferredPatterns = [
      /en-US.*(Google|Natural|Aria|Jenny|Guy|Samantha)/i,
      /en-GB.*(Google|Natural|Libby|Daniel)/i,
      /^en-US/i,
      /^en-GB/i,
      /^en/i,
    ];

    for (const pattern of preferredPatterns) {
      const match = voices.find(
        (v) => pattern.test(v.lang) || pattern.test(`${v.lang} ${v.name}`)
      );
      if (match) return match;
    }
    return voices[0];
  }

  function stopSpeaking() {
    if (isTtsSupported()) {
      global.speechSynthesis.cancel();
    }
    activeButtonId = null;
  }

  function speakEnglish(text, { rate = 1.0, buttonId = null, onStart, onEnd } = {}) {
    if (!isTtsSupported() || !text) {
      if (onEnd) onEnd();
      return false;
    }

    // Clicking the same active TTS button toggles stop
    if (buttonId && activeButtonId === buttonId && global.speechSynthesis.speaking) {
      stopSpeaking();
      if (onEnd) onEnd();
      return false;
    }

    stopSpeaking();

    const cleanText = String(text)
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\s+/g, " ")
      .trim();

    const utterance = new global.SpeechSynthesisUtterance(cleanText);
    utterance.lang = "en-US";
    utterance.rate = Number(rate) || 1.0;
    utterance.pitch = 1.0;

    const voice = pickEnglishVoice();
    if (voice) utterance.voice = voice;

    activeButtonId = buttonId;
    utterance.onstart = () => {
      if (onStart) onStart();
    };
    utterance.onend = () => {
      activeButtonId = null;
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      activeButtonId = null;
      if (onEnd) onEnd();
    };

    global.speechSynthesis.speak(utterance);
    return true;
  }

  function toggleDictation({ onResult, onStateChange, onError }) {
    if (!isSttSupported()) {
      if (onError) onError("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening && recognitionInstance) {
      recognitionInstance.stop();
      return;
    }

    const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
    recognitionInstance = new SpeechRec();
    recognitionInstance.lang = "en-US";
    recognitionInstance.continuous = true;
    recognitionInstance.interimResults = false;

    recognitionInstance.onstart = () => {
      isListening = true;
      if (onStateChange) onStateChange(true);
    };

    recognitionInstance.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcript += event.results[i][0].transcript + " ";
        }
      }
      if (transcript.trim() && onResult) {
        onResult(transcript.trim());
      }
    };

    recognitionInstance.onerror = (event) => {
      isListening = false;
      if (onStateChange) onStateChange(false);
      if (onError) onError(event.error || "Microphone dictation error");
    };

    recognitionInstance.onend = () => {
      isListening = false;
      if (onStateChange) onStateChange(false);
    };

    try {
      recognitionInstance.start();
    } catch (err) {
      isListening = false;
      if (onStateChange) onStateChange(false);
      if (onError) onError(err.message);
    }
  }

  // Pre-warm voice list on browsers that populate asynchronously
  if (isTtsSupported() && global.speechSynthesis.onvoiceschanged !== undefined) {
    global.speechSynthesis.onvoiceschanged = () => {
      global.speechSynthesis.getVoices();
    };
  }

  global.SysNetApp = global.SysNetApp || {};
  global.SysNetApp.Speech = {
    isTtsSupported,
    isSttSupported,
    speakEnglish,
    stopSpeaking,
    toggleDictation,
  };
})(window);
