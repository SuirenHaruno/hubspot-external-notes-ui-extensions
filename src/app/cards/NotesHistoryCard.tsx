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

const API_BASE_URL =
  "https://api.example.com/v1/contact-notes";

const SAMPLE_HISTORY = [
  "2026-01-15 - Demo User\nDiscussed sample onboarding checklist.",
  "2026-01-10 - Demo User\nSent fictional welcome materials.",
].join("\n\n---\n\n");

hubspot.extend(({ context }) => {
  const contactId = Number(context?.crm?.objectId);

  return (
    <NotesHistoryCard
      key={String(contactId)}
      contactId={contactId}
    />
  );
});

function NotesHistoryCard({
  contactId,
}: {
  contactId: number;
}) {
  const [history, setHistory] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  const loading = useRef(false);

  const validContact =
    Number.isSafeInteger(contactId) && contactId > 0;

  async function loadNotes() {
    if (loading.current || !validContact) return;

    loading.current = true;
    setIsLoading(true);
    setMessage("");
    setHistory("");
    setLoaded(false);

    let failure =
      "Unable to load note history. Try again or contact the app administrator.";

    try {
      let notes: string;

      if (DEMO_MODE) {
        notes = SAMPLE_HISTORY;
      } else {
        const response = await hubspot.fetch(
          `${API_BASE_URL}/${contactId}`,
          {
            method: "GET",
            timeout: 15000,
          }
        );

        if (!response.ok) {
          failure =
            `Unable to load note history (HTTP ${response.status}).`;

          throw new Error("HTTP error");
        }

        const data = await response.json();

        if (
          data?.success !== true ||
          typeof data?.notes !== "string"
        ) {
          throw new Error("Invalid history response");
        }

        notes = data.notes;
      }

      setHistory(notes.replace(/\r\n?/g, "\n"));
      setLoaded(true);
    } catch {
      setMessage(failure);
    } finally {
      loading.current = false;
      setIsLoading(false);
    }
  }

  return (
    <Flex direction="column" gap="md">
      <Flex direction="row" gap="sm" align="center">
        <Text format={{ fontWeight: "bold" }}>
          External Notes History
        </Text>

        <Tag variant="info">
          {DEMO_MODE ? "Demo mode" : "Read only"}
        </Tag>
      </Flex>

      <Text>
        {DEMO_MODE
          ? "Displays fictional sample history."
          : "Load note history from the external service."}
      </Text>

      {!validContact && (
        <Alert title="Contact unavailable" variant="warning">
          Reopen the contact record to load history.
        </Alert>
      )}

      <LoadingButton
        variant="primary"
        loading={isLoading}
        disabled={!validContact || isLoading}
        onClick={loadNotes}
      >
        Load External Notes
      </LoadingButton>

      {message && (
        <Alert title="History unavailable" variant="warning">
          {message}
        </Alert>
      )}

      {loaded && !history && (
        <Text>No external notes found.</Text>
      )}

      <Divider />

      <TextArea
        label="Previous notes"
        name="external_note_history"
        rows={12}
        readOnly={true}
        value={history}
        placeholder="Click Load External Notes to view history."
      />
    </Flex>
  );
}