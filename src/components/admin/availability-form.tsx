"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { saveAvailabilityBlock } from "@/app/actions/admin";
import { availabilityBlockSchema } from "@/lib/admin/schema";
export function AvailabilityForm({
  hotels,
  locale,
}: {
  hotels: Array<{ id: string; title: string }>;
  locale: "en" | "fa" | "ps";
}) {
  const form = useForm({ resolver: zodResolver(availabilityBlockSchema) });
  const submit = form.handleSubmit(async (values) => {
    const result = await saveAvailabilityBlock(values, locale);
    if (!result.ok)
      form.setError("root", {
        message:
          result.code === "conflict"
            ? "This range conflicts with a confirmed booking."
            : "Could not save the availability block.",
      });
    else form.reset();
  });
  return (
    <form className="bg-surface grid gap-3 rounded-lg border p-5" onSubmit={submit}>
      <h2 className="text-lg font-semibold">Add availability block</h2>
      {form.formState.errors.root ? (
        <p className="text-destructive text-sm" role="alert">
          {form.formState.errors.root.message}
        </p>
      ) : null}
      <label className="grid gap-1 text-sm font-medium">
        Hotel
        <select
          className="bg-background min-h-11 rounded-md border px-3"
          {...form.register("hotelId")}
        >
          <option value="">Choose a hotel</option>
          {hotels.map((hotel) => (
            <option key={hotel.id} value={hotel.id}>
              {hotel.title}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Check-in
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          type="date"
          {...form.register("checkIn")}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Check-out
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          type="date"
          {...form.register("checkOut")}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Note (optional)
        <textarea
          className="bg-background rounded-md border px-3 py-2"
          {...form.register("note")}
        />
      </label>
      <button
        className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold"
        type="submit"
      >
        Save block
      </button>
    </form>
  );
}
