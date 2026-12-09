/**
 * Consola admin: plantillas HTML de correo, vista previa sin alterar y envío a clientes.
 */

"use client";

import {
  Eye,
  Globe,
  Loader2,
  Mail,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import { StaffEmailConfirmModal } from "@/components/staff/StaffEmailConfirmModal";
import {
  StaffEmailSendHistory,
  sendNeedsWatch,
} from "@/components/staff/StaffEmailSendHistory";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import { listStaffCustomers } from "@/lib/staff-customers";
import {
  EXTERNAL_EMAIL_BATCH_MAX,
  EXTERNAL_EMAIL_DAILY_LIMIT,
  parseExternalEmailList,
} from "@/lib/staff-email-external";
import {
  createStaffEmailTemplate,
  deleteStaffEmailTemplate,
  deleteStaffEmailTemplateSend,
  listStaffEmailTemplateSends,
  listStaffEmailTemplates,
  STAFF_EMAIL_TEMPLATE_MAX_BYTES,
  suggestSubjectFromHtml,
  updateStaffEmailTemplateMeta,
  type StaffEmailTemplate,
  type StaffEmailTemplateSend,
} from "@/lib/staff-email-templates";
import { createClient } from "@/lib/supabase/client";
import { displayName, type Profile } from "@/types/user-management";

type RecipientField = "email" | "corporate_email";
type SendMode = "single" | "bulk" | "external";

type ExternalQuota = { used: number; limit: number; remaining: number };

type ConfirmDialog =
  | { kind: "closed" }
  | { kind: "send-single"; to: string }
  | {
      kind: "send-user";
      userId: string;
      to: string;
      label: string;
    }
  | { kind: "send-bulk"; recipients: { label: string; email: string }[] }
  | {
      kind: "send-external";
      emails: string[];
      invalidCount: number;
      duplicateCount: number;
    }
  | {
      kind: "resend";
      row: StaffEmailTemplateSend;
      label: string;
    }
  | { kind: "delete"; templateId: string; name: string }
  | { kind: "delete-send"; row: StaffEmailTemplateSend; label: string };

function maskEmail(email: string) {
  return email.replace(/(.{2}).+(@.+)/, "$1***$2");
}

async function refreshTemplateDeliveryStatus(
  opts: {
    templateId?: string;
    sendId?: string;
    force?: boolean;
    includeOpens?: boolean;
  },
): Promise<{ ok: boolean; refreshed: number }> {
  try {
    const res = await fetch("/api/staff/email-templates/delivery-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateId: opts.templateId,
        sendId: opts.sendId,
        force: opts.force === true || Boolean(opts.sendId),
        includeOpens:
          opts.includeOpens === true || opts.force === true || Boolean(opts.sendId),
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      refreshed?: number;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, refreshed: 0 };
    }
    return { ok: true, refreshed: data.refreshed ?? 0 };
  } catch {
    return { ok: false, refreshed: 0 };
  }
}

function defaultRecipientField(profile: Profile): RecipientField {
  const hasCorp = Boolean(profile.corporate_email?.trim());
  return profile.category === "business" && hasCorp ? "corporate_email" : "email";
}

function resolveRecipientEmail(
  profile: Profile,
  field: RecipientField,
): string | null {
  const value =
    field === "corporate_email"
      ? profile.corporate_email?.trim()
      : profile.email?.trim();
  return value && value.includes("@") ? value : null;
}

function translateSendError(error: string | undefined, L: "es" | "en"): string {
  const map: Record<string, { es: string; en: string }> = {
    missing_resend_key: {
      es: "Falta RESEND_API_KEY en el servidor.",
      en: "RESEND_API_KEY missing on server.",
    },
    recipient_email_missing: {
      es: "Correo no disponible.",
      en: "Email not available.",
    },
    recipient_email_mismatch: {
      es: "El correo del historial ya no coincide con el perfil.",
      en: "History email no longer matches profile.",
    },
    unauthorized: {
      es: "No autorizado.",
      en: "Unauthorized.",
    },
    bulk_limit_exceeded: {
      es: "Demasiados destinatarios en un solo envío (máx. 50).",
      en: "Too many recipients in one send (max 50).",
    },
    emails_required: {
      es: "Agrega al menos un correo válido.",
      en: "Add at least one valid email.",
    },
    batch_limit_exceeded: {
      es: "Máximo 50 correos por envío.",
      en: "Maximum 50 emails per send.",
    },
    daily_limit_reached: {
      es: "Alcanzaste el límite diario de 50 correos externos.",
      en: "You reached the daily limit of 50 external emails.",
    },
    daily_limit_exceeded: {
      es: "Este envío supera tu cupo restante del día.",
      en: "This send exceeds your remaining daily quota.",
    },
  };
  return map[error ?? ""]?.[L] ?? error ?? "Error";
}

async function sendTemplateEmail(opts: {
  templateId: string;
  userId: string;
  recipientField?: RecipientField;
  recipientEmail?: string;
  subject?: string;
}): Promise<{ ok: boolean; error?: string; to?: string }> {
  const res = await fetch("/api/staff/email-templates/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opts),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    to?: string;
  };
  if (!res.ok || !data.ok) {
    return { ok: false, error: data.error ?? `http_${res.status}` };
  }
  return { ok: true, to: data.to };
}

async function sendTemplateBulk(opts: {
  templateId: string;
  subject?: string;
  recipients: { userId: string; recipientField: RecipientField }[];
}): Promise<{
  ok: boolean;
  error?: string;
  sentCount?: number;
  failedCount?: number;
}> {
  const res = await fetch("/api/staff/email-templates/send-bulk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opts),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    sentCount?: number;
    failedCount?: number;
  };
  if (!res.ok || !data.ok) {
    return { ok: false, error: data.error ?? `http_${res.status}` };
  }
  return {
    ok: true,
    sentCount: data.sentCount,
    failedCount: data.failedCount,
  };
}

async function fetchExternalQuota(): Promise<ExternalQuota | null> {
  try {
    const res = await fetch("/api/staff/email-templates/external-quota");
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      used?: number;
      limit?: number;
      remaining?: number;
    };
    if (!res.ok || !data.ok) return null;
    return {
      used: data.used ?? 0,
      limit: data.limit ?? EXTERNAL_EMAIL_DAILY_LIMIT,
      remaining: data.remaining ?? 0,
    };
  } catch {
    return null;
  }
}

