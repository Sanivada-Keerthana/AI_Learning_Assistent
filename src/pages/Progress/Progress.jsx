import { useNavigate } from "react-router-dom";
import { LuTrendingUp, LuClock3, LuSparkles } from "react-icons/lu";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";

import PageContainer from "../../components/layout/PageContainer";
import { Card } from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import ProgressBar from "../../components/ui/ProgressBar";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import { useProgress } from "../../hooks/useProgress";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function Progress() {
  const navigate = useNavigate();
  const { progress, loading } = useProgress();

  if (loading || !progress) return <PageContainer><Loader label="Loading progress" /></PageContainer>;

  const chartData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [{ label: "Practice minutes", data: progress.weeklyActivity, backgroundColor: "rgba(139, 92, 246, 0.75)" }],
  };

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">Your progress</Heading>
        <Text className="max-w-2xl text-text-secondary">Track your learning streak, completion rate, and the progress you’re making toward your goals.</Text>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuTrendingUp className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Overall progress</Heading></div>
          <div className="mt-6 space-y-4">
            <ProgressBar label="Course completion" value={progress.overallProgress} />
            <ProgressBar label="Problems solved" value={progress.problemsSolved} />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuClock3 className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Weekly streak</Heading></div>
          <Text className="mt-6 text-text-secondary">You have practiced every day for {progress.streak} days. Keep your streak going to build habit strength.</Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuSparkles className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Milestones</Heading></div>
          <ul className="mt-6 space-y-3 text-text-secondary">
            {progress.milestones.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Card>
      </div>

      <div className="rounded-3xl border border-border-default bg-bg-elevated/80 p-6">
        <SectionHeading title="Weekly activity" subtitle="Review your recent practice and improvement." />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <Text className="text-text-muted">This week</Text>
            <Heading as="h3" level="h3" className="mt-2 text-white">{progress.topicsCompleted} topics completed</Heading>
          </div>
          <div className="flex flex-col gap-3 rounded-3xl bg-bg-base/70 p-4">
            <div className="flex items-center justify-between text-sm text-text-muted"><span>Focus time</span><span>{progress.focusTime}</span></div>
            <div className="flex items-center justify-between text-sm text-text-muted"><span>Accuracy</span><span>{progress.accuracy}%</span></div>
          </div>
        </div>
        <div className="mt-8 h-72">
          <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" className="rounded-full border border-primary-500/40 px-6 py-2 text-primary-200 transition hover:bg-primary-500/10" onClick={() => navigate("/dashboard")}>Back to dashboard</button>
      </div>
    </PageContainer>
  );
}

export default Progress;
