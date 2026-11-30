"use client";
import { useCoverLetter } from "../context/CoverLetterContext";
import { COVER_LETTER_BODY_LIMIT } from "../data/coverLetter";

function Field({ id, label, value, onChange, type = "text", full, textarea, rows, help, error }) {
  return (
    <div className={`field${full ? " full" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {textarea ? (
        <textarea id={id} value={value} rows={rows || 4} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {help && <p className="help">{help}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export default function CoverLetterEditor({ errors }) {
  const { data, setData } = useCoverLetter();
  const setSender = (key) => (value) =>
    setData((d) => ({ ...d, sender: { ...d.sender, [key]: value } }));
  const setRecipient = (key) => (value) =>
    setData((d) => ({ ...d, recipient: { ...d.recipient, [key]: value } }));
  const setLetter = (key) => (value) => setData((d) => ({ ...d, [key]: value }));
  return (
    <div className="editor-stack">
      <details className="editor-card" open>
        <summary>
          <span className="section-index">01</span>
          <h2>Your details</h2>
        </summary>
        <div className="card-body">
          <div className="field-grid">
            <Field id="sender-name" label="Full Name" value={data.sender.fullName} onChange={setSender("fullName")} error={errors.fullName} />
            <Field id="sender-email" label="Email" type="email" value={data.sender.email} onChange={setSender("email")} error={errors.email} />
            <Field id="sender-phone" label="Phone" type="tel" value={data.sender.phone} onChange={setSender("phone")} />
            <Field id="sender-location" label="Location" value={data.sender.location} onChange={setSender("location")} />
            <Field id="sender-website" label="Website" value={data.sender.website} onChange={setSender("website")} error={errors.website} />
            <Field id="sender-linkedin" label="LinkedIn" value={data.sender.linkedin} onChange={setSender("linkedin")} error={errors.linkedin} />
          </div>
        </div>
      </details>
      <details className="editor-card">
        <summary>
          <span className="section-index">02</span>
          <h2>Recipient</h2>
        </summary>
        <div className="card-body">
          <div className="field-grid">
            <Field id="recipient-name" label="Hiring manager name" value={data.recipient.name} onChange={setRecipient("name")} />
            <Field id="recipient-title" label="Title" value={data.recipient.title} onChange={setRecipient("title")} />
            <Field id="recipient-company" label="Company" value={data.recipient.company} onChange={setRecipient("company")} />
            <Field id="recipient-address" label="Address" value={data.recipient.address} onChange={setRecipient("address")} textarea rows={3} full />
          </div>
        </div>
      </details>
      <details className="editor-card" open>
        <summary>
          <span className="section-index">03</span>
          <h2>Letter</h2>
        </summary>
        <div className="card-body">
          <div className="field-grid">
            <Field id="letter-date" label="Date" type="date" value={data.date} onChange={setLetter("date")} help="Leave blank to use today's date." />
            <Field id="letter-job" label="Job title" value={data.jobTitle} onChange={setLetter("jobTitle")} help="Shown as the subject line, when filled in." />
            <Field id="letter-salutation" label="Salutation" value={data.salutation} onChange={setLetter("salutation")} full />
            <Field
              id="letter-body"
              label="Letter body"
              value={data.body}
              onChange={setLetter("body")}
              textarea
              rows={12}
              full
              help="Leave a blank line between paragraphs."
              error={errors.body}
            />
            <Field id="letter-closing" label="Closing" value={data.closing} onChange={setLetter("closing")} full />
          </div>
          <p className="help">
            {data.body.length} / {COVER_LETTER_BODY_LIMIT} characters
          </p>
        </div>
      </details>
    </div>
  );
}
