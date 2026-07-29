import { useNavigate } from "react-router-dom";
import { LuShield, LuMail, LuMapPin } from "react-icons/lu";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import { useProfile } from "../../hooks/useProfile";

function Profile() {
  const navigate = useNavigate();
  const { profile, loading } = useProfile();

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">Profile</Heading>
        <Text className="max-w-2xl text-text-secondary">Manage your learner profile, preferences, and account settings.</Text>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-8">
          <SectionHeading title={profile.name} subtitle={profile.title} />
          <div className="mt-8 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-border-default bg-bg-elevated/80 p-5">
                <div className="flex items-center gap-3 text-primary-300"><LuMail className="size-5" aria-hidden="true" /><Text className="font-medium text-white">Email</Text></div>
                <Text className="mt-3 text-text-muted">{profile.email}</Text>
              </div>
              <div className="rounded-3xl border border-border-default bg-bg-elevated/80 p-5">
                <div className="flex items-center gap-3 text-primary-300"><LuMapPin className="size-5" aria-hidden="true" /><Text className="font-medium text-white">Location</Text></div>
                <Text className="mt-3 text-text-muted">{profile.location}</Text>
              </div>
            </div>

            <div className="rounded-3xl border border-border-default bg-bg-elevated/80 p-5">
              <div className="flex items-center gap-3 text-primary-300"><LuShield className="size-5" aria-hidden="true" /><Text className="font-medium text-white">Learning style</Text></div>
              <Text className="mt-3 text-text-muted">{profile.style}</Text>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.interests.map((interest) => <span key={interest} className="rounded-full border border-border-default px-3 py-1 text-sm text-text-muted">{interest}</span>)}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-8">
          <SectionHeading title="Account actions" />
          <div className="mt-8 space-y-4">
            <Button variant="secondary" className="w-full" onClick={() => navigate("/profile-setup")}>Update preferences</Button>
            <Button className="w-full" onClick={() => navigate("/settings")}>Account settings</Button>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}

export default Profile;
