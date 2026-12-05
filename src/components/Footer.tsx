import { useRef, useState } from "react";
import ResumeModal from "./ResumeModal";
import { contactEmail, githubUrl, linkedinUrl } from "../data";

const links = [
  { label: "GitHub", href: githubUrl, external: true },
  { label: "LinkedIn", href: linkedinUrl, external: true },
  { label: "Email", href: `mailto:${contactEmail}`, external: false },
];

export default function Footer() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const resumeButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <footer className="footer">
      <div className="footer__main">
        <div className="footer__brand">
          <p className="footer__name">Alex Daniel Barrameda</p>
          <p className="footer__tagline">
            Building practical software solutions through engineering, data, and artificial intelligence.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="footer__links">
            {links.map(({ label, href, external }) => (
              <li key={label}>
                <a
                  className="footer__link"
                  href={href}
                  {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  {label} <span aria-hidden="true">↗</span>
                  {external && <span className="visually-hidden"> (opens in a new tab)</span>}
                </a>
              </li>
            ))}
            <li>
              <button
                ref={resumeButtonRef}
                type="button"
                className="footer__link"
                aria-haspopup="dialog"
                onClick={() => setResumeOpen(true)}
              >
                Resume <span aria-hidden="true">↗</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <div className="footer__bottom">
        <p className="footer__copy">© 2026 Alex Daniel Barrameda. All rights reserved.</p>
        <a className="footer__link footer__top" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>

      <ResumeModal
        open={resumeOpen}
        onClose={() => {
          setResumeOpen(false);
          resumeButtonRef.current?.focus();
        }}
      />
    </footer>
  );
}
