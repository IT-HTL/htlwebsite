import { readFileSync } from "fs";
import { deflateSync, inflateSync } from "zlib";
import path from "path";

import { GState, jsPDF } from "jspdf";

import type { QuotationRecord } from "@/lib/commerce-quotes";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  SITE_LEGAL_NAME,
  SITE_NAME,
} from "@/lib/constants";

export type PurchaseOrderCustomer = {
  name: string;
  email: string;
  company: string;
  taxId: string;
  phone: string;
};

export type PurchaseOrderInput = {
  purchaseCode: string;
  createdAt: string;
  statusLabel: string;
  quote: QuotationRecord;
  customer: PurchaseOrderCustomer;
  clabe: string;
  bankName: string;
  accountHolder: string;
  referenceHint?: string;
  /** Fecha legible hasta la que el precio de la cotización se respeta. */
  validUntilLabel?: string | null;
  /** Cotización atendida: mismo documento, sin convertirse aún en compra. */
  documentTitle?: string;
  /** El admin ya confirmó la transferencia. El documento lleva la marca PAGADO. */
  paid?: boolean;
};

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) {
    c ^= byte;
    for (let i = 0; i < 8; i += 1) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return ~c >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

type Raster = { width: number; height: number; rows: Buffer[] };

function decodeRgba(file: string): Raster | null {
  try {
    const buf = readFileSync(path.join(process.cwd(), "public", "brand", file));
    let offset = 8;
    const idat: Buffer[] = [];
    let width = 0;
    let height = 0;
    let colorType = 0;
    while (offset < buf.length) {
      const len = buf.readUInt32BE(offset);
      const type = buf.toString("ascii", offset + 4, offset + 8);
      const data = buf.subarray(offset + 8, offset + 8 + len);
      if (type === "IHDR") {
        width = data.readUInt32BE(0);
        height = data.readUInt32BE(4);
        colorType = data[9] ?? 0;
      }
      if (type === "IDAT") idat.push(data);
      if (type === "IEND") break;
      offset += 12 + len;
    }
    if (!width || !height || colorType !== 6) return null;
    const raw = inflateSync(Buffer.concat(idat));
    const stride = width * 4;
    const rows: Buffer[] = [];
    let prev = Buffer.alloc(stride);
    let cursor = 0;
    for (let y = 0; y < height; y += 1) {
      const filter = raw[cursor] ?? 0;
      cursor += 1;
      const src = raw.subarray(cursor, cursor + stride);
      cursor += stride;
      const row = Buffer.alloc(stride);
      for (let i = 0; i < stride; i += 1) {
        const left = i >= 4 ? row[i - 4] ?? 0 : 0;
        const up = prev[i] ?? 0;
        const ul = i >= 4 ? prev[i - 4] ?? 0 : 0;
        let value = src[i] ?? 0;
        if (filter === 1) value = (value + left) & 255;
        else if (filter === 2) value = (value + up) & 255;
        else if (filter === 3) value = (value + Math.floor((left + up) / 2)) & 255;
        else if (filter === 4) {
          const guess = left + up - ul;
          const pa = Math.abs(guess - left);
          const pb = Math.abs(guess - up);
          const pc = Math.abs(guess - ul);
          const pr = pa <= pb && pa <= pc ? left : pb <= pc ? up : ul;
          value = (value + pr) & 255;
        }
        row[i] = value;
      }
      rows.push(row);
      prev = row;
    }
    return { width, height, rows };
  } catch {
    return null;
  }
}

function encodePng(width: number, height: number, rgba: Buffer): string {
  const rawOut = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const dest = y * (width * 4 + 1);
    rawOut[dest] = 0;
    rgba.copy(rawOut, dest + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(rawOut)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

type LogoAsset = { dataUrl: string; aspect: number };

/**
 * El PNG de correo trae el isotipo correcto pero en pocos pixeles.
 * El de alianza es nítido (967 px): las barras y la h son blancas, la t es gris.
 * Se recolorea ese archivo grande para que el PDF no se vea borroso.
 */
function htlLogo(): LogoAsset | null {
  const src = decodeRgba("htl-alliance-logo.png");
  if (!src) return null;
  let minX = src.width;
  let minY = src.height;
  let maxX = 0;
  let maxY = 0;
  const kind = new Uint8Array(src.width * src.height);
  for (let y = 0; y < src.height; y += 1) {
    const row = src.rows[y];
    if (!row) continue;
    for (let x = 0; x < src.width; x += 1) {
      const i = x * 4;
      const a = row[i + 3] ?? 0;
      if (a < 20) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (a < 40) continue;
      const lum =
        0.2126 * (row[i] ?? 0) + 0.7152 * (row[i + 1] ?? 0) + 0.0722 * (row[i + 2] ?? 0);
      if (y >= 858) kind[y * src.width + x] = 3;
      else if (lum >= 200) kind[y * src.width + x] = 1;
      else if (lum >= 150 && a > 140) kind[y * src.width + x] = 2;
    }
  }
  if (maxX < minX || maxY < minY) return null;
  const nearest = (x: number, y: number): number => {
    for (let rad = 1; rad <= 8; rad += 1) {
      for (let dy = -rad; dy <= rad; dy += 1) {
        const yy = y + dy;
        if (yy < 0 || yy >= src.height) continue;
        for (let dx = -rad; dx <= rad; dx += 1) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== rad) continue;
          const xx = x + dx;
          if (xx < 0 || xx >= src.width) continue;
          const found = kind[yy * src.width + xx] ?? 0;
          if (found) return found;
        }
      }
    }
    return y >= 858 ? 3 : 1;
  };
  const pad = 12;
  const x0 = Math.max(0, minX - pad);
  const y0 = Math.max(0, minY - pad);
  const x1 = Math.min(src.width - 1, maxX + pad);
  const y1 = Math.min(src.height - 1, maxY + pad);
  const cropW = x1 - x0 + 1;
  const cropH = y1 - y0 + 1;
  const out = Buffer.alloc(cropW * cropH * 4);
  const tones: Array<[number, number, number]> = [
    [118, 124, 130],
    [118, 124, 130],
    [214, 32, 42],
    [28, 30, 34],
  ];
  for (let y = y0; y <= y1; y += 1) {
    const row = src.rows[y];
    if (!row) continue;
    for (let x = x0; x <= x1; x += 1) {
      const a = (row[x * 4 + 3] ?? 0) / 255;
      let mark = kind[y * src.width + x] ?? 0;
      if (!mark && a > 0.03) mark = nearest(x, y);
      const tone = tones[mark] ?? tones[1];
      const cover = mark ? a : 0;
      const di = ((y - y0) * cropW + (x - x0)) * 4;
      out[di] = Math.round((tone?.[0] ?? 118) * cover + 255 * (1 - cover));
      out[di + 1] = Math.round((tone?.[1] ?? 124) * cover + 255 * (1 - cover));
      out[di + 2] = Math.round((tone?.[2] ?? 130) * cover + 255 * (1 - cover));
      out[di + 3] = 255;
    }
  }
  return { dataUrl: encodePng(cropW, cropH, out), aspect: cropW / cropH };
}

/** Mismo PNG del navbar: rosa sobre fondo transparente, recortado al contenido. */
function tmeLogo(): LogoAsset | null {
  const src = decodeRgba("tme-logo-rosa.png");
  if (!src) return null;
  let minX = src.width;
  let minY = src.height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < src.height; y += 1) {
    const row = src.rows[y];
    if (!row) continue;
    for (let x = 0; x < src.width; x += 1) {
      if ((row[x * 4 + 3] ?? 0) < 20) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return null;
  const pad = 8;
  const x0 = Math.max(0, minX - pad);
  const y0 = Math.max(0, minY - pad);
  const x1 = Math.min(src.width - 1, maxX + pad);
  const y1 = Math.min(src.height - 1, maxY + pad);
  const cropW = x1 - x0 + 1;
  const cropH = y1 - y0 + 1;
  const out = Buffer.alloc(cropW * cropH * 4);
  for (let y = y0; y <= y1; y += 1) {
    const row = src.rows[y];
    if (!row) continue;
    for (let x = x0; x <= x1; x += 1) {
      const i = x * 4;
      const di = ((y - y0) * cropW + (x - x0)) * 4;
      out[di] = row[i] ?? 0;
      out[di + 1] = row[i + 1] ?? 0;
      out[di + 2] = row[i + 2] ?? 0;
      out[di + 3] = row[i + 3] ?? 0;
    }
  }
  return { dataUrl: encodePng(cropW, cropH, out), aspect: cropW / cropH };
}

let logoCache: { htl: LogoAsset | null; tme: LogoAsset | null } | null = null;

function documentLogos() {
  if (!logoCache) logoCache = { htl: htlLogo(), tme: tmeLogo() };
  return logoCache;
}

async function productShot(url: string | null): Promise<string | null> {
  const raw = url?.trim();
  if (!raw) return null;
  try {
    if (raw.startsWith("/")) {
      const buf = readFileSync(path.join(process.cwd(), "public", raw.replace(/^\//, "")));
      const ext = path.extname(raw).toLowerCase();
      const mime = ext === ".png" ? "image/png" : "image/jpeg";
      return `data:${mime};base64,${buf.toString("base64")}`;
    }
    if (!/^https?:\/\//i.test(raw)) return null;
    const res = await fetch(raw, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "";
    if (!/png|jpe?g/i.test(ct)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 32 || buf.length > 1_500_000) return null;
    const mime = /png/i.test(ct) ? "image/png" : "image/jpeg";
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function paintPaidMark(doc: jsPDF, pageW: number, pageH: number) {
  const text = "PAGADO";
  const inset = 18;
  const angleDeg = (Math.atan2(pageH, pageW) * 180) / Math.PI;
  const angleRad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  doc.setFont("helvetica", "bold");
  let size = 64;
  let low = 64;
  let high = 200;
  for (let step = 0; step < 18; step += 1) {
    const mid = (low + high) / 2;
    doc.setFontSize(mid);
    const width = doc.getTextWidth(text);
    const cap = mid * 0.352777 * 0.74;
    const halfX = (width / 2) * Math.abs(cos) + (cap / 2) * Math.abs(sin);
    const halfY = (width / 2) * Math.abs(sin) + (cap / 2) * Math.abs(cos);
    if (halfX <= pageW / 2 - inset && halfY <= pageH / 2 - inset) {
      size = mid;
      low = mid;
    } else {
      high = mid;
    }
  }
  doc.setFontSize(size);
  const width = doc.getTextWidth(text);
  const cap = size * 0.352777 * 0.72;
  const bias = width * 0.014;
  const x = pageW / 2 - ((width / 2) + bias) * cos + (cap / 2) * sin;
  const y = pageH / 2 + ((width / 2) + bias) * sin + (cap / 2) * cos;
  doc.setGState(new GState({ opacity: 0.3 }));
  doc.setTextColor(21, 128, 61);
  doc.text(text, x, y, { angle: angleDeg, align: "left", baseline: "alphabetic" });
}

function money(amount: number, currency: string): string {
  return `${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export async function buildPurchaseOrderPdf(input: PurchaseOrderInput): Promise<Buffer> {
  const doc = new jsPDF({ unit: "mm", format: "letter" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentW = pageW - margin * 2;
  let y = margin;
  const title = input.documentTitle?.trim() || "Orden de compra";
  const logos = documentLogos();
  const shots = await Promise.all(input.quote.lines.map((line) => productShot(line.imageUrl)));
  const htlH = 36;
  const htlW = logos.htl ? htlH * logos.htl.aspect : 0;
  const tmeH = 24;
  const tmeW = logos.tme ? tmeH * logos.tme.aspect : 0;
  const logoRow = Math.max(htlH, tmeH);

  const paintHeader = (continued: boolean) => {
    const logoTop = y;
    const titleText = continued ? `${title} (continúa)` : title;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(0);
    const titleBaseline = Math.max(6.4, logoTop - 7.6);
    doc.text(titleText, pageW / 2, titleBaseline, { align: "center" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(70);
    doc.text(input.purchaseCode, pageW / 2, titleBaseline + 4.4, { align: "center" });
    doc.setTextColor(0);
    if (logos.htl) {
      doc.addImage(logos.htl.dataUrl, "PNG", margin, logoTop, htlW, htlH, "htl-mark", "SLOW");
    }
    if (logos.tme) {
      doc.addImage(
        logos.tme.dataUrl,
        "PNG",
        pageW - margin - tmeW,
        logoTop + (htlH - tmeH) / 2,
        tmeW,
        tmeH,
        "tme-mark",
        "SLOW",
      );
    }
    y += logoRow + 4;
    doc.setDrawColor(220);
    doc.line(margin, y, pageW - margin, y);
    y += 6;
  };

  const ensure = (need: number) => {
    if (y + need <= pageH - 16) return;
    doc.addPage();
    y = margin;
    paintHeader(true);
  };

  paintHeader(false);

  const colW = contentW / 2 - 3;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(14, 116, 144);
  doc.text("VENDEDOR", margin, y);
  doc.text("CLIENTE", margin + colW + 6, y);
  y += 5;
  doc.setTextColor(18);
  doc.setFontSize(10);
  doc.text(SITE_LEGAL_NAME, margin, y);
  doc.text(input.customer.company || input.customer.name || "Cliente", margin + colW + 6, y);
  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(50);
  const seller = [
    SITE_NAME,
    CONTACT_EMAIL,
    CONTACT_PHONE_DISPLAY,
  ];
  const buyer = [
    input.customer.name,
    input.customer.email,
    input.customer.taxId ? `RFC ${input.customer.taxId}` : "",
    input.customer.phone,
  ].filter(Boolean);
  const lines = Math.max(seller.length, buyer.length);
  for (let i = 0; i < lines; i += 1) {
    if (seller[i]) doc.text(seller[i], margin, y);
    if (buyer[i]) doc.text(String(buyer[i]).slice(0, 64), margin + colW + 6, y);
    y += 4;
  }
  y += 2;
  doc.setTextColor(0);
  doc.setFontSize(8);
  doc.text(`Fecha: ${input.createdAt.slice(0, 10)}    Estado: ${input.statusLabel}`, margin, y);
  y += 4;
  const quoteFullyUnavailable =
    input.documentTitle === "Cotización" &&
    input.quote.lines.length > 0 &&
    !input.quote.lines.some((line) => line.availability === "available");
  if (input.validUntilLabel && !quoteFullyUnavailable) {
    doc.text(`Vigente hasta: ${input.validUntilLabel}`, margin, y);
    y += 4;
  }
  y += 2;

  const fixed = [14, 6, 24, 11, 22, 24, 26];
  const productW = Math.max(32, contentW - fixed.reduce((sum, n) => sum + n, 0));
  const cols = [fixed[0], fixed[1], fixed[2], productW, fixed[3], fixed[4], fixed[5], fixed[6]];
  const heads = ["", "#", "MPN", "Producto", "Cant.", "Estado", "P. unit.", "Importe"];

  const drawHead = () => {
    ensure(10);
    doc.setFillColor(244, 245, 248);
    doc.rect(margin, y - 4, contentW, 7, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    let x = margin + 1;
    heads.forEach((label, i) => {
      doc.text(label, x, y);
      x += cols[i] ?? 0;
    });
    y += 5;
  };

  drawHead();
  doc.setFont("helvetica", "normal");
  let total = 0;
  let currency = "USD";

  input.quote.lines.forEach((line, index) => {
    const available = line.availability === "available" && line.unitPrice != null;
    const lineTotal = available ? line.unitPrice! * line.qty : 0;
    if (available) {
      total += lineTotal;
      currency = line.currency || currency;
    }
    const name = doc.splitTextToSize(line.name, (cols[3] ?? 40) - 2) as string[];
    const mpn = doc.splitTextToSize(line.mpn, (cols[2] ?? 22) - 2) as string[];
    const state = doc.splitTextToSize(
      available ? "Disponible" : "No disponible",
      (cols[5] ?? 20) - 1,
    ) as string[];
    const unit = doc.splitTextToSize(
      available ? money(line.unitPrice!, line.currency) : "—",
      (cols[6] ?? 22) - 1,
    ) as string[];
    const amount = doc.splitTextToSize(
      available ? money(lineTotal, line.currency) : "—",
      (cols[7] ?? 22) - 1,
    ) as string[];
    const note = line.adminNote
      ? (doc.splitTextToSize(`Nota: ${line.adminNote}`, contentW - 16) as string[])
      : [];
    const bodyLines = Math.max(name.length, mpn.length, state.length, unit.length, amount.length, 3);
    const rowH = Math.max(14, bodyLines * 3.4) + (note.length ? note.length * 3.2 + 1 : 0);
    if (y + rowH > pageH - 16) {
      doc.addPage();
      y = margin;
      paintHeader(true);
      drawHead();
      doc.setFont("helvetica", "normal");
    }
    const shot = shots[index];
    if (shot) {
      try {
        doc.addImage(shot, shot.includes("image/png") ? "PNG" : "JPEG", margin, y - 3, 12, 12);
      } catch {
        /* la línea sigue sin miniatura si el formato no entra en el PDF */
      }
    }
    doc.setFontSize(8);
    const cells: Array<string | string[]> = [
      "",
      String(index + 1),
      mpn,
      name,
      String(line.qty),
      state,
      unit,
      amount,
    ];
    let x = margin + 1;
    cells.forEach((value, i) => {
      if (i !== 0 && value) doc.text(value, x, y);
      x += cols[i] ?? 0;
    });
    y += Math.max(12, bodyLines * 3.4);
    if (note.length) {
      doc.setTextColor(90);
      doc.setFontSize(7.5);
      doc.text(note, margin + 8, y);
      doc.setTextColor(0);
      y += note.length * 3.2;
    }
    y += 2.2;
    doc.setDrawColor(235);
    doc.line(margin, y - 1, pageW - margin, y - 1);
  });

  ensure(28);
  y += 3;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  if (quoteFullyUnavailable) {
    doc.setFontSize(9);
    doc.setTextColor(18);
    doc.text(
      input.quote.lines.length === 1
        ? "Por el momento no contamos con este producto"
        : "Por el momento no contamos con estos productos",
      margin,
      y,
    );
  } else {
    doc.text(`Total disponible: ${money(total, currency)}`, pageW - margin, y, {
      align: "right",
    });
  }
  y += 8;
  if (!quoteFullyUnavailable) {
    doc.setFontSize(8);
    doc.setTextColor(14, 116, 144);
    doc.text("DATOS PARA TRANSFERENCIA", margin, y);
    y += 5;
    doc.setTextColor(18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const bank = [
      `Beneficiario: ${input.accountHolder || " "}`,
      `Banco: ${input.bankName || " "}`,
      `CLABE: ${input.clabe || "XXXXXXXXXXXXXXXXXX"}`,
      input.referenceHint?.trim() ? `Referencia: ${input.referenceHint.trim()}` : "",
    ].filter(Boolean);
    bank.forEach((row) => {
      ensure(5);
      doc.text(row, margin, y);
      y += 4.5;
    });
    y += 3;
  }
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const quoteNotice = quoteFullyUnavailable
    ? input.quote.lines.length === 1
      ? "Por el momento no contamos con este producto. HTL trabajará en cotizar su disponibilidad lo antes posible."
      : "Por el momento no contamos con estos productos. HTL trabajará en cotizar su disponibilidad lo antes posible."
    : input.validUntilLabel
      ? `Esta cotización es válida hasta ${input.validUntilLabel}. Transfiere únicamente el total disponible. Después de esa fecha hay que solicitar la cotización de nuevo y subir la captura del pago.`
      : "Tu comprobante de transferencia es tu seguro de compra. Cuando hayas transferido, súbelo en el panel de Compras, en esta misma orden, para que HTL proceda con el envío.";
  const notice = doc.splitTextToSize(
    input.paid
      ? "HTL confirmó la recepción de tu pago. Esta confirmación de orden queda marcada como PAGADO. La encuentras en el apartado de Facturas."
      : input.documentTitle === "Cotización"
        ? quoteNotice
        : "Tu comprobante de transferencia es tu seguro de compra. Cuando hayas transferido, súbelo en el panel de Compras, en esta misma orden, para que HTL proceda con el envío.",
    contentW - 6,
  ) as string[];
  const boxH = Math.max(12, notice.length * 3.6 + 5);
  ensure(boxH + 2);
  doc.setFillColor(255, 248, 240);
  doc.roundedRect(margin, y, contentW, boxH, 2, 2, "F");
  doc.setTextColor(40);
  doc.text(notice, margin + 3, y + 4.5);

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p += 1) {
    doc.setPage(p);
    if (input.paid) paintPaidMark(doc, pageW, pageH);
    doc.setGState(new GState({ opacity: 1 }));
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(`${input.purchaseCode}  ·  ${p} / ${pages}`, pageW / 2, pageH - 8, {
      align: "center",
    });
  }

  const raw = doc.output("arraybuffer");
  return Buffer.from(raw);
}
