import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuClipboard, LuDownload, LuFileText } from "react-icons/lu";
import ReactMarkdown from "react-markdown";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import SectionHeading from "../../components/ui/SectionHeading";
import { Heading, Text } from "../../components/ui/Typography";
import { getNotes } from "../../services/notesService";

function Notes() {
  const navigate = useNavigate();

  const [notes, setNotes] = useState(null);

  useEffect(() => {
    getNotes().then(setNotes);
  }, []);

  if (!notes) {
    return (
      <PageContainer>
        <Loader label="Loading notes" />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-10 pb-12">
      <div className="space-y-3">
        <Heading as="h1" level="h1">
          Notes
        </Heading>

        <Text className="max-w-2xl text-text-secondary">
          Quick reference notes and insights to help you remember the key ideas
          behind each topic.
        </Text>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {notes.sections.map((section) => (
          <Card key={section.title} className="p-6">
            <div className="flex items-center gap-3 text-primary-300">
              <LuFileText className="size-5" aria-hidden="true" />
              <Heading as="h2" level="h3" className="text-white">
                {section.title}
              </Heading>
            </div>

            <Text className="mt-4 text-text-secondary">
              {section.description}
            </Text>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          leftIcon={<LuDownload className="size-4" />}
          variant="secondary"
        >
          Download PDF
        </Button>

        <Button onClick={() => navigate("/topic-learning")}>
          Continue learning
        </Button>
      </div>

      <div className="rounded-3xl border border-border-default bg-bg-elevated/80 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Heading as="h2" level="h3" className="text-white">
              {notes.title}
            </Heading>

            <Text className="mt-2 text-text-muted">
              {notes.summary}
            </Text>
          </div>

          <div className="rounded-2xl bg-primary-500/10 p-3 text-primary-300">
            <LuClipboard className="size-5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-border-default bg-bg-base/70 p-5">
          <div className="space-y-3 text-text-secondary">
            <ReactMarkdown>
              {`## Summary\n\n- ${notes.bullets.join("\n- ")}`}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

export default Notes;