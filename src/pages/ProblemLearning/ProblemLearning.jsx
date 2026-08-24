import { useEffect, useMemo, useState } from "react";
import {
  LuBookOpen,
  LuClipboardList,
  LuCopy,
  LuSparkles,
} from "react-icons/lu";
import { useNavigate, useParams } from "react-router-dom";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import BookmarkButton from "../../components/ui/BookmarkButton";
import useBookmarks from "../../hooks/useBookmarks";
import useAI from "../../hooks/useAI";
import { getProblemById } from "../../services/problemService";
import { buildBinarySearchSteps, buildTwoPointerSteps, buildSlidingWindowSteps, buildArraySteps } from "../../components/visualizations/core/stepGenerators";
import { ArrayVisualizer, BinarySearchVisualizer, SlidingWindowVisualizer, TwoPointerVisualizer } from "../../components/visualizations";

const tabs = [
  { id: "problem", label: "Problem" },
  { id: "thinking", label: "How to Think" },
  { id: "approach", label: "Algorithm" },
  { id: "dry-run", label: "Dry Run" },
  { id: "solutions", label: "Code" },
  { id: "complexity", label: "Complexity" },
];

function ProblemLearning() {
  const navigate = useNavigate();
  const { problemId } = useParams();

  const [activeTab, setActiveTab] = useState("problem");
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState("Python");

  const { bookmarks, bookmarkItem, unbookmarkItem } = useBookmarks();
  const { explainProblemRequest, generateCodeRequest, loading: aiLoading } = useAI();

  const [aiMentor, setAiMentor] = useState(null);
  const [aiCode, setAiCode] = useState(null);
  const [aiError, setAiError] = useState(null);

  const copyCode = async () => {
    if (!selectedSolution?.code) return;
    const nav = navigator || window.navigator;
    await nav.clipboard.writeText(selectedSolution.code);
  };

  const visualizationType = problem?.visualization_data?.type || "array";
  const visualizationValues = problem?.visualization_data?.values || [];
  const visualizationTarget = problem?.visualization_data?.target;

  const dryRunSteps = useMemo(() => {
    if (!visualizationValues.length) return problem?.dry_run?.map((step, index) => ({ step: index + 1, message: step })) || [];
    switch (visualizationType) {
      case "binary_search":
        return buildBinarySearchSteps(visualizationValues, Number(visualizationTarget)).map((step, index) => ({ ...step, step: index + 1 }));
      case "two_pointer":
        return buildTwoPointerSteps(visualizationValues, Number(visualizationTarget)).map((step, index) => ({ ...step, step: index + 1 }));
      case "sliding_window":
        return buildSlidingWindowSteps(visualizationValues, Number(visualizationTarget)).map((step, index) => ({ ...step, step: index + 1 }));
      case "array":
      default:
        return buildArraySteps(visualizationValues).map((step, index) => ({ ...step, step: index + 1 }));
    }
  }, [problem, visualizationType, visualizationValues, visualizationTarget]);

  const renderVisualization = () => {
    if (!visualizationValues.length) return null;
    const values = visualizationValues;
    const target = visualizationTarget;

    switch (visualizationType) {
      case "binary_search":
        return <BinarySearchVisualizer values={values} target={target} />;
      case "two_pointer":
        return <TwoPointerVisualizer values={values} target={target} />;
      case "sliding_window":
        return <SlidingWindowVisualizer values={values} target={target} />;
      case "array":
      default:
        return <ArrayVisualizer values={values} />;
    }
  };

  const problemBookmark = bookmarks.find(
    (bookmark) =>
      bookmark.item_type === "problem" &&
      bookmark.item_id === problemId
  );

  const selectedSolution = useMemo(() => {
    return problem?.solutions?.find((solution) => solution.language === language) || problem?.solutions?.[0];
  }, [language, problem]);

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        setLoading(true);

        const data = await getProblemById(problemId);

        setProblem(data);
        setError(null);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId]);

  const handleAskAiMentor = async () => {
    setAiError(null);
    const data = await explainProblemRequest(problemId);
    if (data) {
      setAiMentor(data);
      setActiveTab("thinking");
    } else {
      setAiError("AI mentor is temporarily unavailable. Please use the stored problem explanation below.");
    }
  };

  const handleGenerateCode = async () => {
    setAiError(null);
    const data = await generateCodeRequest({ problemId, language, approach: "optimal" });
    if (data) {
      setAiCode(data);
      setActiveTab("solutions");
    } else {
      setAiError("AI code generation is temporarily unavailable. Please use the stored solution below.");
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Loading Problem..." />
      </PageContainer>
    );
  }

  if (error || !problem) {
    return (
      <PageContainer>
        <EmptyState
          title="Problem not found"
          description="Please go back and choose another problem."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">
          {problem.title}
        </Heading>

        <Text className="max-w-2xl text-text-secondary">
          {problem.problem_statement}
        </Text>
      </div>

      <BookmarkButton
        bookmarked={!!problemBookmark}
        onClick={async () => {
          if (problemBookmark) {
            await unbookmarkItem(problemBookmark._id);
          } else {
            await bookmarkItem("problem", problemId);
          }
        }}
      />

      <Card className="p-6">
        <div className="flex flex-wrap gap-3">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={
                activeTab === tab.id ? "primary" : "secondary"
              }
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="mt-8">

          {activeTab === "problem" && (
            <div className="space-y-6">

              <SectionHeading
                title="Problem Statement"
              />

              <Text className="text-text-secondary">
                {problem.problem_statement}
              </Text>

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="p-4">
                  <Text className="font-semibold text-text-primary">What is being asked?</Text>
                  <Text className="mt-2 text-sm text-text-secondary">{problem.thinking_process}</Text>
                </Card>
                <Card className="p-4">
                  <Text className="font-semibold text-text-primary">Important information</Text>
                  <Text className="mt-2 text-sm text-text-secondary">{problem.hints?.[0] || "Focus on the core invariant and edge cases."}</Text>
                </Card>
              </div>

              {problem.constraints?.length > 0 && (
                <>
                  <SectionHeading title="Constraints" />
                  <ul className="mt-4 list-disc space-y-2 pl-6 text-text-secondary">
                    {problem.constraints.map((constraint, index) => <li key={index}>{constraint}</li>)}
                  </ul>
                </>
              )}

              {problem.examples?.length > 0 && (
                <>
                  <SectionHeading
                    title="Examples"
                  />

                  {problem.examples.map((example, index) => (
                    <Card
                      key={index}
                      className="mt-4 p-5"
                    >
                      <Text>
                        <strong>Input:</strong>{" "}
                        {example.input}
                      </Text>

                      <Text className="mt-2">
                        <strong>Output:</strong>{" "}
                        {example.output}
                      </Text>

                      {example.explanation && (
                        <Text className="mt-2 text-text-secondary">
                          <strong>Explanation:</strong>{" "}
                          {example.explanation}
                        </Text>
                      )}
                    </Card>
                  ))}
                </>
              )}

            </div>
          )}

          {activeTab === "thinking" && (
            <div className="space-y-6">
              {aiMentor ? (
                <>
                  <SectionHeading title="AI Mentor" subtitle="Personalized thinking process" />
                  <div className="space-y-4 text-text-secondary">
                    <div><Text className="font-semibold text-text-primary">Problem Understanding</Text><Text className="mt-1">{aiMentor.problem_understanding}</Text></div>
                    <div><Text className="font-semibold text-text-primary">What is Given</Text><Text className="mt-1">{aiMentor.what_is_given}</Text></div>
                    <div><Text className="font-semibold text-text-primary">What is Required</Text><Text className="mt-1">{aiMentor.what_is_required}</Text></div>
                    <div><Text className="font-semibold text-text-primary">Constraints Analysis</Text><Text className="mt-1">{aiMentor.constraints_analysis}</Text></div>
                    <div><Text className="font-semibold text-text-primary">Thinking Process</Text><Text className="mt-1 whitespace-pre-wrap">{aiMentor.thinking_process}</Text></div>
                    <div><Text className="font-semibold text-text-primary">Pattern Recognition</Text><Text className="mt-1">{aiMentor.pattern_recognition}</Text></div>
                    <div><Text className="font-semibold text-text-primary">Brute Force</Text><Text className="mt-1">{aiMentor.brute_force}</Text></div>
                    <div><Text className="font-semibold text-text-primary">Why Brute Force Is Not Ideal</Text><Text className="mt-1">{aiMentor.why_brute_force_is_not_ideal}</Text></div>
                  </div>
                </>
              ) : (
                <>
                  <SectionHeading title="How to think" />
                  <Text className="text-text-secondary">{problem.thinking_process}</Text>
                  <SectionHeading title="Pattern recognition" />
                  <Text className="text-text-secondary">{problem.hints?.join(" ") || "Look for the repeated state or invariant that makes the problem tractable."}</Text>
                  <SectionHeading title="Brute Force" />
                  <Text className="text-text-secondary">{problem.brute_force}</Text>
                  <SectionHeading title="Why Brute Force Fails" />
                  <Text className="text-text-secondary">{problem.optimal_approach}</Text>
                </>
              )}
            </div>
          )}

          {activeTab === "approach" && (
            <div>
              <SectionHeading title="Optimal Approach" />
              <Text className="mt-4 text-text-secondary">{problem.optimal_approach}</Text>
              <SectionHeading title="Algorithm" className="mt-8" />
              <Text className="mt-4 text-text-secondary whitespace-pre-wrap">{problem.algorithm}</Text>
            </div>
          )}

          {activeTab === "dry-run" && (
            <div className="space-y-6">
              <SectionHeading title="Dry Run" />
              <Text className="text-text-secondary">Follow the algorithm state step by step.</Text>
              <div className="space-y-4">
                {dryRunSteps.map((step, index) => (
                  <Card key={index} className="p-4">
                    <Text><strong>Step {step.step || index + 1}:</strong> {step.message || JSON.stringify(step)}</Text>
                  </Card>
                ))}
              </div>
              {renderVisualization()}
            </div>
          )}

          {activeTab === "solutions" && (
            <div className="space-y-6">
              <SectionHeading title="Code" />
              {aiCode && (
                <Card className="p-5">
                  <Text className="font-semibold text-text-primary">AI Generated Code ({language})</Text>
                  <pre className="mt-3 overflow-x-auto rounded-2xl bg-bg-muted p-4 text-sm text-text-secondary">{aiCode.code}</pre>
                  <Text className="mt-3 text-sm text-text-secondary">{aiCode.explanation}</Text>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-text-secondary">
                    <Text>Time: {aiCode.time_complexity}</Text>
                    <Text>Space: {aiCode.space_complexity}</Text>
                  </div>
                </Card>
              )}
              <div className="flex flex-wrap items-center gap-2">
                {problem?.solutions?.map((solution) => (
                  <Button key={solution.language} variant={language === solution.language ? "primary" : "secondary"} size="sm" onClick={() => setLanguage(solution.language)}>{solution.language}</Button>
                ))}
                <Button variant="secondary" size="sm" onClick={handleGenerateCode} loading={aiLoading}>
                  Generate AI Code
                </Button>
              </div>
              <Card className="p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Text className="font-semibold text-text-primary">{selectedSolution?.language || "Solution"}</Text>
                  <Button variant="secondary" size="sm" onClick={copyCode} leftIcon={<LuCopy className="size-4" />}>Copy</Button>
                </div>
                <pre className="overflow-x-auto rounded-2xl bg-bg-muted p-4 text-sm text-text-secondary">{selectedSolution?.code}</pre>
              </Card>
            </div>
          )}

          {activeTab === "complexity" && (
            <div>
              <SectionHeading title="Complexity Analysis" />
              <Card className="mt-5 p-5">
                <Text><strong>Time Complexity:</strong> {problem.time_complexity || problem.algorithm}</Text>
                <Text className="mt-3"><strong>Space Complexity:</strong> {problem.space_complexity || "O(1)"}</Text>
              </Card>
              <SectionHeading title="Common Mistakes" className="mt-8" />
              <ul className="mt-4 list-disc space-y-2 pl-6 text-text-secondary">
                {problem.common_mistakes?.map((mistake, index) => <li key={index}>{mistake}</li>)}
              </ul>
              <SectionHeading title="Interview Tips" className="mt-8" />
              <ul className="mt-4 list-disc space-y-2 pl-6 text-text-secondary">
                {problem.interview_tips?.map((tip, index) => <li key={index}>{tip}</li>)}
              </ul>
            </div>
          )}

        </div>
      </Card>

      {aiError && (
        <Card className="p-6 border-yellow-500/40 bg-yellow-500/5">
          <Text className="text-sm text-yellow-300">{aiError}</Text>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <LuClipboardList className="size-5 text-primary-400" />

            <Heading
              as="h3"
              level="h4"
            >
              Practice
            </Heading>
          </div>

          <Text className="mt-4 text-text-secondary">
            Solve similar problems to strengthen your
            understanding.
          </Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <LuBookOpen className="size-5 text-primary-400" />

            <Heading
              as="h3"
              level="h4"
            >
              Resources
            </Heading>
          </div>

          <Text className="mt-4 text-text-secondary">
            Review notes, visualizations and important
            concepts.
          </Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <LuSparkles className="size-5 text-primary-400" />

            <Heading
              as="h3"
              level="h4"
            >
              Next Step
            </Heading>
          </div>

          <Text className="mt-4 text-text-secondary">
            Continue with the quiz after understanding
            the solution.
          </Text>
        </Card>

      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() => navigate("/notes")}
        >
          Open Notes
        </Button>

        <Button onClick={() => navigate(`/quiz/${problem.topic_id}`)}>
          Start Quiz
        </Button>

        <Button
          variant="secondary"
          onClick={handleAskAiMentor}
          loading={aiLoading}
          leftIcon={<LuSparkles className="size-4" />}
        >
          {aiMentor ? "Refresh AI Mentor" : "Ask AI Mentor"}
        </Button>
      </div>
    </PageContainer>
  );
}

export default ProblemLearning;
