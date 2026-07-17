import { CircleAlert, CircleCheck } from "lucide-react";
export function Alert({
  kind = "info",
  children,
}: {
  kind?: "info" | "success" | "error";
  children: React.ReactNode;
}) {
  const error = kind === "error";
  return (
    <div
      className={`flex gap-3 rounded-md border px-4 py-3 text-sm ${error ? "border-destructive/30 bg-destructive/5 text-destructive" : kind === "success" ? "border-success/30 bg-success/5 text-success" : "bg-surface-muted"}`}
      role={error ? "alert" : "status"}
    >
      {error ? (
        <CircleAlert aria-hidden="true" size={18} />
      ) : (
        <CircleCheck aria-hidden="true" size={18} />
      )}
      {children}
    </div>
  );
}
