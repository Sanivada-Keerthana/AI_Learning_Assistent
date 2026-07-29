import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LuListChecks } from "react-icons/lu";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import { Heading, Text } from "../../components/ui/Typography";
import { useAppContext } from "../../context/AppContext";
import { useEffect, useState } from "react";
import { getProblems } from "../../services/problemService";

function ProblemList() {
  const navigate = useNavigate();
  const { setSelectedProblem } = useAppContext();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getProblems();
        if (mounted) setProblems(data);
      } catch {
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, []);

  const handleOpen = (problemId) => {
    setSelectedProblem(problemId);
    navigate("/problem-learning");
  };

  if (loading) return <PageContainer><Loader label="Loading problems" /></PageContainer>;
  if (error) return <PageContainer><EmptyState title="Unable to load problems" description="Please try again shortly." /></PageContainer>;

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">Related problems</Heading>
        <Text className="max-w-2xl text-text-secondary">Browse practice problems linked to the topic and open a challenge to solve step by step.</Text>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {problems.map((problem) => (
          <motion.div key={problem.id} whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-primary-300"><LuListChecks className="size-4" aria-hidden="true" />{problem.difficulty}</div>
                  <Heading as="h2" level="h3" className="text-white">{problem.title}</Heading>
                  <Text className="mt-2 text-text-muted">{problem.source}</Text>
                </div>
                <Button variant="ghost" onClick={() => handleOpen(problem.id)}>Open</Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </PageContainer>
  );
}

export default ProblemList;
