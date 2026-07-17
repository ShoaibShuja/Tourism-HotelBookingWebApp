"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { saveListing } from "@/app/actions/admin";
import {
  listingSchema,
  type ListingFormInput,
  type ListingInput,
} from "@/lib/admin/schema";
type Ref = { id: number | string; name: string; provinceId?: number };
export function ListingForm({
  locale,
  kind,
  references,
  initial,
}: {
  locale: "en" | "fa" | "ps";
  kind: "hotel" | "attraction";
  references: { cities: Ref[]; provinces: Ref[]; amenities: Ref[] };
  initial?: Partial<ListingInput>;
}) {
  const router = useRouter();
  const form = useForm<ListingFormInput, unknown, ListingInput>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      kind,
      slug: "",
      cityId: 0,
      title: { en: "", fa: "", ps: "" },
      summary: { en: "", fa: "", ps: "" },
      description: { en: "", fa: "", ps: "" },
      category: { en: "", fa: "", ps: "" },
      amenityIds: [],
      ...initial,
    },
  });
  useEffect(() => {
    const leave = (event: BeforeUnloadEvent) => {
      if (form.formState.isDirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [form.formState.isDirty]);
  const submit = form.handleSubmit(async (values) => {
    const result = await saveListing(values, locale);
    if (!result.ok) {
      form.setError("root", {
        message:
          result.code === "unauthorized"
            ? "Administrator permission is required."
            : "Could not save this listing.",
      });
      return;
    }
    router.push(
      `/${locale}/admin/${kind === "hotel" ? "hotels" : "attractions"}/${result.id}`,
    );
  });
  const errors = Object.keys(form.formState.errors);
  return (
    <form className="mt-7 grid gap-6" onSubmit={submit}>
      {errors.length ? (
        <div
          className="border-destructive bg-destructive/5 text-destructive rounded-md border p-4 text-sm"
          role="alert"
        >
          <strong>Check the highlighted fields.</strong>
          <ul>
            {errors.map((key) => (
              <li key={key}>{key}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <section className="bg-surface rounded-lg border p-5">
        <h2 className="text-xl font-semibold">Basics</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            Slug
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              {...form.register("slug")}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Province
            <select
              className="bg-background min-h-11 rounded-md border px-3"
              defaultValue=""
            >
              <option value="">Choose a province</option>
              {references.provinces.map((province) => (
                <option key={province.id} value={province.id}>
                  {province.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            City
            <select
              className="bg-background min-h-11 rounded-md border px-3"
              {...form.register("cityId")}
            >
              <option value="">Choose a city</option>
              {references.cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Latitude
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              type="number"
              step="0.000001"
              {...form.register("latitude")}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Longitude
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              type="number"
              step="0.000001"
              {...form.register("longitude")}
            />
          </label>
          {kind === "hotel" ? (
            <>
              <label className="grid gap-1 text-sm font-medium">
                Price per night (AFN)
                <input
                  className="bg-background min-h-11 rounded-md border px-3"
                  type="number"
                  {...form.register("basePriceAfn")}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                Star rating
                <input
                  className="bg-background min-h-11 rounded-md border px-3"
                  type="number"
                  min="1"
                  max="5"
                  step="0.5"
                  {...form.register("starRating")}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                Maximum guests
                <input
                  className="bg-background min-h-11 rounded-md border px-3"
                  type="number"
                  min="1"
                  {...form.register("maxGuests")}
                />
              </label>
            </>
          ) : null}
        </div>
      </section>
      {(["en", "fa", "ps"] as const).map((language) => (
        <section className="bg-surface rounded-lg border p-5" key={language}>
          <h2 className="text-xl font-semibold">{language.toUpperCase()} content</h2>
          <div className="mt-4 grid gap-3">
            <label className="grid gap-1 text-sm font-medium">
              Title
              <input
                className="bg-background min-h-11 rounded-md border px-3"
                {...form.register(`title.${language}`)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Category
              <input
                className="bg-background min-h-11 rounded-md border px-3"
                {...form.register(`category.${language}`)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Summary
              <textarea
                className="bg-background rounded-md border px-3 py-2"
                {...form.register(`summary.${language}`)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Description
              <textarea
                className="bg-background min-h-32 rounded-md border px-3 py-2"
                {...form.register(`description.${language}`)}
              />
            </label>
            {kind === "hotel" ? (
              <label className="grid gap-1 text-sm font-medium">
                Address
                <input
                  className="bg-background min-h-11 rounded-md border px-3"
                  {...form.register(`address.${language}`)}
                />
              </label>
            ) : null}
          </div>
        </section>
      ))}
      {kind === "hotel" ? (
        <section className="bg-surface rounded-lg border p-5">
          <h2 className="text-xl font-semibold">Amenities</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {references.amenities.map((amenity) => (
              <label className="flex gap-2" key={amenity.id}>
                <input
                  type="checkbox"
                  value={String(amenity.id)}
                  {...form.register("amenityIds")}
                />
                {amenity.name}
              </label>
            ))}
          </div>
        </section>
      ) : null}
      <button
        className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold"
        disabled={form.formState.isSubmitting}
        type="submit"
      >
        Save listing
      </button>
    </form>
  );
}
