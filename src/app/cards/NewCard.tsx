import React, { useRef, useState } from "react";
import {
  hubspot,
  Flex,
  Text,
  TextArea,
  LoadingButton,
  Alert,
  Divider,
  Tag,
} from "@hubspot/ui-extensions";

const DEMO_MODE = true;
const API_URL = "https://api.example.com/v1/contact-notes";

type SavedNote = {
  noteId: string;
  savedAt: string;
};

hubspot.extend(({ context }) => {
  const contactId = Number(context?.crm?.objectId);

  return (
    <ExternalNoteCard
      key={String(contactId)}
      contactId={contactId}
    />
  );
});

function ExternalNoteCard({
  contactId,
}: {
  contactId: number;
}) {
  const [noteBody, setNoteBody] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [lastSaved, setLastSaved] =
    useState<SavedNote | null>(null);

  const saving = useRef(false);

  const validContact =
    Number.isSafeInteger(contactId) && contactId > 0;

  const hasUnsavedChanges =
    noteBody.trim().length > 0;

  async function saveNote() {
    if (saving.current) return;

    if (!validContact) {
      setMessage(
        "Contact context is unavailable. Reopen the record and try again."
      );
      return;
    }

    const noteText = noteBody.trim();

    if (noteText.length < 3 || noteText.length > 5000) {
      setMessage(
        "Enter a note between 3 and 5,000 characters."
      );
      return;
    }

    saving.current = true;
    setIsSaving(true);
    setMessage("");

    let failure =
      "The save could not be confirmed. Check note history before retrying.";

    try {
      let result: SavedNote;

      if (DEMO_MODE) {
        result = {
          noteId: `DEMO-${Date.now()}`,
          savedAt: new Date().toISOString(),
        };
      } else {
        const response = await hubspot.fetch(API_URL, {
          method: "POST",
          timeout: 15000,
          body: {
            contactId,
            noteText,
          },
        });

        if (!response.ok) {
          failure =
            `Save could not be confirmed (HTTP ${response.status}). Check history before retrying.`;

          throw new Error("HTTP error");
        }

        const data = await response.json();

        if (
          data?.success !== true ||
          typeof data?.noteId !== "string" ||
          !/^[A-Za-z0-9_-]{1,100}$/.test(data.noteId) ||
          typeof data?.savedAt !== "string" ||
          !Number.isFinite(Date.parse(data.savedAt))
        ) {
          throw new Error("Invalid acknowledgement");
        }

        result = {
          noteId: data.noteId,
          savedAt: new Date(data.savedAt).toISOString(),
        };
      }

      setLastSaved(result);
      setNoteBody("");
    } catch {
      setMessage(failure);
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  return (
    <Flex direction="column" gap="md">
      <Flex direction="row" gap="sm" align="center">
        <Text format={{ fontWeight: "bold" }}>
          External Contact Note
        </Text>

        <Tag variant="info">
          {DEMO_MODE ? "Demo mode" : "External API"}
        </Tag>
      </Flex>

      <Text>
        {DEMO_MODE
          ? "Use fictional notes only. Saving is simulated."
          : "Submit contact notes to an external service."}
      </Text>

      {!validContact && (
        <Alert title="Contact unavailable" variant="warning">
          Reopen the contact record before saving.
        </Alert>
      )}

      {hasUnsavedChanges && (
        <Alert
          title={isSaving ? "Saving note" : "Unsaved note"}
          variant="warning"
        >
          {isSaving
            ? "Keep this record open until saving finishes."
            : "Save your note before leaving this contact record."}
        </Alert>
      )}

      <Divider />

      <TextArea
        label="Contact note"
        name="external_note"
        rows={6}
        maxLength={5000}
        required={true}
        readOnly={isSaving}
        value={noteBody}
        placeholder="Enter a fictional contact note..."
        onChange={(value) =>
          setNoteBody(String(value ?? ""))
        }
      />

      {message && (
        <Alert title="Note not confirmed" variant="warning">
          {message}
        </Alert>
      )}

      <LoadingButton
        variant="primary"
        loading={isSaving}
        disabled={!validContact || isSaving}
        onClick={saveNote}
      >
        {DEMO_MODE ? "Simulate Save" : "Save External Note"}
      </LoadingButton>

      {lastSaved && (
        <Flex direction="column" gap="xs">
          <Divider />

          <Alert
            title={
              DEMO_MODE
                ? "Simulated save complete"
                : "External note saved"
            }
            variant="success"
          >
            {DEMO_MODE
              ? "No data was stored."
              : "The external service acknowledged the save."}
          </Alert>

          <Text>Note ID: {lastSaved.noteId}</Text>
          <Text>Saved at: {lastSaved.savedAt}</Text>
        </Flex>
      )}
    </Flex>
  );
}