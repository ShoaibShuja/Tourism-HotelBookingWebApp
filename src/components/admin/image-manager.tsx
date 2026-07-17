"use client";
import { useState } from "react";
import { uploadListingImage } from "@/app/actions/admin";
export function ImageManager({
  kind,
  listingId,
  locale,
}: {
  kind: "hotel" | "attraction";
  listingId: string;
  locale: "en" | "fa" | "ps";
}) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState({ en: "", fa: "", ps: "" });
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function upload() {
    if (!file || !alt.en || !alt.fa || !alt.ps) {
      setMessage("Choose an image and provide alt text in all languages.");
      return;
    }
    setPending(true);
    setMessage("Uploading image…");
    const formData = new FormData();
    formData.set("kind", kind);
    formData.set("listingId", listingId);
    formData.set("file", file);
    formData.set("altEn", alt.en);
    formData.set("altFa", alt.fa);
    formData.set("altPs", alt.ps);
    const result = await uploadListingImage(formData, locale);
    setPending(false);
    setMessage(
      result.ok
        ? "Image saved. Refresh to see it in the gallery."
        : result.code === "invalid"
          ? "Use a valid JPEG, PNG, or WebP image up to 8 MB."
          : "Upload failed. Try again.",
    );
  }
  return (
    <section className="bg-surface rounded-lg border p-5">
      <h2 className="text-xl font-semibold">Images</h2>
      <p className="text-muted-foreground mt-1 text-sm">JPEG, PNG, or WebP up to 8 MB.</p>
      <div className="mt-4 grid gap-3">
        <input
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          type="file"
        />
        <label className="grid gap-1 text-sm">
          English alt text
          <input
            className="min-h-11 rounded-md border px-3"
            onChange={(event) => setAlt({ ...alt, en: event.target.value })}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Dari alt text
          <input
            className="min-h-11 rounded-md border px-3"
            onChange={(event) => setAlt({ ...alt, fa: event.target.value })}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Pashto alt text
          <input
            className="min-h-11 rounded-md border px-3"
            onChange={(event) => setAlt({ ...alt, ps: event.target.value })}
          />
        </label>
        <button
          className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold disabled:opacity-60"
          disabled={pending}
          onClick={upload}
          type="button"
        >
          {pending ? "Uploading…" : "Upload image"}
        </button>
        {message ? (
          <p aria-live="polite" className="text-sm">
            {message}
          </p>
        ) : null}
      </div>
    </section>
  );
}
