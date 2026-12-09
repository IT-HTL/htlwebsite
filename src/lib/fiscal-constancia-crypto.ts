/**
 * Cifrado AES-256-GCM de constancias fiscales (solo servidor).
 * Formato: magic(4) + iv(12) + tag(16) + ciphertext
 */

import "server-only";

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

const MAGIC = Buffer.from("HTL1");
const IV_LEN = 12;
const TAG_LEN = 16;
const KEY_LEN = 32;

function resolveKeyMaterial(): Buffer {
  const raw = process.env.FISCAL_DOC_ENCRYPTION_KEY?.trim();
  if (raw) {
    if (/^[0-9a-fA-F]{64}$/.test(raw)) {
      return Buffer.from(raw, "hex");
    }
    try {
      const fromB64 = Buffer.from(raw, "base64");
      if (fromB64.length === KEY_LEN) return fromB64;
    } catch {
      // continue
    }
    // Derivación estable si el secreto no es exactamente 32 bytes
    return createHash("sha256").update(`htl-fiscal-key:${raw}`).digest();
  }

  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (service) {
    return createHash("sha256")
      .update(`htl-fiscal-v1:${service}`)
      .digest();
  }

  throw new Error("fiscal_encryption_key_missing");
}

export function encryptFiscalPdf(plaintext: Buffer): Buffer {
  const key = resolveKeyMaterial();
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([MAGIC, iv, tag, ciphertext]);
}

export function decryptFiscalPdf(payload: Buffer): Buffer {
  if (payload.length < MAGIC.length + IV_LEN + TAG_LEN + 1) {
    throw new Error("fiscal_payload_too_short");
  }
  if (!payload.subarray(0, MAGIC.length).equals(MAGIC)) {
    throw new Error("fiscal_payload_bad_magic");
  }
  const key = resolveKeyMaterial();
  const iv = payload.subarray(MAGIC.length, MAGIC.length + IV_LEN);
  const tag = payload.subarray(
    MAGIC.length + IV_LEN,
    MAGIC.length + IV_LEN + TAG_LEN,
  );
  const ciphertext = payload.subarray(MAGIC.length + IV_LEN + TAG_LEN);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}
