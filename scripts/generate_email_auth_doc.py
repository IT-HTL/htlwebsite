"""
Genera documento Word profesional: SPF, DKIM y DMARC — HTL Electronics.
"""

from __future__ import annotations

from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(__file__).resolve().parents[1]
LOGO = ROOT / "public" / "brand" / "htl-alliance-logo.png"
OUT = ROOT / "docs" / "HTL_Autenticacion_Correo_SPF_DKIM_DMARC.docx"

ACCENT = RGBColor(0x1A, 0x56, 0xDB)
DARK = RGBColor(0x1A, 0x1A, 0x1A)
STEEL = RGBColor(0x4A, 0x55, 0x68)
LINE = "1A56DB"


def set_run_font(run, *, size=11, bold=False, color=DARK, name="Calibri"):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold
    run.font.color.rgb = color


def add_page_break(doc: Document):
    doc.add_page_break()


def add_horizontal_line(paragraph):
    p = paragraph._p
    pPr = p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "12")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), LINE)
    pBdr.append(bottom)
    pPr.append(pBdr)


def para(
    doc: Document,
    text: str,
    *,
    size=11,
    bold=False,
    color=DARK,
    align=WD_ALIGN_PARAGRAPH.JUSTIFY,
    space_after=8,
    space_before=0,
):
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.SINGLE
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold, color=color)
    return p


def heading(doc: Document, text: str, level: int = 1):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(18 if level == 1 else 12)
    p.paragraph_format.space_after = Pt(8)
    sizes = {1: 16, 2: 13, 3: 12}
    run = p.add_run(text)
    set_run_font(run, size=sizes.get(level, 12), bold=True, color=ACCENT)
    if level == 1:
        add_horizontal_line(p)
    # Outline for TOC-like feel
    p.style = doc.styles["Heading %d" % level]
    for r in p.runs:
        set_run_font(r, size=sizes.get(level, 12), bold=True, color=ACCENT)
    return p


def bullet(doc: Document, text: str, *, bold_lead: str | None = None):
    p = doc.add_paragraph(style="List Bullet")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.space_after = Pt(4)
    if bold_lead:
        r1 = p.add_run(bold_lead)
        set_run_font(r1, size=11, bold=True, color=DARK)
        r2 = p.add_run(text)
        set_run_font(r2, size=11, color=DARK)
    else:
        r = p.add_run(text)
        set_run_font(r, size=11, color=DARK)
    return p


def table_2col(doc: Document, rows: list[tuple[str, str]], headers: tuple[str, str]):
    table = doc.add_table(rows=1 + len(rows), cols=2)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = ""
        p = hdr[i].paragraphs[0]
        r = p.add_run(h)
        set_run_font(r, size=10, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF))
        shading = OxmlElement("w:shd")
        shading.set(qn("w:fill"), "1A56DB")
        shading.set(qn("w:val"), "clear")
        hdr[i]._tePr = hdr[i]._tc.get_or_add_tcPr()
        hdr[i]._tc.get_or_add_tcPr().append(shading)
    for i, (a, b) in enumerate(rows):
        cells = table.rows[i + 1].cells
        cells[0].text = ""
        cells[1].text = ""
        ra = cells[0].paragraphs[0].add_run(a)
        rb = cells[1].paragraphs[0].add_run(b)
        set_run_font(ra, size=10, bold=True, color=DARK)
        set_run_font(rb, size=10, color=DARK)
    doc.add_paragraph()


