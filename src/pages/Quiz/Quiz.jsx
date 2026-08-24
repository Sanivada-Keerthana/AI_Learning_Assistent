import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  LuArrowRight,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuClock3,
  LuListChecks,
  LuRefreshCcw,
  LuX,
} from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import ProgressBar from "../../components/ui/ProgressBar";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";

import useQuiz from "../../hooks/useQuiz";
import { submitQuiz } from "../../services/quizService";
import { getRecommendations } from "../../services/recommendationService";

function Quiz() {
  const navigate = useNavigate();
  const { topicId } = useParams();

  const {
    questions,
    loading,
    error,
    refreshQuiz,
  } = useQuiz(topicId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [showReview, setShowReview] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);

  useEffect(() => {
    if (result) {
      const fetchRecommendations = async () => {
        try {
          setRecommendationsLoading(true);
          const data = await getRecommendations();
          setRecommendations(Array.isArray(data) ? data : data?.recommendations || []);
        } catch {
          setRecommendations([]);
        } finally {
          setRecommendationsLoading(false);
        }
      };
      fetchRecommendations();
    }
  }, [result]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).filter((key) => answers[key] != null).length;
  const progressPercent = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;

  const handleSelect = (optionId) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1)
      setCurrentIndex((prev) => prev + 1);
  };

  const handlePrevious = () => {
    if (currentIndex > 0)
      setCurrentIndex((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      const response = await submitQuiz({
        topicId,
        answers,
      });

      setResult(response);
      setShowReview(true);
    } catch (err) {
      console.error(err);
      alert("Failed to submit quiz. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setAnswers({});
    setResult(null);
    setShowReview(false);
    refreshQuiz();
  };

  const getOptionLabel = (optionId) => {
    if (!currentQuestion?.options) return optionId;
    const option = currentQuestion.options.find((opt) => opt.id === optionId);
    return option ? option.text : optionId;
  };

  const isCorrect = (questionId, optionId) => {
    const question = questions.find((q) => q.id === questionId);
    if (!question) return false;
    return optionId === question.correct_answer;
  };

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Loading Quiz..." />
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <EmptyState
          title="Unable to load quiz"
          description="Please try again."
        />
      </PageContainer>
    );
  }

  if (!questions.length) {
    return (
      <PageContainer>
        <EmptyState
          title="No Quiz Available"
          description="No quiz exists for this topic."
        />
      </PageContainer>
    );
  }

  if (result && showReview) {
    const scoreColor = result.percentage >= 70 ? "text-green-400" : result.percentage >= 50 ? "text-yellow-400" : "text-red-400";

    return (
      <PageContainer className="space-y-10 pb-12">
        <div className="space-y-3">
          <Heading as="h1" level="h1">
            Quiz Results
          </Heading>

          <Text className="text-text-secondary">
            Review your answers and see where you can improve.
          </Text>
        </div>

        <Card className="p-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center">
              <Text className="text-sm text-text-secondary">Score</Text>
              <Heading level="h2" className={`mt-2 ${scoreColor}`}>
                {result.score} / {result.total}
              </Heading>
            </div>
            <div className="text-center">
              <Text className="text-sm text-text-secondary">Percentage</Text>
              <Heading level="h2" className={`mt-2 ${scoreColor}`}>
                {result.percentage}%
              </Heading>
            </div>
            <div className="text-center">
              <Text className="text-sm text-text-secondary">Status</Text>
              <Heading level="h2" className={`mt-2 ${result.passed ? "text-green-400" : "text-red-400"}`}>
                {result.passed ? "Passed" : "Needs Practice"}
              </Heading>
            </div>
          </div>

          <div className="mt-8">
            <SectionHeading title="Answer Review" />
            <div className="mt-6 space-y-6">
              {questions.map((question, index) => {
                const userAnswer = answers[question.id];
                const correct = userAnswer === question.correct_answer;

                return (
                  <Card key={question.id} className="p-6">
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 flex size-6 shrink-0 items-center justify-center rounded-full ${correct ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                        {correct ? <LuCheck className="size-4" /> : <LuX className="size-4" />}
                      </div>
                      <div className="flex-1">
                        <Text className="font-medium text-text-primary">
                          Question {index + 1}: {question.question}
                        </Text>
                        <div className="mt-3 space-y-2">
                          <Text className="text-sm text-text-secondary">
                            <span className="font-semibold text-text-primary">Your answer:</span> {userAnswer != null ? getOptionLabel(userAnswer) : "Not answered"}
                            {!correct && <span className="ml-2 text-red-400">❌</span>}
                            {correct && <span className="ml-2 text-green-400">✅</span>}
                          </Text>
                          {!correct && (
                            <Text className="text-sm text-text-secondary">
                              <span className="font-semibold text-text-primary">Correct answer:</span> {getOptionLabel(question.correct_answer)} ✅
                            </Text>
                          )}
                          {question.explanation && (
                            <Text className="text-sm text-text-secondary">
                              <span className="font-semibold text-text-primary">Explanation:</span> {question.explanation}
                            </Text>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </Card>

        {recommendations.length > 0 && (
          <Card className="p-8">
            <SectionHeading title="Next Steps" subtitle="Personalized based on your performance." />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="rounded-2xl border border-border-default bg-bg-base/70 p-5">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary-300">{rec.type || "Recommendation"}</p>
                  <Heading as="h3" level="h3" className="mt-2 text-white">{rec.title}</Heading>
                  <Text className="mt-2 text-sm text-text-secondary">{rec.description}</Text>
                  <Button className="mt-4" size="sm" onClick={() => {
                    if (rec.type === "revision") navigate("/topics");
                    else if (rec.type === "practice") navigate("/problems");
                    else if (rec.topic_id) navigate(`/topic-learning/${rec.topic_id}`);
                    else navigate("/topics");
                  }}>
                    {rec.action || "Start"} <LuArrowRight className="ml-2 size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="flex flex-wrap gap-3">
          <Button onClick={() => navigate(`/topic-learning/${topicId}`)}>
            Back to Topic
          </Button>
          <Button variant="secondary" onClick={handleRetry} leftIcon={<LuRefreshCcw className="size-4" />}>
            Retry Quiz
          </Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">

      <div className="space-y-3">
        <Heading as="h1" level="h1">
          Quiz Time
        </Heading>

        <Text className="text-text-secondary">
          Test your understanding of this topic.
        </Text>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <LuListChecks />
            <Heading level="h4">
              Questions
            </Heading>
          </div>

          <Text className="mt-4">
            {currentIndex + 1} of {questions.length}
          </Text>

          <div className="mt-3">
            <ProgressBar value={progressPercent} max={100} />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <LuClock3 />
            <Heading level="h4">
              Time
            </Heading>
          </div>

          <Text className="mt-4">
            Around 10 minutes
          </Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3">
            <LuCheck />
            <Heading level="h4">
              Score
            </Heading>
          </div>

          <Text className="mt-4">
            Calculated on submission
          </Text>
        </Card>

      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        key={currentQuestion.id}
      >

        <Card className="p-8">

          <SectionHeading
            title={currentQuestion.question}
            subtitle={`Question ${currentIndex + 1} of ${questions.length}`}
          />

          <div className="mt-6 space-y-3">

            <AnimatePresence mode="wait">
              {currentQuestion.options?.map((option) => (
                <motion.div
                  key={option.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Button
                    variant={
                      answers[currentQuestion.id] === option.id
                        ? "primary"
                        : "secondary"
                    }
                    className="w-full justify-start"
                    onClick={() => handleSelect(option.id)}
                  >
                    {option.text}
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>

          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">

            <Button
              variant="secondary"
              disabled={currentIndex === 0}
              onClick={handlePrevious}
              leftIcon={<LuChevronLeft className="size-4" />}
            >
              Previous
            </Button>

            <div className="flex gap-2">
              {questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`size-2.5 rounded-full transition-colors ${idx === currentIndex ? "bg-primary-400" : answers[questions[idx].id] != null ? "bg-primary-200" : "bg-border-default"}`}
                  aria-label={`Go to question ${idx + 1}`}
                />
              ))}
            </div>

            {currentIndex < questions.length - 1 ? (
              <Button onClick={handleNext} rightIcon={<LuChevronRight className="size-4" />}>
                Next
              </Button>
            ) : (
              <Button
                loading={submitting}
                onClick={handleSubmit}
                disabled={answeredCount === 0}
              >
                Submit Quiz
              </Button>
            )}

          </div>

        </Card>

      </motion.div>
    </PageContainer>
  );
}

export default Quiz;
