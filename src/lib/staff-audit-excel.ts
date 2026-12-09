/**
 * Genera un .xlsx profesional de auditoría (anchos, estilos, filtros).
 * Hoja principal limpia; datos técnicos en hoja aparte.
 * Solo usar en servidor (API route).
 */

import ExcelJS from "exceljs";

import {
  auditTypeLabel,
  formatAuditIp,
  summarizeUserAgent,
  type SecurityAuditEvent,
} from "@/lib/staff-audit";

type UserLabel = { email: string; label: string };

type BuildOpts = {
  locale: "es" | "en";
  includeTech?: boolean;
  exportedBy?: string;
};

const HTL_ORANGE = "FFF59E0B";
const HEADER_BG = "FF111827";
const HEADER_FG = "FFF8FAFC";
const ZEBRA = "FFF1F5F9";
const ROW_BG = "FFFFFFFF";
const BORDER = "FFCBD5E1";
const TITLE_FG = "FF0F172A";
const MUTED = "FF64748B";
const BODY = "FF1E293B";

function colWidth(samples: string[], min: number, max: number, pad = 2) {
  let longest = min;
  for (const s of samples) {
    const len = [...(s ?? "")].length + pad;
    if (len > longest) longest = len;
  }
  return Math.min(max, Math.max(min, longest));
}

function styleHeaderRow(row: ExcelJS.Row, colCount: number) {
  row.height = 24;
  for (let i = 1; i <= colCount; i++) {
    const cell = row.getCell(i);
    cell.font = {
      name: "Calibri",
      size: 11,
      bold: true,
      color: { argb: i === 1 ? "FF111827" : HEADER_FG },
    };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: i === 1 ? HTL_ORANGE : HEADER_BG },
    };
    cell.alignment = { vertical: "middle", horizontal: "left", wrapText: false };
    cell.border = {
      top: { style: "thin", color: { argb: HTL_ORANGE } },
      bottom: { style: "medium", color: { argb: HTL_ORANGE } },
      left: { style: "thin", color: { argb: HEADER_BG } },
      right: { style: "thin", color: { argb: HEADER_BG } },
    };
  }
}

function styleDataCell(
  cell: ExcelJS.Cell,
  idx: number,
  opts?: { mono?: boolean },
) {
  cell.font = {
    name: opts?.mono ? "Consolas" : "Calibri",
    size: opts?.mono ? 9 : 10,
    color: { argb: BODY },
  };
  cell.alignment = {
    vertical: "middle",
    horizontal: "left",
    wrapText: false,
    shrinkToFit: false,
  };
  cell.border = {
    top: { style: "thin", color: { argb: BORDER } },
    bottom: { style: "thin", color: { argb: BORDER } },
    left: { style: "thin", color: { argb: BORDER } },
    right: { style: "thin", color: { argb: BORDER } },
  };
  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: idx % 2 === 1 ? ZEBRA : ROW_BG },
  };
}

function addTitleBlock(
  ws: ExcelJS.Worksheet,
  colCount: number,
  title: string,
  subtitle: string,
) {
  ws.mergeCells(1, 1, 1, colCount);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = {
    name: "Calibri",
    size: 16,
    bold: true,
    color: { argb: TITLE_FG },
  };
  titleCell.alignment = { vertical: "middle", horizontal: "left" };
  ws.getRow(1).height = 28;

  ws.mergeCells(2, 1, 2, colCount);
  const subCell = ws.getCell(2, 1);
  subCell.value = subtitle;
  subCell.font = { name: "Calibri", size: 10, color: { argb: MUTED } };
  ws.getRow(2).height = 18;
}

function addFooter(
  ws: ExcelJS.Worksheet,
  rowNum: number,
  colCount: number,
  locale: "es" | "en",
) {
  ws.mergeCells(rowNum, 1, rowNum, colCount);
  const foot = ws.getCell(rowNum, 1);
  foot.value =
    locale === "es"
      ? "Confidencial — solo uso interno HTL · Consola staff"
      : "Confidential — HTL internal use only · Staff console";
  foot.font = {
    name: "Calibri",
    size: 8,
    italic: true,
    color: { argb: MUTED },
  };
}