def build():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = Document()

    # Page setup
    for section in doc.sections:
        section.top_margin = Cm(2.2)
        section.bottom_margin = Cm(2.2)
        section.left_margin = Cm(2.5)
        section.right_margin = Cm(2.5)
        section.page_width = Cm(21.0)
        section.page_height = Cm(29.7)

    # Normal style
    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)
    style.font.color.rgb = DARK

    # ========== PORTADA ==========
    for _ in range(4):
        doc.add_paragraph()

    if LOGO.exists():
        p_logo = doc.add_paragraph()
        p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p_logo.add_run()
        run.add_picture(str(LOGO), width=Cm(5.5))
    else:
        para(doc, "HTL ELECTRONICS", size=22, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)

    para(doc, "", space_after=6)
    para(
        doc,
        "HTL ELECTRONICS",
        size=14,
        bold=True,
        color=ACCENT,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=4,
    )
    para(
        doc,
        "Documentación técnica — Operación de correo",
        size=12,
        color=STEEL,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=18,
    )

    line_p = doc.add_paragraph()
    line_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_horizontal_line(line_p)

    para(
        doc,
        "Autenticación de correo electrónico",
        size=20,
        bold=True,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_before=16,
        space_after=6,
    )
    para(
        doc,
        "SPF · DKIM · DMARC",
        size=16,
        bold=True,
        color=ACCENT,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=10,
    )
    para(
        doc,
        "Cómo protegemos y legitimamos los envíos del panel administrativo\n"
        "del sitio web HTL (integración Resend)",
        size=11,
        color=STEEL,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=28,
    )

    para(
        doc,
        f"Fecha del documento: {date.today().day:02d}/{date.today().month:02d}/{date.today().year}",
        size=10,
        color=STEEL,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=4,
    )
    para(
        doc,
        "Clasificación: Uso interno — Equipo HTL / Operaciones digitales",
        size=10,
        color=STEEL,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=4,
    )
    para(
        doc,
        "Dominio de envío: htlelectronics.com",
        size=10,
        color=STEEL,
        align=WD_ALIGN_PARAGRAPH.CENTER,
    )

    # ========== ÍNDICE ==========
    add_page_break(doc)
    para(
        doc,
        "Índice",
        size=20,
        bold=True,
        color=ACCENT,
        align=WD_ALIGN_PARAGRAPH.LEFT,
        space_after=6,
    )
    line_idx = doc.add_paragraph()
    add_horizontal_line(line_idx)
    para(
        doc,
        "Contenido del documento",
        size=10,
        color=STEEL,
        space_after=16,
    )

    index_items = [
        ("1.", "Introducción — por qué nos importa esto"),
        ("2.", "Los tres protocolos, en lenguaje claro"),
        ("2.1", "SPF (Sender Policy Framework)"),
        ("2.2", "DKIM (DomainKeys Identified Mail)"),
        ("2.3", "DMARC (Domain-based Message Authentication, Reporting and Conformance)"),
        ("3.", "Cómo se aplican en el website y panel administrativo de HTL"),
        ("4.", "Arquitectura actual del envío de correos"),
        ("5.", "Pasos ya realizados (estado al 100% operativo de autenticación)"),
        ("6.", "Pasos pendientes a futuro (mejora continua)"),
        ("7.", "Cómo verificar que todo sigue bien"),
        ("8.", "Glosario rápido"),
        ("9.", "Conclusión"),
    ]
    for num, title in index_items:
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(6)
        r1 = p.add_run(f"{num}  ")
        set_run_font(r1, size=11, bold=True, color=ACCENT)
        r2 = p.add_run(title)
        set_run_font(r2, size=11, color=DARK)

    para(
        doc,
        "\nNota: el contenido técnico inicia en la página siguiente.",
        size=9,
        color=STEEL,
        space_before=24,
    )

    # ========== CONTENIDO ==========
    add_page_break(doc)

    # 1
    heading(doc, "1. Introducción — por qué nos importa esto", 1)
    para(
        doc,
        "Cuando desde el panel administrativo de HTL enviamos un correo "
        "(plantillas HTML a clientes registrados, mensajería externa o notificaciones "
        "del sitio), el destinatario no solo “recibe un mensaje”: su proveedor "
        "(Gmail, Outlook, iCloud, Yahoo, Hotmail, etc.) decide si confía en nosotros "
        "o si nos manda a spam / nos rechaza.",
    )
    para(
        doc,
        "SPF, DKIM y DMARC son tres “credenciales digitales” del dominio "
        "htlelectronics.com. No se programan dentro del código React del website: "
        "se configuran en el DNS del dominio y en el proveedor de envío (Resend). "
        "El panel solo usa esas credenciales cada vez que dispara un correo.",
    )
    para(
        doc,
        "Objetivo práctico: que los correos que intentamos enviar lleguen a la bandeja "
        "de entrada con la mayor confianza posible. Nadie puede garantizar spam cero "
        "al 100% (contenido, volumen y reputación también cuentan), pero sin estos "
        "tres protocolos es mucho más fácil que nos bloqueen o nos filtren.",
    )

    # 2
    heading(doc, "2. Los tres protocolos, en lenguaje claro", 1)

    heading(doc, "2.1 SPF (Sender Policy Framework)", 2)
    para(
        doc,
        "SPF responde a una sola pregunta: “¿este servidor tiene permiso de enviar "
        "correos en nombre de htlelectronics.com?”.",
    )
    para(
        doc,
        "Imagina una lista blanca publicada en el DNS. Cuando Gmail (u otro) recibe "
        "un mensaje que dice venir de nosotros, consulta esa lista. Si el servidor "
        "que entregó el correo está autorizado, SPF pasa. Si no, falla.",
    )
    bullet(doc, "Evita (en gran medida) que terceros falsifiquen el remitente.")
    bullet(doc, "Se publica como registro TXT en el DNS.")
    bullet(
        doc,
        "En HTL, Resend/Amazon SES está autorizado vía include:amazonses.com.",
    )

    heading(doc, "2.2 DKIM (DomainKeys Identified Mail)", 2)
    para(
        doc,
        "DKIM es como un sello de autenticidad en el paquete. Cada correo sale "
        "firmado criptográficamente. El receptor descarga la clave pública del DNS "
        "(nuestro registro resend._domainkey) y verifica que el mensaje no fue "
        "alterado y que realmente lo firmó quien dice ser.",
    )
    bullet(doc, "Protege integridad del contenido (asunto/cuerpo no manipulados en tránsito).")
    bullet(doc, "Es el factor que más pesa para alinear identidad con DMARC.")
    bullet(doc, "En HTL lo genera y firma Resend; nosotros solo publicamos la clave en DNS.")

    heading(doc, "2.3 DMARC (Domain-based Message Authentication, Reporting and Conformance)", 2)
    para(
        doc,
        "DMARC es la política del dueño del dominio. Dice: “si SPF o DKIM no "
        "cuadran con mi dominio, ¿qué haces con ese correo?” y además pide reportes "
        "a un buzón (en nuestro caso dmarc@htlelectronics.com).",
    )
    para(doc, "Niveles de política (de suave a estricto):")
    bullet(doc, " solo observar y reportar (fase inicial profesional).", bold_lead="p=none —")
    bullet(doc, " mandar a spam/cuarentena lo que falle.", bold_lead="p=quarantine —")
    bullet(doc, " rechazar de plano lo que falle.", bold_lead="p=reject —")
    para(
        doc,
        "Hoy estamos en p=none a propósito: autenticamos y medimos sin arriesgar "
        "envíos legítimos. Más adelante se endurece cuando los reportes estén limpios.",
    )

    # 3
    heading(doc, "3. Cómo se aplican en el website y panel administrativo de HTL", 1)
    para(
        doc,
        "Flujo real de un envío desde el panel (Correos HTML / mensajería externa / "
        "otros avisos del staff):",
    )
    bullet(
        doc,
        " El administrador elige plantilla y destinatarios en /admin/htl/correos "
        "(individual, masivo a usuarios registrados o mensajería externa hasta 50/día).",
        bold_lead="1.",
    )
    bullet(
        doc,
        " La API del sitio llama a Resend con RESEND_API_KEY y el remitente "
        "RESEND_FROM_EMAIL (HTL Electronics <noreply@htlelectronics.com>).",
        bold_lead="2.",
    )
    bullet(
        doc,
        " Resend firma el mensaje (DKIM) y lo entrega usando infraestructura "
        "autorizada por SPF.",
        bold_lead="3.",
    )
    bullet(
        doc,
        " El proveedor del destinatario valida SPF + DKIM y aplica nuestra política DMARC.",
        bold_lead="4.",
    )
    bullet(
        doc,
        " El panel guarda historial y estados de entrega (entregado, abierto, fallido, etc.).",
        bold_lead="5.",
    )
    para(
        doc,
        "Importante: el “trabajo pesado” de SPF/DKIM/DMARC no vive en TypeScript del "
        "frontend. Vive en DNS (Vercel) + cuenta Resend. El website solo debe usar "
        "siempre el From del dominio verificado.",
    )

    # 4
    heading(doc, "4. Arquitectura actual del envío de correos", 1)
    table_2col(
        doc,
        [
            ("Dominio web / correo", "htlelectronics.com"),
            ("DNS", "Vercel DNS (ns1/ns2.vercel-dns.com)"),
            ("Proveedor de envío", "Resend (región us-east-1)"),
            ("Estado del dominio en Resend", "Verified · sending enabled"),
            ("Remitente de aplicación", "noreply@htlelectronics.com"),
            ("SPF return-path", "send.htlelectronics.com"),
            ("DKIM", "resend._domainkey.htlelectronics.com"),
            ("DMARC", "_dmarc.htlelectronics.com → p=none"),
            ("Reportes DMARC", "dmarc@htlelectronics.com"),
            ("Tracking de clics Resend", "links.htlelectronics.com"),
        ],
        ("Elemento", "Configuración HTL"),
    )

    # 5
    heading(doc, "5. Pasos ya realizados", 1)
    para(
        doc,
        "Lo siguiente ya quedó implementado y verificado (incluyendo prueba Mail-Tester "
        "con puntuación 10/10):",
    )
    bullet(
        doc,
        " Dominio htlelectronics.com agregado y verificado en Resend "
        "(envío habilitado).",
        bold_lead="✓",
    )
    bullet(
        doc,
        " Registro DKIM TXT en DNS (resend._domainkey) — estado verified.",
        bold_lead="✓",
    )
    bullet(
        doc,
        " SPF en subdominio send (TXT v=spf1 include:amazonses.com ~all + MX "
        "feedback-smtp.us-east-1.amazonses.com) — verified.",
        bold_lead="✓",
    )
    bullet(
        doc,
        " SPF también en el apex (raíz del dominio) para que herramientas como "
        "MXToolbox reconozcan SPF en htlelectronics.com.",
        bold_lead="✓",
    )
    bullet(
        doc,
        " CNAME de tracking links → links1.resend-dns.com y CAA amazon.com.",
        bold_lead="✓",
    )
    bullet(
        doc,
        " DMARC publicado en _dmarc con p=none y reportes a dmarc@… "
        "(fase de monitoreo profesional).",
        bold_lead="✓",
    )
    bullet(
        doc,
        " Variable RESEND_FROM_EMAIL alineada al dominio verificado "
        "(no se usa onboarding@resend.dev en producción).",
        bold_lead="✓",
    )
    bullet(
        doc,
        " Panel administrativo operativo: plantillas HTML, envío individual/masivo, "
        "mensajería externa (hasta 50/día), historial y estados.",
        bold_lead="✓",
    )
    bullet(
        doc,
        " Validación Mail-Tester: Score 10/10 — autenticación correcta, "
        "SpamAssassin OK, sin blocklists.",
        bold_lead="✓",
    )
    bullet(
        doc,
        " Dominio limpio en listas negras revisadas (MXToolbox Blacklist).",
        bold_lead="✓",
    )

    # 6
    heading(doc, "6. Pasos pendientes a futuro", 1)
    para(
        doc,
        "Esto no significa que “falte autenticación”. Significa mejora continua "
        "de reputación y endurecimiento de política:",
    )

    heading(doc, "6.1 Corto plazo (días / 1–2 semanas)", 2)
    bullet(doc, "Revisar que el buzón dmarc@htlelectronics.com reciba y se lea de forma real.")
    bullet(
        doc,
        "Hacer pruebas de bandeja reales a Gmail, Outlook/Hotmail e iCloud "
        "(además de Mail-Tester).",
    )
    bullet(
        doc,
        "Mantener volumen de envíos externos controlado (no disparar listas frías "
        "grandes de golpe).",
    )
    bullet(
        doc,
        "Revisar en Mail-Tester el apartado naranja “Your message could be improved” "
        "(optimización de HTML de plantillas, no de DNS).",
    )

    heading(doc, "6.2 Mediano plazo (cuando los reportes DMARC estén limpios)", 2)
    bullet(
        doc,
        " Subir DMARC de p=none a p=quarantine.",
        bold_lead="→",
    )
    bullet(
        doc,
        " Tras otra ventana estable, subir a p=reject.",
        bold_lead="→",
    )
    bullet(
        doc,
        " Opcional: endurecer alineación (adkim=s; aspf=s) solo cuando no haya "
        "fallos legítimos.",
        bold_lead="→",
    )

    heading(doc, "6.3 Largo plazo / opcionales profesionales", 2)
    bullet(
        doc,
        "Separar reputación: subdominio dedicado para marketing "
        "(ej. news.htlelectronics.com o send.…) vs correo transaccional.",
    )
    bullet(
        doc,
        "BIMI (logo de marca en bandeja) — requiere DMARC en quarantine/reject al 100%.",
    )
    bullet(
        doc,
        "Enlace de baja / preferencias en plantillas de difusión (buena práctica "
        "anti-spam y cumplimiento).",
    )
    bullet(
        doc,
        "Monitoreo periódico Mail-Tester + MXToolbox Email Health (mensual).",
    )
    bullet(
        doc,
        "Si el correo corporativo de recepción (buzones humanos) usa Google/Microsoft, "
        "mantener un único SPF apex fusionado (nunca dos registros v=spf1).",
    )

    # 7
    heading(doc, "7. Cómo verificar que todo sigue bien", 1)
    table_2col(
        doc,
        [
            ("Resend → Domains", "htlelectronics.com en Verified; registros en verde"),
            ("Vercel → DNS", "Existen _dmarc, SPF apex, send, resend._domainkey, links"),
            ("Mail-Tester", "Enviar 1 correo de prueba desde mensajería externa; meta ≥ 9/10"),
            ("Gmail → Mostrar original", "SPF: PASS, DKIM: PASS, DMARC: PASS"),
            ("MXToolbox Email Health", "SPF encontrado; DMARC válido (p=none es esperado al inicio)"),
        ],
        ("Herramienta", "Qué debe verse"),
    )
    para(
        doc,
        "Errores de MXToolbox que se pueden ignorar en nuestro modelo actual "
        "(solo envío con Resend, sin buzón MX de recepción en el apex): "
        "“MX Record not found” en la raíz, aviso HTTP 308 del sitio web, "
        "y “SOA Serial Number Format” de Vercel DNS.",
    )

    # 8
    heading(doc, "8. Glosario rápido", 1)
    table_2col(
        doc,
        [
            ("DNS", "La “agenda” pública del dominio (dónde viven SPF/DKIM/DMARC)."),
            ("Apex / raíz", "El dominio sin subdominio: htlelectronics.com"),
            ("From", "La dirección que ve el destinatario (nuestro noreply@…)."),
            ("Return-path", "Ruta técnica de rebotes (en Resend: subdominio send)."),
            ("Resend", "Proveedor que realmente entrega el correo por API."),
            ("Panel admin", "Consola HTL donde el staff dispara plantillas e historial."),
        ],
        ("Término", "Significado en HTL"),
    )

    # 9
    heading(doc, "9. Conclusión", 1)
    para(
        doc,
        "SPF dice quién puede hablar en nombre de HTL. DKIM firma cada mensaje para "
        "probar que es auténtico. DMARC define la regla del juego cuando algo no cuadra "
        "y nos manda reportes.",
    )
    para(
        doc,
        "En el contexto del website, el panel administrativo ya envía con un dominio "
        "verificado en Resend, DNS alineado en Vercel y una prueba Mail-Tester de 10/10. "
        "Lo pendiente no es “encender” los protocolos: es madurar la política DMARC "
        "(quarantine → reject), cuidar la reputación con buen contenido y volumen, "
        "y opcionalmente sumar BIMI / subdominios de reputación.",
    )
    para(
        doc,
        "Con esto, HTL queda en una postura profesional y alineada con lo que exigen "
        "Gmail, Outlook y el resto de proveedores modernos para confiar en el remitente.",
        space_after=16,
    )

    # Footer note
    line_end = doc.add_paragraph()
    add_horizontal_line(line_end)
    para(
        doc,
        "Documento generado para uso interno de HTL Electronics. "
        "Actualizar este archivo cuando se cambie la política DMARC o la arquitectura de envío.",
        size=9,
        color=STEEL,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_before=8,
    )

    doc.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    build()
