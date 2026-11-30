"use client";
import { useRef, useState } from "react";
import { useCoverLetter } from "../context/CoverLetterContext";
import { validateCoverLetter } from "../utils/coverLetter";
import { exportPdf } from "../utils/pdf";
import CoverLetterEditor from "./CoverLetterEditor";
import CoverLetterThemeControls from "./CoverLetterThemeControls";
import CoverLetterPreview from "./CoverLetterPreview";
import PreviewViewport from "./PreviewViewport";
export default function CoverLetterBuilder() {
  const { data, ready, error, saved } = useCoverLetter();
  const [tab, setTab] = useState("edit"),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [exported, setExported] = useState(false),
    [errors, setErrors] = useState({});
  const paperRef = useRef(null);
  async function pdf() {
    const validation = validateCoverLetter(data);
    setErrors(validation);
    if (validation.fullName || validation.email) {
      setMessage(
        "Please enter a Full Name and a valid Email before exporting PDF.",
      );
      setTab("edit");
      return;
    }
    setBusy(true);
    setExported(false);
    setMessage("");
    try {
      await exportPdf(paperRef.current, "cover-letter.pdf", "Cover letter");
      setExported(true);
    } catch {
      setMessage("PDF generation failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="builder-shell">
      <div className="builder-top">
        <div>
          <p className="eyebrow">YOUR NEXT CHAPTER</p>
          <h1>Write a cover letter that opens doors.</h1>
          <p className="muted" role="status">
            {!ready
              ? "Restoring your cover letter…"
              : saved
                ? "Saved on this device"
                : "Changes save automatically on this device"}
          </p>
        </div>
        <div className="export-actions">
          <button className="primary" disabled={busy || !ready} onClick={pdf}>
            {busy ? "Generating…" : "Download PDF"}{" "}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
      {(error || message) && (
        <div className="notice" role="alert">
          {error && <p>{error}</p>}
          {message && <p>{message}</p>}
        </div>
      )}
      {exported && (
        <p className="help" role="status">
          Your cover letter PDF downloaded with selectable text. Your resume
          and cover letter are saved separately on this device.
        </p>
      )}
      <div className="mobile-tabs" role="tablist" aria-label="Builder view">
        {["edit", "preview"].map((t) => (
          <button
            key={t}
            id={`${t}-tab`}
            role="tab"
            aria-selected={tab === t}
            aria-controls={`${t}-panel`}
            tabIndex={tab === t ? 0 : -1}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
                const next = t === "edit" ? "preview" : "edit";
                setTab(next);
                document.getElementById(`${next}-tab`).focus();
              }
            }}
            onClick={() => setTab(t)}
          >
            {t === "edit" ? "Edit letter" : "Live preview"}
          </button>
        ))}
      </div>
      <div className="builder-grid">
        <div
          id="edit-panel"
          className={`edit-panel ${tab === "edit" ? "mobile-active" : ""}`}
        >
          {ready ? (
            <CoverLetterEditor errors={errors} />
          ) : (
            <div className="builder-loading-skeleton" aria-busy="true">
              <p className="loading" role="status">
                Restoring your cover letter…
              </p>
            </div>
          )}
        </div>
        <aside
          id="preview-panel"
          className={`preview-panel ${tab === "preview" ? "mobile-active" : ""}`}
          aria-label="Cover letter design and preview"
        >
          <div className="preview-toolbar">
            <div>
              <p className="eyebrow">LIVE PREVIEW</p>
              <p className="help">A4 · Changes appear as you type</p>
            </div>
            <span className="local-badge">● Private & local</span>
          </div>
          {ready && (
            <>
              <CoverLetterThemeControls />
              <PreviewViewport
                data={data}
                paperRef={paperRef}
                preview={<CoverLetterPreview ref={paperRef} data={data} />}
              />
            </>
          )}
          <p className="preview-caption">
            Your cover letter stays in your browser. Download your PDF when
            you’re ready.
          </p>
        </aside>
      </div>
    </main>
  );
}
