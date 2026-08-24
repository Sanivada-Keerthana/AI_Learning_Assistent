import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LuSparkles } from "react-icons/lu";
import { motion } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";

import { getProblems } from "../../services/problemService";
import { getTopicById, getTopicContent } from "../../services/topicService";
import useLearningHistory from "../../hooks/useLearningHistory";
import useAI from "../../hooks/useAI";

import BookmarkButton from "../../components/ui/BookmarkButton";
import useBookmarks from "../../hooks/useBookmarks";
import { VisualizationRenderer } from "../../components/visualizations";

function TopicLearning() {
  const navigate = useNavigate();
  const { topicId } = useParams();

  const {
    startLearning,
    updateLearning,
    completeLearning,
  } = useLearningHistory();

  const { explainTopicRequest, loading: aiLoading } = useAI();

  const [topic, setTopic] = useState(null);
  const [content, setContent] = useState(null);
  const [relatedProblems, setRelatedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [aiExplanation, setAiExplanation] = useState(null);
  const [aiError, setAiError] = useState(null);

  const [progress, setProgress] = useState(10);
  const [historyId, setHistoryId] = useState(null);

  const secondsRef = useRef(0);

  const {
    bookmarks,
    bookmarkItem,
    unbookmarkItem,
  } = useBookmarks();

  useEffect(() => {
    let mounted = true;

    const loadTopic = async () => {
      try {
        const [topicData, contentData, problemsData] = await Promise.all([
          getTopicById(topicId),
          getTopicContent(topicId),
          getProblems(),
        ]);

        const filteredProblems = (problemsData || []).filter((problem) => problem.topic_id === topicId || problem.topic_id === topicData?.slug || problem.topic_id === topicData?.id);

        if (mounted) {
          setTopic(topicData);
          setContent(contentData);
          setRelatedProblems(filteredProblems);
        }
      } catch (err) {
        console.error(err);

        if (mounted) {
          setError(true);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadTopic();

    return () => {
      mounted = false;
    };
  }, [topicId]);

  useEffect(() => {
    if (topicId) {
      startLearning(topicId).then((data) => {
        setHistoryId(data?.id || null);
      });
    }
  }, [topicId, startLearning]);

  useEffect(() => {
    const interval = setInterval(() => {
      secondsRef.current += 1;
    }, 1000);

    const updateInterval = setInterval(() => {
      if (historyId) {
        updateLearning(historyId, secondsRef.current, progress);
      }
    }, 60000);

    return () => {
      clearInterval(interval);
      clearInterval(updateInterval);
    };
  }, [topicId, historyId, progress, updateLearning]);

  const handleProblems = () => {
    setProgress(50);
    navigate("/problems");
  };

  const groupedProblems = useMemo(() => {
    const groups = { Easy: [], Medium: [], Hard: [] };
    relatedProblems.forEach((problem) => {
      const difficulty = problem.difficulty || "Medium";
      if (!groups[difficulty]) {
        groups[difficulty] = [];
      }
      groups[difficulty].push(problem);
    });
    return groups;
  }, [relatedProblems]);

  const handleNotes = () => {
    setProgress(80);
    navigate("/notes");
  };

  const topicBookmark = bookmarks.find(
    (bookmark) =>
      bookmark.item_type === "topic" &&
      bookmark.item_id === topicId
  );

  const handleQuiz = async () => {
    try {
      setProgress(100);

      if (historyId) {
        await completeLearning(historyId);
      }

      navigate(`/quiz/${topicId}`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExplainMyWay = async () => {
    setAiError(null);
    const data = await explainTopicRequest(topicId);
    if (data) {
      setAiExplanation(data);
    } else {
      setAiError("Unable to generate personalized explanation right now.");
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Preparing topic lesson..." />
      </PageContainer>
    );
  }

  if (error || !topic) {
    return (
      <PageContainer>
        <EmptyState
          title="Topic unavailable"
          description="Please choose another topic."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">

      <div className="space-y-3">
        <Heading as="h1" level="h1">
          {topic.title}
        </Heading>

        <Text className="max-w-2xl text-text-secondary">
          {topic.description}
        </Text>
      </div>

      <BookmarkButton
        bookmarked={!!topicBookmark}
        onClick={async () => {
          if (topicBookmark) {
            await unbookmarkItem(topicBookmark._id);
          } else {
            await bookmarkItem("topic", topicId);
          }
        }}
      />

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">

        <div className="space-y-6">

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >

            <Card className="p-8">

              <SectionHeading
                title="Overview"
                subtitle="What this topic is and when to use it."
              />

              <Text className="mt-5 text-text-secondary">
                {content?.explanation || topic.description}
              </Text>

            </Card>

          </motion.div>

          <Card className="p-8">

            <SectionHeading title="Learning Path" />

            <div className="mt-5 space-y-4 text-text-secondary">
              <div><Text className="font-semibold text-text-primary">Definition</Text><Text className="mt-1">{content?.definition}</Text></div>
              <div><Text className="font-semibold text-text-primary">Why it matters</Text><Text className="mt-1">{content?.why_it_matters}</Text></div>
              <div><Text className="font-semibold text-text-primary">Intuition</Text><Text className="mt-1">{content?.intuition}</Text></div>
              <div><Text className="font-semibold text-text-primary">Real-world analogy</Text><Text className="mt-1">{content?.real_world_example}</Text></div>
            </div>

          </Card>

          {aiExplanation && (
            <Card className="p-8">
              <SectionHeading title="Personalized Explanation" subtitle="Tailored to your profile and learning history." />
              <div className="mt-5 space-y-4 text-text-secondary">
                <div><Text className="font-semibold text-text-primary">Simple Explanation</Text><Text className="mt-1">{aiExplanation.simple_explanation}</Text></div>
                <div><Text className="font-semibold text-text-primary">Analogy</Text><Text className="mt-1">{aiExplanation.analogy}</Text></div>
                <div><Text className="font-semibold text-text-primary">Example</Text><Text className="mt-1 whitespace-pre-wrap">{aiExplanation.example}</Text></div>
                {aiExplanation.key_points?.length > 0 && (
                  <div>
                    <Text className="font-semibold text-text-primary">Key Points</Text>
                    <ul className="mt-2 list-disc space-y-1 pl-6">
                      {aiExplanation.key_points.map((point, idx) => <li key={idx}>{point}</li>)}
                    </ul>
                  </div>
                )}
                {aiExplanation.common_mistakes?.length > 0 && (
                  <div>
                    <Text className="font-semibold text-text-primary">Common Mistakes</Text>
                    <ul className="mt-2 list-disc space-y-1 pl-6">
                      {aiExplanation.common_mistakes.map((mistake, idx) => <li key={idx}>{mistake}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </Card>
          )}

          {aiError && (
            <Card className="p-6 border-yellow-500/40 bg-yellow-500/5">
              <Text className="text-sm text-yellow-300">{aiError}</Text>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2">

            <Button
              variant="secondary"
              onClick={handleProblems}
            >
              Related Problems
            </Button>

            <Button
              onClick={handleQuiz}
            >
              Take Quiz
            </Button>

          </div>

        </div>

        <div className="space-y-6">

          <Card className="p-8">
            <SectionHeading title="Core Concepts" />
            <div className="mt-5 space-y-4 text-text-secondary">
              <div><Text className="font-semibold text-text-primary">Algorithm</Text><Text className="mt-1">{content?.algorithm}</Text></div>
              <div><Text className="font-semibold text-text-primary">Pseudocode</Text><Text className="mt-1 whitespace-pre-wrap">{content?.pseudocode}</Text></div>
              <div><Text className="font-semibold text-text-primary">Time complexity</Text><Text className="mt-1">{content?.time_complexity}</Text></div>
              <div><Text className="font-semibold text-text-primary">Space complexity</Text><Text className="mt-1">{content?.space_complexity}</Text></div>
            </div>
          </Card>

          <Card className="p-8">
            <SectionHeading title="Practice Steps" />
            <div className="mt-5 grid gap-3">
              <Button variant="secondary" onClick={handleProblems}>Start Dry Run</Button>
              <Button variant="secondary" onClick={handleNotes}>Open Notes</Button>
            </div>
          </Card>

          <Card className="p-8">
            <SectionHeading title="AI Assistant" subtitle="Personalized help based on your profile." />
            <div className="mt-5 grid gap-3">
              <Button
                onClick={handleExplainMyWay}
                loading={aiLoading}
                leftIcon={<LuSparkles className="size-4" />}
              >
                {aiExplanation ? "Refresh Personalized Explanation" : "Explain My Way"}
              </Button>
            </div>
          </Card>

        </div>

      </div>

      <Card className="p-8">
        <SectionHeading title="Visualization" subtitle="Interactive walkthroughs built from structured step data." />
        <div className="mt-6">
          <VisualizationRenderer
            type={content?.visualization_type || topic?.visualization_type || "array"}
            data={content?.visualization_data || {}}
            className="rounded-2xl border border-border-default bg-bg-muted/40 p-4"
          />
        </div>
      </Card>

      <Card className="p-8">
        <SectionHeading title="Related Problems" subtitle="Practice the patterns from this topic." />
        <div className="mt-6 space-y-4">
          {Object.entries(groupedProblems).map(([difficulty, problems]) => (
            problems.length > 0 ? (
              <div key={difficulty}>
                <Text className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary-300">{difficulty}</Text>
                <div className="space-y-3">
                  {problems.map((problem) => (
                    <div key={problem.id} className="flex flex-col gap-3 rounded-2xl border border-border-default bg-bg-muted/60 p-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <Text className="font-medium text-text-primary">{problem.title}</Text>
                        <Text className="mt-1 text-sm text-text-secondary">{problem.problem_statement || problem.description || problem.category}</Text>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/problem-learning/${problem.id}`)}>Open Problem</Button>
                        <Button variant="secondary" size="sm" onClick={() => navigate(`/problem-learning/${problem.id}`)}>Start Practice</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={handleProblems}>View All Problems</Button>
        <Button onClick={handleQuiz}>Take Quiz</Button>
      </div>

    </PageContainer>
  );
}

export default TopicLearning;
