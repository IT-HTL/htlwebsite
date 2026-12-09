import { displayMoney, formatRoiCurrency, formatRoiNumber } from "./calculations";
import { roiCopy, t } from "./i18n";
import type { RoiCalculatorInput, RoiCalculatorResult, RoiCurrency, RoiLocale } from "./types";
import { SITE_LEGAL_NAME, CONTACT_EMAIL } from "@/lib/constants";

const EXPORT_CHART_WIDTH = 800;
const EXPORT_CHART_HEIGHT = 320;

export type ChartImages = {
  accumulated?: string;
  breakdown?: string;
  projection?: string;
};

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) return [37, 99, 235];
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

/** Rasteriza el SVG de Recharts sin html2canvas (evita error oklab de Tailwind v4). */
async function captureSvgFromContainer(
  container: HTMLElement | null,
): Promise<string | undefined> {
  if (!container) return undefined;

  const svg = container.querySelector("svg");
  if (!svg) return undefined;

  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(EXPORT_CHART_WIDTH));
  clone.setAttribute("height", String(EXPORT_CHART_HEIGHT));

  const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  bg.setAttribute("x", "0");
  bg.setAttribute("y", "0");
  bg.setAttribute("width", String(EXPORT_CHART_WIDTH));
  bg.setAttribute("height", String(EXPORT_CHART_HEIGHT));
  bg.setAttribute("fill", "#ffffff");
  clone.insertBefore(bg, clone.firstChild);

  const svgString = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([svgString], {
    type: "image/svg+xml;charset=utf-8",
  });
  const objectUrl = URL.createObjectURL(svgBlob);

  try {
    return await new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = EXPORT_CHART_WIDTH * 2;
        canvas.height = EXPORT_CHART_HEIGHT * 2;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("No se pudo crear el contexto del canvas"));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("No se pudo rasterizar la gráfica"));
      img.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Espera a que Recharts termine de pintar los contenedores de exportación. */
export async function waitForChartPaint(): Promise<void> {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
  await new Promise<void>((resolve) => setTimeout(resolve, 120));
}

export async function captureChartImages(
  refs: Record<string, HTMLElement | null>,
): Promise<ChartImages> {
  await waitForChartPaint();

  const [accumulated, breakdown, projection] = await Promise.all([
    captureSvgFromContainer(refs.accumulated),
    captureSvgFromContainer(refs.breakdown),
    captureSvgFromContainer(refs.projection),
  ]);

  return { accumulated, breakdown, projection };
}

