"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 28);
}

export function TagInput({ name = "tags", label = "Tags", initialTags = [] }: { name?: string; label?: string; initialTags?: string[] }) {
  const [tags, setTags] = useState<string[]>(initialTags);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const reset = () => { setTags([]); setInput(""); };
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, []);
  function add(value: string) {
    const tag = normalize(value);
    if (tag) setTags((current) => current.length >= 10 || current.some((existing) => existing.toLowerCase() === tag.toLowerCase()) ? current : [...current, tag]);
    setInput("");
  }
  return (
    <div>
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground" htmlFor={`${name}-input`}>{label}</label>
      <div className="mt-1.5 flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-input bg-surface px-3 py-2 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
        {tags.map((tag) => <span className="inline-flex min-h-7 items-center gap-1 rounded-full bg-lavender/35 px-2.5 text-xs font-semibold text-foreground" key={tag}>{tag}<button aria-label={`Remove ${tag}`} className="rounded-full text-muted-foreground hover:text-foreground" onClick={() => setTags((current) => current.filter((item) => item !== tag))} type="button"><X className="h-3 w-3" /></button></span>)}
        <input className="min-w-[110px] flex-1 bg-transparent py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground" id={`${name}-input`} maxLength={28} ref={inputRef} onBlur={() => input.includes(",") && input.split(",").forEach(add)} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") { event.preventDefault(); add(input); }
          if (event.key === "Backspace" && !input && tags.length) setTags((current) => current.slice(0, -1));
        }} placeholder={tags.length ? "Add another…" : "e.g. work, shared"} value={input} />
      </div>
      <input name={name} type="hidden" value={tags.join(",")} />
      <p className="mt-1 text-[11px] text-muted-foreground">Press Enter or comma to add up to 10 tags.</p>
    </div>
  );
}
