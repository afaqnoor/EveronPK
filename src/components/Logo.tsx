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

export function Logo({ tone = "dark", className = "", markClassName = "h-7 sm:h-8", textClassName = "text-[1.35rem] sm:text-2xl", href = "/" }: Props) {
  const inner = (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/everon-mark.svg" alt="" className={`w-auto ${markClassName}`} width={87} height={40} />
      <span
        className={`font-display font-extrabold leading-none tracking-[0.04em] ${textClassName} ${tone === "dark" ? "text-ink" : "text-white"}`}
      >
        {site.wordmark.main}
        <span className={tone === "dark" ? "text-blue" : "text-blue-light"}>{site.wordmark.suffix}</span>
      </span>
    </span>
  );
  if (href === null) return inner;
  return (
    <Link href={href} aria-label={`${site.name} home`} className="inline-flex shrink-0">
      {inner}
    </Link>
  );
}
