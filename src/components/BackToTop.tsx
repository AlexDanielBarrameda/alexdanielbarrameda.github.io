import { useEffect, useState } from "react";

/**
 * Shows once less than a quarter of the hero is on screen, and hides again while the footer is
 * visible: the footer has its own "Back to top" link, and the two would sit side by side.
 */
export default function BackToTop() {
  const [heroGone, setHeroGone] = useState(false);
  const [footerShown, setFooterShown] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const footer = document.querySelector("footer.footer");
    if (!hero) return;
    const heroObserver = new IntersectionObserver(([entry]) => setHeroGone(entry.intersectionRatio < 0.25), {
      threshold: [0, 0.25],
    });
    heroObserver.observe(hero);
    const footerObserver = new IntersectionObserver(([entry]) => setFooterShown(entry.isIntersecting));
    if (footer) footerObserver.observe(footer);
    return () => {
      heroObserver.disconnect();
      footerObserver.disconnect();
    };
  }, []);

  const visible = heroGone && !footerShown;

  return (
    <a className={`to-top${visible ? " is-visible" : ""}`} href="#top" aria-label="Back to top">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
        <path d="M7 12V2M3 6l4-4 4 4" />
      </svg>
    </a>
  );
}
