import { useNavigate } from "react-router-dom";
import { LuSlidersHorizontal, LuBell, LuLock } from "react-icons/lu";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";

function Settings() {
  const navigate = useNavigate();

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">Settings</Heading>
        <Text className="max-w-2xl text-text-secondary">
          Configure your notifications, privacy, and learning preferences in one place.
        </Text>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <SectionHeading title="General" subtitle="App preferences and theme settings." />
          <Text className="mt-4 text-text-secondary">Adjust your default behavior and learning environment.</Text>
        </Card>

        <Card className="p-6">
          <SectionHeading title="Notifications" subtitle="Stay informed without overload." />
          <Text className="mt-4 text-text-secondary">Choose how often you receive practice reminders and status updates.</Text>
        </Card>

        <Card className="p-6">
          <SectionHeading title="Security" subtitle="Safe access and account protection." />
          <Text className="mt-4 text-text-secondary">Manage password settings and account recovery options.</Text>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => navigate("/profile")}>Back to profile</Button>
        <Button>Save settings</Button>
      </div>
    </PageContainer>
  );
}

export default Settings;
