import Link from "next/link";
import { site } from "@/config/site";

type Props = {
  /** "dark" = dark text for light backgrounds, "light" = light text for dark backgrounds */
  tone?: "dark" | "light";
  className?: string;
  markClassName?: string;
  textClassName?: string;
  href?: string | null;
};

export function Logo({ tone = "dark", className = "gap-2", markClassName = "h-7 sm:h-8", textClassName = "text-[1.35rem] sm:text-2xl", href = "/" }: Props) {
  const inner = (
    <span className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/everon-mark.svg" alt="" className={`w-auto ${markClassName}`} width={87} height={40} />
      <span
        className={`font-display font-extrabold leading-none tracking-[0.05em] ${textClassName} ${tone === "dark" ? "text-ink" : "text-white"}`}
      >
        {site.wordmark.main}
        <span className={tone === "dark" ? "text-gold-dark" : "text-gold-light"}>{site.wordmark.suffix}</span>
      </span>
    </span>
  );
  if (href === null) return inner;
  return (
    // The label starts with the visible wordmark (EVERONpk), so voice-control users can say what they see.
    <Link href={href} aria-label={`${site.name}${site.wordmark.suffix} home`} className="inline-flex shrink-0">
      {inner}
    </Link>
  );
}
