import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LuBookOpen,
  LuFileStack,
  LuLayers,
  LuNetwork,
  LuActivity,
  LuSparkles,
} from "react-icons/lu";

import Input from "../../components/ui/Input";
import PageContainer from "../../components/layout/PageContainer";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import { Heading, Text } from "../../components/ui/Typography";
import Button from "../../components/ui/Button";
import useTopics from "../../hooks/useTopics";

const icons = {
  Arrays: <LuBookOpen className="size-5" aria-hidden="true" />,
  "Linked List": <LuFileStack className="size-5" aria-hidden="true" />,
  Stacks: <LuLayers className="size-5" aria-hidden="true" />,
  Trees: <LuNetwork className="size-5" aria-hidden="true" />,
  Graphs: <LuActivity className="size-5" aria-hidden="true" />,
  "Dynamic Programming": (
    <LuSparkles className="size-5" aria-hidden="true" />
  ),
};

const DIFFICULTIES = ["Beginner", "Intermediate", "Hard"];

function Topics() {
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");

   const {
     topics: allTopics,
     loading,
     error,
     applyFilters,
   } = useTopics();

   const topics = useMemo(() => {
     return (allTopics || []).filter(
       (topic) =>
         topic.slug === "arrays" ||
         topic.title === "Arrays" ||
         topic.id === "arrays"
     );
   }, [allTopics]);

  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearchText(value);
    await applyFilters({ search: value, category: selectedCategory, difficulty: selectedDifficulty });
  };

  const handleCategoryChange = async (e) => {
    const value = e.target.value;
    setSelectedCategory(value);
    await applyFilters({ search: searchText, category: value, difficulty: selectedDifficulty });
  };

  const handleDifficultyChange = async (e) => {
    const value = e.target.value;
    setSelectedDifficulty(value);
    await applyFilters({ search: searchText, category: selectedCategory, difficulty: value });
  };

  const handleClearFilters = async () => {
    setSearchText("");
    setSelectedCategory("");
    setSelectedDifficulty("");
    await applyFilters({});
  };

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Loading topics..." />
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <EmptyState
          title="Unable to load topics"
          description="Please try again shortly."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-4">
        <Heading as="h1" level="h1">
          Topic List
        </Heading>

        <Text className="max-w-2xl text-text-secondary">
          Explore fundamental DSA topics and pick the concept you want to
          master next.
        </Text>

        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Search Topics..."
            value={searchText}
            onChange={handleSearch}
            className="flex-1 min-w-[200px]"
          />
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="rounded-xl border border-border-default bg-bg-base px-3 py-2 text-sm text-text-primary focus:border-primary-400 focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Algorithms">Algorithms</option>
            <option value="Data Structures">Data Structures</option>
            <option value="Patterns">Patterns</option>
            <option value="Programming">Programming</option>
            <option value="Searching">Searching</option>
          </select>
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
          {(searchText || selectedCategory || selectedDifficulty) && (
            <Button variant="secondary" size="sm" onClick={handleClearFilters}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {topics.length === 0 ? (
        <EmptyState
          title="No Topics Found"
          description="Try adjusting your filters or search terms."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => (
            <motion.div
              key={topic.id}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ duration: 0.2 }}
            >
                <Link
                 to={topic.slug === "arrays" || topic.title === "Arrays" ? "/arrays" : `/topic-learning/${topic.id}`}
                 className="group"
               >
                <Card className="h-full p-6 transition-all duration-200 hover:-translate-y-1 hover:bg-bg-elevated/80">
                  <div className="flex items-center gap-4">
                    <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">
                      {icons[topic.title] ?? (
                        <LuBookOpen
                          className="size-5"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div>
                      <Heading
                        as="h2"
                        level="h3"
                        className="text-white"
                      >
                        {topic.title}
                      </Heading>

                      <Text className="text-text-muted">
                        {topic.category}
                      </Text>
                    </div>
                  </div>

                  <div className="mt-6 text-sm font-medium text-primary-300">
                    View Topic →
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}

export default Topics;
