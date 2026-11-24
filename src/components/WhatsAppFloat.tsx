import { generalEnquiry } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";

export function WhatsAppFloat() {
  return (
    <a
      href={generalEnquiry()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Everon on WhatsApp"
      className="group fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-wa-bright p-3.5 text-white shadow-[0_10px_30px_-8px_rgb(18_140_75/0.65)] transition-transform hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon size={30} />
      <span className="hidden pr-1.5 text-sm font-bold text-[#08361c] sm:inline">Chat with us</span>
    </a>
  );
}
