import { TEMPLATES, FONTS, FONT_STYLES } from "../data/resume.js";
import { COVER_LETTER_STORAGE_KEY, COVER_LETTER_BODY_LIMIT } from "../data/coverLetter.js";
import { isUrl } from "./resume.js";

export const INVALID_COVER_LETTER =
  "Saved cover letter could not be restored.";
export const STORAGE_ERROR =
  "Unable to save locally. Keep this page open and download your PDF.";

const SENDER_FIELDS = ["fullName", "email", "phone", "location", "website", "linkedin"];
const RECIPIENT_FIELDS = ["name", "title", "company", "address"];
const LETTER_FIELDS = ["date", "jobTitle", "salutation", "body", "closing"];

export function validateCoverLetter(data) {
  const errors = {};
  if (!data || typeof data !== "object") return { letter: "Invalid cover letter." };
  const sender = data.sender || {};
  if (!String(sender.fullName || "").trim())
    errors.fullName = "Full Name is required.";
  if (!String(sender.email || "").trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sender.email))
    errors.email = "Enter a valid email address.";
  for (const field of ["website", "linkedin"])
    if (sender[field] && !isUrl(sender[field]))
      errors[field] = "Enter a valid http or https URL.";
  if (typeof data.body === "string" && data.body.length > COVER_LETTER_BODY_LIMIT)
    errors.body = `Letter must be ${COVER_LETTER_BODY_LIMIT} characters or fewer.`;
  return errors;
}

export function validateCoverLetterBackup(data) {
  if (!data || typeof data !== "object" || data.version !== 1) return false;
  for (const [section, fields] of [
    ["sender", SENDER_FIELDS],
    ["recipient", RECIPIENT_FIELDS],
  ]) {
    if (
      !data[section] ||
      !fields.every((k) => typeof data[section][k] === "string")
    )
      return false;
  }
  if (!LETTER_FIELDS.every((k) => typeof data[k] === "string")) return false;
  if (data.body.length > COVER_LETTER_BODY_LIMIT) return false;
  if (
    !data.settings ||
    !TEMPLATES.some((t) => t.id === data.settings.template) ||
    !/^#[0-9a-f]{6}$/i.test(data.settings.primaryColor) ||
    !Object.hasOwn(FONTS, data.settings.fontFamily) ||
    (data.settings.fontStyle !== undefined &&
      !Object.hasOwn(FONT_STYLES, data.settings.fontStyle))
  )
    return false;
  return true;
}

export function parseCoverLetter(text) {
  try {
    const data = JSON.parse(text);
    if (validateCoverLetterBackup(data)) return data;
  } catch {}
  throw new Error(INVALID_COVER_LETTER);
}

export function serializeCoverLetter(data) {
  if (!validateCoverLetterBackup(data))
    throw new Error(INVALID_COVER_LETTER);
  return JSON.stringify(data, null, 2);
}

export function loadCoverLetter(storage) {
  const raw = storage.getItem(COVER_LETTER_STORAGE_KEY);
  return raw === null ? null : parseCoverLetter(raw);
}

export function saveCoverLetter(storage, data) {
  storage.setItem(COVER_LETTER_STORAGE_KEY, serializeCoverLetter(data));
}

// Blank lines separate paragraphs; single newlines stay inside a paragraph.
export function coverLetterParagraphs(body) {
  return String(body || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
