import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const RESEND_FROM_EMAIL = Deno.env.get("RESEND_FROM_EMAIL");
const ADMIN_NOTIFICATION_EMAIL = Deno.env.get("ADMIN_NOTIFICATION_EMAIL");
const CRON_SECRET = Deno.env.get("NOTIFICATION_CRON_SECRET");
const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

const copy = {
  en: {
    booking_requested: ["New booking request", "A new booking request needs review."],
    booking_confirmed: [
      "Booking confirmed",
      "Your booking request has been confirmed. Pay at the property.",
    ],
    booking_rejected: ["Booking update", "Your booking request could not be confirmed."],
  },
  fa: {
    booking_requested: ["درخواست رزرو تازه", "یک درخواست رزرو تازه نیاز به بررسی دارد."],
    booking_confirmed: [
      "رزرو تأیید شد",
      "درخواست رزرو شما تأیید شد. پرداخت در محل انجام می‌شود.",
    ],
    booking_rejected: ["به‌روزرسانی رزرو", "درخواست رزرو شما تأیید نشد."],
  },
  ps: {
    booking_requested: [
      "د خوندي کولو نوې غوښتنه",
      "د خوندي کولو نوې غوښتنه ارزونې ته اړتیا لري.",
    ],
    booking_confirmed: [
      "خوندي کول تایید شول",
      "ستاسې غوښتنه تایید شوه. پیسې په ځای کې ورکړئ.",
    ],
    booking_rejected: ["د خوندي کولو بدلون", "ستاسې غوښتنه تایید نه شوه."],
  },
} as const;

Deno.serve(async (request) => {
  if (!CRON_SECRET)
    return new Response("Notification configuration missing", { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${CRON_SECRET}`)
    return new Response("Unauthorized", { status: 401 });
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !ADMIN_NOTIFICATION_EMAIL)
    return new Response("Notification configuration missing", { status: 503 });
  const staleBefore = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const { error: recoveryError } = await supabase
    .from("notification_outbox")
    .update({ status: "failed", last_error_code: "processing_timeout" })
    .eq("status", "processing")
    .lt("updated_at", staleBefore);
  if (recoveryError) return new Response("Outbox unavailable", { status: 500 });
  const { data: rows, error } = await supabase
    .from("notification_outbox")
    .select("id, event, recipient_email, locale, attempts")
    .in("status", ["pending", "failed"])
    .lt("attempts", 5)
    .order("created_at")
    .limit(20);
  if (error) return new Response("Outbox unavailable", { status: 500 });
  for (const row of rows) {
    const { data: locked } = await supabase
      .from("notification_outbox")
      .update({ status: "processing", attempts: row.attempts + 1, last_error_code: null })
      .eq("id", row.id)
      .in("status", ["pending", "failed"])
      .select("id")
      .maybeSingle();
    if (!locked) continue;
    const [subject, text] = copy[row.locale][row.event];
    const to =
      row.recipient_email === "administrator"
        ? ADMIN_NOTIFICATION_EMAIL
        : row.recipient_email;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${RESEND_API_KEY}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ from: RESEND_FROM_EMAIL, to: [to], subject, text }),
      });
      if (response.ok) {
        const body = await response.json();
        await supabase
          .from("notification_outbox")
          .update({
            status: "sent",
            provider_message_id: typeof body.id === "string" ? body.id : null,
            sent_at: new Date().toISOString(),
          })
          .eq("id", row.id);
      } else
        await supabase
          .from("notification_outbox")
          .update({ status: "failed", last_error_code: `resend_${response.status}` })
          .eq("id", row.id);
    } catch {
      await supabase
        .from("notification_outbox")
        .update({ status: "failed", last_error_code: "provider_network_error" })
        .eq("id", row.id);
    }
  }
  return Response.json({ ok: true });
});
