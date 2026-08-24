import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  LuClipboard,
  LuDownload,
  LuFileText,
} from "react-icons/lu";
import ReactMarkdown from "react-markdown";

import PageContainer from "../../components/layout/PageContainer";
import Button from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Loader from "../../components/ui/Loader";
import { Heading, Text } from "../../components/ui/Typography";
import BookmarkButton from "../../components/ui/BookmarkButton";
import useBookmarks from "../../hooks/useBookmarks";
import useNotes from "../../hooks/useNotes";
import { downloadNote } from "../../services/notesService";

function Notes() {
  const navigate = useNavigate();
  const { topicId } = useParams();

  const { bookmarks, bookmarkItem, unbookmarkItem } = useBookmarks();
  const { notes, loading, error } = useNotes();

  const [downloading, setDownloading] = useState(false);

  const noteBookmark = bookmarks.find(
    (bookmark) =>
      bookmark.item_type === "note" &&
      bookmark.item_id === topicId
  );

  useEffect(() => {
    if (topicId && !notes) {
      navigate(`/topic-learning/${topicId}`);
    }
  }, [topicId, notes, navigate]);

  const handleDownload = async () => {
    if (!notes?.id) return;

    try {
      setDownloading(true);

      const blob = await downloadNote(notes.id);

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = `${notes.title}.pdf`;

      link.click();

      window.URL.revokeObjectURL(url);

    } catch (err) {

      console.error(err);

      alert("Unable to download notes.");

    } finally {

      setDownloading(false);

    }
  };

  if (loading) {
    return (
      <PageContainer>
        <Loader label="Loading Notes..." />
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <EmptyState
          title="Unable to load notes"
          description="Please try again."
        />
      </PageContainer>
    );
  }

  if (!notes) {
    return (
      <PageContainer>
        <EmptyState
          title="No Notes Available"
          description="No notes found for this topic."
        />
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
          Quick reference notes and insights to help you
          remember the key ideas behind each topic.
        </Text>

      </div>

      {topicId && (
        <BookmarkButton
          bookmarked={!!noteBookmark}
          onClick={async () => {
            if (noteBookmark) {
              await unbookmarkItem(noteBookmark._id);
            } else {
              await bookmarkItem("note", topicId);
            }
          }}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-3">

        {notes.sections?.map((section) => (

          <Card
            key={section.title}
            className="p-6"
          >

            <div className="flex items-center gap-3 text-primary-300">

              <LuFileText className="size-5" />

              <Heading
                as="h2"
                level="h3"
              >
                {section.title}
              </Heading>

            </div>

            <Text className="mt-4 text-text-secondary">
              {section.description}
            </Text>

          </Card>

        ))}

      </div>

      <div className="flex flex-wrap gap-3">

        <Button
          variant="secondary"
          loading={downloading}
          leftIcon={<LuDownload />}
          onClick={handleDownload}
        >
          Download PDF
        </Button>

        <Button
          onClick={() =>
            navigate("/topics")
          }
        >
          Continue Learning
        </Button>

      </div>

      <Card className="p-6">

        <div className="flex items-center justify-between">

          <div>

            <Heading
              as="h2"
              level="h3"
            >
              {notes.title}
            </Heading>

            <Text className="mt-2 text-text-muted">
              {notes.summary}
            </Text>

          </div>

          <LuClipboard
            className="size-6 text-primary-400"
          />

        </div>

        <div className="mt-6">

          <ReactMarkdown>
            {`## Summary

${notes.bullets
  ?.map((item) => `- ${item}`)
  .join("\n")}`}

          </ReactMarkdown>

        </div>

      </Card>

    </PageContainer>
  );
}

export default Notes;
