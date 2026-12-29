import { Github, Linkedin, Lock, Mail } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import NBLogo from './NBLogo';

interface FooterProps {
  onOpenAdmin: () => void;
}

export default function Footer({ onOpenAdmin }: FooterProps) {
  const { profile } = useSiteData();
  const currentYear = new Date().getFullYear();
  const contactEmail = profile.email || 'navrajbot@gmail.com';

  return (
    <footer className="relative z-10 border-t-2 border-white/25 bg-[#05163B] text-white">
      {/* Thin Nepal Flag Crimson Horizon Rule */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#C41634] via-white to-[#061B49]"
      />

      <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <a
              href="#top"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-85"
            >
              <NBLogo size="sm" />
              <span>Navaraj Bot</span>
            </a>
            <p className="mt-2 font-mono text-xs text-white/65">
              {contactEmail}
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/75">
            <a href="#architecture" className="transition-colors hover:text-white">
              Architecture
            </a>
            <a href="#skills" className="transition-colors hover:text-white">
              Skills
            </a>
            <a href="#projects" className="transition-colors hover:text-white">
              Work
            </a>
            <a href="#about" className="transition-colors hover:text-white">
              About
            </a>
            <a href="#contact" className="transition-colors hover:text-white">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/85 transition-colors hover:bg-white hover:text-[#061B49]"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/85 transition-colors hover:bg-white hover:text-[#061B49]"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a
              href={`mailto:${contactEmail}`}
              aria-label={`Email ${profile.name}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white/85 transition-colors hover:bg-white hover:text-[#061B49]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/12 pt-6 text-xs text-white/60 sm:flex-row">
          <p className="footer-author-shimmer font-medium text-white/80">
            &copy; {currentYear} Navaraj Bot. All rights reserved.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Open admin panel"
            title="Admin"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/25 transition-colors hover:text-white/80 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
