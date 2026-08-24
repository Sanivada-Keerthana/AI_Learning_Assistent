import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LuArrowRight, LuListChecks, LuRefreshCw, LuSend, LuMic, LuVolume2, LuCheck, LuX, LuTrophy, LuRotateCcw } from "react-icons/lu";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";

import AITutorAvatar from "../../components/aitutor/AITutorAvatar";
import { ArrayVisualizer } from "../../components/visualizations";
import { VisualizationRenderer } from "../../components/visualizations";

import arrayLearningService from "../../services/arrayLearningService";
import { chatWithTutor } from "../../services/aiService";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "examples", label: "Examples" },
  { id: "visualization", label: "Visualization" },
  { id: "notes", label: "Notes" },
  { id: "quiz", label: "Quiz" },
  { id: "tutor", label: "AI Tutor" },
  { id: "teachback", label: "Teach Back" },
  { id: "results", label: "Results" },
];

const WORKFLOW_STEPS = [
  { id: "overview", label: "Learn", icon: "📖" },
  { id: "visualization", label: "Visualize", icon: "🎨" },
  { id: "notes", label: "Notes", icon: "📝" },
  { id: "quiz", label: "Quiz", icon: "❓" },
  { id: "tutor", label: "AI Tutor", icon: "🤖" },
  { id: "teachback", label: "Teach Back", icon: "🎤" },
  { id: "results", label: "Results", icon: "📊" },
];

function ArrayLearningPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [avatarMessages, setAvatarMessages] = useState([]);
  const [regenerating, setRegenerating] = useState(false);

  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const [teachBackCompleted, setTeachBackCompleted] = useState(false);
  const [teachBackResult, setTeachBackResult] = useState(null);

  const [adaptiveDecision, setAdaptiveDecision] = useState(null);
  const [adaptiveLoading, setAdaptiveLoading] = useState(false);

  const [chatHistory, setChatHistory] = useState([]);

  const [visualizationVisited, setVisualizationVisited] = useState(false);
  const [notesVisited, setNotesVisited] = useState(false);
  const [tutorUsed, setTutorUsed] = useState(false);

  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true);
        const [contentData, examplesData, notesData, quizData, avatarData] = await Promise.all([
          arrayLearningService.getContent(),
          arrayLearningService.getExamples().catch(() => ({ examples: [] })),
          arrayLearningService.getNotes().catch(() => ({ notes: "" })),
          arrayLearningService.getQuiz().catch(() => ({ questions: [] })),
          arrayLearningService.getAvatarMessages().catch(() => ({ messages: [] })),
        ]);
        setContent({
          ...contentData,
          examples: (contentData?.examples || []).length > 0 ? contentData.examples : (examplesData.examples || []),
          notes: contentData?.notes || notesData?.summary || notesData?.notes || "",
          notesFull: notesData || {},
          quiz: (contentData?.quiz || []).length > 0 ? contentData.quiz : (quizData.questions || []),
          avatar_messages: avatarData.messages || [],
        });
        setAvatarMessages(avatarData.messages || []);
        setError(null);
      } catch (err) {
        console.error(err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, []);

  const handleRegenerate = async () => {
    try {
      setRegenerating(true);
      const data = await arrayLearningService.generateContent();
      setContent((prev) => ({ ...prev, ...data }));
    } catch (err) {
      console.error(err);
    } finally {
      setRegenerating(false);
    }
  };

  const handleQuizSelect = (questionId, optionId) => {
    if (quizCompleted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleQuizSubmit = async () => {
    setQuizSubmitting(true);
    try {
      const result = await arrayLearningService.submitQuiz(selectedAnswers);
      setQuizResult(result);
      setQuizCompleted(true);
    } catch (err) {
      console.error(err);
      setError(err);
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setQuizResult(null);
    setQuizCompleted(false);
  };

  const handleTeachBackSubmit = async (explanation) => {
    try {
      const result = await arrayLearningService.evaluateTeachBack(explanation);
      setTeachBackCompleted(true);
      setTeachBackResult(result);
      return result;
    } catch (err) {
      console.error(err);
      setTeachBackCompleted(true);
      return { feedback: "Unable to evaluate right now. Keep practicing!", score: 0 };
    }
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    if (tabId === "visualization") setVisualizationVisited(true);
    if (tabId === "notes") setNotesVisited(true);
    if (tabId === "tutor") setTutorUsed(true);
  };

  const handleChatMessage = async (message) => {
    setTutorUsed(true);
    try {
      const response = await chatWithTutor({
        message,
        topicId: "arrays",
        conversationHistory: chatHistory,
      });
      setChatHistory((prev) => [...prev, { role: "user", text: message }, { role: "assistant", text: response?.reply || "" }]);
      return response;
    } catch (err) {
      console.error(err);
      return { reply: "I'm having trouble connecting right now. Please try again." };
    }
  };

  const handleGetAdaptiveDecision = async () => {
    setAdaptiveLoading(true);
    try {
      const decision = await arrayLearningService.getAdaptiveDecision();
      setAdaptiveDecision(decision);
    } catch (err) {
      console.error(err);
      setAdaptiveDecision({
        state: "NO_DATA",
        reason: "Unable to compute adaptive decision.",
        next_action: "REVIEW",
        recommended_problems: [],
      });
    } finally {
      setAdaptiveLoading(false);
    }
  };

  const completedSteps = useMemo(() => {
    const steps = [];
    if (content) steps.push("overview");
    if (visualizationVisited) steps.push("visualization");
    if (notesVisited) steps.push("notes");
    if (quizCompleted) steps.push("quiz");
    if (tutorUsed) steps.push("tutor");
    if (teachBackCompleted) steps.push("teachback");
    if (adaptiveDecision) steps.push("results");
    return steps;
  }, [content, visualizationVisited, notesVisited, quizCompleted, tutorUsed, teachBackCompleted, adaptiveDecision]);

  const quizQuestions = content?.quiz || [];
  const answeredCount = Object.keys(selectedAnswers).filter((k) => selectedAnswers[k] != null).length;
  const quizProgressPercent = quizQuestions.length ? Math.round((answeredCount / quizQuestions.length) * 100) : 0;

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Preparing your array lesson..." />
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <EmptyState
          title="Something went wrong"
          description="Unable to load array learning content. Please try again."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1" className="text-white">
          {content?.topic_title || "Arrays"}
        </Heading>
        <Text className="max-w-2xl text-text-secondary">
          {content?.description || "Master arrays — the foundational data structure for all DSA."}
        </Text>
      </div>

      <div className="mb-6 overflow-x-auto">
        <div className="flex items-center gap-2 text-sm text-text-muted">
          {WORKFLOW_STEPS.map((step, idx) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`flex items-center justify-center rounded-full w-8 h-8 ${
                  activeTab === step.id
                    ? "bg-primary-500 text-white"
                    : completedSteps.includes(step.id)
                      ? "bg-green-500/20 text-green-400"
                      : "bg-bg-muted/60 text-text-muted"
                }`}
              >
                {completedSteps.includes(step.id) ? <LuCheck className="size-4" /> : <span>{step.icon}</span>}
              </div>
              <Text className={`ml-2 whitespace-nowrap ${activeTab === step.id ? "text-text-primary font-semibold" : "text-text-muted"}`}>
                {step.label}
              </Text>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="mx-2 h-0.5 w-6 bg-border-default" />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {TABS.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "primary" : "secondary"}
            size="sm"
            onClick={() => handleTabClick(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
        <Button
          variant="secondary"
          size="sm"
          onClick={handleRegenerate}
          loading={regenerating}
          leftIcon={<LuRefreshCw className="size-4" />}
        >
          Regenerate
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate("/problems")}
          leftIcon={<LuListChecks className="size-4" />}
        >
          Practice Problems
        </Button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          {activeTab === "overview" && (
            <>
              <Card className="p-8">
                <SectionHeading title="What are Arrays?" subtitle="Personalized to your profile" />
                <Text className="mt-4 text-text-secondary">
                  {content?.simple_explanation || "An array is a collection of elements stored in contiguous memory locations."}
                </Text>
                {content?.real_world_analogy && (
                  <Card className="mt-4 p-4 border border-border-default bg-bg-muted/40">
                    <Text className="font-semibold text-text-primary">Real-world Analogy</Text>
                    <Text className="mt-2 text-sm text-text-secondary">{content.real_world_analogy}</Text>
                  </Card>
                )}
                {content?.key_points?.length > 0 && (
                  <div className="mt-4">
                    <Text className="font-semibold text-text-primary">Key Points</Text>
                    <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                      {content.key_points.map((point, idx) => <li key={idx}>{point}</li>)}
                    </ul>
                  </div>
                )}
                {content?.common_mistakes?.length > 0 && (
                  <div className="mt-4">
                    <Text className="font-semibold text-text-primary">Common Mistakes</Text>
                    <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                      {content.common_mistakes.map((mistake, idx) => <li key={idx}>{mistake}</li>)}
                    </ul>
                  </div>
                )}
              </Card>

              {content?.sections?.length > 0 && (
                <div className="space-y-4">
                  {content.sections.map((section) => (
                    <Card key={section.id || section.order} className="p-6">
                      <Text className="font-semibold text-text-primary">{section.order}. {section.title}</Text>
                      {section.content && <Text className="mt-2 text-sm text-text-secondary">{section.content}</Text>}
                      {section.example && <Text className="mt-2 text-sm text-text-secondary italic">Example: {section.example}</Text>}
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === "examples" && (
            <div className="space-y-4">
              {content?.examples?.length > 0 ? (
                content.examples.map((example, idx) => (
                  <Card key={idx} className="p-6">
                    {typeof example === "string" ? (
                      <Text className="whitespace-pre-wrap text-text-secondary">{example}</Text>
                    ) : (
                      <div>
                        {example?.title && <Text className="font-semibold text-text-primary">{example.title}</Text>}
                        {example?.description && <Text className="mt-1 text-sm text-text-secondary">{example.description}</Text>}
                        {example?.code && (
                          <pre className="mt-2 overflow-x-auto rounded-lg bg-bg-muted p-3 text-xs text-text-secondary">
                            {example.code}
                          </pre>
                        )}
                      </div>
                    )}
                  </Card>
                ))
              ) : (
                <EmptyState title="No examples yet" description="Generate content to see examples." />
              )}
            </div>
          )}

          {activeTab === "visualization" && (
            <Card className="p-6">
              <SectionHeading title="Interactive Array Visualization" subtitle="Choose an operation and watch the array transform." />
              <Text className="mt-4 text-sm text-text-secondary">
                Select different operations (access, traversal, search, update, reverse, max, min) and enter custom values to visualize step-by-step.
              </Text>
              <div className="mt-6">
                <ArrayVisualizer values={[10, 20, 30, 40, 50]} />
              </div>
            </Card>
          )}

          {activeTab === "notes" && (
            <Card className="p-8">
              <SectionHeading title={content?.notesFull?.title || "Learning Notes"} />
              {content?.notesFull?.summary && (
                <Text className="mt-4 whitespace-pre-wrap text-text-secondary">{content.notesFull.summary}</Text>
              )}
              {content?.notesFull?.key_points?.length > 0 && (
                <div className="mt-4">
                  <Text className="font-semibold text-text-primary">Key Points</Text>
                  <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                    {content.notesFull.key_points.map((point, idx) => <li key={idx}>{point}</li>)}
                  </ul>
                </div>
              )}
              {content?.notesFull?.complexities?.length > 0 && (
                <div className="mt-4">
                  <Text className="font-semibold text-text-primary">Complexities</Text>
                  <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                    {content.notesFull.complexities.map((c, idx) => <li key={idx}>{c}</li>)}
                  </ul>
                </div>
              )}
              {content?.notesFull?.common_mistakes?.length > 0 && (
                <div className="mt-4">
                  <Text className="font-semibold text-text-primary">Common Mistakes</Text>
                  <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                    {content.notesFull.common_mistakes.map((mistake, idx) => <li key={idx}>{mistake}</li>)}
                  </ul>
                </div>
              )}
              {content?.notesFull?.interview_tips?.length > 0 && (
                <div className="mt-4">
                  <Text className="font-semibold text-text-primary">Interview Tips</Text>
                  <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                    {content.notesFull.interview_tips.map((tip, idx) => <li key={idx}>{tip}</li>)}
                  </ul>
                </div>
              )}
            </Card>
          )}

          {activeTab === "quiz" && (
            <>
              {!quizCompleted ? (
                <Card className="p-8">
                  <SectionHeading title="Quick Quiz" subtitle="Test your understanding of arrays." />
                  {quizQuestions.length > 0 ? (
                    <div className="mt-4 space-y-6">
                      {quizQuestions.map((q, idx) => (
                        <div key={q.id || idx} className="space-y-3">
                          <Text className="font-semibold text-text-primary">{idx + 1}. {q.question}</Text>
                          <div className="flex flex-wrap gap-2">
                            {q.options?.map((opt) => (
                              <Button
                                key={opt.id}
                                variant={selectedAnswers[q.id || idx] === opt.id ? "primary" : "secondary"}
                                size="sm"
                                className="w-full justify-start"
                                onClick={() => handleQuizSelect(q.id || idx, opt.id)}
                              >
                                {opt.id}) {opt.text}
                              </Button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="mt-6 flex items-center justify-between">
                        <Text className="text-sm text-text-muted">
                          {answeredCount} of {quizQuestions.length} questions answered
                        </Text>
                        <Button
                          onClick={handleQuizSubmit}
                          loading={quizSubmitting}
                          disabled={answeredCount === 0 || quizSubmitting}
                          leftIcon={<LuSend className="size-4" />}
                        >
                          Submit Quiz
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Text className="mt-4 text-text-secondary">Quiz is being prepared...</Text>
                  )}
                </Card>
              ) : (
                <Card className="p-8">
                  <SectionHeading title="Quiz Results" subtitle="Review your performance" />
                  <div className="mt-6 grid gap-6 md:grid-cols-3">
                    <div className="text-center">
                      <Text className="text-sm text-text-secondary">Score</Text>
                      <Heading level="h2" className="mt-2 text-primary-400">
                        {quizResult?.score} / {quizResult?.total}
                      </Heading>
                    </div>
                    <div className="text-center">
                      <Text className="text-sm text-text-secondary">Accuracy</Text>
                      <Heading level="h2" className="mt-2 text-primary-400">
                        {quizResult?.percentage}%
                      </Heading>
                    </div>
                    <div className="text-center">
                      <Text className="text-sm text-text-secondary">Status</Text>
                      <Heading level="h2" className={`mt-2 ${quizResult?.passed ? "text-green-400" : "text-yellow-400"}`}>
                        {quizResult?.passed ? "Passed" : "Needs Practice"}
                      </Heading>
                    </div>
                  </div>
                  <div className="mt-8">
                    <SectionHeading title="Answer Review" />
                    <div className="mt-4 space-y-4">
                      {quizQuestions.map((q, idx) => {
                        const userAnswer = selectedAnswers[q.id || idx];
                        const correct = userAnswer === q.correct_answer;
                        return (
                          <Card key={q.id || idx} className="p-4">
                            <Text className="font-medium text-text-primary">Q{idx + 1}: {q.question}</Text>
                            <div className="mt-2 space-y-1 text-sm">
                              <Text>
                                <span className="font-semibold">Your answer:</span> {userAnswer ? `${userAnswer}) ${q.options?.find((o) => o.id === userAnswer)?.text || ""}` : "Not answered"}
                                {!correct && <span className="ml-2 text-red-400">❌</span>}
                                {correct && <span className="ml-2 text-green-400">✅</span>}
                              </Text>
                              {!correct && q.correct_answer && (
                                <Text>
                                  <span className="font-semibold">Correct:</span> {q.correct_answer}) {q.options?.find((o) => o.id === q.correct_answer)?.text || ""}
                                </Text>
                              )}
                              {q.explanation && (
                                <Text className="text-text-secondary">
                                  <span className="font-semibold">Explanation:</span> {q.explanation}
                                </Text>
                              )}
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mt-6 flex gap-3">
                    <Button variant="secondary" onClick={handleRetryQuiz} leftIcon={<LuRotateCcw className="size-4" />}>
                      Retry Quiz
                    </Button>
                  </div>
                </Card>
              )}
            </>
          )}

          {activeTab === "tutor" && (
            <Card className="p-6">
              <SectionHeading title="AI Tutor — Ava" subtitle="Ask any question about arrays. Ava personalizes responses based on your profile." />
              <div className="mt-4">
                <AITutorAvatar
                  mode="chat"
                  topicId="arrays"
                  onChatMessage={handleChatMessage}
                  initialMessages={avatarMessages}
                  loading={loading}
                  placeholderText="Ask about arrays (e.g. 'Explain access complexity' or 'Use a cricket analogy')..."
                />
              </div>
            </Card>
          )}

          {activeTab === "teachback" && (
            <Card className="p-6">
              <SectionHeading title="Teach Back" subtitle="Explain arrays in your own words. Use text or voice." />
              <div className="mt-4">
                <AITutorAvatar
                  mode="teachback"
                  topicId="arrays"
                  onTeachBack={handleTeachBackSubmit}
                  loading={loading}
                  placeholderText="Type or speak your explanation of arrays..."
                />
              </div>
              {teachBackCompleted && (
                <div className="mt-6 rounded-2xl border border-border-default bg-bg-muted/40 p-4">
                  <Text className="font-semibold text-text-primary">Teach-back recorded!</Text>
                  <Text className="mt-1 text-sm text-text-secondary">
                    Your explanation has been evaluated by AI. View full results in the Results tab.
                  </Text>
                </div>
              )}
            </Card>
          )}

          {activeTab === "results" && (
            <Card className="p-8">
              <SectionHeading title="Learning Results" subtitle="Your adaptive learning assessment" />
              <div className="mt-6">
                {quizResult && (
                  <div className="mb-6 rounded-2xl border border-border-default bg-bg-muted/40 p-6">
                    <Text className="font-semibold text-text-primary">Quiz Score</Text>
                    <Text className="mt-1 text-2xl font-bold text-primary-400">
                      {quizResult.percentage}%
                    </Text>
                    <Text className="mt-1 text-sm text-text-secondary">
                      {quizResult.score} / {quizResult.total} questions correct
                    </Text>
                  </div>
                )}
                <Button
                  onClick={handleGetAdaptiveDecision}
                  loading={adaptiveLoading}
                  leftIcon={<LuRefreshCw className="size-4" />}
                  className="mb-6"
                >
                  Calculate Adaptive Decision
                </Button>
                {adaptiveDecision && (
                  <div className="rounded-2xl border border-border-default bg-bg-muted/40 p-6">
                    <Text className="font-semibold text-text-primary">Adaptive Status</Text>
                    <Heading level="h2" className="mt-2 text-2xl text-primary-400">
                      {adaptiveDecision.state}
                    </Heading>
                    <Text className="mt-2 text-sm text-text-secondary">{adaptiveDecision.reason}</Text>
                    {adaptiveDecision.state === "READY_TO_ADVANCE" && (
                      <div className="mt-4 rounded-xl bg-green-500/10 p-4">
                        <Text className="font-semibold text-green-400">🎉 Arrays Mastered!</Text>
                        <Text className="mt-1 text-sm text-text-secondary">
                          You have demonstrated good understanding of Arrays.
                          More DSA topics will be available soon.
                        </Text>
                      </div>
                    )}
                    {adaptiveDecision.state === "NEEDS_PRACTICE" && (
                      <div className="mt-4 rounded-xl bg-blue-500/10 p-4">
                        <Text className="font-semibold text-blue-400">💪 Keep Practicing</Text>
                        <Text className="mt-1 text-sm text-text-secondary">
                          You're on the right track. Review the concepts and try some more problems.
                        </Text>
                        <Button
                          size="sm"
                          className="mt-3"
                          onClick={() => navigate("/problems")}
                        >
                          Practice Problems
                        </Button>
                      </div>
                    )}
                    {adaptiveDecision.state === "STRUGGLING" && (
                      <div className="mt-4 space-y-3">
                        <Text className="text-yellow-300">📚 Let's re-explain arrays with a simpler approach.</Text>
                        <Button
                          size="sm"
                          onClick={async () => {
                            const reexplained = await arrayLearningService.generateContent();
                            setContent((prev) => ({ ...prev, ...reexplained }));
                          }}
                        >
                          Re-explain Arrays
                        </Button>
                      </div>
                    )}
                    {adaptiveDecision.state === "NO_DATA" && (
                      <div className="mt-4 rounded-xl bg-bg-muted/40 p-4">
                        <Text className="font-semibold text-text-primary">No Data Yet</Text>
                        <Text className="mt-1 text-sm text-text-secondary">
                          Complete the quiz and teach-back to get your personalized adaptive assessment.
                        </Text>
                      </div>
                    )}
                  </div>
                )}
                {!adaptiveDecision && (
                  <Text className="text-sm text-text-secondary">
                    Complete the quiz and teach-back, then click "Calculate Adaptive Decision" to see your learning assessment.
                  </Text>
                )}
              </div>
            </Card>
          )}
        </motion.div>
      </AnimatePresence>
    </PageContainer>
  );
}

export default ArrayLearningPage;