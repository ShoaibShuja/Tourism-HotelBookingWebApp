"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <section className="shell py-16"><h1 className="text-2xl font-semibold">Something went wrong</h1><button className="mt-4 underline" onClick={reset} type="button">Try again</button></section>;
}
