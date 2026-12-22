"use client";

import { useState } from "react";
import { LuCheck, LuShare2 } from "react-icons/lu";

export function ShareButton({ title, url, label, copiedLabel }: { title: string; url: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* user closed the share sheet */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" onClick={share} className="btn btn-outline">
      {copied ? <LuCheck className="h-5 w-5" /> : <LuShare2 className="h-5 w-5" />}
      {copied ? copiedLabel : label}
    </button>
  );
}
