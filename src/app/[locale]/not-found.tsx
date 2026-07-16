import Link from "next/link";

export default function NotFound() {
  return <section className="shell py-16"><h1 className="text-2xl font-semibold">Page not found</h1><Link className="mt-4 inline-block underline" href="/en">Return home</Link></section>;
}
