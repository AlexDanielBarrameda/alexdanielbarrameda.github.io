import { useEffect, useRef, useState } from "react";
import ProfileFrame from "./ProfileFrame";
import ResumeModal from "./ResumeModal";
import { ResumeIcon, socialLinks } from "./icons";
import { heroTitles, navItems } from "../data";

const TRIM_CORNERS = ["tl", "tr", "bl", "br"] as const;

export default function Hero() {
  const [heroTitleIndex, setHeroTitleIndex] = useState(0);
  const title = heroTitles[heroTitleIndex];
  const [resumeOpen, setResumeOpen] = useState(false);
  const resumeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroTitleIndex((currentIndex) => (currentIndex + 1) % heroTitles.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <header id="top" className="hero">
      {TRIM_CORNERS.map((corner) => (
        <span key={corner} className={`hero__trim hero__trim--${corner}`} aria-hidden="true" />
      ))}

      <div className="hero__content">
        <ProfileFrame />
        <p className="hero__role">Aspiring Machine Learning Engineer</p>

        {/* Stable accessible name; the rotating text is visual only so screen readers aren't re-announced every 3s. */}
        <h1 className="hero__title">
          <span className="visually-hidden">Hi! I'm Dan</span>
          <span key={heroTitleIndex} className="hero__title-text" aria-hidden="true">
            <span className="hero__title-lead">{title.lead}</span>
            {title.accent && <span className="hero__title-accent">{title.accent}</span>}
          </span>
        </h1>
        <span className="accent-line accent-line--center accent-line--hero" aria-hidden="true" />

        <nav className="hero__nav" aria-label="Primary">
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <a className="nav-link" href={item.href}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <ul className="socials" aria-label="Resume and social links">
        <li>
          <button
            ref={resumeButtonRef}
            type="button"
            className="social-link"
            aria-label="View my resume"
            data-tooltip="View my resume"
            aria-haspopup="dialog"
            onClick={() => setResumeOpen(true)}
          >
            <ResumeIcon />
          </button>
        </li>
        {socialLinks.map(({ label, href, Icon, external }) => (
          <li key={label}>
            <a
              className="social-link"
              href={href}
              aria-label={label}
              data-tooltip={label}
              {...(external && { target: "_blank", rel: "noopener noreferrer" })}
            >
              <Icon />
            </a>
          </li>
        ))}
      </ul>

      <ResumeModal
        open={resumeOpen}
        onClose={() => {
          setResumeOpen(false);
          resumeButtonRef.current?.focus(); // return focus to where the user was
        }}
      />
    </header>
  );
}
