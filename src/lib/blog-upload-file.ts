/** Extrae el archivo de multipart; en Node a veces llega como Blob sin ser File. */
export function getMultipartImageFile(
  form: FormData,
  field = "file",
): File | null {
  const entry = form.get(field);
  if (!entry || typeof entry === "string") return null;

  if (entry instanceof File) {
    return entry.size > 0 ? entry : null;
  }

  const blob = entry as Blob;
  if (typeof blob.size === "number" && blob.size > 0) {
    const name =
      "name" in blob && typeof (blob as File).name === "string"
        ? (blob as File).name
        : "imagen.jpg";
    return new File([blob], name, {
      type: blob.type || "application/octet-stream",
    });
  }

  return null;
}
