import { useNavigate } from "react-router-dom";
import {
  LuTrendingUp,
  LuClock3,
  LuSparkles,
} from "react-icons/lu";

import {
  Bar
} from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import PageContainer from "../../components/layout/PageContainer";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import ProgressBar from "../../components/ui/ProgressBar";
import SectionHeading from "../../components/ui/SectionHeading";
import {
  Heading,
  Text,
} from "../../components/ui/Typography";

import useProgress from "../../hooks/useProgress";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function Progress() {

  const navigate = useNavigate();

  const {
    progress,
    loading,
    error,
  } = useProgress();

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Loading Progress..." />
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <EmptyState
          title="Unable to load progress"
          description="Please try again later."
        />
      </PageContainer>
    );
  }

  if (!progress) {
    return (
      <PageContainer>
        <EmptyState
          title="No Progress Found"
          description="Start learning to see your progress."
        />
      </PageContainer>
    );
  }

  const chartData = {
    labels:
      progress.weeklyProgress?.map(
        (item) => item.day
      ) || [],

    datasets: [
      {
        label: "Problems Solved",

        data:
          progress.weeklyProgress?.map(
            (item) => item.value
          ) || [],

        backgroundColor:
          "rgba(139,92,246,0.75)",
      },
    ],
  };

  return (
    <PageContainer className="space-y-10 pb-12">

      <div className="space-y-3">

        <Heading
          as="h1"
          level="h1"
        >
          Your Progress
        </Heading>

        <Text className="max-w-2xl text-text-secondary">
          Track your learning journey,
          weekly activity and milestones.
        </Text>

      </div>

      <div className="grid gap-6 lg:grid-cols-3">

        <Card className="p-6">

          <div className="flex items-center gap-3 text-primary-300">

            <LuTrendingUp className="size-5" />

            <Heading
              as="h3"
              level="h4"
            >
              Overall Progress
            </Heading>

          </div>

          <div className="mt-6 space-y-4">

            <ProgressBar
              label="Course Completion"
              value={
                progress.completedTopics ??
                0
              }
            />

            <ProgressBar
              label="Problems Solved"
              value={
                progress.problemsSolved ??
                0
              }
            />

          </div>

        </Card>

        <Card className="p-6">

          <div className="flex items-center gap-3 text-primary-300">

            <LuClock3 className="size-5" />

            <Heading
              as="h3"
              level="h4"
            >
              Learning Streak
            </Heading>

          </div>

          <Text className="mt-6 text-text-secondary">

            You have maintained a

            {" "}

            <strong>

              {progress.learningStreak}

            </strong>

            {" "}

            day learning streak.

          </Text>

        </Card>

        <Card className="p-6">

          <div className="flex items-center gap-3 text-primary-300">

            <LuSparkles className="size-5" />

            <Heading
              as="h3"
              level="h4"
            >
              Recommendations
            </Heading>

          </div>

          <ul className="mt-6 space-y-3 text-text-secondary">

            {progress.recommendations?.map(
              (item) => (
                <li key={item}>
                  {item}
                </li>
              )
            )}

          </ul>

        </Card>

      </div>

      <Card className="p-6">

        <SectionHeading
          title="Weekly Progress"
          subtitle="Your learning activity this week."
        />

        <div className="mt-6 grid gap-4 md:grid-cols-2">

          <div>

            <Text className="text-text-muted">

              Completed Topics

            </Text>

            <Heading
              as="h3"
              level="h3"
              className="mt-2"
            >

              {progress.completedTopics}

            </Heading>

          </div>

          <div className="rounded-3xl bg-bg-base/70 p-4 space-y-3">

            <div className="flex justify-between">

              <span>Accuracy</span>

              <span>

                {progress.accuracy}%

              </span>

            </div>

            <div className="flex justify-between">

              <span>Problems Solved</span>

              <span>

                {progress.problemsSolved}

              </span>

            </div>

          </div>

        </div>

        <div className="mt-8 h-72">

          <Bar
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false,
                },
              },
            }}
          />

        </div>

      </Card>

      <div>

        <button
          type="button"
          onClick={() =>
            navigate("/dashboard")
          }
          className="rounded-full border border-primary-500/40 px-6 py-2 text-primary-300 hover:bg-primary-500/10"
        >

          Back to Dashboard

        </button>

      </div>

    </PageContainer>
  );
}

export default Progress;