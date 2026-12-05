import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask } from "pdfjs-dist";

/** Widest a page is drawn, in CSS px; narrower screens fit the page to their width. */
const MAX_PAGE_WIDTH = 860;

interface ResumePdfProps {
  url: string;
  /** Shown if PDF.js can't load or render the file. */
  fallback: React.ReactNode;
}

/**
 * Draws the PDF with PDF.js instead of the browser's own viewer, so it looks the same on every
 * device (Android has no inline PDF viewer, iOS shows a frozen image) and has no browser toolbar.
 * Each page is a sharp canvas plus an invisible text layer (selectable, searchable, read by
 * screen readers) and clickable links. PDF.js (~1 MB) is only downloaded when this mounts.
 */
export default function ResumePdf({ url, fallback }: ResumePdfProps) {
  const pagesRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const pagesEl = pagesRef.current;
    if (!pagesEl) return;
    let cancelled = false;
    let task: PDFDocumentLoadingTask | null = null;

    (async () => {
      try {
        const [pdfjs, worker] = await Promise.all([
          import("pdfjs-dist"),
          import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
        ]);
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        task = pdfjs.getDocument({ url });
        const doc = await task.promise;
        if (cancelled) return;

        const styles = getComputedStyle(pagesEl);
        const available = pagesEl.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
        const dpr = Math.min(window.devicePixelRatio || 1, 3);

        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          if (cancelled) return;
          const scale = Math.min(available, MAX_PAGE_WIDTH) / page.getViewport({ scale: 1 }).width;
          const viewport = page.getViewport({ scale }); // CSS pixels: layout, text and links
          const pixelViewport = page.getViewport({ scale: scale * dpr }); // device pixels: canvas

          const pageEl = document.createElement("div");
          pageEl.className = "resume-pdf__page";
          pageEl.style.width = `${viewport.width}px`;
          pageEl.style.height = `${viewport.height}px`;
          pageEl.style.setProperty("--total-scale-factor", String(scale));

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(pixelViewport.width);
          canvas.height = Math.floor(pixelViewport.height);
          canvas.setAttribute("aria-hidden", "true");
          pageEl.append(canvas);

          const textLayer = document.createElement("div");
          textLayer.className = "textLayer";
          pageEl.append(textLayer);
          pagesEl.append(pageEl);

          await page.render({ canvas, viewport: pixelViewport }).promise;
          await new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: textLayer, viewport }).render();

          // Links in the PDF (website, project URLs) become real anchors over the canvas.
          for (const annot of await page.getAnnotations()) {
            if (annot.subtype !== "Link" || typeof annot.url !== "string") continue;
            const [x1, y1] = viewport.convertToViewportPoint(annot.rect[0], annot.rect[1]);
            const [x2, y2] = viewport.convertToViewportPoint(annot.rect[2], annot.rect[3]);
            const link = document.createElement("a");
            link.className = "resume-pdf__link";
            link.href = annot.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.setAttribute("aria-label", `${annot.url} (opens in a new tab)`);
            Object.assign(link.style, {
              left: `${Math.min(x1, x2)}px`,
              top: `${Math.min(y1, y2)}px`,
              width: `${Math.abs(x2 - x1)}px`,
              height: `${Math.abs(y2 - y1)}px`,
            });
            pageEl.append(link);
          }
        }
        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      pagesEl.replaceChildren();
      void task?.destroy(); // stops loading/rendering and frees the worker
    };
  }, [url]);

  return (
    <div className="resume-pdf" tabIndex={0} aria-label="Resume" aria-busy={status === "loading"}>
      {status === "loading" && (
        <p className="resume-pdf__status" role="status">
          Loading resume…
        </p>
      )}
      {status === "error" ? fallback : <div ref={pagesRef} className="resume-pdf__pages" />}
    </div>
  );
}
