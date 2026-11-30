// Cover letter data lives under its own storage key and schema.
// It never reads or writes the resume key ("resume-builder-data").
export const COVER_LETTER_STORAGE_KEY = "cover-letter-builder-data";
export const COVER_LETTER_BODY_LIMIT = 5000;

export function emptyCoverLetter() {
  return {
    version: 1,
    sender: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
    },
    recipient: {
      name: "",
      title: "",
      company: "",
      address: "",
    },
    date: "",
    jobTitle: "",
    salutation: "Dear Hiring Manager,",
    body: "",
    closing: "Sincerely,",
    settings: {
      template: "modern",
      primaryColor: "#2563eb",
      fontFamily: "Inter",
    },
  };
}
