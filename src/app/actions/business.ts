"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdministrator, requireUser } from "@/lib/auth/require-user";

const localeSchema = z.enum(["en", "fa", "ps"]);
const uuid = z.string().uuid();
const text = (max: number) => z.string().trim().min(1).max(max);
const optionalDate = z.union([z.literal(""), z.iso.date()]);

export async function submitApplication(locale: "en" | "fa" | "ps", form: FormData) {
  const l = localeSchema.parse(locale);
  const parsed = z
    .object({ name: text(160), contact: text(500), notes: z.string().trim().max(2000) })
    .safeParse({
      name: form.get("name"),
      contact: form.get("contact"),
      notes: form.get("notes"),
    });
  if (!parsed.success) redirect(`/${l}/account/business?result=invalid`);
  const { supabase, user } = await requireUser(l);
  const { error } = await supabase
    .from("business_applications")
    .insert({
      user_id: user.id,
      business_name: parsed.data.name,
      contact_details: parsed.data.contact,
      notes: parsed.data.notes,
    });
  redirect(`/${l}/account/business?result=${error ? "failed" : "sent"}`);
}

export async function submitHotelRequest(locale: "en" | "fa" | "ps", form: FormData) {
  const l = localeSchema.parse(locale);
  const parsed = z
    .object({
      type: z.enum(["create", "manage", "change"]),
      hotel: z.union([z.literal(""), uuid]),
      details: text(10000),
    })
    .safeParse({
      type: form.get("type"),
      hotel: form.get("hotel"),
      details: form.get("details"),
    });
  if (!parsed.success || (parsed.data.type === "create") !== (parsed.data.hotel === ""))
    redirect(`/${l}/account/business?result=invalid`);
  const { supabase, user } = await requireUser(l);
  const { error } = await supabase
    .from("business_hotel_requests")
    .insert({
      user_id: user.id,
      request_type: parsed.data.type,
      hotel_id: parsed.data.hotel || null,
      details: parsed.data.details,
    });
  redirect(`/${l}/account/business?result=${error ? "failed" : "sent"}`);
}

export async function decideApplication(locale: "en" | "fa" | "ps", form: FormData) {
  const l = localeSchema.parse(locale);
  const parsed = z
    .object({ id: uuid, decision: z.enum(["approve", "reject"]), expiry: optionalDate })
    .safeParse({
      id: form.get("id"),
      decision: form.get("decision"),
      expiry: form.get("expiry"),
    });
  if (!parsed.success) redirect(`/${l}/admin/business?result=invalid`);
  const { supabase } = await requireAdministrator(l);
  const { error } = await supabase.rpc("review_business_application", {
    p_id: parsed.data.id,
    p_approve: parsed.data.decision === "approve",
    p_expires_at: parsed.data.expiry ? `${parsed.data.expiry}T23:59:59Z` : null,
  });
  redirect(`/${l}/admin/business?result=${error ? "failed" : "saved"}`);
}

export async function changeAccess(locale: "en" | "fa" | "ps", form: FormData) {
  const l = localeSchema.parse(locale);
  const parsed = z
    .object({ id: uuid, active: z.enum(["true", "false"]), expiry: optionalDate })
    .safeParse({
      id: form.get("id"),
      active: form.get("active"),
      expiry: form.get("expiry"),
    });
  if (!parsed.success) redirect(`/${l}/admin/business?result=invalid`);
  const { supabase } = await requireAdministrator(l);
  const { error } = await supabase.rpc("set_business_access", {
    p_user_id: parsed.data.id,
    p_active: parsed.data.active === "true",
    p_expires_at: parsed.data.expiry ? `${parsed.data.expiry}T23:59:59Z` : null,
  });
  redirect(`/${l}/admin/business?result=${error ? "failed" : "saved"}`);
}

export async function decideHotelRequest(locale: "en" | "fa" | "ps", form: FormData) {
  const l = localeSchema.parse(locale);
  const parsed = z
    .object({
      id: uuid,
      decision: z.enum(["approve", "reject"]),
      hotel: z.union([z.literal(""), uuid]),
      note: z.string().trim().max(2000),
    })
    .safeParse({
      id: form.get("id"),
      decision: form.get("decision"),
      hotel: form.get("hotel"),
      note: form.get("note"),
    });
  if (!parsed.success) redirect(`/${l}/admin/business?result=invalid`);
  const { supabase } = await requireAdministrator(l);
  const { error } = await supabase.rpc("review_business_hotel_request", {
    p_id: parsed.data.id,
    p_approve: parsed.data.decision === "approve",
    p_note: parsed.data.note,
    p_created_hotel_id: parsed.data.hotel || null,
  });
  redirect(`/${l}/admin/business?result=${error ? "failed" : "saved"}`);
}
