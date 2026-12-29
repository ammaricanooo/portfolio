"use client";

import { useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useConfirm } from "../ConfirmDialogProvider";
import { useToast } from "../ToastProvider";
import { AdminPageHeader } from "./AdminFormUi";
import type { GuestbookEntry } from "../../lib/types";

export default function AdminGuestbook({
  initialGuestbook,
}: {
  initialGuestbook: GuestbookEntry[];
}) {
  const { toast } = useToast();
  const confirm = useConfirm();
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>(initialGuestbook);

  return (
    <div>
      <AdminPageHeader
        eyebrow="/Admin · Community"
        title="Guestbook"
        description="Pin, hide, restore, or remove visitor messages and replies."
      />

      <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {guestbook.length === 0 ? (
          <p className="py-10 font-mono text-xs uppercase tracking-widest text-zinc-500">
            No guestbook entries yet.
          </p>
        ) : (
          guestbook.map((g) => (
            <div key={g.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-semibold">
                  {g.author_name}{" "}
                  <span className="font-normal text-zinc-500">
                    {g.parent_id ? "(reply)" : ""}{" "}
                    {g.is_author ? "[AUTHOR]" : ""}{" "}
                    {g.is_pinned ? "[PINNED]" : ""}{" "}
                    {g.is_hidden ? "[HIDDEN]" : ""}{" "}
                    {g.edited_at ? "[EDITED]" : ""} · ♥ {g.likes_count}
                  </span>
                </p>
                <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{g.message}</p>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase">
                {!g.parent_id && (
                  <button
                    type="button"
                    onClick={async () => {
                      const supabase = createClient();
                      const { data, error } = await supabase
                        .from("guestbook_entries")
                        .update({ is_pinned: !g.is_pinned })
                        .eq("id", g.id)
                        .select("*")
                        .single();
                      if (error || !data) {
                        toast(error?.message || "Update failed.", "error");
                        return;
                      }
                      setGuestbook((prev) =>
                        prev.map((x) => (x.id === g.id ? (data as GuestbookEntry) : x))
                      );
                      toast(!g.is_pinned ? "Entry pinned." : "Entry unpinned.", "success");
                    }}
                    className="border border-zinc-300 px-3 py-1.5 cursor-pointer dark:border-zinc-700"
                  >
                    {g.is_pinned ? "Unpin" : "Pin"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    const supabase = createClient();
                    const { data, error } = await supabase
                      .from("guestbook_entries")
                      .update({ is_hidden: !g.is_hidden })
                      .eq("id", g.id)
                      .select("*")
                      .single();
                    if (error || !data) {
                      toast(error?.message || "Update failed.", "error");
                      return;
                    }
                    setGuestbook((prev) =>
                      prev.map((x) => (x.id === g.id ? (data as GuestbookEntry) : x))
                    );
                    toast(!g.is_hidden ? "Entry hidden." : "Entry restored.", "success");
                  }}
                  className="border border-zinc-300 px-3 py-1.5 cursor-pointer dark:border-zinc-700"
                >
                  {g.is_hidden ? "Show" : "Hide"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirm({
                      title: "Delete guestbook entry?",
                      description: `Remove message by ${g.author_name} and any replies attached to it.`,
                      confirmLabel: "Delete",
                      destructive: true,
                    });
                    if (!ok) return;
                    const supabase = createClient();
                    const { error } = await supabase.from("guestbook_entries").delete().eq("id", g.id);
                    if (error) {
                      toast(error.message, "error");
                      return;
                    }
                    setGuestbook((prev) => prev.filter((x) => x.id !== g.id && x.parent_id !== g.id));
                    toast("Guestbook entry deleted.", "success");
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
