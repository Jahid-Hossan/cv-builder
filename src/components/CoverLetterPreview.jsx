"use client";
import { forwardRef, memo } from "react";
import { FONTS } from "../data/resume";
import { coverLetterParagraphs } from "../utils/coverLetter";
import { SafeLink, EmailLink, PhoneLink } from "./ResumePreview";

function formatLetterDate(value) {
  const date = value ? new Date(`${value}T00:00:00`) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

const CoverLetterPreview = memo(
  forwardRef(function CoverLetterPreview({ data }, ref) {
    const sender = data.sender,
      recipient = data.recipient,
      channels = [1, 3, 5].map((start) =>
        parseInt(data.settings.primaryColor.slice(start, start + 2), 16),
      );
    const sidebarColor = `rgb(${channels.map((n) => Math.round(n * 0.12 + 255 * 0.88)).join(", ")})`;
    const paragraphs = coverLetterParagraphs(data.body);
    const recipientLines = [
      recipient.name,
      recipient.title,
      recipient.company,
      recipient.address,
    ].filter(Boolean);
    return (
      <article
        ref={ref}
        className={`resume-paper cover-letter-paper template-${data.settings.template}`}
        style={{
          "--resume-color": data.settings.primaryColor,
          "--sidebar-color": sidebarColor,
          fontFamily: FONTS[data.settings.fontFamily],
          fontStyle: data.settings.fontStyle?.includes("italic")
            ? "italic"
            : "normal",
          fontWeight: data.settings.fontStyle?.includes("bold") ? 700 : 400,
        }}
        aria-label="Cover letter preview"
      >
        <header className="resume-header">
          <p className="resume-kicker">
            {data.settings.template === "creative" ? "COVER LETTER" : null}
          </p>
          <h1>{sender.fullName || "Your name"}</h1>
          <div className="resume-contact">
            {sender.email && <EmailLink value={sender.email} />}
            {sender.phone && <PhoneLink value={sender.phone} />}
            {sender.location && <span>{sender.location}</span>}
            {sender.website && <SafeLink value={sender.website} />}{" "}
            {sender.linkedin && <SafeLink value={sender.linkedin} />}
          </div>
        </header>
        <div className="cover-letter-body">
          <p className="cover-letter-date">{formatLetterDate(data.date)}</p>
          {recipientLines.length > 0 && (
            <p className="cover-letter-recipient">
              {recipientLines.map((line, i) => (
                <span key={i}>
                  {line}
                  <br />
                </span>
              ))}
            </p>
          )}
          {data.jobTitle && (
            <p className="cover-letter-subject">
              Re: Application for {data.jobTitle}
            </p>
          )}
          <p>{data.salutation || "Dear Hiring Manager,"}</p>
          {paragraphs.length ? (
            paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)
          ) : (
            <p className="preview-empty">
              Your letter starts here. Write why you are a great fit for the
              role.
            </p>
          )}
          <p className="cover-letter-closing">
            {data.closing || "Sincerely,"}
            <br />
            {sender.fullName || "Your name"}
          </p>
        </div>
      </article>
    );
  }),
);
export default CoverLetterPreview;
