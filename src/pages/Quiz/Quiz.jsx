import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuCheck, LuClock3, LuListChecks } from "react-icons/lu";
import { motion } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import { useQuiz } from "../../hooks/useQuiz";

function Quiz() {
  const navigate = useNavigate();
  const { questions, loading } = useQuiz();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const currentQuestion = questions[currentIndex];
  const score = useMemo(() => selectedAnswers.filter((answer, index) => answer === questions[index]?.answer).length, [questions, selectedAnswers]);

  const handleSelect = (optionIndex) => {
    const nextAnswers = [...selectedAnswers];
    nextAnswers[currentIndex] = optionIndex;
    setSelectedAnswers(nextAnswers);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) setCurrentIndex((index) => index + 1);
  };

  const handlePrevious = () => {
    if (currentIndex > 0) setCurrentIndex((index) => index - 1);
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  if (loading) return <PageContainer><Loader label="Preparing quiz" /></PageContainer>;
  if (!questions.length) return <PageContainer><SectionHeading title="No quiz available" subtitle="Please check back later." /></PageContainer>;

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">Quiz time</Heading>
        <Text className="max-w-2xl text-text-secondary">Test your understanding of the topic with a short quiz and track your score.</Text>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuListChecks className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Questions</Heading></div>
          <Text className="mt-4 text-text-secondary">{questions.length} multiple-choice questions covering the core concept.</Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuClock3 className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Time</Heading></div>
          <Text className="mt-4 text-text-secondary">Complete the quiz in under 10 minutes with focused attention.</Text>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 text-primary-300"><LuCheck className="size-5" aria-hidden="true" /><Heading as="h3" level="h4" className="text-white">Score</Heading></div>
          <Text className="mt-4 text-text-secondary">Track your accuracy and revisit weak spots afterward.</Text>
        </Card>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-border-default bg-bg-elevated/80 p-8">
        {!submitted ? (
          <>
            <SectionHeading title={currentQuestion?.question ?? "Quiz ready"} subtitle={`Question ${currentIndex + 1} of ${questions.length}`} />
            <div className="mt-6 grid gap-3">
              {currentQuestion?.options?.map((option, index) => (
                <button key={option} type="button" onClick={() => handleSelect(index)} className={`rounded-2xl border px-4 py-3 text-left transition ${selectedAnswers[currentIndex] === index ? "border-primary-500/40 bg-primary-500/10 text-primary-100" : "border-border-default bg-bg-base/60 text-text-secondary"}`}>
                  {option}
                </button>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="secondary" onClick={handlePrevious} disabled={currentIndex === 0}>Previous</Button>
              {currentIndex < questions.length - 1 ? <Button onClick={handleNext}>Next</Button> : <Button onClick={handleSubmit}>Submit</Button>}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <SectionHeading title="Result screen" subtitle="Here is your score for this quiz." />
            <Heading as="h2" level="h2" className="text-white">{score}/{questions.length} correct</Heading>
            <Text className="text-text-secondary">You can revisit the topic or continue practicing based on your score.</Text>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigate("/topic-learning")}>Back to topic</Button>
              <Button variant="secondary" onClick={() => setSubmitted(false)}>Try again</Button>
            </div>
          </div>
        )}
      </motion.div>
    </PageContainer>
  );
}

export default Quiz;
