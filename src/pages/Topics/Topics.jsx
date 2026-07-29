import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LuBookOpen, LuFileStack, LuLayers, LuNetwork, LuActivity, LuSparkles } from "react-icons/lu";

import PageContainer from "../../components/layout/PageContainer";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import { Heading, Text } from "../../components/ui/Typography";
import { useTopics } from "../../hooks/useTopics";
import { useAppContext } from "../../context/AppContext";

const icons = {
  Arrays: <LuBookOpen className="size-5" aria-hidden="true" />,
  "Linked List": <LuFileStack className="size-5" aria-hidden="true" />,
  Stacks: <LuLayers className="size-5" aria-hidden="true" />,
  Trees: <LuNetwork className="size-5" aria-hidden="true" />,
  Graphs: <LuActivity className="size-5" aria-hidden="true" />,
  "Dynamic Programming": <LuSparkles className="size-5" aria-hidden="true" />,
};

function Topics() {
  const { topics, loading, error } = useTopics();
  const { setActiveTopic } = useAppContext();

  const handleSelect = (topicId) => setActiveTopic(topicId);

  if (loading) return <PageContainer><Loader label="Loading topics" /></PageContainer>;
  if (error) return <PageContainer><EmptyState title="Unable to load topics" description="Please try again shortly." /></PageContainer>;

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">Topic list</Heading>
        <Text className="max-w-2xl text-text-secondary">Explore fundamental DSA topics and pick the concept you want to master next.</Text>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {topics.map((topic) => (
          <motion.div key={topic.id} whileHover={{ y: -4, scale: 1.01 }} transition={{ duration: 0.2 }}>
            <Link to="/topic-learning" className="group" onClick={() => handleSelect(topic.id)}>
              <Card className="h-full p-6 transition-all duration-200 hover:-translate-y-1 hover:bg-bg-elevated/80">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">{icons[topic.title] ?? <LuBookOpen className="size-5" />}</div>
                  <div>
                    <Heading as="h2" level="h3" className="text-white">{topic.title}</Heading>
                    <Text className="text-text-muted">{topic.subtitle}</Text>
                  </div>
                </div>
                <div className="mt-6 text-sm font-medium text-primary-300">View topic</div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </PageContainer>
  );
}

export default Topics;
