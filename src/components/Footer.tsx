import { Github, Linkedin, Lock, MessageSquare } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import NBLogo from './NBLogo';

interface FooterProps {
  onOpenAdmin: () => void;
}

export default function Footer({ onOpenAdmin }: FooterProps) {
  const { profile } = useSiteData();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-[#003893]/18 bg-white/88 text-[#0F172A]">
      <div className="relative mx-auto max-w-[1200px] pl-12 pr-5 py-12 sm:pl-14 sm:pr-6 lg:px-8">
        <span
          data-ribbon-anchor="footer"
          aria-hidden="true"
          className="pointer-events-none absolute top-7 -left-[34px] h-4 w-4 shrink-0 sm:-left-[42px] lg:top-8 lg:left-auto lg:-right-8"
        />
        <div className="flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div className="flex flex-col items-center md:items-start">
            <a
              href="#top"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-lg font-bold tracking-tight text-[#003893] transition-opacity hover:opacity-85"
            >
              <NBLogo size="sm" />
              <span>Navaraj Bot</span>
            </a>
            <p className="mt-1.5 font-mono text-xs text-[#475569]">
              Kathmandu, Nepal
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-[#475569]"
          >
            <a href="#stats" className="transition-colors hover:text-[#DC143C]">
              Stats
            </a>
            <a href="#projects" className="transition-colors hover:text-[#DC143C]">
              Projects
            </a>
            <a href="#about" className="transition-colors hover:text-[#DC143C]">
              About
            </a>
            <a href="#contact" className="transition-colors hover:text-[#DC143C]">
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#003893]/18 text-[#003893] transition-colors hover:border-[#DC143C] hover:bg-[#DC143C] hover:text-white"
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#003893]/18 text-[#003893] transition-colors hover:border-[#DC143C] hover:bg-[#DC143C] hover:text-white"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a
              href="#contact"
              aria-label="Send a message"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#003893]/18 text-[#003893] transition-colors hover:border-[#DC143C] hover:bg-[#DC143C] hover:text-white"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[#003893]/10 pt-6 text-xs text-[#475569] sm:flex-row">
          <p className="font-medium text-[#475569]">
            &copy; {currentYear} Navaraj Bot. All rights reserved.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Open admin panel"
            title="Admin"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#003893]/25 transition-colors hover:text-[#003893] cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
