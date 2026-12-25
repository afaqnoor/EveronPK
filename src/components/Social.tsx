import { site } from "@/config/site";
import { generalEnquiry } from "@/lib/whatsapp";
import { ArrowUpRight, FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./Icons";

/** "https://instagram.com/everonpk" → "@everonpk" */
const handle = (url: string) => "@" + (url.replace(/\/+$/, "").split("/").pop() ?? "").replace(/^@/, "");

/** Every social link on the site, with each network's own colours (shown on hover). */
export const socials = [
  {
    href: site.social.instagram,
    label: "Instagram",
    handle: handle(site.social.instagram),
    Icon: InstagramIcon,
    brand: "linear-gradient(45deg, #feda75, #fa7e1e 25%, #d62976 50%, #962fbf 75%, #4f5bd5)",
  },
  {
    href: site.social.facebook,
    label: "Facebook",
    handle: handle(site.social.facebook),
    Icon: FacebookIcon,
    brand: "linear-gradient(#1877f2, #1877f2)",
  },
  {
    href: site.social.tiktok,
    label: "TikTok",
    handle: handle(site.social.tiktok),
    Icon: TikTokIcon,
    brand: "linear-gradient(135deg, #25f4ee, #111 38%, #111 62%, #fe2c55)",
  },
  {
    href: generalEnquiry(),
    label: "WhatsApp",
    handle: "Chat 24/7",
    Icon: WhatsAppIcon,
    brand: "linear-gradient(#25d366, #25d366)",
  },
];

type Tone = "dark" | "light";

/**
 * A row of social buttons that fill with the network's colours on hover.
 * size "sm" is the slim top bar; "md" is the footer and the phone menu.
 */
export function SocialLinks({ tone = "dark", size = "md", className = "" }: { tone?: Tone; size?: "sm" | "md"; className?: string }) {
  const sm = size === "sm";
  const lift = "hover:-translate-y-0.5 hover:border-transparent hover:text-white hover:shadow-[0_12px_24px_-12px_rgb(0_0_0/0.55)] focus-visible:text-white";
  const look = sm
    ? "h-8 w-8 rounded-full text-white/85 hover:text-white focus-visible:text-white"
    : tone === "dark"
      ? `h-11 w-11 rounded-[0.875rem] border border-white/12 bg-white/[0.06] text-white ${lift}`
      : `h-11 w-11 rounded-[0.875rem] border border-line bg-white text-ink ${lift}`;
  return (
    <ul className={`flex items-center ${sm ? "gap-0.5" : "gap-2.5"} ${className}`}>
      {socials.map(({ href, label, Icon, brand }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Everon on ${label}`}
            title={label}
            style={{ "--brand": brand } as React.CSSProperties}
            className={`social-btn ${look}`}
          >
            <Icon size={sm ? 15 : 19} />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Contact page: one card per network, with its colours, name and handle. */
export function SocialCards({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-3 gap-3 ${className}`}>
      {socials
        .filter((s) => s.label !== "WhatsApp")
        .map(({ href, label, handle: h, Icon, brand }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col items-center gap-2.5 rounded-2xl border border-line bg-white px-2 py-4 text-center transition-[border-color,box-shadow,translate] duration-500 ease-out-soft hover:-translate-y-1 hover:border-transparent hover:shadow-[0_18px_40px_-22px_rgb(15_26_46/0.45)] sm:flex-row sm:px-4 sm:text-left"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-[0_8px_18px_-10px_rgb(15_26_46/0.6)]" style={{ background: brand }}>
                <Icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold">{label}</span>
                <span className="block truncate text-xs text-muted">{h}</span>
              </span>
              <ArrowUpRight size={16} className="ml-auto hidden shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:block" />
            </a>
          </li>
        ))}
    </ul>
  );
}
