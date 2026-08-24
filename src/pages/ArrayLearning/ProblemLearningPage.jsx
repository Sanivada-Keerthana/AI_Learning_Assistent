import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { LuArrowLeft, LuLightbulb, LuSend } from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import AITutorAvatar from "../../components/aitutor/AITutorAvatar";
import { TwoSumVisualizer, KadaneVisualizer, RainWaterVisualizer } from "../../components/visualizations";

import arrayLearningService from "../../services/arrayLearningService";
import { chatWithTutor } from "../../services/aiService";

const VISUALIZER_MAP = {
  "two-sum": TwoSumVisualizer,
  "maximum-subarray": KadaneVisualizer,
  "trapping-rain-water": RainWaterVisualizer,
};

const TABS = [
  { id: "problem", label: "Problem" },
  { id: "teaching", label: "How to Solve" },
  { id: "dry-run", label: "Dry Run" },
  { id: "visualize", label: "Visualization" },
  { id: "hints", label: "Hints" },
  { id: "notes", label: "Notes" },
  { id: "code", label: "Code" },
  { id: "teachback", label: "Teach Back" },
];

function ProblemLearningPage() {
  const navigate = useNavigate();
  const { problemSlug } = useParams();
  const [activeTab, setActiveTab] = useState("problem");
  const [problem, setProblem] = useState(null);
  const [teaching, setTeaching] = useState(null);
  const [notes, setNotes] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [hints, setHints] = useState([]);
  const [currentHintLevel, setCurrentHintLevel] = useState(1);
  const [loading, setLoading] = useState(true);
  const [contentLoading, setLoadingContent] = useState(false);
  const [error, setError] = useState(null);
  const [teachBackResult, setTeachBackResult] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [problemData, teachingData, notesData, quizData] = await Promise.all([
          arrayLearningService.getProblem(problemSlug),
          arrayLearningService.getProblemTeaching(problemSlug),
          arrayLearningService.getProblemNotes(problemSlug),
          arrayLearningService.getProblemQuiz(problemSlug),
        ]);
        setProblem(problemData);
        setTeaching(teachingData);
        setNotes(notesData);
        setQuiz(quizData);
        setError(null);
      } catch (err) {
        console.error(err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [problemSlug]);

  const Visualizer = VISUALIZER_MAP[problemSlug];
  const visualizationValues = problem?.visualization_data?.values || [];
  const visualizationTarget = problem?.visualization_data?.target;

  const handleGetHint = async () => {
    try {
      setLoadingContent(true);
      const result = await arrayLearningService.getProblemHint(problemSlug, currentHintLevel);
      setHints((prev) => [...prev, result?.hint || "Hint not available."]);
      setCurrentHintLevel((prev) => prev + 1);
    } catch (err) {
      console.error(err);
      setHints((prev) => [...prev, "Unable to load hint."]);
    } finally {
      setLoadingContent(false);
    }
  };

  const handleChatMessage = async (message) => {
    try {
      const response = await chatWithTutor({
        message,
        topicId: "arrays",
        problemId: problemSlug,
      });
      return response;
    } catch (err) {
      console.error(err);
      return { reply: "I'm having trouble connecting right now. Please try again." };
    }
  };

  const handleTeachBack = async (explanation) => {
    try {
      const result = await arrayLearningService.evaluateProblemTeachBack(problemSlug, explanation);
      if (result) {
        setTeachBackResult(result);
      }
      return result;
    } catch (err) {
      console.error(err);
      return { feedback: "Unable to evaluate right now. Keep practicing!", score: 0 };
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <Loader label={`Loading ${problemSlug}...`} />
      </PageContainer>
    );
  }

  if (error || !problem) {
    return (
      <PageContainer>
        <EmptyState
          title="Problem not found"
          description="This problem is not available in the array learning path."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <Heading as="h1" level="h1" className="text-white">
            {problem.title}
          </Heading>
          <Text className="max-w-2xl text-text-secondary">
            {problem.problem_statement}
          </Text>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate("/arrays")}>
          <LuArrowLeft className="size-4" />
          Back to Arrays
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        {TABS.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "primary" : "secondary"}
            size="sm"
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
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
          {activeTab === "problem" && (
            <>
              <Card className="p-8">
                <SectionHeading title="Problem Statement" />
                <Text className="mt-4 text-text-secondary">{problem.problem_statement}</Text>
              </Card>

              {problem.constraints?.length > 0 && (
                <Card className="p-8">
                  <SectionHeading title="Constraints" />
                  <ul className="mt-4 list-disc space-y-2 pl-6 text-text-secondary">
                    {problem.constraints.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </Card>
              )}

              {problem.examples?.length > 0 && (
                <Card className="p-8">
                  <SectionHeading title="Examples" />
                  {problem.examples.map((ex, i) => (
                    <div key={i} className="mt-4 space-y-2">
                      <Text><strong>Input:</strong> {ex.input}</Text>
                      <Text><strong>Output:</strong> {ex.output}</Text>
                      {ex.explanation && <Text className="text-text-secondary"><strong>Explanation:</strong> {ex.explanation}</Text>}
                    </div>
                  ))}
                </Card>
              )}

              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <LuLightbulb className="size-5 text-yellow-400" />
                  <Heading as="h3" level="h4">Quick Hint</Heading>
                </div>
                <Text className="mt-2 text-text-secondary">{problem.hints?.[0] || "Focus on the core invariant and edge cases."}</Text>
              </Card>
            </>
          )}

          {activeTab === "teaching" && (
            <div className="space-y-6">
              <Card className="p-8">
                <SectionHeading title="Personalized Teaching" subtitle="Based on your learning profile" />
                <div className="mt-4 space-y-6 text-text-secondary">
                  {teaching?.problem_understanding && (
                    <div>
                      <Text className="font-semibold text-text-primary">Problem Understanding</Text>
                      <Text className="mt-1">{teaching.problem_understanding}</Text>
                    </div>
                  )}
                  {teaching?.brute_force && (
                    <div>
                      <Text className="font-semibold text-text-primary">Brute Force Approach</Text>
                      <Text className="mt-1">{teaching.brute_force}</Text>
                      {teaching?.brute_force_complexity && <Text className="mt-1 text-sm">Complexity: {teaching.brute_force_complexity}</Text>}
                    </div>
                  )}
                  {teaching?.optimal_approach && (
                    <div>
                      <Text className="font-semibold text-text-primary">Optimal Approach</Text>
                      <Text className="mt-1">{teaching.optimal_approach}</Text>
                    </div>
                  )}
                  {teaching?.algorithm && (
                    <div>
                      <Text className="font-semibold text-text-primary">Algorithm Walkthrough</Text>
                      <Text className="mt-1 whitespace-pre-wrap">{teaching.algorithm}</Text>
                    </div>
                  )}
                  {teaching?.pattern_recognition && (
                    <div>
                      <Text className="font-semibold text-text-primary">Pattern Recognition</Text>
                      <Text className="mt-1">{teaching.pattern_recognition}</Text>
                    </div>
                  )}
                  <div>
                    <Text className="font-semibold text-text-primary">Time Complexity</Text>
                    <Text className="mt-1">{teaching?.time_complexity || problem?.time_complexity}</Text>
                  </div>
                  <div>
                    <Text className="font-semibold text-text-primary">Space Complexity</Text>
                    <Text className="mt-1">{teaching?.space_complexity || problem?.space_complexity}</Text>
                  </div>
                  {teaching?.common_mistakes?.length > 0 && (
                    <div>
                      <Text className="font-semibold text-text-primary">Common Mistakes</Text>
                      <ul className="mt-2 list-disc space-y-1 pl-6">
                        {teaching.common_mistakes.map((m, i) => <li key={i}>{m}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </Card>

              <Card className="p-6">
                <SectionHeading title="AI Tutor" subtitle="Ask questions about this problem" />
                <div className="mt-4">
                  <AITutorAvatar
                    mode="chat"
                    topicId="arrays"
                    onChatMessage={handleChatMessage}
                    loading={false}
                    placeholderText={`Ask about ${problem?.title || "this problem"}...`}
                  />
                </div>
              </Card>
            </div>
          )}

          {activeTab === "dry-run" && (
            <Card className="p-8">
              <SectionHeading title="Step-by-Step Dry Run" subtitle="Following the algorithm with the example input" />
              {problem?.dry_run?.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {problem.dry_run.map((step, idx) => (
                    <div key={idx} className="rounded-xl border border-border-default bg-bg-muted/60 p-3">
                      <Text className="text-sm text-text-secondary">{idx + 1}. {step}</Text>
                    </div>
                  ))}
                </div>
              ) : (
                <Text className="mt-4 text-text-secondary">No dry run available.</Text>
              )}
            </Card>
          )}

          {activeTab === "visualize" && (
            <div className="space-y-6">
              <Card className="p-8">
                <SectionHeading title="Step-by-Step Visualization" subtitle="Interactive walkthrough of the algorithm" />
                <Text className="mt-4 text-sm text-text-secondary">
                  Use custom input to experiment with different values. The visualization follows the deterministic algorithm steps from the backend.
                </Text>
              </Card>

              {Visualizer ? (
                <Card className="p-6">
                  <Visualizer
                    values={visualizationValues}
                    target={visualizationTarget}
                  />
                </Card>
              ) : (
                <EmptyState title="Visualization not available" description="No visualizer is configured for this problem." />
              )}
            </div>
          )}

          {activeTab === "hints" && (
            <Card className="p-8">
              <SectionHeading title="Progressive Hints" subtitle="Click to reveal hints one at a time" />
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={handleGetHint}
                loading={contentLoading}
                leftIcon={<LuLightbulb className="size-4" />}
              >
                {currentHintLevel === 1 ? "Show First Hint" : `Show Hint ${currentHintLevel}`}
              </Button>

              {hints.length > 0 ? (
                <div className="mt-6 space-y-4">
                  {hints.map((hint, idx) => (
                    <div key={idx} className="rounded-xl border border-border-default bg-bg-muted/60 p-4">
                      <Text className="font-semibold text-text-primary">Hint {idx + 1}</Text>
                      <Text className="mt-2 text-sm text-text-secondary">{hint}</Text>
                    </div>
                  ))}
                </div>
              ) : (
                <Text className="mt-4 text-text-secondary">No hints revealed yet.</Text>
              )}
            </Card>
          )}

          {activeTab === "notes" && (
            <Card className="p-8">
              <SectionHeading title="Problem Notes" subtitle="Personalized notes based on your learning style" />
              {notes?.summary && <Text className="mt-4 whitespace-pre-wrap text-text-secondary">{notes.summary}</Text>}
              {notes?.key_points?.length > 0 && (
                <div className="mt-4">
                  <Text className="font-semibold text-text-primary">Key Points</Text>
                  <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                    {notes.key_points.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              )}
              {notes?.algorithm_steps?.length > 0 && (
                <div className="mt-4">
                  <Text className="font-semibold text-text-primary">Algorithm Steps</Text>
                  <ol className="mt-2 list-decimal space-y-1 pl-6 text-text-secondary">
                    {notes.algorithm_steps.map((s, i) => <li key={i}>{s}</li>)}
                  </ol>
                </div>
              )}
              {notes?.complexity && <Text className="mt-4 text-sm text-text-secondary">Complexity: {notes.complexity}</Text>}
              {notes?.common_mistakes?.length > 0 && (
                <div className="mt-4">
                  <Text className="font-semibold text-text-primary">Common Mistakes</Text>
                  <ul className="mt-2 list-disc space-y-1 pl-6 text-text-secondary">
                    {notes.common_mistakes.map((m, i) => <li key={i}>{m}</li>)}
                  </ul>
                </div>
              )}
              {notes?.quick_recall && <Text className="mt-4 text-sm text-text-secondary italic">Quick recall: {notes.quick_recall}</Text>}
            </Card>
          )}

          {activeTab === "code" && (
            <div className="space-y-6">
              <Card className="p-8">
                <SectionHeading title="Solution Code" subtitle="Working implementations in multiple languages" />
                {problem?.solutions?.length > 0 ? (
                  <div className="mt-4 space-y-6">
                    {problem.solutions.map((sol) => (
                      <div key={sol.language}>
                        <Text className="font-semibold text-text-primary">{sol.language}</Text>
                        <pre className="mt-2 overflow-x-auto rounded-xl bg-bg-muted p-4 text-sm text-text-secondary">
                          {sol.code}
                        </pre>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Text className="mt-4 text-text-secondary">No solutions available.</Text>
                )}
              </Card>
            </div>
          )}

          {activeTab === "teachback" && (
            <Card className="p-6">
              <SectionHeading title="Teach Back" subtitle={`Explain your solution to ${problem?.title || "this problem"}`} />
              <Text className="mt-2 text-sm text-text-secondary">
                Explain the algorithm, your approach, and key insights in your own words. Use text or voice.
              </Text>
              <div className="mt-4">
                <AITutorAvatar
                  mode="teachback"
                  topicId="arrays"
                  onTeachBack={handleTeachBack}
                  loading={false}
                  placeholderText="Type or speak your explanation..."
                />
              </div>
              {teachBackResult && (
                <div className="mt-6 rounded-2xl border border-border-default bg-bg-muted/40 p-4">
                  <div className="flex items-center gap-3">
                    <Text className="font-semibold text-text-primary">AI Evaluation</Text>
                    <Heading level="h3" className="text-primary-400">Score: {teachBackResult.score}/100</Heading>
                  </div>
                  {teachBackResult.feedback && <Text className="mt-2 text-sm text-text-secondary">{teachBackResult.feedback}</Text>}
                  {teachBackResult.missing_concepts?.length > 0 && (
                    <div className="mt-2">
                      <Text className="text-xs text-text-secondary">Missing: {teachBackResult.missing_concepts.join(", ")}</Text>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => navigate("/arrays")}>
          Back to Arrays
        </Button>
        {activeTab === "teachback" && (
          <Button
            onClick={() => navigate("/arrays")}
            rightIcon={<LuArrowLeft className="size-4" />}
          >
            Finish Problem
          </Button>
        )}
      </div>
    </PageContainer>
  );
}

export default ProblemLearningPage;