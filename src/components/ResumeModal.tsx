import { useId } from "react";
import ResumePdf from "./ResumePdf";
import { useModalDialog } from "./useModalDialog";
import { resumeFileName, resumeUrl } from "../data";

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ResumeModal({ open, onClose }: ResumeModalProps) {
  const { dialogProps, closeRef, closing, requestClose } = useModalDialog(open, onClose);
  const titleId = useId(); // unique per instance: several parts of the page render one

  return (
    <dialog {...dialogProps} className={`resume-modal${closing ? " is-closing" : ""}`} aria-labelledby={titleId}>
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
