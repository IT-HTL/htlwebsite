"use client";

import { Bot, Send, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  blogAdminBtnPrimaryClass,
  blogAdminInputClass,
} from "@/components/admin/blog-admin-styles";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { BlogAdminFormHandle } from "@/components/admin/BlogAdminForm";
import type { CreateBlogPostInput } from "@/lib/blog-api-validation";
import type { BlogAdminChatTurn } from "@/lib/gemini-generate-post";

const GENERATE_URL = "/api/generar-post";

const WELCOME_MESSAGE =
  "¡Hola! Soy HTL Bot. Cuéntame tu idea para una noticia, evento o certificación, y preparo el borrador en el formulario. También puedes preguntarme dudas o pedirme ajustes («haz el título más corto», «cambia la fecha a octubre») y recordaré lo que hablamos.";

const IMAGES_REMINDER_MESSAGE =
  "Recuerda subir las imágenes manualmente antes de publicar.";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

type Props = {
  formRef: React.RefObject<BlogAdminFormHandle | null>;
};

function nextMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toApiMessages(messages: ChatMessage[]): BlogAdminChatTurn[] {
  return messages
    .filter((msg) => msg.id !== "welcome")
    .map((msg) => ({
      role: msg.role,
      content: msg.text,
    }));
}

export function BlogAdminWritingChat({ formRef }: Props) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [hasWelcomed, setHasWelcomed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const appendMessage = useCallback((role: ChatMessage["role"], text: string) => {
    setMessages((prev) => [...prev, { id: nextMessageId(), role, text }]);
  }, []);

  useEffect(() => {
    if (open && !hasWelcomed) {
      setMessages([{ id: "welcome", role: "assistant", text: WELCOME_MESSAGE }]);
      setHasWelcomed(true);
    }
  }, [open, hasWelcomed]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, pending]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
  }, [open]);

  async function onSend(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || pending) return;

    const userMessage: ChatMessage = {
      id: nextMessageId(),
      role: "user",
      text,
    };
    const historyForApi = [...messages, userMessage];

    setInput("");
    setMessages((prev) => [...prev, userMessage]);
    setPending(true);

    const formSnapshot = formRef.current?.getFormSnapshot();
    if (!formSnapshot) {
      appendMessage(
        "assistant",
        "No pude leer el formulario. Recarga la página e inténtalo de nuevo.",
      );
      setPending(false);
      return;
    }

    try {
      const res = await fetch(GENERATE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          messages: toApiMessages(historyForApi),
          formSnapshot,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        action?: "reply" | "apply_draft";
        reply?: string;
        post?: CreateBlogPostInput;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.reply) {
        throw new Error(data.error ?? "No se pudo procesar tu mensaje.");
      }

      appendMessage("assistant", data.reply);

      if (data.action === "apply_draft" && data.post) {
        formRef.current?.applyGeneratedPost(data.post);
        appendMessage("assistant", IMAGES_REMINDER_MESSAGE);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Error al contactar con el asistente.";
      appendMessage("assistant", message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-end px-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-6">
      <div className="pointer-events-auto flex flex-col items-end gap-3">
        {open ? (
          <div
            role="dialog"
            aria-label="Asistente de redacción HTL Bot"
            className="flex h-[min(30rem,72vh)] w-[min(100vw-1.5rem,28rem)] flex-col overflow-hidden rounded-2xl border border-onSurface/15 bg-graphite/90 shadow-glass backdrop-blur-xl sm:w-[30rem]"
          >
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-onSurface/10 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <BrandLogo className="h-7 w-auto max-w-[100px] shrink-0 object-contain object-left sm:h-8 sm:max-w-[110px]" />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold tracking-tight text-heading sm:text-base">
                    HTL BOT
                  </p>
                  <p className="truncate text-xs text-steel sm:text-sm">
                    Asistente de redacción
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-steel ring-1 ring-onSurface/15 transition hover:bg-onSurface/10 hover:text-frost"
                aria-label="Cerrar chat"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </header>

            <div
              ref={scrollRef}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[92%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "ml-auto rounded-br-md bg-accent/20 text-frost ring-1 ring-accent/30"
                      : "mr-auto rounded-bl-md border border-onSurface/12 bg-night/70 text-steel"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {pending ? (
                <p
                  className="mr-auto max-w-[92%] rounded-2xl rounded-bl-md border border-onSurface/12 bg-night/70 px-3 py-2.5 text-sm text-steel"
                  role="status"
                >
                  Pensando…
                </p>
              ) : null}
            </div>

            <form
              onSubmit={onSend}
              className="shrink-0 border-t border-onSurface/10 p-3"
            >
              <label className="sr-only" htmlFor="htl-bot-input">
                Mensaje para el asistente
              </label>
              <div className="flex items-end gap-2">
                <textarea
                  id="htl-bot-input"
                  ref={inputRef}
                  rows={2}
                  value={input}
                  disabled={pending}
                  placeholder="Escribe tu idea, una pregunta o un ajuste al borrador…"
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void onSend();
                    }
                  }}
                  className={`${blogAdminInputClass} mt-0 min-h-[3.25rem] resize-none py-2`}
                />
                <button
                  type="submit"
                  disabled={pending || !input.trim()}
                  className={`${blogAdminBtnPrimaryClass} !min-h-11 !w-11 shrink-0 !rounded-full !px-0`}
                  aria-label="Enviar mensaje"
                >
                  <Send className="mx-auto h-4 w-4" aria-hidden />
                </button>
              </div>
            </form>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex h-14 w-14 items-center justify-center rounded-full shadow-glass ring-1 transition ${
            open
              ? "bg-onSurface/12 text-frost ring-onSurface/20 hover:bg-onSurface/18"
              : "bg-accent/25 text-accent-glow ring-accent/40 hover:bg-accent/35"
          }`}
          aria-label={open ? "Ocultar asistente de redacción" : "Abrir asistente de redacción"}
          aria-expanded={open}
        >
          {open ? (
            <X className="h-6 w-6" aria-hidden />
          ) : (
            <Bot className="h-6 w-6" aria-hidden />
          )}
        </button>
      </div>
    </div>
  );
}
