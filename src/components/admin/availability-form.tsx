"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useForm } from "react-hook-form";
import { deleteAvailabilityBlock, saveAvailabilityBlock } from "@/app/actions/admin";
import { availabilityBlockSchema } from "@/lib/admin/schema";
import type { AppLocale } from "@/i18n/routing";

export function AvailabilityForm({
  hotels,
  locale,
  hotelId,
  initial,
}: {
  hotels: Array<{ id: string; title: string }>;
  locale: AppLocale;
  hotelId?: string;
  initial?: {
    id: string;
    hotelId: string;
    checkIn: string;
    checkOut: string;
    note: string;
  };
}) {
  const t = useTranslations("HotelAdmin");
  const detail = useTranslations("Detail");
  const [message, setMessage] = useState<string>();
  const [removing, setRemoving] = useState(false);
  const defaults = initial ?? {
    hotelId: hotelId ?? "",
    checkIn: "",
    checkOut: "",
    note: "",
  };
  const form = useForm<z.infer<typeof availabilityBlockSchema>>({
    resolver: zodResolver(availabilityBlockSchema),
    defaultValues: defaults,
  });
  const pending = form.formState.isSubmitting || removing;
  const submit = form.handleSubmit(async (values) => {
    setMessage(undefined);
    try {
      const result = await saveAvailabilityBlock(values, locale);
      if (!result.ok) {
        form.setError("root", {
          message: t(result.code === "conflict" ? "blockConflict" : "actionFailed"),
        });
        return;
      }
      form.reset(initial ? values : defaults);
      setMessage(t("saved"));
    } catch {
      form.setError("root", { message: t("actionFailed") });
    }
  });

  async function remove(id: string) {
    if (!window.confirm(t("removeBlockConfirm"))) return;
    setRemoving(true);
    try {
      const result = await deleteAvailabilityBlock(id, locale);
      if (!result.ok) form.setError("root", { message: t("actionFailed") });
    } catch {
      form.setError("root", { message: t("actionFailed") });
    } finally {
      setRemoving(false);
    }
  }

  const input = "bg-background min-h-11 w-full min-w-0 rounded-md border px-2";
  return (
    <form onSubmit={submit}>
      <fieldset disabled={pending} className="grid gap-3">
        {!initial ? (
          <legend className="mb-3 text-lg font-semibold">{t("addBlock")}</legend>
        ) : null}
        {form.formState.errors.root || form.formState.errors.checkOut ? (
          <p className="text-destructive text-sm" role="alert">
            {form.formState.errors.root?.message ?? t("blockDateOrder")}
          </p>
        ) : null}
        <label className="grid gap-1 text-sm font-medium">
          {t("hotel")}
          <select required className={input} {...form.register("hotelId")}>
            <option value="">{t("chooseHotel")}</option>
            {hotels.map((hotel) => (
              <option key={hotel.id} value={hotel.id}>
                {hotel.title}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            {detail("checkIn")}
            <input className={input} required type="date" {...form.register("checkIn")} />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            {detail("checkOut")}
            <input
              className={input}
              required
              type="date"
              aria-invalid={Boolean(form.formState.errors.checkOut)}
              {...form.register("checkOut")}
            />
          </label>
        </div>
        <label className="grid gap-1 text-sm font-medium">
          {t("blockNote")}
          <textarea
            className={`${input} py-2`}
            maxLength={1000}
            {...form.register("note")}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold disabled:opacity-60"
            type="submit"
          >
            {pending ? t("working") : t("saveBlock")}
          </button>
          {initial ? (
            <button
              className="text-destructive min-h-11 rounded-md border px-4 font-semibold"
              onClick={() => remove(initial.id)}
              type="button"
            >
              {t("removeBlock")}
            </button>
          ) : null}
        </div>
        {message ? (
          <p role="status" className="text-primary text-sm">
            {message}
          </p>
        ) : null}
      </fieldset>
    </form>
  );
}
