import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useModalDialog } from "./useModalDialog";
import type { Project } from "../data";

/** Horizontal swipe distance (px) that changes the screen on touch devices. */
const SWIPE_MIN = 40;

interface ProjectGalleryProps {
  /** The project to show; null when the gallery is closed. */
  project: Project | null;
  onClose: () => void;
}

/**
 * Lightbox of a project's screens, one at a time. Each screen is a <picture>: when the visitor's
 * device is in light mode and a light version exists, the browser shows that one instead.
 */
export default function ProjectGallery({ project, onClose }: ProjectGalleryProps) {
  const { dialogProps, closeRef, closing, requestClose } = useModalDialog(project !== null, onClose);
  const titleId = useId();
  const [index, setIndex] = useState(0);
  const swipeStart = useRef<number | null>(null);

  // Remember the last project so its content stays visible during the exit animation.
  const [shown, setShown] = useState<Project | null>(null);
  useEffect(() => {
    if (project) {
      setShown(project);
      setIndex(0);
    }
  }, [project]);

  const total = shown?.screens.length ?? 0;
  const go = (step: number) => setIndex((i) => (i + step + total) % total);
  const screen = shown?.screens[index];

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else return;
    e.preventDefault();
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") swipeStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) >= SWIPE_MIN) go(dx < 0 ? 1 : -1);
  };

  return (
    <dialog
      {...dialogProps}
      className={`resume-modal gallery-modal${closing ? " is-closing" : ""}`}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
    >
      <div className="resume-modal__panel">
        <header className="resume-modal__bar">
          <div className="gallery-modal__heading">
            <h2 id={titleId} className="resume-modal__title">
              {shown?.title}
            </h2>
            {total > 1 && (
              <p className="gallery-modal__count" aria-live="polite">
                {index + 1} / {total}
              </p>
            )}
          </div>
          <div className="resume-modal__actions">
            <button ref={closeRef} type="button" className="resume-modal__close" aria-label="Close screenshots" onClick={requestClose}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            </button>
          </div>
        </header>

        {screen && (
          <figure className="gallery-modal__stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
            {/* key: a fresh element per screen, so the old image never lingers while the next loads */}
            <picture key={screen.dark} className="gallery-modal__picture">
              {screen.light && <source media="(prefers-color-scheme: light)" srcSet={screen.light} />}
              <img src={screen.dark} alt={screen.caption} decoding="async" draggable={false} />
            </picture>
            <figcaption className="gallery-modal__caption">{screen.caption}</figcaption>

            {total > 1 && (
              <>
                <button type="button" className="carousel-arrow gallery-modal__prev" aria-label="Previous screen" onClick={() => go(-1)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d="M14 8H2M6 4 2 8l4 4" />
                  </svg>
                </button>
                <button type="button" className="carousel-arrow gallery-modal__next" aria-label="Next screen" onClick={() => go(1)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d="M2 8h12M10 4l4 4-4 4" />
                  </svg>
                </button>
              </>
            )}
          </figure>
        )}

        {total > 1 && (
          <div className="gallery-modal__dots">
            {shown?.screens.map((s, i) => (
              <button
                key={s.dark}
                type="button"
                className="gallery-modal__dot"
                aria-label={`Show screen ${i + 1}: ${s.caption}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
