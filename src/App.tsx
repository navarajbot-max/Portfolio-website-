/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import AboutSection from './components/AboutSection';
import AdminPanel from './components/admin/AdminPanel';
import CaseStudyModal from './components/CaseStudyModal';
import ContactSection from './components/ContactSection';
import ContinuousRibbonPath, {
  type RibbonAnchorSpec,
} from './components/ContinuousRibbonPath';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import NeuralBackgroundCanvas from './components/NeuralBackgroundCanvas';
import ProjectsSection from './components/ProjectsSection';
import RibbonJourneySection from './components/RibbonJourneySection';
import SkillsExplorerSection from './components/SkillsExplorerSection';
import { LanguageProvider } from './context/LanguageContext';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { ThemeProvider } from './context/ThemeContext';
import { type ProjectCaseStudy } from './data/siteContent';

const SECTION_IDS = ['top', 'pathway', 'skills', 'projects', 'about', 'contact'];

const RIBBON_ANCHORS: readonly RibbonAnchorSpec[] = [
  { id: 'origin', label: 'Profile' },
  { id: 'arch-01', label: 'Interface' },
  { id: 'arch-02', label: 'AI Orchestration' },
  { id: 'arch-03', label: 'Data & APIs' },
  { id: 'arch-04', label: 'Delivery' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Work' },
  { id: 'about', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

function PortfolioShell() {
  const { settings } = useSiteData();
  const mainRef = useRef<HTMLElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectCaseStudy | null>(null);
  const [activeSection, setActiveSection] = useState<string>('');
  const [adminOpen, setAdminOpen] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#admin',
  );

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const handleOpenAdmin = () => {
    setAdminOpen(true);
    if (window.location.hash !== '#admin') {
      window.history.replaceState(null, '', '#admin');
    }
  };

  const handleCloseAdmin = () => {
    setAdminOpen(false);
    if (window.location.hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  useEffect(() => {
    const currentUrl = `${window.location.origin}${window.location.pathname}`;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = currentUrl;
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.content = currentUrl;
  }, []);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip text-white">
      <NeuralBackgroundCanvas />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {settings.showAnnouncement && settings.announcementText && (
        <div className="relative z-40 border-b border-white/15 bg-[#061B49] px-4 py-2 text-center text-xs font-medium text-white">
          {settings.announcementText}
        </div>
      )}

      <Navbar activeSection={activeSection} />

      <main ref={mainRef} id="main-content" className="relative z-10 overflow-x-clip">
        {/* Continuous Avatar-Origin Scroll-Driven SVG Ribbon Connecting Every Node */}
        <ContinuousRibbonPath containerRef={mainRef} anchors={RIBBON_ANCHORS} />

        <Hero />
        <RibbonJourneySection />
        <SkillsExplorerSection />
        <ProjectsSection onSelectProject={setSelectedProject} />
        <AboutSection />
        <ContactSection />
      </main>

      <Footer onOpenAdmin={handleOpenAdmin} />

      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <AdminPanel open={adminOpen} onClose={handleCloseAdmin} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <SiteDataProvider>
            <MotionConfig reducedMotion="user">
              <PortfolioShell />
            </MotionConfig>
          </SiteDataProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
