import { requireAdministrator } from "@/lib/auth/require-user";
export default async function InquiriesPage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  const { supabase } = await requireAdministrator(locale);
  const { data, error } = await supabase
    .from("contact_inquiries")
    .select("id, sender_name, sender_email, message, status, admin_note, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (
    <section className="shell section-space">
      <p className="eyebrow">Administration</p>
      <h1 className="text-4xl font-semibold">Inquiries</h1>
      <div className="mt-8 grid gap-3">
        {data.length ? (
          data.map((item) => (
            <article className="bg-surface rounded-lg border p-5" key={item.id}>
              <div className="flex justify-between gap-3">
                <h2 className="font-semibold">{item.sender_name}</h2>
                <span className="text-muted-foreground text-sm">{item.status}</span>
              </div>
              <p className="text-muted-foreground text-sm">{item.sender_email}</p>
              <p className="mt-3">{item.message}</p>
              {item.admin_note ? (
                <p className="border-primary mt-3 border-s ps-3 text-sm">
                  {item.admin_note}
                </p>
              ) : null}
            </article>
          ))
        ) : (
          <p className="bg-surface-muted rounded-lg border p-5">No inquiries yet.</p>
        )}
      </div>
    </section>
  );
}