export async function exportRoiPdf(opts: {
  locale: RoiLocale;
  currency: RoiCurrency;
  input: RoiCalculatorInput;
  metrics: RoiCalculatorResult;
  charts: ChartImages;
  accentPrimary: string;
}) {
  const { locale, currency, metrics, charts, accentPrimary } = opts;
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const title =
    locale === "es"
      ? "Análisis ROI — HTL Electronics"
      : "ROI Analysis — HTL Electronics";

  const [r, g, b] = hexToRgb(accentPrimary);
  doc.setFillColor(r, g, b);
  doc.rect(0, 0, 210, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(title, 14, 18);
  doc.setFontSize(9);
  doc.text(SITE_LEGAL_NAME, 14, 24);
  doc.setTextColor(40, 40, 40);
  doc.setFontSize(10);
  doc.text(
    new Date().toLocaleString(locale === "es" ? "es-MX" : "en-US"),
    140,
    24,
  );

  let y = 36;
  const kpis = [
    [
      t(roiCopy.kpis.payback, locale),
      `${formatRoiNumber(metrics.paybackMonths, locale)} ${t(roiCopy.kpis.months, locale)}`,
    ],
    [
      t(roiCopy.kpis.roi5, locale),
      `${formatRoiNumber(metrics.roi5YearsPct, locale, 0)}%`,
    ],
    [
      t(roiCopy.kpis.savings5, locale),
      formatRoiCurrency(metrics.netSavings5Years, currency, locale),
    ],
  ];

  doc.setFontSize(12);
  doc.text(locale === "es" ? "Indicadores clave" : "Key indicators", 14, y);
  y += 8;
  doc.setFontSize(10);
  for (const [k, v] of kpis) {
    doc.text(`${k}:`, 14, y);
    doc.text(v, 90, y);
    y += 7;
  }

  y += 4;
  const chartEntries: [string, string | undefined][] = [
    [t(roiCopy.charts.accumulated, locale), charts.accumulated],
    [t(roiCopy.charts.breakdown, locale), charts.breakdown],
    [t(roiCopy.charts.projection, locale), charts.projection],
  ];

  for (const [label, img] of chartEntries) {
    if (!img) continue;
    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(11);
    doc.text(label, 14, y);
    y += 4;
    doc.addImage(img, "PNG", 14, y, 182, 70);
    y += 76;
  }

  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(`${SITE_LEGAL_NAME} · ${CONTACT_EMAIL}`, 14, 287);

  doc.save(`HTL-ROI-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function exportRoiExcel(opts: {
  locale: RoiLocale;
  currency: RoiCurrency;
  input: RoiCalculatorInput;
  metrics: RoiCalculatorResult;
  charts: ChartImages;
}) {
  const ExcelJS = (await import("exceljs")).default;
  const { locale, currency, input, metrics, charts } = opts;
  const wb = new ExcelJS.Workbook();
  wb.creator = SITE_LEGAL_NAME;
  wb.created = new Date();

  const summary = wb.addWorksheet(locale === "es" ? "Resumen" : "Summary");
  summary.columns = [
    { header: locale === "es" ? "Indicador" : "Metric", key: "k", width: 36 },
    { header: locale === "es" ? "Valor" : "Value", key: "v", width: 28 },
  ];
  summary.addRows([
    {
      k: t(roiCopy.kpis.payback, locale),
      v: `${formatRoiNumber(metrics.paybackMonths, locale)} ${t(roiCopy.kpis.months, locale)}`,
    },
    {
      k: t(roiCopy.kpis.roi5, locale),
      v: `${formatRoiNumber(metrics.roi5YearsPct, locale, 0)}%`,
    },
    {
      k: t(roiCopy.kpis.savings5, locale),
      v: formatRoiCurrency(metrics.netSavings5Years, currency, locale),
    },
  ]);
  summary.getRow(1).font = { bold: true };

  const params = wb.addWorksheet(locale === "es" ? "Parámetros" : "Parameters");
  params.columns = [
    { header: locale === "es" ? "Parámetro" : "Parameter", key: "k", width: 40 },
    { header: locale === "es" ? "Valor" : "Value", key: "v", width: 24 },
  ];
  params.addRows([
    {
      k: t(roiCopy.fields.wageGeneral, locale),
      v: input.wageZone === "general" ? "✓" : "",
    },
    {
      k: t(roiCopy.fields.wageBorder, locale),
      v: input.wageZone === "border" ? "✓" : "",
    },
    { k: t(roiCopy.fields.shifts, locale), v: input.shiftsPerDay },
    { k: t(roiCopy.fields.staff, locale), v: input.staffPerShift },
    {
      k: t(roiCopy.fields.continuous, locale),
      v: input.continuous247 ? "Sí" : "No",
    },
    { k: t(roiCopy.fields.currency, locale), v: currency },
    {
      k: t(roiCopy.fields.salaryIncrease, locale),
      v: `${input.salaryIncreasePct}%`,
    },
    {
      k: t(roiCopy.fields.robotCapex, locale),
      v: formatRoiCurrency(displayMoney(input.robotCapex, currency), currency, locale),
    },
  ]);
  params.getRow(1).font = { bold: true };

  const breakdown = wb.addWorksheet(locale === "es" ? "Desglose anual" : "Annual breakdown");
  breakdown.columns = [
    { header: "Año", key: "year", width: 10 },
    { header: t(roiCopy.chartLegend.baseSalary, locale), key: "base", width: 16 },
    { header: "IMSS", key: "imss", width: 14 },
    { header: "INFONAVIT", key: "inf", width: 14 },
    { header: t(roiCopy.chartLegend.vacaciones, locale), key: "vac", width: 16 },
    { header: t(roiCopy.chartLegend.aguinaldo, locale), key: "agu", width: 14 },
    { header: "ISN", key: "isn", width: 12 },
    { header: t(roiCopy.chartLegend.shift247, locale), key: "p247", width: 14 },
    { header: t(roiCopy.chartLegend.superior, locale), key: "sup", width: 16 },
    { header: t(roiCopy.chartLegend.robotCapex, locale), key: "capex", width: 14 },
    { header: t(roiCopy.chartLegend.robotOpex, locale), key: "opex", width: 14 },
  ];
  for (const y of metrics.yearly.slice(0, 6)) {
    breakdown.addRow({
      year: y.yearLabel,
      base: Math.round(y.baseSalary),
      imss: Math.round(y.imss),
      inf: Math.round(y.infonavit),
      vac: Math.round(y.vacaciones),
      agu: Math.round(y.aguinaldo),
      isn: Math.round(y.isn),
      p247: Math.round(y.shiftPremium247),
      sup: Math.round(y.superiorBenefits),
      capex: Math.round(y.robotCapex),
      opex: Math.round(y.robotOpex),
    });
  }
  breakdown.getRow(1).font = { bold: true };

  const chartsSheet = wb.addWorksheet(locale === "es" ? "Gráficas" : "Charts");
  chartsSheet.getCell("A1").value =
    locale === "es" ? "Visualizaciones" : "Visualizations";
  chartsSheet.getCell("A1").font = { bold: true, size: 14 };

  let row = 3;
  const chartImages: [string, string | undefined][] = [
    [t(roiCopy.charts.accumulated, locale), charts.accumulated],
    [t(roiCopy.charts.breakdown, locale), charts.breakdown],
    [t(roiCopy.charts.projection, locale), charts.projection],
  ];

  for (const [label, dataUrl] of chartImages) {
    if (!dataUrl) continue;
    chartsSheet.getCell(`A${row}`).value = label;
    chartsSheet.getCell(`A${row}`).font = { bold: true };
    row += 1;
    const imageId = wb.addImage({
      base64: dataUrl.replace(/^data:image\/\w+;base64,/, ""),
      extension: "png",
    });
    chartsSheet.addImage(imageId, {
      tl: { col: 0, row: row - 1 },
      ext: { width: 640, height: 260 },
    });
    row += 16;
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `HTL-ROI-${new Date().toISOString().slice(0, 10)}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
