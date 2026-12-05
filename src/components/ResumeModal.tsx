import { useEffect, useId, useRef, useState } from "react";
import { resumeFileName, resumePreviewPages, resumeUrl } from "../data";

/** Matches the exit animation in global.css. */
const CLOSE_MS = 200;

/**
 * Options for the browser's built-in PDF viewer (Chrome, Edge, Brave): hide its grey toolbar
 * (which also removes the zoom buttons) and the thumbnail sidebar, and fit the page to the width.
 * Firefox ignores toolbar=0. No option can block Ctrl+scroll / pinch zoom; the browser owns those.
 */
const VIEWER_PARAMS = "toolbar=0&navpanes=0&view=FitH";

/**
 * Where the resume is shown as page images instead of the PDF viewer: phones and touch tablets.
 * Android browsers can't display an inline PDF at all, iOS shows a frozen first page, and even
 * desktop Chrome at phone width shrinks the page until the text is unreadable.
 */
const IMAGE_VIEW_QUERY = "(max-width: 640px), (pointer: coarse)";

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
  const [useImages, setUseImages] = useState(false);
  const [zoomed, setZoomed] = useState(false); // image view: tap a page to see it at readable size

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog || dialog.open) return;
    // Decided at open time, so a resized window or rotated tablet gets the right view next time.
    setUseImages(resumePreviewPages.length > 0 && window.matchMedia(IMAGE_VIEW_QUERY).matches);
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
    setZoomed(false);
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

        {/* Mounted only while open, so nothing is fetched with the page.
            Phones and tablets get page images; desktops get the PDF viewer. */}
        {open && useImages && (
          <div
            className={`resume-modal__pages${zoomed ? " is-zoomed" : ""}`}
            tabIndex={0}
            aria-label="Resume pages"
          >
            {resumePreviewPages.map((src, i) => (
              <img
                key={src}
                className="resume-modal__page"
                src={src}
                alt={`Resume of Alex Daniel P. Barrameda, page ${i + 1} of ${resumePreviewPages.length}`}
                decoding="async"
                onClick={() => setZoomed((z) => !z)}
              />
            ))}
          </div>
        )}
        {/* <object> shows its children when the browser can't render a PDF inline. */}
        {open && !useImages && (
          <object className="resume-modal__viewer" data={`${resumeUrl}#${VIEWER_PARAMS}`} type="application/pdf" aria-label="Resume PDF">
            <div className="resume-modal__fallback">
              <p>Your browser can’t show the PDF here.</p>
              <div className="resume-modal__fallback-actions">
                <a className="button" href={resumeUrl} target="_blank" rel="noopener noreferrer">
                  Open in a new tab<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
                <a className="button" href={resumeUrl} download={resumeFileName}>
                  Download PDF
                </a>
              </div>
            </div>
          </object>
        )}
      </div>
    </dialog>
  );
}
