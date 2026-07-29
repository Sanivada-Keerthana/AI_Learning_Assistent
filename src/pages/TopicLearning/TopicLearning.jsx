import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuArrowRight } from "react-icons/lu";
import { motion } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import { useAppContext } from "../../context/AppContext";
import { getTopicById } from "../../services/topicService";
import { buildAiDraft } from "../../services/aiService";

function TopicLearning() {
  const navigate = useNavigate();
  const { activeTopic, aiDraft, setAiDraft } = useAppContext();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getTopicById(activeTopic);
        const draft = await buildAiDraft(activeTopic);
        if (mounted) {
          setTopic(data);
          setAiDraft(draft);
        }
      } catch {
        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [activeTopic, setAiDraft]);

  if (loading) return <PageContainer><Loader label="Preparing topic lesson" /></PageContainer>;
  if (error || !topic) return <PageContainer><EmptyState title="Topic unavailable" description="Please try another topic." /></PageContainer>;

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">{topic.title}</Heading>
        <Text className="max-w-2xl text-text-secondary">{topic.overview}</Text>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-8">
              <SectionHeading title="Overview" subtitle="What this topic is and when to use it." />
              <Text className="mt-5 text-text-secondary">{topic.explanation}</Text>
            </Card>
          </motion.div>

          <Card className="p-8">
            <SectionHeading title="How it works" />
            <ol className="mt-5 space-y-3 text-text-secondary">
              {topic.steps.map((step, index) => <li key={step}>{`${index + 1}. ${step}`}</li>)}
            </ol>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Button variant="secondary" onClick={() => navigate("/problems")}>Related problems</Button>
            <Button onClick={() => navigate("/quiz")}>Take quiz</Button>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="p-8">
            <SectionHeading title="AI draft" />
            <ul className="mt-5 space-y-3 text-text-secondary">
              <li className="flex items-center gap-2"><LuArrowRight className="size-4 text-primary-300" /> {aiDraft.explanation || "AI explanation ready for Gemini response."}</li>
              <li className="flex items-center gap-2"><LuArrowRight className="size-4 text-primary-300" /> {aiDraft.visualization || "Visualization placeholder ready for generation."}</li>
            </ul>
          </Card>

          <Card className="p-8">
            <SectionHeading title="Practice steps" />
            <div className="mt-5 grid gap-3">
              <Button variant="secondary" onClick={() => navigate("/problem-learning")}>Start dry run</Button>
              <Button variant="secondary" onClick={() => navigate("/notes")}>Open notes</Button>
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}

export default TopicLearning;
