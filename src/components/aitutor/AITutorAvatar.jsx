import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LuSend, LuUser, LuVolume2, LuVolumeX, LuMic, LuPause, LuPlay, LuRefreshCw } from "react-icons/lu";

import { Card } from "../ui/Card";
import { Text } from "../ui/Typography";
import Button from "../ui/Button";

const WELCOME_MESSAGES = [
  "Welcome to the Arrays topic! I'm here to guide your learning journey.",
  "Let's dive into arrays together. I can personalize explanations based on your profile.",
  "Ready to master arrays? I'll adapt to your learning style as we go.",
];

const AvatarState = {
  IDLE: "idle",
  THINKING: "thinking",
  SPEAKING: "speaking",
  LISTENING: "listening",
  ERROR: "error",
};

const SpeechState = {
  NONE: "none",
  PLAYING: "playing",
  PAUSED: "paused",
};

function AvatarDisplay({ state }) {
  const getAvatarContent = () => {
    switch (state) {
      case AvatarState.IDLE:
        return (
          <>
            <motion.div
              className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary-400/20 to-cyan-400/20"
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="flex space-x-0.5">
                <motion.div
                  className="h-2 w-2 rounded-full bg-primary-400"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0 }}
                />
                <motion.div
                  className="h-2 w-2 rounded-full bg-primary-400"
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                />
              </div>
              <motion.div
                className="absolute -bottom-1 h-0.5 w-6 rounded-full bg-primary-400"
                animate={{ scaleX: [1, 0.8, 1], rotate: [0, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>
          </>
        );
      case AvatarState.THINKING:
        return (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-purple-400/20 to-pink-400/20">
            <div className="flex space-x-0.5">
              <motion.div
                className="h-2.5 w-2.5 rounded-full bg-purple-400"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0 }}
              />
              <motion.div
                className="h-2.5 w-2.5 rounded-full bg-purple-400"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
              />
              <motion.div
                className="h-2.5 w-2.5 rounded-full bg-purple-400"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              />
            </div>
          </div>
        );
      case AvatarState.SPEAKING:
        return (
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-green-400/20 to-teal-400/20">
            <div className="flex items-end space-x-0.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  className="w-1 rounded-sm bg-green-400"
                  animate={{ height: [3, 8, 3] }}
                  transition={{
                    duration: 0.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.1,
                  }}
                />
              ))}
            </div>
            <motion.div
              className="absolute -bottom-1 h-0.5 w-6 rounded-full bg-green-400"
              animate={{ scaleX: [1, 0.9, 1] }}
              transition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        );
      case AvatarState.LISTENING:
        return (
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-400/20 to-indigo-400/20">
            <motion.div
              className="absolute h-18 w-18 rounded-full border-2 border-blue-400/50"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="flex space-x-0.5">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="h-3 w-1 rounded-sm bg-blue-400"
                  animate={{ height: [3, 10, 3] }}
                  transition={{
                    duration: 0.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.15,
                  }}
                />
              ))}
            </div>
          </div>
        );
      case AvatarState.ERROR:
        return (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-red-400/20 to-orange-400/20">
            <motion.div
              className="text-red-400"
              animate={{ rotate: [0, -10, 10, -10, 0] }}
              transition={{ duration: 0.5 }}
            >
              !
            </motion.div>
          </div>
        );
      default:
        return <div className="h-14 w-14 rounded-full bg-primary-500/10" />;
    }
  };

  return (
    <motion.div
      className="flex h-16 w-16 shrink-0 items-center justify-center"
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
    >
      {getAvatarContent()}
    </motion.div>
  );
}

