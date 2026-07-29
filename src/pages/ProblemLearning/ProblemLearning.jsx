import { useEffect, useState } from "react";
import { LuClipboardList, LuBookOpen, LuSparkles } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import { useAppContext } from "../../context/AppContext";
import { getProblemById } from "../../services/problemService";

const tabs = [
  { id: "problem", label: "Problem" },
  { id: "approach", label: "Approach" },
  { id: "dry-run", label: "Dry Run" },
];

function ProblemLearning() {
  const [activeTab, setActiveTab] = useState("problem");
  const navigate = useNavigate();
  const { selectedProblem } = useAppContext();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getProblemById(selectedProblem);
        if (mounted) setProblem(data);
      } catch {
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [selectedProblem]);

  if (loading) return <PageContainer><Loader label="Loading problem walk-through" /></PageContainer>;
  if (error || !problem) return <PageContainer><EmptyState title="Problem unavailable" description="Please choose another problem from the list." /></PageContainer>;

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">{problem.title}</Heading>
        <Text className="max-w-2xl text-text-secondary">{problem.description}</Text>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-3">
          {tabs.map((tab) => (
            <Button key={tab.id} variant={activeTab === tab.id ? "primary" : "secondary"} onClick={() => setActiveTab(tab.id)}>{tab.label}</Button>
          ))}
        </div>

        <div className="mt-8 space-y-6">
          {activeTab === "problem" && (
            <div>
              <SectionHeading title="Problem statement" />
              <Text className="mt-4 text-text-secondary">{problem.description}</Text>
              <div className="mt-4 rounded-3xl border border-border-default bg-bg-elevated/60 p-5">
                <Text className="text-sm font-medium text-primary-200">Example</Text>
                <Text className="mt-2 text-text-secondary">{problem.source}</Text>
              </div>
            </div>
          )}

          {activeTab === "approach" && (
            <div>
              <SectionHeading title="Approach" />
              <ol className="mt-4 space-y-3 text-text-secondary">
                {problem.thinkingProcess.map((step, index) => <li key={step}>{`${index + 1}. ${step}`}</li>)}
              </ol>
              <div className="mt-6 rounded-3xl border border-border-default bg-bg-elevated/60 p-5">
                <Text className="text-sm font-medium text-primary-200">Optimal solution</Text>
                <Text className="mt-2 text-text-secondary">{problem.optimalSolution}</Text>
              </div>
            </div>
          )}

          {activeTab === "dry-run" && (
            <div>
              <SectionHeading title="Dry run" />
              <div className="mt-4 space-y-3 rounded-3xl border border-border-default bg-bg-elevated/60 p-5 text-text-secondary">
                {problem.dryRun.map((step) => <p key={step}>{step}</p>)}
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuClipboardList className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Practice</Heading></div>
          <Text className="mt-4 text-text-secondary">Use the concept in similar challenges and strengthen your understanding.</Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuBookOpen className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Resources</Heading></div>
          <Text className="mt-4 text-text-secondary">Review notes, examples, and common mistakes for this problem.</Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuSparkles className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Next step</Heading></div>
          <Text className="mt-4 text-text-secondary">Continue to the quiz or try a new problem on the same topic.</Text>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => navigate("/notes")}>Open notes</Button>
        <Button onClick={() => navigate("/quiz")}>Start quiz</Button>
      </div>
    </PageContainer>
  );
}

export default ProblemLearning;
