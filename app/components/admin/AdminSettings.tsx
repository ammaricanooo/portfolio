"use client";

import { useRef, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { useToast } from "../ToastProvider";
import { AdminPageHeader, StickySaveBar, useAdminFormShortcuts } from "./AdminFormUi";
import type { SiteProfileSetting } from "../../lib/types";

export default function AdminSettings({
  initialProfile,
}: {
  initialProfile: SiteProfileSetting;
}) {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [profile, setProfile] = useState<SiteProfileSetting>(initialProfile);
  const [savedProfile, setSavedProfile] = useState<SiteProfileSetting>(initialProfile);
  const [busy, setBusy] = useState(false);

  const isDirty = JSON.stringify(profile) !== JSON.stringify(savedProfile);
  useAdminFormShortcuts({ formRef, isDirty, busy });

  return (
    <div>
      <AdminPageHeader
        eyebrow="/Admin · System"
        title="Profile Settings"
        description="Update public identity, contact email, GitHub username, and availability status."
      />

      <form
        ref={formRef}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            const supabase = createClient();
            const { error } = await supabase.from("site_settings").upsert({
              key: "profile",
              value: JSON.parse(JSON.stringify(profile)),
            });
            if (error) {
              toast(error.message, "error");
              return;
            }
            setSavedProfile(profile);
            toast("Profile settings updated.", "success");
          } finally {
            setBusy(false);
          }
        }}
        className="grid max-w-3xl grid-cols-1 gap-4 border border-zinc-200 bg-zinc-50 p-6 md:grid-cols-2 dark:border-zinc-800 dark:bg-black"
      >
        <input
          value={profile.name}
          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          placeholder="Name"
          className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
        />
        <input
          value={profile.email}
          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          placeholder="Email"
          className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
        />
        <input
          value={profile.location}
          onChange={(e) => setProfile({ ...profile, location: e.target.value })}
          placeholder="Location"
          className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
        />
        <input
          value={profile.github_username}
          onChange={(e) => setProfile({ ...profile, github_username: e.target.value })}
          placeholder="GitHub Username"
          className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
        />
        <input
          value={profile.availability_en}
          onChange={(e) => setProfile({ ...profile, availability_en: e.target.value })}
          placeholder="Availability (EN)"
          className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
        />
        <input
          value={profile.availability_id}
          onChange={(e) => setProfile({ ...profile, availability_id: e.target.value })}
          placeholder="Availability (ID)"
          className="border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-black"
        />
        <label className="inline-flex items-center gap-2 font-mono text-xs uppercase cursor-pointer">
          <input
            type="checkbox"
            checked={profile.available}
            onChange={(e) => setProfile({ ...profile, available: e.target.checked })}
          />
          <span>Show Availability Badge</span>
        </label>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="bg-black px-5 py-2.5 font-mono text-[10px] uppercase tracking-widest text-white dark:bg-white dark:text-black cursor-pointer disabled:opacity-40"
          >
            {busy ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>

      <StickySaveBar
        visible={isDirty}
        busy={busy}
        onReset={() => setProfile(savedProfile)}
        onSave={() => formRef.current?.requestSubmit()}
      />
    </div>
  );
}
