/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import AboutSection from './components/AboutSection';
import AdminPanel from './components/admin/AdminPanel';
import AnimatedStatsSection from './components/AnimatedStatsSection';
import CaseStudyModal from './components/CaseStudyModal';
import ContactSection from './components/ContactSection';
import ContinuousRibbonPath from './components/ContinuousRibbonPath';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import ProjectsSection from './components/ProjectsSection';
import TechStackSection from './components/TechStackBadges';
import { LanguageProvider } from './context/LanguageContext';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { ThemeProvider } from './context/ThemeContext';
import { type ProjectCaseStudy } from './data/siteContent';

const SECTION_IDS = ['top', 'stack', 'stats', 'projects', 'about', 'contact'];

function PortfolioShell() {
  const { settings } = useSiteData();
  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const outcomesRef = useRef<HTMLDivElement>(null);
  const techStackRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const aboutContactRef = useRef<HTMLDivElement>(null);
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
    <div className="relative min-h-screen overflow-x-clip bg-white text-[#003893]">
      {/* Subtle Architectural Dot Field on Pure White Canvas */}
      <div
        aria-hidden="true"
        className="minimal-dot-grid pointer-events-none fixed inset-0 z-0 opacity-65"
      />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {settings.showAnnouncement && settings.announcementText && (
        <div className="relative z-40 border-b border-white/15 bg-[#003893] px-4 py-2 text-center text-xs font-medium text-white">
          {settings.announcementText}
        </div>
      )}

      <Navbar activeSection={activeSection} />

      <div ref={pageRef} className="relative z-10 overflow-x-clip">
        {/* Left-Side Smooth Bézier SVG Cascade (strictly behind content, z-0) */}
        <ContinuousRibbonPath
          containerRef={pageRef}
          sectionRefs={{
            heroRef,
            techStackRef,
            outcomesRef,
            projectsRef,
            aboutContactRef,
          }}
        />

        <main id="main-content" className="relative z-10">
          <div ref={heroRef}>
            <Hero />
          </div>
          <div ref={techStackRef}>
            <TechStackSection />
          </div>
          <div ref={outcomesRef}>
            <AnimatedStatsSection />
          </div>
          <div ref={projectsRef}>
            <ProjectsSection onSelectProject={setSelectedProject} />
          </div>
          <div ref={aboutContactRef}>
            <AboutSection />
            <ContactSection />
          </div>
        </main>

        <Footer onOpenAdmin={handleOpenAdmin} />
      </div>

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
