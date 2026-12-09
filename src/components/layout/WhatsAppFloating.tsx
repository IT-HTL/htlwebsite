"use client";

/**
 * WhatsApp fijo y aviso de contacto HTL en la esquina superior derecha.
 * El aviso abre la solicitud del hub y guarda la URL exacta.
 */

import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { FloatingContactDialog } from "@/components/layout/FloatingContactDialog";
import { HtlContactNudge } from "@/components/layout/HtlContactNudge";
import { useLanguage } from "@/contexts/language-context";
import type { ContactInterestKey } from "@/data/contact-content";
import { whatsappChatHref } from "@/lib/constants";

export function WhatsAppFloating() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { locale } = useLanguage();
  const [contactOpen, setContactOpen] = useState(false);
  const [pageUrl, setPageUrl] = useState("");
  const [topic, setTopic] = useState("");
  const [interest, setInterest] = useState<ContactInterestKey | "">("");
  const [formCloses, setFormCloses] = useState(0);

  useEffect(() => {
    setFormCloses(0);
  }, [pathname]);

  const hideWhatsApp = pathname?.includes("/electronic-components/tienda");
  const L = locale === "es" ? "es" : "en";
  const whatsappLabel = L === "es" ? "Abrir chat en WhatsApp" : "Open WhatsApp chat";
  const href = whatsappChatHref(L);

  const openContact = (nextTopic: string, nextInterest: ContactInterestKey) => {
    setTopic(nextTopic);
    setInterest(nextInterest);
    setPageUrl(window.location.href);
    setContactOpen(true);
  };

  return (
    <>
      <HtlContactNudge
        key="htl-contact-nudge"
        hidden={contactOpen}
        formCloses={formCloses}
        onOpen={openContact}
      />
      <div className="site-floating-actions fixed bottom-[max(1.25rem,env(safe-area-inset-bottom,0px))] right-[max(1.25rem,env(safe-area-inset-right,0px))] z-40 flex items-center gap-3 sm:bottom-6 sm:right-6">
        {hideWhatsApp ? null : (
          <motion.a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={whatsappLabel}
            title={whatsappLabel}
            className="whatsapp-floating text-keep-white flex h-14 w-14 touch-manipulation items-center justify-center rounded-full border border-onSurface/15 bg-[#25D366] text-white shadow-[0_8px_32px_rgba(37,211,102,0.45)] ring-2 ring-onSurface/10 transition-[colors,opacity,transform] hover:bg-[#20bd5a]"
            whileHover={reduceMotion ? undefined : { scale: 1.06 }}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <MessageCircle className="h-7 w-7" strokeWidth={2} />
          </motion.a>
        )}
      </div>
      <FloatingContactDialog
        open={contactOpen}
        pageUrl={pageUrl}
        topic={topic}
        interestKey={interest}
        onClose={() => {
          setContactOpen(false);
          setFormCloses((count) => count + 1);
        }}
      />
    </>
  );
}
