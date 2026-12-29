import { generalEnquiry } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./Icons";

export function WhatsAppFloat() {
  return (
    <a
      data-area="whatsapp_float"
      href={generalEnquiry()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Everon on WhatsApp"
      className="wa-float fixed bottom-4 right-4 z-30 grid h-14 w-14 animate-[pop-in_0.6s_var(--ease-out-soft)_1.2s_both] place-items-center rounded-full bg-wa-bright text-white shadow-[0_12px_30px_-8px_rgb(18_140_75/0.6)] transition-[translate,transform] duration-500 ease-out-soft hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <span aria-hidden="true" className="absolute inset-0 -z-10 animate-[ping-soft_2.8s_ease-out_3s_infinite] rounded-full bg-wa-bright" />
      <WhatsAppIcon size={30} />
    </a>
  );
}
