import { pageMetadata } from "../../config/site";
export const metadata = pageMetadata(
  "Free Cover Letter Builder | CV Builder",
  "Write a cover letter with live preview, matching templates, fonts and colors, and download a PDF with selectable text. Free, no sign-up.",
  "/cover-letter",
);
import { CoverLetterProvider } from "../../context/CoverLetterContext";
import CoverLetterBuilder from "../../components/CoverLetterBuilder";
export default function Page() {
  return (
    <CoverLetterProvider>
      <CoverLetterBuilder />
    </CoverLetterProvider>
  );
}
