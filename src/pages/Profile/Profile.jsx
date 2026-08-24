import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuMail, LuShield } from "react-icons/lu";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";

import useProfile from "../../hooks/useProfile";
import { updateProfile } from "../../services/profileService";

function Profile() {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);

  const {
    profile,
    setProfile,
    loading,
    error,
    refreshProfile,
  } = useProfile();

  if (error) {
    return (
      <PageContainer>
        <Heading level="h2">
          Failed to load profile.
        </Heading>
      </PageContainer>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInterestChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      interests: e.target.value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const cleanProfile = {
        name: profile.name,
        preferred_language: profile.preferred_language,
        preferred_programming_language: profile.preferred_programming_language,
        learning_style: profile.learning_style || profile.style,
        difficulty: profile.difficulty,
        interests: profile.interests,
      };

      await updateProfile(cleanProfile);
      await refreshProfile();

      alert("Profile updated successfully!");
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <Heading as="h2" level="h2">
          Loading Profile...
        </Heading>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">
          Profile
        </Heading>

        <Text className="text-text-secondary">
          Manage your learner profile and preferences.
        </Text>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">

        <Card className="p-8">

          <SectionHeading
            title="Edit Profile"
            subtitle="Update your personal information"
          />

          <form
            className="mt-8 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
          >

            <Input
              label="Full Name"
              name="name"
              value={profile.name}
              onChange={handleChange}
            />

            <Input
              label="Email"
              name="email"
              value={profile.email}
              disabled
              onChange={handleChange}
              leftIcon={<LuMail />}
            />

            <Input
              label="Learning Style"
              name="learning_style"
              value={profile.learning_style || profile.style || ""}
              onChange={handleChange}
              leftIcon={<LuShield />}
            />

            <Input
              label="Programming Language"
              name="preferred_programming_language"
              value={profile.preferred_programming_language || ""}
              onChange={handleChange}
            />

            <Input
              label="Difficulty"
              name="difficulty"
              value={profile.difficulty || ""}
              onChange={handleChange}
            />

            <div>
              <label className="mb-2 block text-sm font-medium">
                Interests
              </label>

              <textarea
                rows={4}
                value={profile.interests.join(", ")}
                onChange={handleInterestChange}
                className="w-full rounded-xl border border-gray-300 p-3 outline-none"
                placeholder="Arrays, Graphs, DP"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={saving}
            >
              Save Changes
            </Button>

          </form>

        </Card>

        <Card className="p-8">

          <SectionHeading title="Account Actions" />

          <div className="mt-8 space-y-4">

            <Button
              variant="secondary"
              className="w-full"
              onClick={() => navigate("/profile-setup")}
            >
              Update Preferences
            </Button>

            <Button
                className="w-full"
                onClick={() => navigate("/settings")}
            >
                Account Settings
            </Button>

          </div>

        </Card>

      </div>
    </PageContainer>
  );
}

export default Profile;
