"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { updateProfile } from "@/app/actions/auth";
import { profileSchema, type ProfileInput } from "@/lib/booking/schema";

type Labels = {
  displayName: string;
  preferredLocale: string;
  save: string;
  saving: string;
  saved: string;
  failed: string;
  english: string;
  dari: string;
  pashto: string;
};

export function ProfileForm({
  defaults,
  labels,
}: {
  defaults: ProfileInput;
  labels: Labels;
}) {
  const [message, setMessage] = useState<string>();
  const form = useForm<ProfileInput>({
    defaultValues: defaults,
    resolver: zodResolver(profileSchema),
  });

  async function submit(values: ProfileInput) {
    setMessage(undefined);
    const result = await updateProfile(values);
    setMessage(result.error ? labels.failed : labels.saved);
  }

  return (
    <form className="grid gap-3" onSubmit={form.handleSubmit(submit)}>
      <label className="grid gap-1 text-sm font-medium">
        {labels.displayName}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          {...form.register("displayName")}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.preferredLocale}
        <select
          className="bg-background min-h-11 rounded-md border px-3"
          {...form.register("preferredLocale")}
        >
          <option value="en">{labels.english}</option>
          <option value="fa">{labels.dari}</option>
          <option value="ps">{labels.pashto}</option>
        </select>
      </label>
      <button
        className="min-h-11 rounded-md border px-4 font-semibold disabled:opacity-60"
        disabled={form.formState.isSubmitting}
        type="submit"
      >
        {form.formState.isSubmitting ? labels.saving : labels.save}
      </button>
      {message ? (
        <p aria-live="polite" className="text-muted-foreground text-sm">
          {message}
        </p>
      ) : null}
    </form>
  );
}
