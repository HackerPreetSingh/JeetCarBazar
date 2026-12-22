import Link from "next/link";
import { Logo } from "@/components/Logo";

/** Shown only for a moment (or without JavaScript) while "/" picks a language. */
export default function LanguagePicker() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-cream p-6 text-center">
      <Logo />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/hi" hrefLang="hi" className="btn btn-primary text-lg">
          हिंदी में देखें
        </Link>
        <Link href="/en" hrefLang="en" className="btn btn-outline text-lg">
          View in English
        </Link>
      </div>
    </main>
  );
}
