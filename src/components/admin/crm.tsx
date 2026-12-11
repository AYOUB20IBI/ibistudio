"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addQuoteNote, setMessageStatus, updateQuoteStatus } from "@/server/actions/admin/crm";
import { AButton, AField, ASelect, ATextarea } from "./ui";

const QUOTE_STATUS_LABELS: Record<string, string> = {
  new: "Nouveau",
  in_review: "En étude",
  contacted: "Contacté",
  accepted: "Accepté",
  rejected: "Refusé",
  archived: "Archivé",
};

export function QuoteStatusControl({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <AField label="Statut" htmlFor="quote-status">
      <ASelect
        id="quote-status"
        defaultValue={status}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          start(async () => {
            const res = await updateQuoteStatus(id, next);
            if (res.ok) {
              toast.success(res.message ?? "Statut mis à jour.");
              router.refresh();
            } else toast.error(res.error);
          });
        }}
      >
        {Object.entries(QUOTE_STATUS_LABELS).map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </ASelect>
    </AField>
  );
}

export function QuoteNoteForm({ id }: { id: string }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim()) return;
        start(async () => {
          const res = await addQuoteNote(id, value);
          if (res.ok) {
            setValue("");
            toast.success(res.message ?? "Note ajoutée.");
            router.refresh();
          } else toast.error(res.error);
        });
      }}
      className="space-y-3"
    >
      <AField label="Ajouter une note interne" htmlFor="quote-note">
        <ATextarea id="quote-note" rows={3} value={value} maxLength={5000} onChange={(e) => setValue(e.target.value)} />
      </AField>
      <AButton type="submit" tone="dark" loading={pending} disabled={!value.trim()}>Ajouter la note</AButton>
    </form>
  );
}

/** Marks an unread message as read once it is opened (client-side, never during render). */
export function MarkAsRead({ id, unread }: { id: string; unread: boolean }) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (!unread || done.current) return;
    done.current = true;
    void setMessageStatus(id, "read").then((res) => res.ok && router.refresh());
  }, [id, unread, router]);
  return null;
}

export function MessageStatusButtons({ id, status }: { id: string; status: "unread" | "read" | "archived" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const set = (s: "unread" | "read" | "archived") =>
    start(async () => {
      const res = await setMessageStatus(id, s);
      if (res.ok) {
        toast.success(res.message ?? "Statut mis à jour.");
        router.refresh();
      } else toast.error(res.error);
    });
  return (
    <div className="flex flex-wrap gap-2">
      {status !== "unread" && <AButton tone="outline" loading={pending} onClick={() => set("unread")}>Marquer non lu</AButton>}
      {status !== "archived" ? (
        <AButton tone="outline" loading={pending} onClick={() => set("archived")}>Archiver</AButton>
      ) : (
        <AButton tone="outline" loading={pending} onClick={() => set("read")}>Désarchiver</AButton>
      )}
    </div>
  );
}
