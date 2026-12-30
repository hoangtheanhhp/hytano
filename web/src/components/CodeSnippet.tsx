"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeSnippetProps {
  title?: string;
  language?: string;
  code: string;
}

export function CodeSnippet({
  title,
  language = "bash",
  code,
}: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Bo qua neu trinh duyet chan clipboard
    }
  }

  return (
    <div className="my-5 border border-sumi-700/30 bg-sumi-900 text-washi-100 rounded-[3px] overflow-hidden">
      <div className="px-4 py-2 border-b border-sumi-700/60 flex items-center justify-between gap-3 text-xs font-mono text-washi-300">
        <span className="truncate">
          {title ? `${title} · ${language}` : language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Sao chép đoạn lệnh"
          className="px-2 py-1 border border-washi-400/30 hover:border-washi-100 text-washi-100 rounded-[2px] inline-flex items-center gap-1.5 transition-colors shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-matcha-soft" />
              <span>Đã chép</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Chép lệnh</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono text-washi-50">
        <code>{code}</code>
      </pre>
    </div>
  );
}
