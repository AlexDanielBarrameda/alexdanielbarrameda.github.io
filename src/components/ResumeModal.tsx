import { useEffect, useId, useRef, useState } from "react";
import ResumePdf from "./ResumePdf";
import { resumeFileName, resumeUrl } from "../data";

/** Matches the exit animation in global.css. */
const CLOSE_MS = 200;

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Native <dialog> opened with showModal(): the browser puts it in the top layer, makes the
 * rest of the page inert (so focus can't leave it), and turns Escape into a `cancel` event.
 */
export default function ResumeModal({ open, onClose }: ResumeModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [closing, setClosing] = useState(false);
  const titleId = useId(); // unique per instance: the hero and Contact each render one

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add("is-modal-open"); // locks background scroll
    closeRef.current?.focus();
  }, [open]);

  // Play the exit animation, then actually close; the dialog's `close` event does the cleanup.
  const requestClose = () => {
    if (closing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClosing(true);
    window.setTimeout(() => dialogRef.current?.close(), reduce ? 0 : CLOSE_MS);
  };

  const handleClosed = () => {
    setClosing(false);
    document.documentElement.classList.remove("is-modal-open");
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`resume-modal${closing ? " is-closing" : ""}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault(); // Escape: animate out instead of vanishing
        requestClose();
      }}
      onClose={handleClosed}
      // A click on the dialog element itself (not its panel) is a click on the backdrop.
      onClick={(e) => e.target === e.currentTarget && requestClose()}
    >
      <div className="resume-modal__panel">
        <header className="resume-modal__bar">
          <h2 id={titleId} className="resume-modal__title">
            Resume
          </h2>
          <div className="resume-modal__actions">
            <a className="button resume-modal__download" href={resumeUrl} download={resumeFileName}>
              Download
              <svg className="button__arrow" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                <path d="M7 1.5v8M3.5 6 7 9.5 10.5 6M2 12.5h10" />
              </svg>
            </a>
            <button ref={closeRef} type="button" className="resume-modal__close" aria-label="Close resume" onClick={requestClose}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            </button>
          </div>
        </header>

        {/* Mounted only while open, so neither PDF.js nor the PDF is fetched with the page. */}
        {open && (
          <ResumePdf
            url={resumeUrl}
            fallback={
              <div className="resume-modal__fallback">
                <p>The resume couldn’t be displayed here.</p>
                <div className="resume-modal__fallback-actions">
                  <a className="button" href={resumeUrl} target="_blank" rel="noopener noreferrer">
                    Open in a new tab<span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                  <a className="button" href={resumeUrl} download={resumeFileName}>
                    Download PDF
                  </a>
                </div>
              </div>
            }
          />
        )}
      </div>
    </dialog>
  );
}
