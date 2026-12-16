// Brand icons (not included in lucide-react).
export function InstagramIcon(p: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={p.className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}
export function FacebookIcon(p: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={p.className} aria-hidden>
      <path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z" />
    </svg>
  );
}
export function TiktokIcon(p: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={p.className} aria-hidden>
      <path d="M16.5 3c.4 2.3 1.9 3.9 4 4.1v3.3c-1.5 0-2.9-.4-4-1.2v6.3c0 3.4-2.7 5.9-6 5.9s-6-2.5-6-5.8c0-3.4 2.9-6 6.4-5.8v3.4c-1.5-.3-3 .8-3 2.4 0 1.4 1.1 2.4 2.5 2.4 1.5 0 2.6-1.1 2.6-2.7V3h3.5z" />
    </svg>
  );
}
