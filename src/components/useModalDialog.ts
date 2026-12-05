import { useEffect, useRef, useState, type MouseEvent, type SyntheticEvent } from "react";

/** Matches the exit animation in global.css. */
const CLOSE_MS = 200;

/**
 * Shared behaviour for the site's native <dialog> windows (resume, project gallery).
 * showModal() puts the dialog in the top layer and makes the rest of the page inert, so focus
 * can't leave it; Escape and backdrop clicks play the exit animation before closing; the page
 * behind can't scroll while it's open.
 */
export function useModalDialog(open: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.classList.add("is-modal-open");
    closeRef.current?.focus();
  }, [open]);

  const requestClose = () => {
    if (closing) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClosing(true);
    window.setTimeout(() => dialogRef.current?.close(), reduce ? 0 : CLOSE_MS);
  };

  const dialogProps = {
    ref: dialogRef,
    onCancel: (e: SyntheticEvent) => {
      e.preventDefault(); // Escape: animate out instead of vanishing
      requestClose();
    },
    onClose: () => {
      setClosing(false);
      document.documentElement.classList.remove("is-modal-open");
      onClose();
    },
    // A click on the dialog element itself (not its panel) is a click on the backdrop.
    onClick: (e: MouseEvent) => {
      if (e.target === e.currentTarget) requestClose();
    },
  };

  return { dialogProps, closeRef, closing, requestClose };
}
