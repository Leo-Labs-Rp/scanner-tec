import fs from "node:fs";
import path from "node:path";

function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex <= 0) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed
      .slice(separatorIndex + 1)
      .trim()
      .replace(/^['"]|['"]$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function normalizeBrazilianWhatsappNumber(value = "") {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("55") ? digits : `55${digits}`;
}

function isValidBrazilianE164(value) {
  return /^55[1-9]\d{9,10}$/.test(value);
}

loadLocalEnv();

const variables = {
  NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER:
    process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER || "",
  NEXT_PUBLIC_WHATSAPP_E164: process.env.NEXT_PUBLIC_WHATSAPP_E164 || ""
};
const normalized = Object.fromEntries(
  Object.entries(variables).map(([key, value]) => [
    key,
    normalizeBrazilianWhatsappNumber(value)
  ])
);
const primaryNumber = normalized.NEXT_PUBLIC_WHATSAPP_NUMBER;

if (!primaryNumber) {
  console.error(
    "NEXT_PUBLIC_WHATSAPP_NUMBER deve ser configurado antes da build."
  );
  process.exit(1);
}

if (!isValidBrazilianE164(primaryNumber)) {
  console.error(
    "NEXT_PUBLIC_WHATSAPP_NUMBER nao normaliza para um E.164 brasileiro valido."
  );
  process.exit(1);
}

for (const key of [
  "NEXT_PUBLIC_WHATSAPP_DISPLAY_NUMBER",
  "NEXT_PUBLIC_WHATSAPP_E164"
]) {
  const value = normalized[key];
  if (value && value !== primaryNumber) {
    console.warn(
      `${key} diverge de NEXT_PUBLIC_WHATSAPP_NUMBER apos normalizacao.`
    );
  }
}

console.log(`WhatsApp validado para build: +${primaryNumber}`);
