import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LuListChecks } from "react-icons/lu";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import { Heading, Text } from "../../components/ui/Typography";

import useProblems from "../../hooks/useProblems";

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

function ProblemList() {
  const [searchText, setSearchText] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");

   const {
     problems: allProblems,
     loading,
     error,
     applyFilters,
   } = useProblems();

   const problems = useMemo(() => {
     const allowedSlugs = ["two-sum", "maximum-subarray", "trapping-rain-water"];
     const topicIds = ["arrays", "two-pointer"];

     return (allProblems || []).filter(
       (problem) =>
         allowedSlugs.includes(problem.slug) ||
         allowedSlugs.includes(problem.id) ||
         topicIds.includes(problem.topic_id)
     );
   }, [allProblems]);

  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearchText(value);
    await applyFilters({ search: value, topic: selectedTopic, difficulty: selectedDifficulty });
  };

  const handleTopicChange = async (e) => {
    const value = e.target.value;
    setSelectedTopic(value);
    await applyFilters({ search: searchText, topic: value, difficulty: selectedDifficulty });
  };

  const handleDifficultyChange = async (e) => {
    const value = e.target.value;
    setSelectedDifficulty(value);
    await applyFilters({ search: searchText, topic: selectedTopic, difficulty: value });
  };

  const handleClearFilters = async () => {
    setSearchText("");
    setSelectedTopic("");
    setSelectedDifficulty("");
    await applyFilters({});
  };

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Loading problems..." />
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <EmptyState
          title="Unable to load problems"
          description="Please try again shortly."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">

      <div className="space-y-4">
        <Heading as="h1" level="h1">
          Related Problems
        </Heading>

        <Text className="max-w-2xl text-text-secondary">
          Browse practice problems linked to the topic and
          open a challenge to solve step by step.
        </Text>

        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Search Problems..."
            value={searchText}
            onChange={handleSearch}
            className="flex-1 min-w-[200px]"
          />
          <input
            type="text"
            value={selectedTopic}
            onChange={handleTopicChange}
            placeholder="Topic filter..."
            className="rounded-xl border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-primary-400 focus:outline-none"
          />
          <select
            value={selectedDifficulty}
            onChange={handleDifficultyChange}
            className="rounded-xl border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary focus:border-primary-400 focus:outline-none"
          >
            <option value="">All Difficulties</option>
            {DIFFICULTIES.map((diff) => (
              <option key={diff} value={diff}>{diff}</option>
            ))}
          </select>
          {(searchText || selectedTopic || selectedDifficulty) && (
            <Button variant="secondary" size="sm" onClick={handleClearFilters}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {problems.length === 0 ? (
        <EmptyState
          title="No Problems Found"
          description="Try adjusting your filters or search terms."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {problems.map((problem) => (
            <motion.div
              key={problem.id}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="p-6">
                <div className="flex items-start justify-between gap-4">

                  <div>
                    <div className="mb-2 flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-primary-300">
                      <LuListChecks
                        className="size-4"
                        aria-hidden="true"
                      />

                      {problem.difficulty}
                    </div>

                    <Heading
                      as="h2"
                      level="h3"
                      className="text-white"
                    >
                      {problem.title}
                    </Heading>

                    <Text className="mt-2 text-text-muted">
                      {problem.category}
                    </Text>
                  </div>

                   <Link
                     to={problem.slug && ["two-sum", "maximum-subarray", "trapping-rain-water"].includes(problem.slug)
                       ? `/arrays/problem/${problem.slug}`
                       : `/problem-learning/${problem.id}`
                     }
                   >
                    <Button variant="ghost">
                      Open
                    </Button>
                  </Link>

                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

    </PageContainer>
  );
}

export default ProblemList;