export async function buildStaffAuditXlsxBuffer(
  rows: SecurityAuditEvent[],
  userMap: Record<string, UserLabel>,
  opts: BuildOpts,
): Promise<Buffer> {
  const L = opts.locale;
  const includeTech = Boolean(opts.includeTech);
  const wb = new ExcelJS.Workbook();
  wb.creator = "HTL Electronics";
  wb.created = new Date();
  wb.modified = new Date();

  const mainHeaders =
    L === "es"
      ? [
          "Fecha",
          "Código",
          "Evento",
          "Usuario",
          "Correo",
          "IP",
          "Cliente",
          "Método",
        ]
      : [
          "Date",
          "Code",
          "Event",
          "User",
          "Email",
          "IP",
          "Client",
          "Method",
        ];

  const title =
    L === "es"
      ? "HTL Electronics — Auditoría de seguridad"
      : "HTL Electronics — Security audit";
  const subtitle =
    L === "es"
      ? `Exportado ${new Date().toLocaleString("es-MX")}${opts.exportedBy ? ` · ${opts.exportedBy}` : ""} · ${rows.length} filas`
      : `Exported ${new Date().toLocaleString("en-US")}${opts.exportedBy ? ` · ${opts.exportedBy}` : ""} · ${rows.length} rows`;

  const ws = wb.addWorksheet(L === "es" ? "Auditoría" : "Audit", {
    views: [{ state: "frozen", ySplit: 3, showGridLines: false }],
    properties: { defaultRowHeight: 20 },
    pageSetup: {
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
  });

  addTitleBlock(ws, mainHeaders.length, title, subtitle);

  const headerRow = ws.getRow(3);
  mainHeaders.forEach((h, i) => {
    headerRow.getCell(i + 1).value = h;
  });
  styleHeaderRow(headerRow, mainHeaders.length);

  const buckets: Record<string, string[]> = {
    date: [],
    code: [],
    event: [],
    user: [],
    email: [],
    ip: [],
    client: [],
    method: [],
  };

  rows.forEach((ev, idx) => {
    const user = ev.user_id ? userMap[ev.user_id] : null;
    const method =
      ev.meta && typeof ev.meta.method === "string" ? ev.meta.method : "";
    const label = auditTypeLabel(ev.event_type, L);
    const ip = formatAuditIp(ev.ip, L);
    const client = summarizeUserAgent(ev.user_agent);
    const when = new Date(ev.created_at);
    const dateOk = !Number.isNaN(when.getTime());

    const row = ws.getRow(4 + idx);
    row.height = 20;

    const values: (string | Date)[] = [
      dateOk ? when : ev.created_at,
      ev.event_type,
      label,
      user?.label ?? "",
      user?.email ?? "",
      ip,
      client,
      method,
    ];

    values.forEach((v, i) => {
      const cell = row.getCell(i + 1);
      cell.value = v;
      styleDataCell(cell, idx, { mono: i === 1 || i === 5 || i === 7 });
    });

    if (dateOk) {
      row.getCell(1).numFmt =
        L === "es" ? "dd/mm/yyyy hh:mm:ss" : "yyyy-mm-dd hh:mm:ss";
    }

    buckets.date.push(
      dateOk
        ? when.toLocaleString(L === "es" ? "es-MX" : "en-US")
        : ev.created_at,
    );
    buckets.code.push(ev.event_type);
    buckets.event.push(label);
    buckets.user.push(user?.label ?? "");
    buckets.email.push(user?.email ?? "");
    buckets.ip.push(ip);
    buckets.client.push(client);
    buckets.method.push(method);
  });

  ws.columns = [
    { width: colWidth([mainHeaders[0], ...buckets.date], 19, 22) },
    { width: colWidth([mainHeaders[1], ...buckets.code], 16, 28) },
    { width: colWidth([mainHeaders[2], ...buckets.event], 16, 30) },
    { width: colWidth([mainHeaders[3], ...buckets.user], 18, 34) },
    { width: colWidth([mainHeaders[4], ...buckets.email], 26, 42) },
    { width: colWidth([mainHeaders[5], ...buckets.ip], 12, 18) },
    { width: colWidth([mainHeaders[6], ...buckets.client], 16, 22) },
    { width: colWidth([mainHeaders[7], ...buckets.method], 12, 16) },
  ];

  ws.autoFilter = {
    from: { row: 3, column: 1 },
    to: { row: Math.max(3, 3 + rows.length), column: mainHeaders.length },
  };

  addFooter(ws, 4 + rows.length + 1, mainHeaders.length, L);

  if (includeTech) {
    const techHeaders =
      L === "es"
        ? [
            "Fecha",
            "Evento",
            "Correo",
            "ID evento",
            "ID usuario",
            "User-Agent",
          ]
        : [
            "Date",
            "Event",
            "Email",
            "Event ID",
            "User ID",
            "User-Agent",
          ];

    const techTitle =
      L === "es"
        ? "HTL Electronics — Detalle técnico"
        : "HTL Electronics — Technical detail";
    const techSub =
      L === "es"
        ? "Hoja sensible · UUID y User-Agent · uso restringido"
        : "Sensitive sheet · UUID and User-Agent · restricted use";

    const tech = wb.addWorksheet(L === "es" ? "Técnico" : "Technical", {
      views: [{ state: "frozen", ySplit: 3, showGridLines: false }],
      properties: { defaultRowHeight: 18 },
    });

    addTitleBlock(tech, techHeaders.length, techTitle, techSub);

    const th = tech.getRow(3);
    techHeaders.forEach((h, i) => {
      th.getCell(i + 1).value = h;
    });
    styleHeaderRow(th, techHeaders.length);

    const tBuckets: Record<string, string[]> = {
      date: [],
      event: [],
      email: [],
      eid: [],
      uid: [],
      ua: [],
    };

    rows.forEach((ev, idx) => {
      const user = ev.user_id ? userMap[ev.user_id] : null;
      const label = auditTypeLabel(ev.event_type, L);
      const when = new Date(ev.created_at);
      const dateOk = !Number.isNaN(when.getTime());
      const row = tech.getRow(4 + idx);
      row.height = 18;

      const values: (string | Date)[] = [
        dateOk ? when : ev.created_at,
        label,
        user?.email ?? "",
        ev.id,
        ev.user_id ?? "",
        ev.user_agent ?? "",
      ];

      values.forEach((v, i) => {
        const cell = row.getCell(i + 1);
        cell.value = v;
        styleDataCell(cell, idx, { mono: i >= 3 });
      });

      if (dateOk) {
        row.getCell(1).numFmt =
          L === "es" ? "dd/mm/yyyy hh:mm:ss" : "yyyy-mm-dd hh:mm:ss";
      }

      tBuckets.date.push(
        dateOk
          ? when.toLocaleString(L === "es" ? "es-MX" : "en-US")
          : ev.created_at,
      );
      tBuckets.event.push(label);
      tBuckets.email.push(user?.email ?? "");
      tBuckets.eid.push(ev.id);
      tBuckets.uid.push(ev.user_id ?? "");
      tBuckets.ua.push(ev.user_agent ?? "");
    });

    // UUID = 36 chars → ancho ~38; UA una línea sin wrap (scroll horizontal)
    tech.columns = [
      { width: colWidth([techHeaders[0], ...tBuckets.date], 19, 22) },
      { width: colWidth([techHeaders[1], ...tBuckets.event], 16, 28) },
      { width: colWidth([techHeaders[2], ...tBuckets.email], 26, 40) },
      { width: 38 },
      { width: 38 },
      { width: colWidth([techHeaders[5], ...tBuckets.ua], 40, 90) },
    ];

    tech.autoFilter = {
      from: { row: 3, column: 1 },
      to: {
        row: Math.max(3, 3 + rows.length),
        column: techHeaders.length,
      },
    };

    addFooter(tech, 4 + rows.length + 1, techHeaders.length, L);
  }

  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf);
}
