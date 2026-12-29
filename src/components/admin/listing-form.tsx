"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { saveListing } from "@/app/actions/admin";
import { MapEmbed, type MapLabels } from "@/components/discovery/map-embed";
import {
  listingSchema,
  type ListingFormInput,
  type ListingInput,
} from "@/lib/admin/schema";

type Ref = { id: number | string; name: string; provinceId?: number };

function toCoordinate(value: unknown) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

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
  const t = useTranslations("Admin");
  const hotelT = useTranslations("HotelAdmin");
  const [saved, setSaved] = useState(false);
  const mapT = useTranslations("Detail");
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
  const latitudeValue = useWatch({ control: form.control, name: "latitude" });
  const longitudeValue = useWatch({ control: form.control, name: "longitude" });
  const latitude = toCoordinate(latitudeValue);
  const longitude = toCoordinate(longitudeValue);
  const savedLatitude = initial?.latitude ?? null;
  const savedLongitude = initial?.longitude ?? null;
  const mapLabels: MapLabels = {
    load: t("chooseOnMap"),
    loading: mapT("mapLoading"),
    failed: mapT("mapFailed"),
    retry: mapT("mapRetry"),
    reset: mapT("mapReset"),
    external: mapT("mapExternal"),
    zoomIn: mapT("mapZoomIn"),
    zoomOut: mapT("mapZoomOut"),
    fullscreen: mapT("mapFullscreen"),
    exitFullscreen: mapT("mapExitFullscreen"),
    marker: mapT("mapMarker"),
    cooperativeGesture: mapT("mapCooperativeGesture"),
  };

  useEffect(() => {
    const leave = (event: BeforeUnloadEvent) => {
      if (form.formState.isDirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [form.formState.isDirty]);

  const setCoordinates = (nextLatitude: number, nextLongitude: number) => {
    form.setValue("latitude", nextLatitude, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    form.setValue("longitude", nextLongitude, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const setLocationValues = (
    nextLatitude: number | null,
    nextLongitude: number | null,
  ) => {
    form.setValue("latitude", nextLatitude ?? undefined, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    form.setValue("longitude", nextLongitude ?? undefined, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const submit = form.handleSubmit(async (values) => {
    setSaved(false);
    form.clearErrors("root");
    const result = await saveListing(values, locale).catch(
      () => ({ ok: false, code: "failed" }) as const,
    );
    if (!result.ok) {
      form.setError("root", {
        message:
          result.code === "unauthorized"
            ? t("administratorRequired")
            : result.code === "conflict"
              ? hotelT("slugTaken")
              : t("saveFailed"),
      });
      return;
    }
    form.reset(values);
    if (initial?.id && kind === "hotel") {
      setSaved(true);
      return;
    }
    router.push(
      `/${locale}/admin/${kind === "hotel" ? "hotels" : "attractions"}/${result.id}`,
    );
  });
  const errors = Object.keys(form.formState.errors);

  return (
    <form className="mt-7 grid gap-6" onSubmit={submit}>
      {saved && !form.formState.isDirty && kind === "hotel" ? (
        <p className="text-primary text-sm" role="status">
          {hotelT("saved")}
        </p>
      ) : null}
      {errors.length ? (
        <div
          className="border-destructive bg-destructive/5 text-destructive rounded-md border p-4 text-sm"
          role="alert"
        >
          <strong>{form.formState.errors.root?.message ?? t("checkFields")}</strong>
        </div>
      ) : null}
      <section className="bg-surface rounded-lg border p-5">
        <h2 className="text-xl font-semibold">{t("basics")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            {t("slug")}
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              {...form.register("slug")}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {t("province")}
            <select
              className="bg-background min-h-11 rounded-md border px-3"
              defaultValue=""
            >
              <option value="">{t("chooseProvince")}</option>
              {references.provinces.map((province) => (
                <option key={province.id} value={province.id}>
                  {province.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {t("city")}
            <select
              className="bg-background min-h-11 rounded-md border px-3"
              {...form.register("cityId")}
            >
              <option value="">{t("chooseCity")}</option>
              {references.cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {t("latitude")}
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              inputMode="decimal"
              step="0.000001"
              type="number"
              {...form.register("latitude")}
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            {t("longitude")}
            <input
              className="bg-background min-h-11 rounded-md border px-3"
              inputMode="decimal"
              step="0.000001"
              type="number"
              {...form.register("longitude")}
            />
          </label>
          {kind === "hotel" ? (
            <>
              <label className="grid gap-1 text-sm font-medium">
                {t("pricePerNight")}
                <input
                  className="bg-background min-h-11 rounded-md border px-3"
                  type="number"
                  {...form.register("basePriceAfn")}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                {t("starRating")}
                <input
                  className="bg-background min-h-11 rounded-md border px-3"
                  max="5"
                  min="1"
                  step="0.5"
                  type="number"
                  {...form.register("starRating")}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                {t("maximumGuests")}
                <input
                  className="bg-background min-h-11 rounded-md border px-3"
                  min="1"
                  type="number"
                  {...form.register("maxGuests")}
                />
              </label>
            </>
          ) : null}
        </div>
        <div className="mt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">{t("mapPickerTitle")}</h3>
              <p className="text-muted-foreground text-sm">{t("mapPickerHelp")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="bg-background min-h-10 rounded-md border px-3 text-sm font-semibold"
                onClick={() => setLocationValues(savedLatitude, savedLongitude)}
                type="button"
              >
                {t("resetLocation")}
              </button>
              <button
                className="bg-background min-h-10 rounded-md border px-3 text-sm font-semibold"
                onClick={() => setLocationValues(null, null)}
                type="button"
              >
                {t("clearLocation")}
              </button>
            </div>
          </div>
          <MapEmbed
            labels={mapLabels}
            latitude={latitude}
            locale={locale}
            longitude={longitude}
            mode="picker"
            onCoordinatesChange={setCoordinates}
            title={t("mapPickerTitle")}
            unavailableLabel={mapT("mapUnavailable")}
          />
        </div>
      </section>
      {(["en", "fa", "ps"] as const).map((language) => (
        <section className="bg-surface rounded-lg border p-5" key={language}>
          <h2 className="text-xl font-semibold">
            {t("languageContent", { language: language.toUpperCase() })}
          </h2>
          <div className="mt-4 grid gap-3">
            <label className="grid gap-1 text-sm font-medium">
              {t("listingTitle")}
              <input
                className="bg-background min-h-11 rounded-md border px-3"
                {...form.register(`title.${language}`)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              {t("category")}
              <input
                className="bg-background min-h-11 rounded-md border px-3"
                {...form.register(`category.${language}`)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              {t("summary")}
              <textarea
                className="bg-background rounded-md border px-3 py-2"
                {...form.register(`summary.${language}`)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              {t("listingDescription")}
              <textarea
                className="bg-background min-h-32 rounded-md border px-3 py-2"
                {...form.register(`description.${language}`)}
              />
            </label>
            {kind === "hotel" ? (
              <label className="grid gap-1 text-sm font-medium">
                {t("address")}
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
          <h2 className="text-xl font-semibold">{t("amenities")}</h2>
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
        {form.formState.isSubmitting ? t("savingListing") : t("saveListing")}
      </button>
    </form>
  );
}
