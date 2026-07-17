"use client";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";

export function PresentationForm({
  fields,
  submit,
  notice,
}: {
  fields: {
    name: string;
    label: string;
    type: "email" | "password" | "text" | "textarea";
  }[];
  submit: string;
  notice: string;
}) {
  const [sent, setSent] = useState(false);
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      {fields.map((field) => (
        <label className="grid gap-1.5" key={field.name}>
          <span className="font-medium">{field.label}</span>
          {field.type === "textarea" ? (
            <textarea
              className="bg-background min-h-32 rounded-md border px-3 py-2"
              name={field.name}
              required
            />
          ) : (
            <input
              className="bg-background min-h-11 rounded-md border px-3 py-2"
              name={field.name}
              required
              type={field.type}
            />
          )}
        </label>
      ))}
      <button
        className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 rounded-md px-4 font-semibold"
        type="submit"
      >
        {submit}
      </button>
      {sent ? <Alert kind="success">{notice}</Alert> : null}
    </form>
  );
}
