import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LuArrowRight, LuBookOpen, LuMic, LuSend, LuX } from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import ProgressBar from "../../components/ui/ProgressBar";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";

import useAI from "../../hooks/useAI";

const STATES = {
  READY: "ready",
  LISTENING: "listening",
  PROCESSING: "processing",
  EVALUATING: "evaluating",
  COMPLETE: "complete",
  ERROR: "error",
};

function TeachBack() {
  const navigate = useNavigate();
  const { topicId } = useParams();

  const { evaluateTeachBackRequest, loading } = useAI();

  const [explanation, setExplanation] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [voiceState, setVoiceState] = useState(STATES.READY);
  const [transcript, setTranscript] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = async () => {
    if (!explanation.trim()) return;
    setError(null);
    setVoiceState(STATES.EVALUATING);
    const data = await evaluateTeachBackRequest({ topicId, studentExplanation: explanation.trim() });
    if (data) {
      setResult(data);
      setVoiceState(STATES.COMPLETE);
    } else {
      setError("AI evaluation is temporarily unavailable. Please try again later.");
      setVoiceState(STATES.ERROR);
    }
  };

  const handleVoiceStart = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setError("Speech recognition is not supported in this browser. Please use text input instead.");
      setVoiceState(STATES.ERROR);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setVoiceState(STATES.LISTENING);
      setError(null);
    };

    recognition.onresult = (event) => {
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
      setTranscript(combined);
      setExplanation(combined);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setError("Microphone permission was denied. Please allow microphone access or use text input.");
      } else if (event.error === "no-speech") {
        setError("No speech was detected. Please try again.");
      } else {
        setError("Speech recognition failed. Please use text input instead.");
      }
      setVoiceState(STATES.ERROR);
    };

    recognition.onend = () => {
      setVoiceState(STATES.PROCESSING);
    };

    recognition.start();

    setTimeout(() => {
      recognition.stop();
    }, 30000);
  };

  const handleVoiceRetry = () => {
    setVoiceState(STATES.READY);
    setError(null);
  };

  const handleRetry = () => {
    setExplanation("");
    setResult(null);
    setError(null);
    setVoiceState(STATES.READY);
    setTranscript("");
    setIsEditing(false);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">
          Teach Back
        </Heading>

        <Text className="text-text-secondary">
          Explain the topic in your own words. You can type or use your microphone.
        </Text>
      </div>

      {!result ? (
        <Card className="p-8">
          <SectionHeading
            title="Explain the Topic"
            subtitle="Use your own words. Be as detailed as you can."
          />

          <div className="mt-6 space-y-4">
            <textarea
              value={explanation}
              onChange={(e) => {
                setExplanation(e.target.value);
                setIsEditing(true);
              }}
              placeholder="For example: Binary search works by repeatedly dividing the search interval in half..."
              className="min-h-[160px] w-full rounded-2xl border border-border-default bg-bg-base p-4 text-sm text-text-primary placeholder:text-text-muted focus:border-primary-400 focus:outline-none"
            />

            {isEditing && (
              <Text className="text-xs text-text-muted">
                You edited the transcript. The evaluation will use your edited text.
              </Text>
            )}

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleSubmit}
                disabled={!explanation.trim()}
                leftIcon={<LuSend className="size-4" />}
                loading={loading || voiceState === STATES.EVALUATING}
              >
                Submit Explanation
              </Button>

              <Button
                variant="secondary"
                onClick={handleVoiceStart}
                disabled={voiceState === STATES.LISTENING || voiceState === STATES.EVALUATING}
                leftIcon={<LuMic className="size-4" />}
              >
                {voiceState === STATES.LISTENING ? "Listening..." : voiceState === STATES.EVALUATING ? "Evaluating..." : "Explain by Voice"}
              </Button>
            </div>

            <AnimatePresence>
              {voiceState === STATES.LISTENING && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-sm text-primary-300"
                >
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-400 opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-primary-500" />
                  </span>
                  Listening... Speak clearly.
                </motion.div>
              )}

              {voiceState === STATES.PROCESSING && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-text-secondary"
                >
                  Processing your voice input...
                </motion.div>
              )}

              {voiceState === STATES.EVALUATING && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-text-secondary"
                >
                  AI is evaluating your explanation...
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <Card className="p-4 border-yellow-500/40 bg-yellow-500/5">
                <div className="flex items-start gap-3">
                  <LuX className="mt-0.5 size-4 text-yellow-300" />
                  <Text className="text-sm text-yellow-300">{error}</Text>
                </div>
                {voiceState === STATES.ERROR && (
                  <Button variant="secondary" size="sm" className="mt-3" onClick={handleVoiceRetry}>
                    Try Voice Again
                  </Button>
                )}
              </Card>
            )}
          </div>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card className="p-8">
            <SectionHeading title="Evaluation Result" subtitle="AI-powered feedback on your explanation." />

            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <div className="text-center">
                <Text className="text-sm text-text-secondary">Score</Text>
                <Heading level="h2" className={`mt-2 ${getScoreColor(result.score)}`}>
                  {result.score}%
                </Heading>
              </div>
              <div className="text-center">
                <Text className="text-sm text-text-secondary">Understanding</Text>
                <Heading level="h2" className="mt-2">
                  {result.understanding_level}
                </Heading>
              </div>
              <div className="text-center">
                <Text className="text-sm text-text-secondary">Clarity</Text>
                <Heading level="h2" className="mt-2">
                  {result.clarity}
                </Heading>
              </div>
            </div>

            <Card className="mt-6 p-5">
              <Text className="font-semibold text-text-primary">Feedback</Text>
              <Text className="mt-2 text-sm text-text-secondary">{result.feedback}</Text>
            </Card>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Card className="p-5">
                <Text className="font-semibold text-text-primary">What You Explained Well</Text>
                <ul className="mt-3 list-disc space-y-1 pl-6 text-sm text-text-secondary">
                  {(result.correct_points || []).map((point, idx) => <li key={idx}>{point}</li>)}
                </ul>
              </Card>

              <Card className="p-5">
                <Text className="font-semibold text-text-primary">What Was Missing</Text>
                <ul className="mt-3 list-disc space-y-1 pl-6 text-sm text-text-secondary">
                  {(result.missing_concepts || []).map((concept, idx) => <li key={idx}>{concept}</li>)}
                </ul>
              </Card>
            </div>

            <Card className="mt-6 p-5">
              <Text className="font-semibold text-text-primary">Recommendation</Text>
              <Text className="mt-2 text-sm text-text-secondary">{result.recommendation}</Text>
            </Card>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button onClick={() => navigate(`/topic-learning/${topicId}`)}>
              Back to Topic
            </Button>
            <Button variant="secondary" onClick={handleRetry} leftIcon={<LuArrowRight className="size-4" />}>
              Try Again
            </Button>
          </div>
        </motion.div>
      )}

      {!result && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => navigate(`/topic-learning/${topicId}`)}>
            Back to Topic
          </Button>
        </div>
      )}
    </PageContainer>
  );
}

export default TeachBack;
