import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuActivity, LuBookOpen, LuSparkles, LuListChecks } from "react-icons/lu";
import { motion } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import { getDashboard } from "../../services/dashboardService";

const icons = {
  "Active streak": <LuSparkles className="size-5 text-primary-400" />,
  "Problems solved": <LuActivity className="size-5 text-primary-400" />,
  "Topics mastered": <LuBookOpen className="size-5 text-primary-400" />,
  "Next challenge": <LuListChecks className="size-5 text-primary-400" />,
};

function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    getDashboard().then(setDashboard);
  }, []);

  const loading = !dashboard;

  const overviewCards = useMemo(() => {
    if (!dashboard) return [];

    return dashboard.overviewCards.map((card) => ({
      ...card,
      icon: icons[card.title],
    }));
  }, [dashboard]);

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Loading dashboard" />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <Heading as="h1" level="h1" className="text-white">
            Welcome back, learner!
          </Heading>
          <Text className="max-w-2xl text-text-secondary">
            Explore curated topics, review recent problems, and continue your AI-powered DSA journey with confidence.
          </Text>
        </div>

        <Button size="lg" onClick={() => navigate("/topics")}>
          Explore Topics
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((card) => (
          <motion.div
            key={card.title}
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="min-h-[140px] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-primary-200">
                    {card.title}
                  </p>
                  <Heading as="h2" level="h2" className="mt-3 text-3xl text-white">
                    {card.value}
                  </Heading>
                </div>

                <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">
                  {card.icon}
                </div>
              </div>

              <Text className="mt-4 text-text-muted">
                {card.description}
              </Text>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <SectionHeading
            title="Continue learning"
            subtitle="Pick up where you left off and jump into the next lesson."
          />

          <div className="mt-6 space-y-3">
            <Text className="text-text-secondary">
              {dashboard.continueLearning.title}
            </Text>

            <div className="rounded-3xl border border-border-default bg-bg-base/70 p-4">
              <Text className="text-sm text-text-muted">
                Next checkpoint
              </Text>

              <Heading as="h3" level="h3" className="mt-2 text-white">
                {dashboard.continueLearning.summary}
              </Heading>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionHeading
            title="Recent activity"
            subtitle="See your latest progress and revisit recent topics."
          />

          <ul className="mt-6 space-y-4 text-sm text-text-muted">
            {dashboard.recentActivity.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <SectionHeading
            title="Quick actions"
            subtitle="Jump directly to the pages you use most often."
          />

          <div className="mt-6 grid gap-3">
            <Button variant="secondary" onClick={() => navigate("/problems")}>
              View problems
            </Button>

            <Button variant="secondary" onClick={() => navigate("/notes")}>
              Read notes
            </Button>

            <Button variant="secondary" onClick={() => navigate("/progress")}>
              Check progress
            </Button>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}

export default Dashboard;