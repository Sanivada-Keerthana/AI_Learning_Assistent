import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LuActivity,
  LuBookOpen,
  LuSparkles,
  LuListChecks,
  LuArrowRight,
  LuTrophy,
} from "react-icons/lu";

import { motion } from "framer-motion";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";

import { getDashboard } from "../../services/dashboardService";

import useRecommendations from "../../hooks/useRecommendations";
import useAchievements from "../../hooks/useAchievements";
import { useAuth } from "../../context/AuthContext";


/*
|--------------------------------------------------------------------------
| Overview card icons
|--------------------------------------------------------------------------
*/

const icons = {
  "Active streak": (
    <LuSparkles
      className="size-5"
      aria-hidden="true"
    />
  ),

  "Problems solved": (
    <LuActivity
      className="size-5"
      aria-hidden="true"
    />
  ),

  "Topics mastered": (
    <LuBookOpen
      className="size-5"
      aria-hidden="true"
    />
  ),

  "Next challenge": (
    <LuListChecks
      className="size-5"
      aria-hidden="true"
    />
  ),
};


/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

function Dashboard() {

  const navigate = useNavigate();
  const { user } = useAuth();


  /*
  |--------------------------------------------------------------------------
  | Dashboard state
  |--------------------------------------------------------------------------
  */

  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);


  /*
  |--------------------------------------------------------------------------
  | Recommendations
  |--------------------------------------------------------------------------
  */

  const {
    recommendations = [],
    loading: recommendationsLoading,
    error: recommendationsError,
  } = useRecommendations();


  /*
  |--------------------------------------------------------------------------
  | Achievements
  |--------------------------------------------------------------------------
  */

  const {
    achievements = [],
    loading: achievementsLoading,
    error: achievementsError,
  } = useAchievements();


  /*
  |--------------------------------------------------------------------------
  | Fetch dashboard
  |--------------------------------------------------------------------------
  */

  useEffect(() => {

    let mounted = true;


    const fetchDashboard = async () => {

      try {

        setLoading(true);

        const data = await getDashboard();


        if (mounted) {

          setDashboard(data);

        }

      } catch (err) {

        console.error(
          "Failed to load dashboard:",
          err
        );

        if (mounted) {

          setError(err);

        }

      } finally {

        if (mounted) {

          setLoading(false);

        }

      }

    };


    fetchDashboard();


    return () => {

      mounted = false;

    };

  }, []);


  /*
  |--------------------------------------------------------------------------
  | Overview cards
  |--------------------------------------------------------------------------
  */

  const overviewCards = useMemo(() => {

    if (!dashboard) {
      return [];
    }


    return (
      dashboard.overview_cards ||
      dashboard.overviewCards ||
      []
    ).map((card) => ({

      ...card,

      icon:
        icons[card.title] || (
          <LuActivity
            className="size-5"
            aria-hidden="true"
          />
        ),

    }));

  }, [dashboard]);


  /*
  |--------------------------------------------------------------------------
  | Loading
  |--------------------------------------------------------------------------
  */

  if (loading) {

    return (
      <PageContainer>

        <Loader
          label="Loading dashboard"
        />

      </PageContainer>
    );

  }


  /*
  |--------------------------------------------------------------------------
  | Error
  |--------------------------------------------------------------------------
  */

  if (error || !dashboard) {

    return (
      <PageContainer>

        <Heading
          as="h2"
          level="h2"
        >
          Failed to load dashboard.
        </Heading>


        <Text className="mt-2 text-text-secondary">
          Please try again shortly.
        </Text>


        <Button
          className="mt-6"
          onClick={() =>
            window.location.reload()
          }
        >
          Try Again
        </Button>

      </PageContainer>
    );

  }


  /*
  |--------------------------------------------------------------------------
  | Recommendation handler
  |--------------------------------------------------------------------------
  */

  const handleRecommendation = (
    recommendation
  ) => {

    if (!recommendation) {
      return;
    }


    /*
    | Revision recommendation
    */

    if (
      recommendation.type ===
      "revision"
    ) {

      navigate("/arrays");

      return;

    }


    /*
    | Practice recommendation
    */

    if (
      recommendation.type ===
      "practice"
    ) {

      navigate("/problems");

      return;

    }


    /*
    | Topic recommendation
    */

    if (
      recommendation.type ===
      "topic"
    ) {

      navigate("/arrays");

      return;

    }


    /*
    | Fallback
    */

    navigate("/arrays");

  };


  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (

    <PageContainer
      className="space-y-10 pb-12"
    >


      {/* ========================================================= */}
      {/* HEADER */}
      {/* ========================================================= */}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

        <div className="space-y-3">

          <Heading
            as="h1"
            level="h1"
            className="text-white"
          >
            Welcome back, {user?.name || "learner"}!
          </Heading>


          <Text className="max-w-2xl text-text-secondary">

            Explore curated topics, review
            recent problems, and continue
            your AI-powered DSA journey
            with confidence.

          </Text>

        </div>


           <Button
             size="lg"
             onClick={() =>
               navigate("/arrays")
             }
           >
           Explore Topics
           </Button>

      </div>


      {/* ========================================================= */}
      {/* OVERVIEW CARDS */}
      {/* ========================================================= */}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

        {overviewCards.map((card) => (

          <motion.div
            key={card.title}
            whileHover={{
              y: -4,
              scale: 1.01,
            }}
            transition={{
              duration: 0.2,
            }}
          >

            <Card className="min-h-[140px] p-6">

              <div className="flex items-start justify-between gap-4">

                <div>

                  <p className="text-sm uppercase tracking-[0.2em] text-primary-200">
                    {card.title}
                  </p>


                  <Heading
                    as="h2"
                    level="h2"
                    className="mt-3 text-3xl text-white"
                  >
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


      {/* ========================================================= */}
      {/* RECOMMENDATIONS */}
      {/* ========================================================= */}

      <Card className="p-6">

        <SectionHeading
          title="Recommended for you"
          subtitle="Personalized recommendations based on your learning performance."
        />


        {recommendationsLoading ? (

          <div className="mt-6">

            <Loader
              label="Generating recommendations"
            />

          </div>

        ) : recommendationsError ? (

          <div className="mt-6">

            <Text className="text-text-secondary">

              Unable to load recommendations
              right now.

            </Text>

          </div>

        ) : recommendations.length === 0 ? (

          <div className="mt-6 rounded-2xl border border-border-default bg-bg-base/70 p-5">

            <Heading
              as="h3"
              level="h4"
              className="text-white"
            >
              Start learning
            </Heading>


            <Text className="mt-2 text-text-secondary">

              Complete a topic or quiz to
              receive personalized
              recommendations.

            </Text>


            <Button
               className="mt-4"
               onClick={() =>
                 navigate("/arrays")
               }
             >
               Explore Topics
             </Button>

          </div>

        ) : (

          <div className="mt-6 grid gap-4 md:grid-cols-2">

            {recommendations.map(
              (
                recommendation,
                index
              ) => (

                <motion.div
                  key={
                    recommendation.id ??
                    recommendation.topic_id ??
                    index
                  }
                  whileHover={{
                    y: -3,
                  }}
                >

                  <div className="rounded-3xl border border-border-default bg-bg-base/70 p-5">

                    <div className="flex items-start justify-between gap-4">

                      <div>

                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary-300">

                          {recommendation.type ||
                            "Recommendation"}

                        </p>


                        <Heading
                          as="h3"
                          level="h3"
                          className="mt-2 text-white"
                        >

                          {recommendation.title}

                        </Heading>

                      </div>


                      <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">

                        <LuSparkles
                          className="size-5"
                          aria-hidden="true"
                        />

                      </div>

                    </div>


                    <Text className="mt-4 text-text-secondary">

                      {recommendation.description}

                    </Text>


                    <Button
                      className="mt-5"
                      onClick={() =>
                        handleRecommendation(
                          recommendation
                        )
                      }
                    >

                      {recommendation.action ||
                        "Start"}

                      <LuArrowRight
                        className="ml-2 size-4"
                        aria-hidden="true"
                      />

                    </Button>

                  </div>

                </motion.div>

              )
            )}

          </div>

        )}

      </Card>


      {/* ========================================================= */}
      {/* CONTINUE LEARNING / RECENT ACTIVITY / QUICK ACTIONS */}
      {/* ========================================================= */}

      <div className="grid gap-6 lg:grid-cols-3">


        {/* ======================================================= */}
        {/* CONTINUE LEARNING */}
        {/* ======================================================= */}

        <Card className="p-6">

          <SectionHeading
            title="Continue learning"
            subtitle="Pick up where you left off and jump into the next lesson."
          />


          <div className="mt-6 space-y-3">

            <Text className="text-text-secondary">

              {dashboard.continue_learning?.[0]?.title ||
                "No active topic"}

            </Text>


            <div className="rounded-3xl border border-border-default bg-bg-base/70 p-4">

              <Text className="text-sm text-text-muted">

                Next checkpoint

              </Text>


              <Heading
                as="h3"
                level="h3"
                className="mt-2 text-white"
              >

                {dashboard.continue_learning?.[0]?.summary ||
                  `Progress: ${dashboard.continue_learning?.[0]?.progress ?? 0}%`}

              </Heading>

            </div>


            {dashboard.continue_learning?.[0]?.topic_id && (

              <Button
                className="w-full"
                onClick={() =>
                  navigate(
                    `/topic-learning/${dashboard.continue_learning?.[0]?.topic_id}`
                  )
                }
              >
                Continue
              </Button>

            )}

          </div>

        </Card>


        {/* ======================================================= */}
        {/* RECENT ACTIVITY */}
        {/* ======================================================= */}

        <Card className="p-6">

          <SectionHeading
            title="Recent activity"
            subtitle="See your latest progress and revisit recent topics."
          />


           {dashboard.recent_activity?.length ? (

             <ul className="mt-6 space-y-4 text-sm text-text-muted">

               {dashboard.recent_activity.map(
                 (item, index) => (

                  <li
                    key={index}
                    className="rounded-2xl border border-border-default bg-bg-base/50 p-3"
                  >

                    {typeof item === "string"
                      ? item
                      : item.title ||
                        item.description ||
                        "Learning activity"}

                  </li>

                )
              )}

            </ul>

          ) : (

            <Text className="mt-6 text-text-muted">

              No recent activity yet.

            </Text>

          )}

        </Card>


        {/* ======================================================= */}
        {/* QUICK ACTIONS */}
        {/* ======================================================= */}

        <Card className="p-6">

          <SectionHeading
            title="Quick actions"
            subtitle="Jump directly to the pages you use most often."
          />


          <div className="mt-6 grid gap-3">

           <Button
             variant="secondary"
             onClick={() =>
               navigate("/profile-setup")
             }
           >
             Profile Setup
           </Button>

           <Button
             variant="secondary"
             onClick={() =>
               navigate("/problems")
             }
           >
             View problems
           </Button>


            <Button
              variant="secondary"
              onClick={() =>
                navigate("/notes")
              }
            >
              Read notes
            </Button>


            <Button
              variant="secondary"
              onClick={() =>
                navigate("/progress")
              }
            >
              Check progress
            </Button>


            <Button
              variant="secondary"
              onClick={() =>
                navigate("/quiz")
              }
            >
              Take quiz
            </Button>

          </div>

        </Card>

      </div>


      {/* ========================================================= */}
      {/* ACHIEVEMENTS */}
      {/* ========================================================= */}

      <Card className="p-6">

        <SectionHeading
          title="Achievements"
          subtitle="Milestones you have unlocked during your learning journey."
        />


        {achievementsLoading ? (

          <div className="mt-6">

            <Loader
              label="Loading achievements"
            />

          </div>

        ) : achievementsError ? (

          <div className="mt-6 rounded-2xl border border-border-default bg-bg-base/70 p-5">

            <Text className="text-text-secondary">

              Unable to load achievements
              right now.

            </Text>

          </div>

        ) : achievements.length === 0 ? (

          <div className="mt-6 rounded-2xl border border-border-default bg-bg-base/70 p-6">

            <div className="flex items-center gap-4">

              <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">

                <LuTrophy
                  className="size-6"
                  aria-hidden="true"
                />

              </div>


              <div>

                <Heading
                  as="h3"
                  level="h4"
                  className="text-white"
                >
                  No achievements yet
                </Heading>


                <Text className="mt-1 text-text-secondary">

                  Complete your first topic or
                  quiz to unlock your first
                  achievement.

                </Text>

              </div>

            </div>

          </div>

        ) : (

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {achievements.map(
              (achievement) => (

                <motion.div
                  key={
                    achievement.achievement_id
                  }
                  whileHover={{
                    y: -4,
                  }}
                >

                  <div className="h-full rounded-3xl border border-border-default bg-bg-base/70 p-5">

                    <div className="flex items-start justify-between gap-4">

                      <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">

                        <LuTrophy
                          className="size-5"
                          aria-hidden="true"
                        />

                      </div>


                      <span className="rounded-full bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-300">

                        Earned

                      </span>

                    </div>


                    <Heading
                      as="h3"
                      level="h4"
                      className="mt-5 text-white"
                    >

                      {achievement.title}

                    </Heading>


                    <Text className="mt-2 text-text-secondary">

                      {achievement.description}

                    </Text>


                    {achievement.earned_at && (

                      <Text className="mt-4 text-xs text-text-muted">

                        Earned on{" "}

                        {new Date(
                          achievement.earned_at
                        ).toLocaleDateString()}

                      </Text>

                    )}

                  </div>

                </motion.div>

              )
            )}

          </div>

        )}

      </Card>

    </PageContainer>
  );
}

export default Dashboard;