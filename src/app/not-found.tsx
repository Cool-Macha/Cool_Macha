import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-8xl text-marigold">404</p>
      <h1 className="font-display text-4xl mt-2">Scene not found, macha</h1>
      <p className="text-muted mt-3">This page took an interval break. Let's get you back to the show.</p>
      <Link href="/" className="btn btn-primary mt-8">Back to home</Link>
    </div>
  );
}
