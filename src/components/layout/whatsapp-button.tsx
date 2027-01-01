import { SiWhatsapp } from "react-icons/si";
import { whatsappLink } from "@/lib/utils";

/** Floating WhatsApp button on every public page. Sits under the header and the mobile menu. */
export function WhatsappButton({ number, label, text }: { number: string; label: string; text: string }) {
  const href = whatsappLink(number, text);
  if (!href) return null;
  return (
    <aside aria-label="WhatsApp" className="print:hidden">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        data-whatsapp
        className="fixed bottom-4 right-4 z-30 inline-flex h-14 min-w-14 items-center justify-center rounded-full bg-[#128C4B] text-paper shadow-[0_8px_24px_rgb(0_0_0/0.25)] ring-2 ring-paper transition-colors hover:bg-[#0E6F3B] md:bottom-6 md:right-6"
      >
        <SiWhatsapp className="size-7" aria-hidden />
      </a>
    </aside>
  );
}
