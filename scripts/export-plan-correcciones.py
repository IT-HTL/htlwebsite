"""Exporta el cronograma a PDF y fija las propiedades del archivo.

Autor: Francisco Sánchez.
El PDF de salida no conserva datos del programa que lo imprime.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "docs" / "HTL-Plan-Correcciones-Web-22-nov-2026.html"
PDF = ROOT / "docs" / "HTL-Plan-Correcciones-Web-22-nov-2026.pdf"
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
AUTHOR = "Francisco Sánchez"
TITLE = "HTL Electronics — Cronograma de actividades de la Guía de correcciones"

def print_pdf() -> None:
    if not EDGE.is_file():
        raise SystemExit("No se encontró Microsoft Edge para exportar el PDF.")
    uri = HTML.resolve().as_uri()
    subprocess.run(
        [
            str(EDGE),
            "--headless",
            "--disable-gpu",
            "--no-pdf-header-footer",
            f"--print-to-pdf={PDF}",
            uri,
        ],
        check=True,
    )


def set_file_properties(path: Path) -> None:
    doc = pymupdf.open(path)
    doc.set_metadata(
        {
            "title": TITLE,
            "author": AUTHOR,
            "subject": "",
            "keywords": "",
            "creator": "",
            "producer": "",
        }
    )
    doc.del_xml_metadata()
    trailer = doc.pdf_trailer()
    info_ref = re.search(r"/Info (\d+) 0 R", trailer)
    if not info_ref:
        raise SystemExit("El PDF no tiene propiedades de archivo.")
    info_xref = int(info_ref.group(1))
    info = doc.xref_object(info_xref)
    title = re.search(r"/Title <([^>]+)>", info)
    created = re.search(r"/CreationDate \(([^)]+)\)", info)
    modified = re.search(r"/ModDate \(([^)]+)\)", info)
    author = re.search(r"/Author \(([^)]*)\)", info)
    if not (title and created and modified and author):
        raise SystemExit("No se pudieron leer las propiedades del PDF.")
    doc.update_object(
        info_xref,
        "\n".join(
            [
                "<<",
                f"  /Title <{title.group(1)}>",
                f"  /Author ({author.group(1)})",
                f"  /CreationDate ({created.group(1)})",
                f"  /ModDate ({modified.group(1)})",
                ">>",
            ]
        ),
    )
    temp = path.with_suffix(".tmp.pdf")
    doc.save(temp, garbage=4, deflate=True, clean=True)
    doc.close()
    temp.replace(path)
    raw = path.read_bytes()
    for marker in (b"Headless", b"Skia", b"Chrome", b"PyMuPDF", b"Mozilla", b"Edg/"):
        if marker in raw:
            raise SystemExit(f"La exportación conservó una marca de herramienta: {marker.decode()}")


def main() -> None:
    if "--properties-only" in sys.argv:
        set_file_properties(PDF)
        return
    print_pdf()
    set_file_properties(PDF)


if __name__ == "__main__":
    main()
