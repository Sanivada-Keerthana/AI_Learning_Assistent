import { useState } from "react";
import { motion } from "framer-motion";
import { LuEye, LuBookOpen, LuWrench, LuLayers } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import Stepper from "../../components/ui/Stepper";
import Select from "../../components/ui/Select";
import Chip from "../../components/ui/Chip";
import OptionCard from "../../components/ui/OptionCard";
import Button from "../../components/ui/Button";
import { updateProfile, getProfile } from "../../services/profileService";

const languageOptions = [
  {
    label: "English",
    value: "english",
  },
  {
    label: "Telugu",
    value: "telugu",
  },
  {
    label: "Hindi",
    value: "hindi",
  },
];

const difficultyOptions = [
  {
    label: "Beginner",
    value: "beginner",
  },
  {
    label: "Intermediate",
    value: "intermediate",
  },
  {
    label: "Advanced",
    value: "advanced",
  },
];

const interestOptions = [
  "Anime",
  "Cricket",
  "Movies",
  "Coding",
  "Music",
  "Technology",
  "Gaming",
  "Reading",
];

const learningStyles = [
  {
    id: "visual",
    title: "Visual",
    icon: <LuEye size={26} />,
  },
  {
    id: "story",
    title: "Story Based",
    icon: <LuBookOpen size={26} />,
  },
  {
    id: "hands",
    title: "Hands-on",
    icon: <LuWrench size={26} />,
  },
  {
    id: "mixed",
    title: "Mixed",
    icon: <LuLayers size={26} />,
  },
];

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [language, setLanguage] = useState("");

  const [difficulty, setDifficulty] = useState("");

  const [selectedStyle, setSelectedStyle] =
    useState("visual");

  const [selectedInterests, setSelectedInterests] =
    useState([]);

  const [saving, setSaving] = useState(false);

  const [saveError, setSaveError] = useState("");

  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        if (profile) {
          setLanguage(profile.preferred_language || "");
          setDifficulty(profile.difficulty || "");
          setSelectedStyle(profile.learning_style || "visual");
          setSelectedInterests(profile.interests || []);
        }
      } catch {
        // ignore profile load errors
      } finally {
        setLoadingProfile(false);
      }
    };
    loadProfile();
  }, []);

  const toggleInterest = (interest) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(
        selectedInterests.filter(
          (item) => item !== interest
        )
      );
    } else {
      setSelectedInterests([
        ...selectedInterests,
        interest,
      ]);
    }
  };

  const handleContinue = async () => {
    setSaveError("");
    try {
      setSaving(true);
      const profileData = {
        name: user?.name || "",
        preferred_language: language,
        difficulty: difficulty,
        learning_style: selectedStyle,
        interests: selectedInterests,
      };
      await updateProfile(profileData);
      navigate("/dashboard");
    } catch (err) {
      setSaveError(
        err.response?.data?.detail ||
        "Failed to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-100 py-12 px-6">

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-5xl rounded-3xl bg-white p-10 shadow-2xl"
      >

        {/* Heading */}

        <div className="mb-10 text-center">

          <h1 className="text-4xl font-bold text-slate-800">

            Set Up Your Learning Profile

          </h1>

          <p className="mt-3 text-gray-500">

            Help us personalize your learning experience.

          </p>

        </div>

        {/* Stepper */}

        <div className="mb-12">

          <Stepper
            currentStep={2}
            totalSteps={5}
          />

        </div>

        {loadingProfile && (
          <div className="flex justify-center py-8">
            <Loader label="Loading your profile..." />
          </div>
        )}

        {!loadingProfile && (
        <>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">

          <Select
            label="Preferred Language"
            value={language}
            onChange={(e) =>
              setLanguage(e.target.value)
            }
            options={languageOptions}
            placeholder="Choose Language"
          />

          <Select
            label="Difficulty Level"
            value={difficulty}
            onChange={(e) =>
              setDifficulty(e.target.value)
            }
            options={difficultyOptions}
            placeholder="Choose Difficulty"
          />

        </div>

        {/* Interests */}

        <div className="mt-12">

          <h2 className="mb-5 text-xl font-semibold">

            Interests

          </h2>

          <div className="flex flex-wrap gap-4">

            {interestOptions.map((interest) => (

              <Chip
                key={interest}
                label={interest}
                selected={selectedInterests.includes(
                  interest
                )}
                onClick={() =>
                  toggleInterest(interest)
                }
              />

            ))}

          </div>

        </div>

        {/* Learning Style */}

        <div className="mt-14">

          <h2 className="mb-6 text-xl font-semibold">

            Preferred Learning Style

          </h2>

          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">

            {learningStyles.map((style) => (

              <OptionCard
                key={style.id}
                icon={style.icon}
                title={style.title}
                selected={
                  selectedStyle === style.id
                }
                onClick={() =>
                  setSelectedStyle(style.id)
                }
              />

            ))}

          </div>

        </div>
          {/* Error message */}
          {saveError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {saveError}
            </div>
          )}

          {/* Navigation Buttons */}

          <div className="mt-16 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            {/* Skip Button */}

            <Button
              variant="secondary"
              onClick={() => navigate("/dashboard")}
              className="w-full md:w-44"
            >
              Skip for Now
            </Button>

            {/* Continue Button */}

            <Button
              onClick={handleContinue}
              className="w-full md:w-52"
              loading={saving}
              disabled={
                saving ||
                language === "" ||
                difficulty === "" ||
                selectedInterests.length === 0
              }
            >
              Continue →
            </Button>

          </div>

        {/* Profile Preview */}

        <motion.div
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.5,
          }}
          className="mt-16 rounded-3xl border border-blue-100 bg-gradient-to-r from-cyan-50 via-blue-50 to-indigo-50 p-8"
        >
          <h2 className="mb-6 text-xl font-semibold text-slate-800">
            Your Learning Profile
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">
                Preferred Language
              </p>

              <h3 className="mt-2 text-lg font-semibold text-slate-800">
                {language || "Not Selected"}
              </h3>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">
                Difficulty Level
              </p>

              <h3 className="mt-2 text-lg font-semibold text-slate-800">
                {difficulty || "Not Selected"}
              </h3>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm md:col-span-2">
              <p className="text-sm text-gray-500 mb-3">
                Selected Interests
              </p>

              <div className="flex flex-wrap gap-3">
                {selectedInterests.length > 0 ? (
                  selectedInterests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full bg-blue-500 px-4 py-2 text-sm font-medium text-white"
                    >
                      {interest}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-400">
                    No Interests Selected
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm md:col-span-2">
              <p className="text-sm text-gray-500">
                Preferred Learning Style
              </p>

              <h3 className="mt-2 text-lg font-semibold text-slate-800">
                {
                  learningStyles.find(
                    (style) => style.id === selectedStyle
                  )?.title
                }
              </h3>
            </div>

          </div>
        </motion.div>

        </>
        )}

      </motion.div>

    </div>
  );
}