function AITutorAvatar({
  initialMessages = [],
  onChatMessage = null,
  onTeachBack = null,
  mode = "chat",
  topicId = "arrays",
  loading = false,
  showVoiceInput = true,
  placeholderText = "Ask me anything about arrays...",
}) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [avatarState, setAvatarState] = useState(AvatarState.IDLE);
  const [speechState, setSpeechState] = useState(SpeechState.NONE);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const [recognition, setRecognition] = useState(null);
  const messagesEndRef = useRef(null);
  const synthRef = useRef(null);

  useEffect(() => {
    const initial = initialMessages.length
      ? initialMessages
      : [WELCOME_MESSAGES[Math.floor(Math.random() * WELCOME_MESSAGES.length)]];

    const formatted = initial.map((msg) => {
      if (typeof msg === "string") {
        return { type: "tutor", text: msg };
      }
      return msg;
    });

    setMessages(formatted);
  }, [initialMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const stopSpeaking = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeechState(SpeechState.NONE);
  }, []);

  const speakText = useCallback((text) => {
    if (!("speechSynthesis" in window)) {
      setError("Text-to-speech is not supported in this browser.");
      setAvatarState(AvatarState.ERROR);
      return;
    }

    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = () => {
      setSpeechState(SpeechState.NONE);
      setAvatarState(AvatarState.IDLE);
    };
    utterance.onerror = () => {
      setSpeechState(SpeechState.NONE);
      setAvatarState(AvatarState.IDLE);
    };

    synthRef.current = utterance;
    setSpeechState(SpeechState.PLAYING);
    setAvatarState(AvatarState.SPEAKING);
    window.speechSynthesis.speak(utterance);
  }, [stopSpeaking]);

  const handleSend = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    setMessages((prev) => [...prev, { type: "user", text: userMessage }]);
    setIsTyping(true);
    setAvatarState(AvatarState.THINKING);
    setError("");

    try {
      let response;

      if (mode === "teachback" && onTeachBack) {
        response = await onTeachBack(userMessage);
        setMessages((prev) => [
          ...prev,
          {
            type: "tutor",
            text: response?.feedback || response?.explanation || "Thanks for sharing! I've recorded your explanation.",
            score: response?.score,
            raw: response,
          },
        ]);
      } else if (onChatMessage) {
        response = await onChatMessage(userMessage);
        const reply = response?.reply || response?.text || JSON.stringify(response) || "I'm thinking about that...";
        setMessages((prev) => [
          ...prev,
          {
            type: "tutor",
            text: reply,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            type: "tutor",
            text: "I'm here to help! Ask me questions about arrays.",
          },
        ]);
      }
    } catch (err) {
      setError("Sorry, I'm having trouble connecting right now. Please try again.");
      setAvatarState(AvatarState.ERROR);
      setMessages((prev) => [
        ...prev,
        {
          type: "tutor",
          text: "I'm having trouble processing that right now. Let's try another approach.",
        },
      ]);
    } finally {
      setIsTyping(false);
      setAvatarState(AvatarState.IDLE);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceStart = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setError("Speech recognition is not supported in this browser. Please use text input instead.");
      setAvatarState(AvatarState.ERROR);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setIsListening(true);
      setAvatarState(AvatarState.LISTENING);
      setError("");
    };

    rec.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPart;
        } else {
          interimTranscript += transcriptPart;
        }
      }
      const combined = finalTranscript || interimTranscript;
      setInputValue(combined);
    };

    rec.onerror = (event) => {
      if (event.error === "not-allowed") {
        setError("Microphone permission was denied. Please allow microphone access or use text input.");
      } else if (event.error === "no-speech") {
        setError("No speech was detected. Please try again.");
      } else {
        setError("Speech recognition failed. Please use text input instead.");
      }
      setAvatarState(AvatarState.ERROR);
    };

    rec.onend = () => {
      setIsListening(false);
      setAvatarState(AvatarState.IDLE);
    };

    rec.start();
    setRecognition(rec);

    setTimeout(() => {
      try {
        rec.stop();
      } catch (e) {
        void e;
      }
    }, 30000);
  };

  const handleStopVoice = () => {
    if (isListening && recognition) {
      try {
        recognition.stop();
      } catch (e) {
        void e;
      }
      setIsListening(false);
      setAvatarState(AvatarState.IDLE);
    }
  };

  const handleTTSToggle = () => {
    if (speechState === SpeechState.PLAYING) {
      stopSpeaking();
    } else {
      const lastTutorMessage = [...messages].reverse().find((m) => m.type === "tutor" && m.text);
      if (lastTutorMessage) {
        speakText(lastTutorMessage.text);
      }
    }
  };

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <AvatarDisplay state={avatarState} />
        <div>
          <Text className="font-semibold text-text-primary">AI Tutor — Ava</Text>
          <Text className="text-xs text-text-muted">
            {loading ? "Generating personalized content..." :
             isListening ? "Listening..." :
             isTyping ? "Thinking..." :
             speechState === SpeechState.PLAYING ? "Speaking..." :
             "Online"}
          </Text>
        </div>
      </div>

      <div className="max-h-80 space-y-3 overflow-y-auto pr-2">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex gap-2 ${msg.type === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.type === "tutor" && (
                <AvatarDisplay state={
                  speechState === SpeechState.PLAYING ? AvatarState.SPEAKING :
                  isListening ? AvatarState.LISTENING :
                  isTyping ? AvatarState.THINKING :
                  AvatarState.IDLE
                } />
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  msg.type === "user"
                    ? "bg-primary-500/15 text-primary-200"
                    : "bg-bg-muted/60 text-text-secondary"
                }`}
              >
                {msg.text}
                {msg.score !== undefined && (
                  <div className="mt-1 text-xs text-text-muted">
                    Score: {msg.score}/10
                  </div>
                )}
              </div>
              {msg.type === "user" && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-bg-muted text-text-muted">
                  <LuUser className="size-3" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <div className="flex items-center gap-1 text-text-muted">
            <div className="flex space-x-1">
              <motion.div
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-muted"
                style={{ animationDelay: "0ms" }}
              />
              <motion.div
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-muted"
                style={{ animationDelay: "150ms" }}
              />
              <motion.div
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-text-muted"
                style={{ animationDelay: "300ms" }}
              />
            </div>
            <Text className="text-xs">Ava is thinking...</Text>
          </div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 rounded-xl border border-yellow-500/40 bg-yellow-500/5 p-3 text-sm text-yellow-300"
          >
            <LuRefreshCw className="size-4" />
            {error}
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="mt-4 flex gap-2">
        {showVoiceInput && (
          <Button
            variant={isListening ? "primary" : "secondary"}
            size="sm"
            onClick={isListening ? handleStopVoice : handleVoiceStart}
            disabled={isTyping || loading}
            leftIcon={
              isListening ? (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <LuMic className="size-4" />
                </motion.div>
              ) : (
                <LuMic className="size-4" />
              )
            }
          >
            {isListening ? "Listening..." : "Voice"}
          </Button>
        )}

        {speechState !== SpeechState.NONE && (
          <Button
            variant="secondary"
            size="sm"
            onClick={stopSpeaking}
            leftIcon={
              speechState === SpeechState.PLAYING ? (
                <LuPause className="size-4" />
              ) : (
                <LuPlay className="size-4" />
              )
            }
          >
            {speechState === SpeechState.PLAYING ? "Stop" : "Resume"}
          </Button>
        )}

        {speechState === SpeechState.NONE && messages.some((m) => m.type === "tutor" && m.text) && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleTTSToggle}
            leftIcon={<LuVolume2 className="size-4" />}
          >
            Speak
          </Button>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <textarea
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholderText}
          className="flex-1 rounded-xl border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-400/20"
          rows={2}
          disabled={isTyping || loading || isListening}
        />
        <Button
          size="sm"
          onClick={handleSend}
          loading={isTyping}
          disabled={!inputValue.trim() || isTyping || loading}
          leftIcon={<LuSend className="size-4" />}
        />
      </div>
    </Card>
  );
}

export default AITutorAvatar;