async function sendTemplateExternal(opts: {
  templateId: string;
  subject?: string;
  emails?: string[];
  rawPaste?: string;
}): Promise<{
  ok: boolean;
  error?: string;
  sentCount?: number;
  failedCount?: number;
  quota?: ExternalQuota;
}> {
  const res = await fetch("/api/staff/email-templates/send-external", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(opts),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    sentCount?: number;
    failedCount?: number;
    quota?: ExternalQuota;
  };
  if (!res.ok || !data.ok) {
    return { ok: false, error: data.error ?? `http_${res.status}` };
  }
  return {
    ok: true,
    sentCount: data.sentCount,
    failedCount: data.failedCount,
    quota: data.quota,
  };
}

export function StaffEmailTemplatesConsole() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { isAdmin, user } = useAuth();
  const notify = useStaffNotify();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [templates, setTemplates] = useState<StaffEmailTemplate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sends, setSends] = useState<StaffEmailTemplateSend[]>([]);
  const [sendLabels, setSendLabels] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmDialog>({ kind: "closed" });
  const [live, setLive] = useState(false);
  const [inboxEpoch, setInboxEpoch] = useState(0);

  const [uploadName, setUploadName] = useState("");
  const [uploadSubject, setUploadSubject] = useState("");
  const [uploadHtml, setUploadHtml] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState<string | null>(null);

  const [sendMode, setSendMode] = useState<SendMode>("single");
  const [customerQ, setCustomerQ] = useState("");
  const [customerHits, setCustomerHits] = useState<Profile[]>([]);
  const [customer, setCustomer] = useState<Profile | null>(null);
  const [bulkSelected, setBulkSelected] = useState<Profile[]>([]);
  const [recipientField, setRecipientField] = useState<RecipientField>("email");
  const [sendSubject, setSendSubject] = useState("");
  const [externalPaste, setExternalPaste] = useState("");
  const [externalQuota, setExternalQuota] = useState<ExternalQuota | null>(null);

  const externalParsed = useMemo(
    () => parseExternalEmailList(externalPaste),
    [externalPaste],
  );

  const selected = useMemo(
    () => templates.find((t) => t.id === selectedId) ?? null,
    [templates, selectedId],
  );

  const refreshTemplates = useCallback(async () => {
    const supabase = createClient();
    if (!supabase) return [];
    const rows = await listStaffEmailTemplates(supabase);
    setTemplates(rows);
    return rows;
  }, []);

  const refreshSends = useCallback(async (templateId: string) => {
    const supabase = createClient();
    if (!supabase) return;
    const rows = await listStaffEmailTemplateSends(supabase, templateId, 100);
    setSends(rows);
    const ids = [
      ...new Set(rows.map((r) => r.user_id).filter(Boolean)),
    ] as string[];
    if (ids.length === 0) {
      setSendLabels({});
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, company_name, email, category")
      .in("id", ids);
    const labels: Record<string, string> = {};
    for (const p of (data ?? []) as Profile[]) {
      labels[p.id] = displayName(p);
    }
    setSendLabels(labels);
  }, []);

  const syncSendsDelivery = useCallback(
    async (
      templateId: string,
      opts: { force?: boolean; includeOpens?: boolean } = {},
    ) => {
      const result = await refreshTemplateDeliveryStatus({
        templateId,
        force: opts.force,
        includeOpens: opts.includeOpens,
      });
      if (result.ok && (result.refreshed > 0 || opts.force)) {
        await refreshSends(templateId);
      }
      return result;
    },
    [refreshSends],
  );

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      setLoading(true);
      try {
        const rows = await refreshTemplates();
        if (!cancelled && rows.length > 0 && !selectedId) {
          setSelectedId(rows[0].id);
        }
      } catch (e) {
        if (!cancelled) {
          notify.error(e instanceof Error ? e.message : "Error");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, refreshTemplates, selectedId]);

  useEffect(() => {
    if (!selectedId || !isAdmin) {
      setSends([]);
      setSendLabels({});
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        await refreshSends(selectedId);
        if (cancelled) return;
        try {
          await syncSendsDelivery(selectedId, { includeOpens: true });
        } catch {
          /* el historial ya cargó; el estado se puede actualizar después */
        }
      } catch {
        if (!cancelled) {
          setSends([]);
          setSendLabels({});
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedId, isAdmin, refreshSends, syncSendsDelivery]);

  useEffect(() => {
    if (!isAdmin) return;
    void fetchExternalQuota().then(setExternalQuota);
  }, [isAdmin]);

  useEffect(() => {
    if (sendMode !== "external" || !isAdmin) return;
    void fetchExternalQuota().then(setExternalQuota);
  }, [sendMode, isAdmin]);

  const watchingCount = useMemo(
    () => sends.filter(sendNeedsWatch).length,
    [sends],
  );

  useEffect(() => {
    if (!selectedId || !isAdmin) return;
    const supabase = createClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`staff-email-sends:${selectedId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "staff_email_template_sends",
          filter: `template_id=eq.${selectedId}`,
        },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const id = (payload.old as { id?: string } | undefined)?.id;
            if (id) {
              setSends((rows) => rows.filter((row) => row.id !== id));
              setInboxEpoch((n) => n + 1);
            }
            return;
          }
          void refreshSends(selectedId);
        },
      )
      .subscribe((status) => {
        setLive(status === "SUBSCRIBED");
      });
    return () => {
      setLive(false);
      void supabase.removeChannel(channel);
    };
  }, [selectedId, isAdmin, refreshSends]);

  useEffect(() => {
    if (!selectedId || !isAdmin || watchingCount === 0) return;
    const intervalMs = live ? 12_000 : 4_000;
    const timer = window.setInterval(() => {
      void syncSendsDelivery(selectedId, { includeOpens: true });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [selectedId, isAdmin, watchingCount, syncSendsDelivery, live]);

  useEffect(() => {
    if (selected) {
      setSendSubject(selected.subject);
    }
  }, [selected]);

  useEffect(() => {
    const q = customerQ.trim();
    if (q.length < 2) {
      setCustomerHits([]);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(() => {
      void (async () => {
        const supabase = createClient();
        if (!supabase) return;
        try {
          const result = await listStaffCustomers(supabase, { q, page: 0 });
          if (!cancelled) setCustomerHits(result.rows);
        } catch {
          if (!cancelled) setCustomerHits([]);
        }
      })();
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [customerQ]);

  function clearMessages() {
    /* feedback vía toast flotante */
  }

  function addBulkCustomer(profile: Profile) {
    setBulkSelected((prev) => {
      if (prev.some((p) => p.id === profile.id)) return prev;
      return [...prev, profile];
    });
    setCustomerQ("");
    setCustomerHits([]);
    clearMessages();
  }

  function removeBulkCustomer(id: string) {
    setBulkSelected((prev) => prev.filter((p) => p.id !== id));
  }

  function selectSingleCustomer(hit: Profile) {
    setCustomer(hit);
    setCustomerQ(displayName(hit));
    setCustomerHits([]);
    setRecipientField(defaultRecipientField(hit));
    clearMessages();
  }

  async function onPickFile(file: File | null) {
    clearMessages();
    if (!file) return;
    if (
      !file.name.toLowerCase().endsWith(".html") &&
      !file.name.toLowerCase().endsWith(".htm")
    ) {
      notify.error(
        L === "es" ? "Solo archivos .html o .htm." : "Only .html or .htm files.",
      );
      return;
    }
    if (file.size > STAFF_EMAIL_TEMPLATE_MAX_BYTES) {
      notify.error(
        L === "es"
          ? "El archivo supera el límite de 1.5 MB."
          : "File exceeds the 1.5 MB limit.",
      );
      return;
    }
    const html = await file.text();
    if (!html.trim()) {
      notify.error(L === "es" ? "El archivo está vacío." : "File is empty.");
      return;
    }
    setUploadHtml(html);
    setUploadFileName(file.name);
    if (!uploadName.trim()) {
      setUploadName(file.name.replace(/\.(html?|HTML?)$/, ""));
    }
    if (!uploadSubject.trim()) {
      setUploadSubject(suggestSubjectFromHtml(html));
    }
  }

  async function onSaveTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadHtml?.trim()) {
      notify.error(
        L === "es"
          ? "Sube un archivo HTML primero."
          : "Upload an HTML file first.",
      );
      return;
    }
    if (!user?.id) return;
    setBusy(true);
    clearMessages();
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    try {
      const created = await createStaffEmailTemplate(
        supabase,
        {
          name: uploadName,
          subject: uploadSubject,
          html_content: uploadHtml,
        },
        user.id,
      );
      await refreshTemplates();
      setSelectedId(created.id);
      setUploadHtml(null);
      setUploadFileName(null);
      setUploadName("");
      setUploadSubject("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      notify.success(
        L === "es"
          ? "Plantilla guardada. El HTML se almacenó sin modificaciones."
          : "Template saved. HTML stored without modifications.",
      );
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  function requestDeleteTemplate(id: string) {
    const tpl = templates.find((t) => t.id === id);
    setConfirm({
      kind: "delete",
      templateId: id,
      name: tpl?.name ?? id,
    });
  }

  async function executeDeleteTemplate(templateId: string) {
    setBusy(true);
    clearMessages();
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    try {
      await deleteStaffEmailTemplate(supabase, templateId);
      const rows = await refreshTemplates();
      if (selectedId === templateId) {
        setSelectedId(rows[0]?.id ?? null);
      }
      notify.success(L === "es" ? "Plantilla eliminada." : "Template deleted.");
      setConfirm({ kind: "closed" });
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function onUpdateMeta() {
    if (!selected) return;
    setBusy(true);
    clearMessages();
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    try {
      await updateStaffEmailTemplateMeta(supabase, selected.id, {
        name: selected.name,
        subject: sendSubject,
      });
      await refreshTemplates();
      notify.success(
        L === "es" ? "Nombre y asunto actualizados." : "Name and subject updated.",
      );
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  function requestSingleSend() {
    if (!selected || !customer) return;
    const to = resolveRecipientEmail(customer, recipientField);
    if (!to) {
      notify.error(
        L === "es"
          ? "El cliente no tiene ese correo registrado."
          : "Customer does not have that email on file.",
      );
      return;
    }
    setConfirm({ kind: "send-single", to });
  }

  function requestBulkSend() {
    if (!selected || bulkSelected.length === 0) return;
    const recipients = bulkSelected
      .map((profile) => {
        const email = resolveRecipientEmail(profile, recipientField);
        if (!email) return null;
        return { label: displayName(profile), email };
      })
      .filter(Boolean) as { label: string; email: string }[];

    if (recipients.length === 0) {
      notify.error(
        L === "es"
          ? "Ningún cliente seleccionado tiene el correo elegido."
          : "None of the selected customers have the chosen email.",
      );
      return;
    }
    setConfirm({ kind: "send-bulk", recipients });
  }

  function requestExternalSend() {
    if (!selected) return;
    const { valid, invalid, duplicateCount } = externalParsed;
    if (valid.length === 0) {
      notify.error(
        L === "es"
          ? "Pega al menos un correo válido."
          : "Paste at least one valid email.",
      );
      return;
    }
    if (valid.length > EXTERNAL_EMAIL_BATCH_MAX) {
      notify.error(
        L === "es"
          ? `Máximo ${EXTERNAL_EMAIL_BATCH_MAX} correos por envío.`
          : `Maximum ${EXTERNAL_EMAIL_BATCH_MAX} emails per send.`,
      );
      return;
    }
    if (externalQuota && valid.length > externalQuota.remaining) {
      notify.error(
        L === "es"
          ? `Solo quedan ${externalQuota.remaining} envíos externos hoy.`
          : `Only ${externalQuota.remaining} external sends left today.`,
      );
      return;
    }
    setConfirm({
      kind: "send-external",
      emails: valid,
      invalidCount: invalid.length,
      duplicateCount,
    });
  }

  function requestResend(row: StaffEmailTemplateSend) {
    setConfirm({
      kind: "resend",
      row,
      label: row.user_id
        ? (sendLabels[row.user_id] ?? row.recipient_email)
        : row.recipient_email,
    });
  }

  function requestSendToUser(opts: {
    userId: string;
    email: string;
    label: string;
  }) {
    if (!selected) return;
    setConfirm({
      kind: "send-user",
      userId: opts.userId,
      to: opts.email,
      label: opts.label,
    });
  }

  async function requestStatusRefresh() {
    if (!selectedId || statusBusy) return;
    setStatusBusy(true);
    try {
      await syncSendsDelivery(selectedId, { force: true });
    } finally {
      setStatusBusy(false);
    }
  }

  async function requestRefreshOne(row: StaffEmailTemplateSend) {
    if (statusBusy) return;
    setStatusBusy(true);
    try {
      const result = await refreshTemplateDeliveryStatus({
        sendId: row.id,
        force: true,
        includeOpens: true,
      });
      if (result.ok && selectedId) {
        await refreshSends(selectedId);
        setInboxEpoch((n) => n + 1);
      }
    } finally {
      setStatusBusy(false);
    }
  }

  function requestDeleteSend(row: StaffEmailTemplateSend) {
    setConfirm({
      kind: "delete-send",
      row,
      label: row.user_id
        ? (sendLabels[row.user_id] ?? row.recipient_email)
        : row.recipient_email,
    });
  }

  async function executeDeleteSend(row: StaffEmailTemplateSend) {
    setBusy(true);
    clearMessages();
    const supabase = createClient();
    if (!supabase) {
      setBusy(false);
      return;
    }
    try {
      await deleteStaffEmailTemplateSend(supabase, row.id);
      setSends((rows) => rows.filter((item) => item.id !== row.id));
      setInboxEpoch((n) => n + 1);
      notify.success(
        L === "es"
          ? "Registro de correo enviado eliminado. Las métricas se actualizaron."
          : "Sent-email record deleted. Metrics were updated.",
      );
      setConfirm({ kind: "closed" });
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function executeConfirmedAction() {
    if (!selected) return;

    if (confirm.kind === "send-single") {
      if (!customer) return;
      setBusy(true);
      clearMessages();
      try {
        const result = await sendTemplateEmail({
          templateId: selected.id,
          userId: customer.id,
          recipientField,
          subject: sendSubject.trim() || selected.subject,
        });
        if (!result.ok) {
          notify.error(translateSendError(result.error, L));
          return;
        }
        await refreshSends(selected.id);
        void syncSendsDelivery(selected.id, { includeOpens: true });
        notify.success(
          L === "es"
            ? `Correo enviado a ${result.to ?? maskEmail(confirm.to)}.`
            : `Email sent to ${result.to ?? maskEmail(confirm.to)}.`,
        );
        setConfirm({ kind: "closed" });
      } catch (err) {
        notify.error(err instanceof Error ? err.message : "Error");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (confirm.kind === "send-user") {
      setBusy(true);
      clearMessages();
      try {
        const result = await sendTemplateEmail({
          templateId: selected.id,
          userId: confirm.userId,
          recipientEmail: confirm.to,
          subject: sendSubject.trim() || selected.subject,
        });
        if (!result.ok) {
          notify.error(translateSendError(result.error, L));
          return;
        }
        await refreshSends(selected.id);
        void syncSendsDelivery(selected.id, { includeOpens: true });
        notify.success(
          L === "es"
            ? `Correo enviado a ${result.to ?? maskEmail(confirm.to)}.`
            : `Email sent to ${result.to ?? maskEmail(confirm.to)}.`,
        );
        setConfirm({ kind: "closed" });
      } catch (err) {
        notify.error(err instanceof Error ? err.message : "Error");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (confirm.kind === "send-external") {
      setBusy(true);
      clearMessages();
      try {
        const result = await sendTemplateExternal({
          templateId: selected.id,
          subject: sendSubject.trim() || selected.subject,
          emails: confirm.emails,
        });
        if (!result.ok) {
          notify.error(translateSendError(result.error, L));
          return;
        }
        if (result.quota) setExternalQuota(result.quota);
        await refreshSends(selected.id);
        void syncSendsDelivery(selected.id, { includeOpens: true });
        notify.success(
          L === "es"
            ? `Envío externo: ${result.sentCount ?? 0} enviados, ${result.failedCount ?? 0} fallidos.`
            : `External send: ${result.sentCount ?? 0} sent, ${result.failedCount ?? 0} failed.`,
        );
        setExternalPaste("");
        setConfirm({ kind: "closed" });
      } catch (err) {
        notify.error(err instanceof Error ? err.message : "Error");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (confirm.kind === "send-bulk") {
      setBusy(true);
      clearMessages();
      try {
        const payload = bulkSelected
          .map((profile) => ({
            userId: profile.id,
            recipientField,
          }))
          .filter((row) => {
            const profile = bulkSelected.find((p) => p.id === row.userId);
            return profile
              ? Boolean(resolveRecipientEmail(profile, recipientField))
              : false;
          });

        const result = await sendTemplateBulk({
          templateId: selected.id,
          subject: sendSubject.trim() || selected.subject,
          recipients: payload,
        });
        if (!result.ok) {
          notify.error(translateSendError(result.error, L));
          return;
        }
        await refreshSends(selected.id);
        void syncSendsDelivery(selected.id, { includeOpens: true });
        notify.success(
          L === "es"
            ? `Envío masivo: ${result.sentCount ?? 0} enviados, ${result.failedCount ?? 0} fallidos.`
            : `Bulk send: ${result.sentCount ?? 0} sent, ${result.failedCount ?? 0} failed.`,
        );
        setBulkSelected([]);
        setConfirm({ kind: "closed" });
      } catch (err) {
        notify.error(err instanceof Error ? err.message : "Error");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (confirm.kind === "resend") {
      setBusy(true);
      clearMessages();
      try {
        if (confirm.row.recipient_type === "external") {
          const result = await sendTemplateExternal({
            templateId: selected.id,
            subject: sendSubject.trim() || confirm.row.subject,
            emails: [confirm.row.recipient_email],
          });
          if (!result.ok) {
            notify.error(translateSendError(result.error, L));
            return;
          }
          if (result.quota) setExternalQuota(result.quota);
        } else {
          const result = await sendTemplateEmail({
            templateId: selected.id,
            userId: confirm.row.user_id!,
            recipientEmail: confirm.row.recipient_email,
            subject: sendSubject.trim() || confirm.row.subject,
          });
          if (!result.ok) {
            notify.error(translateSendError(result.error, L));
            return;
          }
        }
        await refreshSends(selected.id);
        void syncSendsDelivery(selected.id, { includeOpens: true });
        notify.success(
          L === "es"
            ? `Reenviado a ${maskEmail(confirm.row.recipient_email)}.`
            : `Resent to ${maskEmail(confirm.row.recipient_email)}.`,
        );
        setConfirm({ kind: "closed" });
      } catch (err) {
        notify.error(err instanceof Error ? err.message : "Error");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (confirm.kind === "delete") {
      await executeDeleteTemplate(confirm.templateId);
    }

    if (confirm.kind === "delete-send") {
      await executeDeleteSend(confirm.row);
    }
  }

  const confirmModal = useMemo(() => {
    if (confirm.kind === "closed") return null;

    if (confirm.kind === "delete") {
      return {
        title: L === "es" ? "Eliminar plantilla" : "Delete template",
        description:
          L === "es"
            ? `¿Eliminar la plantilla «${confirm.name}»? Esta acción no se puede deshacer.`
            : `Delete template «${confirm.name}»? This cannot be undone.`,
        confirmLabel: L === "es" ? "Eliminar" : "Delete",
        cancelLabel: L === "es" ? "Cancelar" : "Cancel",
        danger: true as const,
      };
    }

    if (confirm.kind === "delete-send") {
      const phrase = L === "es" ? "ELIMINAR" : "DELETE";
      return {
        title:
          L === "es"
            ? "Eliminar registro de correo enviado"
            : "Delete sent-email record",
        description:
          L === "es"
            ? `Se borrará el historial de «${confirm.row.subject}» enviado a ${confirm.label} (${confirm.row.recipient_email}). Las cards de métricas dejarán de contar este envío. Esta acción no se puede deshacer.`
            : `This will remove the history for “${confirm.row.subject}” sent to ${confirm.label} (${confirm.row.recipient_email}). Metric cards will no longer count this send. This cannot be undone.`,
        confirmLabel: L === "es" ? "Eliminar registro" : "Delete record",
        cancelLabel: L === "es" ? "Cancelar" : "Cancel",
        danger: true as const,
        requirePhrase: phrase,
        requirePhraseLabel:
          L === "es"
            ? `Escribe ${phrase} para confirmar`
            : `Type ${phrase} to confirm`,
        requireEmail: user?.email ?? undefined,
        requireEmailLabel:
          L === "es"
            ? "Escribe el correo de tu sesión para validar tu identidad"
            : "Type your session email to confirm your identity",
      };
    }

    if (!selected) return null;

    if (confirm.kind === "send-single") {
      return {
        title: L === "es" ? "Confirmar envío" : "Confirm send",
        description:
          L === "es"
            ? `¿Enviar «${selected.name}» a ${confirm.to}?`
            : `Send «${selected.name}» to ${confirm.to}?`,
        confirmLabel: L === "es" ? "Enviar correo" : "Send email",
        cancelLabel: L === "es" ? "Cancelar" : "Cancel",
        danger: false as const,
      };
    }

    if (confirm.kind === "send-user") {
      return {
        title: L === "es" ? "Enviar nuevo correo" : "Send new email",
        description:
          L === "es"
            ? `¿Enviar «${selected.name}» a ${confirm.label} (${confirm.to})?`
            : `Send «${selected.name}» to ${confirm.label} (${confirm.to})?`,
        confirmLabel: L === "es" ? "Enviar correo" : "Send email",
        cancelLabel: L === "es" ? "Cancelar" : "Cancel",
        danger: false as const,
      };
    }

    if (confirm.kind === "send-bulk") {
      return {
        title: L === "es" ? "Confirmar envío masivo" : "Confirm bulk send",
        description:
          L === "es"
            ? `¿Enviar «${selected.name}» a ${confirm.recipients.length} cliente(s)?`
            : `Send «${selected.name}» to ${confirm.recipients.length} customer(s)?`,
        confirmLabel:
          L === "es"
            ? `Enviar a ${confirm.recipients.length}`
            : `Send to ${confirm.recipients.length}`,
        cancelLabel: L === "es" ? "Cancelar" : "Cancel",
        danger: false as const,
        children: (
          <ul className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-onSurface/10 bg-void/30 px-3 py-2 text-xs">
            {confirm.recipients.map((r) => (
              <li key={`${r.label}-${r.email}`} className="text-steel">
                <span className="font-medium text-frost">{r.label}</span>
                <span className="mx-1">·</span>
                {r.email}
              </li>
            ))}
          </ul>
        ),
      };
    }

    if (confirm.kind === "send-external") {
      return {
        title:
          L === "es"
            ? "Confirmar envío externo"
            : "Confirm external send",
        description:
          L === "es"
            ? `¿Enviar «${selected.name}» a ${confirm.emails.length} contacto(s) no registrado(s)?`
            : `Send «${selected.name}» to ${confirm.emails.length} unregistered contact(s)?`,
        confirmLabel:
          L === "es"
            ? `Enviar a ${confirm.emails.length}`
            : `Send to ${confirm.emails.length}`,
        cancelLabel: L === "es" ? "Cancelar" : "Cancel",
        danger: false as const,
        children: (
          <div className="space-y-2">
            {confirm.invalidCount > 0 || confirm.duplicateCount > 0 ? (
              <p className="text-xs text-steel">
                {confirm.invalidCount > 0
                  ? L === "es"
                    ? `${confirm.invalidCount} fila(s) inválida(s) omitida(s). `
                    : `${confirm.invalidCount} invalid row(s) skipped. `
                  : ""}
                {confirm.duplicateCount > 0
                  ? L === "es"
                    ? `${confirm.duplicateCount} duplicado(s) omitido(s).`
                    : `${confirm.duplicateCount} duplicate(s) skipped.`
                  : ""}
              </p>
            ) : null}
            <ul className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-onSurface/10 bg-void/30 px-3 py-2 text-xs">
              {confirm.emails.map((email) => (
                <li key={email} className="text-steel">
                  {email}
                </li>
              ))}
            </ul>
          </div>
        ),
      };
    }

    if (confirm.kind === "resend") {
      return {
        title: L === "es" ? "Confirmar reenvío" : "Confirm resend",
        description:
          L === "es"
            ? `¿Reenviar «${selected.name}» a ${confirm.label} (${confirm.row.recipient_email})?`
            : `Resend «${selected.name}» to ${confirm.label} (${confirm.row.recipient_email})?`,
        confirmLabel: L === "es" ? "Reenviar" : "Resend",
        cancelLabel: L === "es" ? "Cancelar" : "Cancel",
        danger: false as const,
      };
    }

    return null;
  }, [confirm, selected, L, user?.email]);

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-ember/30 bg-ember/[0.06] px-4 py-4">
        <p className="font-display text-base font-semibold text-heading">
          {L === "es" ? "Solo administradores" : "Admins only"}
        </p>
        <p className="mt-2 text-sm text-steel">
          {L === "es"
            ? "Las plantillas HTML de correo y su envío a clientes están restringidos al rol admin."
            : "HTML email templates and sending to customers are restricted to the admin role."}
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  const recipientOptions: {
    field: RecipientField;
    label: string;
    value: string | null;
  }[] = customer
    ? [
        {
          field: "email",
          label: L === "es" ? "Correo de cuenta" : "Account email",
          value: customer.email,
        },
        {
          field: "corporate_email",
          label: L === "es" ? "Correo corporativo" : "Corporate email",
          value: customer.corporate_email,
        },
      ]
    : [];

  const bulkReadyCount = bulkSelected.filter((p) =>
    Boolean(resolveRecipientEmail(p, recipientField)),
  ).length;

  const externalReadyCount = externalParsed.valid.length;
  const externalOverBatch = externalReadyCount > EXTERNAL_EMAIL_BATCH_MAX;
  const externalOverQuota =
    externalQuota !== null && externalReadyCount > externalQuota.remaining;
  const externalCanSend =
    externalReadyCount > 0 && !externalOverBatch && !externalOverQuota;

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <Mail className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Plantillas de correo" : "Email templates"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? "Carga HTML, previsualiza sin alterar, envía a clientes y consulta si cada destinatario recibió el correo."
                : "Upload HTML, preview unchanged, send to customers, and see whether each recipient received the email."}
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <aside className="space-y-4">
          <section className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
            <h2 className="font-display text-sm font-semibold text-heading">
              {L === "es" ? "Subir plantilla .html" : "Upload .html template"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-steel">
              {L === "es"
                ? "El archivo se guarda tal cual. No se sanitiza ni se reescribe el HTML."
                : "The file is stored as-is. HTML is not sanitized or rewritten."}
            </p>
            <form className="mt-4 space-y-3" onSubmit={(e) => void onSaveTemplate(e)}>
              <div>
                <label className={accountLabelClass} htmlFor="email-tpl-file">
                  {L === "es" ? "Archivo HTML" : "HTML file"}
                </label>
                <input
                  ref={fileInputRef}
                  id="email-tpl-file"
                  type="file"
                  accept=".html,.htm,text/html"
                  className="mt-1 block w-full text-xs text-steel file:mr-3 file:rounded-full file:border file:border-accent/30 file:bg-accent/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-accent-glow"
                  onChange={(e) => void onPickFile(e.target.files?.[0] ?? null)}
                />
                {uploadFileName ? (
                  <p className="mt-1 text-[11px] text-steel">{uploadFileName}</p>
                ) : null}
              </div>
              <div>
                <label className={accountLabelClass} htmlFor="email-tpl-name">
                  {L === "es" ? "Nombre interno" : "Internal name"}
                </label>
                <input
                  id="email-tpl-name"
                  className={accountInputClass}
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={accountLabelClass} htmlFor="email-tpl-subject">
                  {L === "es" ? "Asunto del correo" : "Email subject"}
                </label>
                <input
                  id="email-tpl-subject"
                  className={accountInputClass}
                  value={uploadSubject}
                  onChange={(e) => setUploadSubject(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={busy || !uploadHtml}
                className={cx(accountBtnPrimaryClass, "w-full justify-center")}
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {L === "es" ? "Guardar plantilla" : "Save template"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
            <h2 className="font-display text-sm font-semibold text-heading">
              {L === "es" ? "Plantillas guardadas" : "Saved templates"}
            </h2>
            {templates.length === 0 ? (
              <div className="mt-3 py-6 text-center text-xs text-steel">
                {L === "es" ? "Aún no hay plantillas." : "No templates yet."}
              </div>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {templates.map((tpl) => {
                  const active = tpl.id === selectedId;
                  return (
                    <li key={tpl.id}>
                      <div
                        className={cx(
                          "flex items-center gap-1 rounded-xl border px-2 py-1.5 transition",
                          active
                            ? "border-accent/40 bg-accent/[0.08]"
                            : "border-onSurface/10 bg-onSurface/[0.02]",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(tpl.id);
                            clearMessages();
                          }}
                          className="min-w-0 flex-1 truncate px-1 py-1 text-left text-sm font-medium text-heading"
                        >
                          {tpl.name}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            requestDeleteTemplate(tpl.id);
                          }}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-steel transition hover:bg-ember/10 hover:text-ember"
                          title={L === "es" ? "Eliminar" : "Delete"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>

        <div className="space-y-4">
          {!selected ? (
            <div className="rounded-2xl border border-onSurface/10 bg-graphite/40 py-16 text-center text-sm text-steel">
              {L === "es"
                ? "Selecciona o sube una plantilla para previsualizar y enviar."
                : "Select or upload a template to preview and send."}
            </div>
          ) : (
            <>
              <section className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-heading">
                    <Eye className="h-4 w-4 text-accent-glow" />
                    {L === "es" ? "Vista previa" : "Preview"}
                  </h2>
                  <span className="rounded-full border border-onSurface/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-steel">
                    {L === "es" ? "HTML sin alterar" : "Unmodified HTML"}
                  </span>
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-onSurface/12 bg-white">
                  <iframe
                    title={selected.name}
                    srcDoc={selected.html_content}
                    sandbox=""
                    className="block h-[min(70vh,720px)] w-full bg-white"
                  />
                </div>
              </section>

              <section className="rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-sm font-semibold text-heading">
                    {sendMode === "external"
                      ? L === "es"
                        ? "Servicio de mensajería externa"
                        : "External messaging service"
                      : L === "es"
                        ? "Enviar a clientes"
                        : "Send to customers"}
                  </h2>
                  <div className="inline-flex flex-wrap rounded-full border border-onSurface/12 p-0.5">
                    <button
                      type="button"
                      onClick={() => setSendMode("single")}
                      className={cx(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition",
                        sendMode === "single"
                          ? "bg-accent/15 text-accent-glow"
                          : "text-steel hover:text-frost",
                      )}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {L === "es" ? "Individual" : "Single"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSendMode("bulk")}
                      className={cx(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition",
                        sendMode === "bulk"
                          ? "bg-accent/15 text-accent-glow"
                          : "text-steel hover:text-frost",
                      )}
                    >
                      <Users className="h-3.5 w-3.5" />
                      {L === "es" ? "Masivo" : "Bulk"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSendMode("external")}
                      className={cx(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition",
                        sendMode === "external"
                          ? "bg-accent/15 text-accent-glow"
                          : "text-steel hover:text-frost",
                      )}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      {L === "es" ? "Mensajería externa" : "External messaging"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className={accountLabelClass} htmlFor="email-tpl-send-subject">
                      {L === "es" ? "Asunto" : "Subject"}
                    </label>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <input
                        id="email-tpl-send-subject"
                        className={cx(accountInputClass, "min-w-[200px] flex-1")}
                        value={sendSubject}
                        onChange={(e) => setSendSubject(e.target.value)}
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void onUpdateMeta()}
                        className={accountBtnGhostClass}
                      >
                        {L === "es" ? "Guardar asunto" : "Save subject"}
                      </button>
                    </div>
                  </div>

                  {sendMode === "external" ? (
                    <div className="rounded-xl border border-accent/20 bg-accent/[0.04] px-3 py-3">
                      <p className="text-xs leading-relaxed text-steel">
                        {L === "es"
                          ? `Envía la plantilla a contactos que no tienen cuenta. Máximo ${EXTERNAL_EMAIL_BATCH_MAX} correos por envío y ${EXTERNAL_EMAIL_DAILY_LIMIT} por día. Pega hasta 50 filas desde Excel (una columna de correos).`
                          : `Send the template to contacts without an account. Max ${EXTERNAL_EMAIL_BATCH_MAX} emails per send and ${EXTERNAL_EMAIL_DAILY_LIMIT} per day. Paste up to 50 rows from Excel (one email column).`}
                      </p>
                      {externalQuota ? (
                        <p className="mt-2 text-xs font-semibold text-frost">
                          {L === "es"
                            ? `Cupo hoy: ${externalQuota.used}/${externalQuota.limit} usados · ${externalQuota.remaining} restantes`
                            : `Today's quota: ${externalQuota.used}/${externalQuota.limit} used · ${externalQuota.remaining} remaining`}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {sendMode !== "external" ? (
                  <fieldset>
                    <legend className={accountLabelClass}>
                      {L === "es" ? "Tipo de correo (todos)" : "Email type (all)"}
                    </legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {(
                        [
                          ["email", L === "es" ? "Cuenta" : "Account"],
                          ["corporate_email", L === "es" ? "Corporativo" : "Corporate"],
                        ] as const
                      ).map(([field, label]) => (
                        <button
                          key={field}
                          type="button"
                          onClick={() => setRecipientField(field)}
                          className={cx(
                            "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                            recipientField === field
                              ? "border-accent/40 bg-accent/[0.08] text-accent-glow"
                              : "border-onSurface/10 text-steel hover:text-frost",
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  ) : null}

                  {sendMode === "external" ? (
                    <div>
                      <label className={accountLabelClass} htmlFor="email-tpl-external-paste">
                        {L === "es"
                          ? "Lista de correos (pegar desde Excel)"
                          : "Email list (paste from Excel)"}
                      </label>
                      <textarea
                        id="email-tpl-external-paste"
                        rows={8}
                        value={externalPaste}
                        onChange={(e) => setExternalPaste(e.target.value)}
                        placeholder={
                          L === "es"
                            ? "Pega aquí una columna de correos (Ctrl+V)…\nejemplo@dominio.com\notro@dominio.com"
                            : "Paste an email column here (Ctrl+V)…\nexample@domain.com\nother@domain.com"
                        }
                        className={cx(
                          accountInputClass,
                          "mt-1 min-h-[10rem] resize-y font-mono text-xs leading-relaxed",
                        )}
                      />
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span className="text-accent-glow">
                          {L === "es"
                            ? `Válidos: ${externalParsed.valid.length}`
                            : `Valid: ${externalParsed.valid.length}`}
                        </span>
                        {externalParsed.invalid.length > 0 ? (
                          <span className="text-ember">
                            {L === "es"
                              ? `Inválidos: ${externalParsed.invalid.length}`
                              : `Invalid: ${externalParsed.invalid.length}`}
                          </span>
                        ) : null}
                        {externalParsed.duplicateCount > 0 ? (
                          <span className="text-steel">
                            {L === "es"
                              ? `Duplicados omitidos: ${externalParsed.duplicateCount}`
                              : `Duplicates skipped: ${externalParsed.duplicateCount}`}
                          </span>
                        ) : null}
                      </div>
                      {externalOverBatch ? (
                        <p className="mt-2 text-xs text-ember">
                          {L === "es"
                            ? `Reduce la lista a ${EXTERNAL_EMAIL_BATCH_MAX} correos como máximo.`
                            : `Reduce the list to at most ${EXTERNAL_EMAIL_BATCH_MAX} emails.`}
                        </p>
                      ) : null}
                      {externalOverQuota ? (
                        <p className="mt-2 text-xs text-ember">
                          {L === "es"
                            ? `Solo quedan ${externalQuota?.remaining ?? 0} envíos externos hoy.`
                            : `Only ${externalQuota?.remaining ?? 0} external sends left today.`}
                        </p>
                      ) : null}
                      {externalParsed.valid.length > 0 ? (
                        <ul className="mt-3 max-h-32 space-y-0.5 overflow-y-auto rounded-xl border border-onSurface/10 bg-void/30 px-3 py-2 text-xs">
                          {externalParsed.valid.slice(0, 12).map((email) => (
                            <li key={email} className="truncate text-steel">
                              {email}
                            </li>
                          ))}
                          {externalParsed.valid.length > 12 ? (
                            <li className="text-steel/80">
                              {L === "es"
                                ? `… y ${externalParsed.valid.length - 12} más`
                                : `… and ${externalParsed.valid.length - 12} more`}
                            </li>
                          ) : null}
                        </ul>
                      ) : null}
                    </div>
                  ) : (
                  <div>
                    <label className={accountLabelClass} htmlFor="email-tpl-customer-q">
                      {sendMode === "bulk"
                        ? L === "es"
                          ? "Buscar y agregar clientes"
                          : "Search and add customers"
                        : L === "es"
                          ? "Buscar cliente"
                          : "Search customer"}
                    </label>
                    <div className="relative mt-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
                      <input
                        id="email-tpl-customer-q"
                        className={cx(accountInputClass, "pl-9")}
                        value={customerQ}
                        onChange={(e) => setCustomerQ(e.target.value)}
                        placeholder={
                          L === "es"
                            ? "Nombre, email, empresa, ID…"
                            : "Name, email, company, ID…"
                        }
                      />
                    </div>

                    {sendMode === "single" && customer ? (
                      <p className="mt-2 text-sm text-accent-glow">
                        {displayName(customer)} · {customer.email}
                      </p>
                    ) : null}

                    {customerHits.length > 0 &&
                    (sendMode === "bulk" || !customer) ? (
                      <ul className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-onSurface/10 bg-void/40">
                        {customerHits.map((hit) => {
                          const inBulk = bulkSelected.some((p) => p.id === hit.id);
                          return (
                            <li key={hit.id}>
                              <button
                                type="button"
                                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-frost transition hover:bg-accent/[0.06]"
                                onClick={() => {
                                  if (sendMode === "bulk") {
                                    addBulkCustomer(hit);
                                  } else {
                                    selectSingleCustomer(hit);
                                  }
                                }}
                              >
                                {sendMode === "bulk" ? (
                                  <UserPlus
                                    className={cx(
                                      "h-4 w-4 shrink-0",
                                      inBulk ? "text-steel/50" : "text-accent-glow",
                                    )}
                                  />
                                ) : null}
                                <span className="min-w-0">
                                  <span className="font-medium">{displayName(hit)}</span>
                                  <span className="mt-0.5 block text-xs text-steel">
                                    {hit.email}
                                    {hit.corporate_email
                                      ? ` · ${hit.corporate_email}`
                                      : ""}
                                  </span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </div>
                  )}

                  {sendMode === "single" && customer ? (
                    <fieldset>
                      <legend className={accountLabelClass}>
                        {L === "es" ? "Correo destino" : "Destination email"}
                      </legend>
                      <div className="mt-2 space-y-2">
                        {recipientOptions.map((opt) => (
                          <label
                            key={opt.field}
                            className={cx(
                              "flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2 text-sm transition",
                              !opt.value?.trim()
                                ? "cursor-not-allowed border-onSurface/8 opacity-50"
                                : recipientField === opt.field
                                  ? "border-accent/40 bg-accent/[0.06]"
                                  : "border-onSurface/10 hover:border-onSurface/20",
                            )}
                          >
                            <input
                              type="radio"
                              name="recipientField"
                              className="mt-1"
                              disabled={!opt.value?.trim()}
                              checked={recipientField === opt.field}
                              onChange={() => setRecipientField(opt.field)}
                            />
                            <span>
                              <span className="font-medium text-heading">{opt.label}</span>
                              <span className="mt-0.5 block text-xs text-steel">
                                {opt.value?.trim() ||
                                  (L === "es" ? "No registrado" : "Not on file")}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="mt-2 text-xs text-steel underline-offset-2 hover:underline"
                        onClick={() => {
                          setCustomer(null);
                          setCustomerQ("");
                        }}
                      >
                        {L === "es" ? "Cambiar cliente" : "Change customer"}
                      </button>
                    </fieldset>
                  ) : null}

                  {sendMode === "bulk" ? (
                    <div>
                      <p className={accountLabelClass}>
                        {L === "es"
                          ? `Seleccionados (${bulkSelected.length}) · listos: ${bulkReadyCount}`
                          : `Selected (${bulkSelected.length}) · ready: ${bulkReadyCount}`}
                      </p>
                      {bulkSelected.length === 0 ? (
                        <p className="mt-2 text-xs text-steel">
                          {L === "es"
                            ? "Busca clientes arriba y agrégalos a la lista."
                            : "Search customers above and add them to the list."}
                        </p>
                      ) : (
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {bulkSelected.map((profile) => {
                            const email = resolveRecipientEmail(profile, recipientField);
                            return (
                              <li
                                key={profile.id}
                                className={cx(
                                  "inline-flex max-w-full items-center gap-1 rounded-full border px-2.5 py-1 text-xs",
                                  email
                                    ? "border-accent/30 bg-accent/[0.06] text-frost"
                                    : "border-ember/30 bg-ember/[0.06] text-ember",
                                )}
                              >
                                <span className="truncate">
                                  {displayName(profile)}
                                  {email ? ` · ${email}` : ""}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeBulkCustomer(profile.id)}
                                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full hover:bg-onSurface/10"
                                  aria-label={L === "es" ? "Quitar" : "Remove"}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  ) : null}

                  <button
                    type="button"
                    disabled={
                      busy ||
                      (sendMode === "single"
                        ? !customer
                        : sendMode === "bulk"
                          ? bulkReadyCount === 0
                          : !externalCanSend)
                    }
                    onClick={() => {
                      if (sendMode === "single") requestSingleSend();
                      else if (sendMode === "bulk") requestBulkSend();
                      else requestExternalSend();
                    }}
                    className={cx(accountBtnPrimaryClass, "w-full justify-center sm:w-auto")}
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : sendMode === "external" ? (
                      <Globe className="h-4 w-4" />
                    ) : sendMode === "bulk" ? (
                      <Users className="h-4 w-4" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )}
                    {sendMode === "external"
                      ? L === "es"
                        ? `Enviar externo (${externalReadyCount})`
                        : `External send (${externalReadyCount})`
                      : sendMode === "bulk"
                        ? L === "es"
                          ? `Enviar masivo (${bulkReadyCount})`
                          : `Bulk send (${bulkReadyCount})`
                        : L === "es"
                          ? "Enviar correo"
                          : "Send email"}
                  </button>
                </div>
              </section>

              <StaffEmailSendHistory
                sends={sends}
                labels={sendLabels}
                L={L}
                busy={busy}
                statusBusy={statusBusy}
                watching={live || watchingCount > 0}
                templateName={selected.name}
                inboxEpoch={inboxEpoch}
                onRefresh={() => void requestStatusRefresh()}
                onResend={requestResend}
                onRefreshOne={(row) => void requestRefreshOne(row)}
                onDeleteSend={requestDeleteSend}
                onSendNewToUser={requestSendToUser}
              />
            </>
          )}
        </div>
      </div>

      {confirmModal ? (
        <StaffEmailConfirmModal
          open={confirm.kind !== "closed"}
          title={confirmModal.title}
          description={confirmModal.description}
          confirmLabel={confirmModal.confirmLabel}
          cancelLabel={confirmModal.cancelLabel}
          danger={confirmModal.danger}
          busy={busy}
          requirePhrase={
            "requirePhrase" in confirmModal ? confirmModal.requirePhrase : undefined
          }
          requirePhraseLabel={
            "requirePhraseLabel" in confirmModal
              ? confirmModal.requirePhraseLabel
              : undefined
          }
          requireEmail={
            "requireEmail" in confirmModal ? confirmModal.requireEmail : undefined
          }
          requireEmailLabel={
            "requireEmailLabel" in confirmModal
              ? confirmModal.requireEmailLabel
              : undefined
          }
          onClose={() => {
            if (!busy) setConfirm({ kind: "closed" });
          }}
          onConfirm={() => void executeConfirmedAction()}
        >
          {"children" in confirmModal ? confirmModal.children : undefined}
        </StaffEmailConfirmModal>
      ) : null}
    </div>
  );
}
