"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import {
  removeHotelImage,
  updateHotelImage,
  uploadListingImage,
} from "@/app/actions/admin";
import { ResilientImage } from "@/components/ui/resilient-image";
import type { AppLocale } from "@/i18n/routing";

type ImageRow = {
  id: string;
  alt_en: string;
  alt_fa: string;
  alt_ps: string;
  display_order: number;
  is_cover: boolean;
  url: string | null;
};

export function ImageManager({
  kind,
  listingId,
  locale,
  images = [],
}: {
  kind: "hotel" | "attraction";
  listingId: string;
  locale: AppLocale;
  images?: ImageRow[];
}) {
  const t = useTranslations("HotelAdmin");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; failed: boolean }>();
  async function run(
    action: () => Promise<{ ok: boolean; code?: string }>,
    onSuccess?: () => void,
  ) {
    setPending(true);
    setNotice(undefined);
    try {
      const result = await action();
      if (result.ok) onSuccess?.();
      setNotice({
        failed: !result.ok,
        text: t(
          result.ok
            ? "saved"
            : result.code === "conflict"
              ? "keepImage"
              : result.code === "invalid"
                ? "imageInvalid"
                : "actionFailed",
        ),
      });
    } catch {
      setNotice({ failed: true, text: t("actionFailed") });
    } finally {
      setPending(false);
    }
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || file.size > 4 * 1024 * 1024) {
      setNotice({ failed: true, text: t("imageInvalid") });
      return;
    }
    data.set("kind", kind);
    data.set("listingId", listingId);
    void run(
      () => uploadListingImage(data, locale),
      () => form.reset(),
    );
  }

  return (
    <section className="bg-surface rounded-xl border p-4 sm:p-5">
      <h2 className="text-xl font-semibold">{t("photos")}</h2>
      <p className="text-muted-foreground mt-1 text-sm">{t("imageHelp")}</p>
      {notice ? (
        <p
          className={`mt-3 text-sm ${notice.failed ? "text-destructive" : "text-primary"}`}
          role={notice.failed ? "alert" : "status"}
        >
          {notice.text}
        </p>
      ) : null}
      {images.length ? (
        <ul className="mt-4 divide-y">
          {images.map((image) => (
            <li
              className="grid gap-3 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]"
              key={image.id}
            >
              <div className="relative aspect-[4/3] max-w-48 overflow-hidden rounded-md">
                <ResilientImage
                  alt={image[`alt_${locale}`]}
                  sizes="192px"
                  src={image.url}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm break-words">
                  {image[`alt_${locale}`]}{" "}
                  {image.is_cover ? (
                    <strong className="text-primary ms-1">{t("cover")}</strong>
                  ) : null}
                </p>
                <details>
                  <summary className="text-primary min-h-10 w-fit cursor-pointer py-2 text-sm font-medium">
                    {t("editPhoto")}
                  </summary>
                  <form
                    key={JSON.stringify([
                      image.alt_en,
                      image.alt_fa,
                      image.alt_ps,
                      image.display_order,
                      image.is_cover,
                    ])}
                    onSubmit={(event) => {
                      event.preventDefault();
                      const values = new FormData(event.currentTarget);
                      void run(() =>
                        updateHotelImage(
                          {
                            hotelId: listingId,
                            imageId: image.id,
                            alt: {
                              en: values.get("altEn"),
                              fa: values.get("altFa"),
                              ps: values.get("altPs"),
                            },
                            order: values.get("order"),
                            cover: values.has("cover"),
                          },
                          locale,
                        ),
                      );
                    }}
                  >
                    <fieldset disabled={pending} className="grid gap-2">
                      <AltFields
                        values={{ en: image.alt_en, fa: image.alt_fa, ps: image.alt_ps }}
                      />
                      <label className="grid gap-1 text-sm">
                        {t("photoOrder")}
                        <input
                          className="min-h-11 rounded-md border px-2"
                          type="number"
                          name="order"
                          min={0}
                          max={32766}
                          defaultValue={image.display_order}
                          required
                        />
                      </label>
                      <label className="flex min-h-10 items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          name="cover"
                          defaultChecked={image.is_cover}
                        />
                        {t("cover")}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          className="min-h-11 rounded-md border px-3 font-medium"
                          type="submit"
                        >
                          {t("savePhoto")}
                        </button>
                        <button
                          className="text-destructive min-h-11 rounded-md border px-3 font-medium"
                          type="button"
                          onClick={() => {
                            if (window.confirm(t("removePhotoConfirm")))
                              void run(() =>
                                removeHotelImage(listingId, image.id, locale),
                              );
                          }}
                        >
                          {t("removePhoto")}
                        </button>
                      </div>
                    </fieldset>
                  </form>
                </details>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      <form className="mt-4 border-t pt-4" onSubmit={upload}>
        <fieldset className="grid gap-3" disabled={pending}>
          <label className="grid gap-1 text-sm font-medium">
            {t("choosePhoto")}
            <input
              className="min-h-11 w-full rounded-md border p-2"
              accept="image/jpeg,image/png,image/webp"
              name="file"
              required
              type="file"
            />
          </label>
          <AltFields />
          <button
            className="bg-primary text-primary-foreground min-h-11 w-fit rounded-md px-4 font-semibold disabled:opacity-60"
            type="submit"
          >
            {t(pending ? "working" : "uploadPhoto")}
          </button>
        </fieldset>
      </form>
    </section>
  );
}

function AltFields({ values }: { values?: Record<AppLocale, string> }) {
  const t = useTranslations("HotelAdmin");
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {(["en", "fa", "ps"] as const).map((language) => (
        <label className="grid min-w-0 gap-1 text-sm" key={language}>
          {t(`alt_${language}`)}
          <input
            className="min-h-11 w-full rounded-md border px-2"
            dir={language === "en" ? "ltr" : "rtl"}
            lang={language}
            maxLength={180}
            name={language === "en" ? "altEn" : language === "fa" ? "altFa" : "altPs"}
            defaultValue={values?.[language]}
            required
          />
        </label>
      ))}
    </div>
  );
}
