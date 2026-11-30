import test from "node:test";
import assert from "node:assert/strict";
import { emptyCoverLetter, COVER_LETTER_STORAGE_KEY, COVER_LETTER_BODY_LIMIT } from "../src/data/coverLetter.js";
import {
  validateCoverLetter,
  validateCoverLetterBackup,
  parseCoverLetter,
  serializeCoverLetter,
  loadCoverLetter,
  saveCoverLetter,
  coverLetterParagraphs,
} from "../src/utils/coverLetter.js";
import { STORAGE_KEY as RESUME_STORAGE_KEY } from "../src/utils/resume.js";

function memoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  };
}

test("cover letter uses its own storage key, never the resume key", () => {
  assert.equal(COVER_LETTER_STORAGE_KEY, "cover-letter-builder-data");
  assert.notEqual(COVER_LETTER_STORAGE_KEY, RESUME_STORAGE_KEY);
  const data = emptyCoverLetter();
  assert.equal(data.version, 1);
  assert.equal(data.salutation, "Dear Hiring Manager,");
  assert.equal(data.closing, "Sincerely,");
  assert.equal(data.settings.template, "modern");
});

test("cover letter validation requires name and valid email", () => {
  const data = emptyCoverLetter();
  let errors = validateCoverLetter(data);
  assert.equal(errors.fullName, "Full Name is required.");
  assert.equal(errors.email, "Email is required.");
  data.sender.fullName = "Alex Morgan";
  data.sender.email = "not-an-email";
  errors = validateCoverLetter(data);
  assert.equal(errors.email, "Enter a valid email address.");
  data.sender.email = "alex@example.com";
  data.sender.website = "not-a-url";
  errors = validateCoverLetter(data);
  assert.equal(errors.website, "Enter a valid http or https URL.");
  data.sender.website = "https://example.com";
  assert.deepEqual(validateCoverLetter(data), {});
  data.body = "x".repeat(COVER_LETTER_BODY_LIMIT + 1);
  assert.ok(validateCoverLetter(data).body);
});

test("cover letter save/load round-trips and rejects bad backups", () => {
  const storage = memoryStorage();
  assert.equal(loadCoverLetter(storage), null);
  const data = emptyCoverLetter();
  data.sender.fullName = "Alex Morgan";
  data.sender.email = "alex@example.com";
  data.body = "First paragraph.\n\nSecond paragraph.";
  saveCoverLetter(storage, data);
  // Resume storage is untouched by cover letter saves.
  assert.equal(storage.getItem(RESUME_STORAGE_KEY), null);
  assert.deepEqual(loadCoverLetter(storage), data);
  assert.equal(serializeCoverLetter(data), JSON.stringify(data, null, 2));
  const tampered = { ...data, settings: { ...data.settings, template: "nope" } };
  assert.equal(validateCoverLetterBackup(tampered), false);
  assert.throws(() => parseCoverLetter(JSON.stringify(tampered)));
  assert.throws(() => parseCoverLetter("not json"));
});

test("letter body splits on blank lines only", () => {
  assert.deepEqual(
    coverLetterParagraphs("One.\nStill one.\n\nTwo.\n\n\nThree."),
    ["One.\nStill one.", "Two.", "Three."],
  );
  assert.deepEqual(coverLetterParagraphs(""), []);
});
