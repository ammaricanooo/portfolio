"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import { AdminPageHeader } from "./AdminFormUi";
import type { ContactMessageItem } from "../../lib/types";

export default function AdminMessages({
  initialMessages,
}: {
  initialMessages: ContactMessageItem[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const confirm = useConfirm();
  const [messages, setMessages] = useState<ContactMessageItem[]>(initialMessages);
  const unreadCount = messages.filter((m) => m.status === "new").length;

  return (
    <div>
      <AdminPageHeader
        eyebrow="/Admin · Community"
        title="Inbox"
        description={`${unreadCount} unread message(s) out of ${messages.length} total.`}
      />

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {messages.length === 0 ? (
          <p className="py-10 font-mono text-xs uppercase tracking-widest text-zinc-500">
            No contact messages yet.
          </p>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="flex flex-wrap items-start justify-between gap-4 py-5">
              <div className="max-w-2xl space-y-1">
                <p className="font-mono text-xs font-semibold">
                  {m.name} <span className="font-normal text-zinc-500">({m.email})</span>{" "}
                  <span className="ml-2 border border-zinc-400 px-1.5 py-0.5 text-[9px] uppercase">
                    {m.status}
                  </span>
                </p>
                {m.subject && <p className="font-serif text-lg">{m.subject}</p>}
                <p className="whitespace-pre-wrap text-sm text-zinc-700 dark:text-zinc-300">
                  {m.message}
                </p>
                <p className="font-mono text-[10px] text-zinc-500">{m.created_at.slice(0, 10)}</p>
              </div>
              <div className="flex gap-2 font-mono text-[10px] uppercase">
                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus = m.status === "new" ? "read" : "new";
                    const supabase = createClient();
                    const { data, error } = await supabase
                      .from("contact_messages")
                      .update({ status: nextStatus })
                      .eq("id", m.id)
                      .select("*")
                      .single();
                    if (error || !data) {
                      toast(error?.message || "Update failed.", "error");
                      return;
                    }
                    setMessages((prev) =>
                      prev.map((x) => (x.id === m.id ? (data as ContactMessageItem) : x))
                    );
                    router.refresh();
                    toast(`Marked as ${nextStatus}.`, "success");
                  }}
                  className="border border-zinc-300 px-3 py-1.5 cursor-pointer dark:border-zinc-700"
                >
                  {m.status === "new" ? "Mark Read" : "Mark Unread"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirm({
                      title: "Delete contact message?",
                      description: `Permanently delete message from ${m.name}.`,
                      confirmLabel: "Delete",
                      destructive: true,
                    });
                    if (!ok) return;
                    const supabase = createClient();
                    const { error } = await supabase.from("contact_messages").delete().eq("id", m.id);
                    if (error) {
                      toast(error.message, "error");
                      return;
                    }
                    setMessages((prev) => prev.filter((x) => x.id !== m.id));
                    router.refresh();
                    toast("Contact message deleted.", "success");
                  }}
                  className="border border-zinc-300 px-3 py-1.5 cursor-pointer dark:border-zinc-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
