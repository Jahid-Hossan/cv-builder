"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { emptyCoverLetter } from "../data/coverLetter";
import {
  loadCoverLetter,
  saveCoverLetter,
  STORAGE_ERROR,
  INVALID_COVER_LETTER,
} from "../utils/coverLetter";
const CoverLetterContext = createContext(null);
export function CoverLetterProvider({ children }) {
  const [data, setData] = useState(emptyCoverLetter),
    [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [blocked, setBlocked] = useState(false),
    [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = loadCoverLetter(localStorage);
      if (stored) setData(stored);
    } catch (e) {
      setError(
        e.message === INVALID_COVER_LETTER
          ? "Saved cover letter could not be restored. Your existing saved data has been kept. You can edit here and download a PDF."
          : STORAGE_ERROR,
      );
      setBlocked(true);
    } finally {
      setReady(true);
    }
  }, []);
  useEffect(() => {
    if (!ready || blocked) return;
    setSaved(false);
    const timer = setTimeout(() => {
      try {
        saveCoverLetter(localStorage, data);
        setError("");
        setSaved(true);
      } catch {
        setError(STORAGE_ERROR);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [data, ready, blocked]);
  useEffect(() => {
    if (!ready || blocked) return;
    const flush = () => {
      try {
        saveCoverLetter(localStorage, data);
      } catch {
        setError(STORAGE_ERROR);
      }
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [data, ready, blocked]);
  return (
    <CoverLetterContext.Provider value={{ data, setData, ready, error, saved }}>
      {children}
    </CoverLetterContext.Provider>
  );
}
export const useCoverLetter = () => useContext(CoverLetterContext);
