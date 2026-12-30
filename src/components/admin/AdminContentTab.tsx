import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import {
  DEFAULT_MANAGED_PROJECTS,
  DEFAULT_PROFILE_DATA,
  deleteCertification,
  deleteProject,
  deleteService,
  saveAbout,
  saveCertification,
  saveProfile,
  saveProject,
  saveService,
  saveStats,
  type ManagedCertification,
  type ManagedProject,
  type ManagedService,
  type SiteAboutData,
  type SiteProfileData,
} from '../../lib/cmsService';
import type { ProjectCaseStudy, ServiceItem, StatItem } from '../../data/siteContent';
import { createSafeDocId, EMAIL_REGEX, isSafeUrl } from '../../lib/validation';
import {
  AdminCard,
  FieldLabel,
  INPUT_CLS,
  SaveButton,
  StatusBanner,
  TEXTAREA_CLS,
} from './AdminShared';

type ContentSubTab = 'profile' | 'about' | 'stats' | 'projects' | 'services' | 'credentials';

export default function AdminContentTab() {
  const {
    profile,
    about,
    stats,
    allProjects,
    services,
    certifications,
    refreshSiteData,
  } = useSiteData();

  const [subTab, setSubTab] = useState<ContentSubTab>('profile');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; msg: string } | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const [profileDraft, setProfileDraft] = useState<SiteProfileData>(profile);
  const [aboutDraft, setAboutDraft] = useState<SiteAboutData>(about);
  const [statsDraft, setStatsDraft] = useState<StatItem[]>(stats);
  const [projectsDraft, setProjectsDraft] = useState<ManagedProject[]>(allProjects);
  const [servicesDraft, setServicesDraft] = useState<ManagedService[]>(services);
  const [certsDraft, setCertsDraft] = useState<ManagedCertification[]>(certifications);

  useEffect(() => setProfileDraft(profile), [profile]);
  useEffect(() => setAboutDraft(about), [about]);
  useEffect(() => setStatsDraft(stats), [stats]);
  useEffect(() => setProjectsDraft(allProjects), [allProjects]);
  useEffect(() => setServicesDraft(services), [services]);
  useEffect(() => setCertsDraft(certifications), [certifications]);

  const tabs: { id: ContentSubTab; label: string }[] = [
    { id: 'profile', label: 'Hero & Profile' },
    { id: 'about', label: 'About & Skills' },
    { id: 'stats', label: 'Impact Stats' },
    { id: 'projects', label: `Projects (${projectsDraft.length})` },
    { id: 'services', label: `Services (${servicesDraft.length})` },
    { id: 'credentials', label: `Credentials (${certsDraft.length})` },
  ];

  const handleSaveProfile = async () => {
    if (!EMAIL_REGEX.test(profileDraft.email.trim())) {
      setFeedback({ kind: 'error', msg: 'Please enter a valid contact email address.' });
      return;
    }
    const persistedHeadshot = profileDraft.headshotSrc.startsWith('data:image/')
      ? DEFAULT_PROFILE_DATA.headshotSrc
      : profileDraft.headshotSrc;
    const urls = [
      persistedHeadshot,
      profileDraft.githubUrl,
      profileDraft.linkedinUrl,
      profileDraft.xUrl,
      profileDraft.dribbbleUrl,
      profileDraft.youtubeUrl,
      profileDraft.instagramUrl,
      profileDraft.facebookUrl,
    ];
    if (urls.some((u) => !isSafeUrl(u))) {
      setFeedback({
        kind: 'error',
        msg: 'All social links must start with https://, http://, or /.',
      });
      return;
    }
    setSavingKey('profile');
    setFeedback(null);
    try {
      await saveProfile({ ...profileDraft, headshotSrc: persistedHeadshot });
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'Hero & profile details saved live.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save profile changes.' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveAbout = async () => {
    setSavingKey('about');
    setFeedback(null);
    try {
      await saveAbout(aboutDraft);
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'About section and skills saved live.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save About section.' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveStats = async () => {
    setSavingKey('stats');
    setFeedback(null);
    try {
      await saveStats(statsDraft);
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'Impact statistics updated live.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save impact stats.' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleAddProject = () => {
    const newProj: ManagedProject = {
      id: createSafeDocId('project'),
      title: 'New Case Study',
      category: 'Web Development',
      year: String(new Date().getFullYear()),
      client: 'Client Name',
      shortSummary: 'Short description of the problem solved and value delivered.',
      thumbnail: '/src/assets/images/project_knowledge_portal_1798190502298.jpg',
      thumbnailAlt: 'Project cover image',
      tags: ['React', 'TypeScript'],
      problem: 'Describe the core challenge this project addressed.',
      solution: 'Describe the solution built and why it succeeded.',
      architectureStack: ['React', 'TypeScript', 'Tailwind CSS'],
      keyResults: [
        { metric: '100%', label: 'Client Satisfaction' },
        { metric: '2×', label: 'Faster Workflow' },
      ],
      liveUrl: '',
      repoUrl: '',
      sortOrder: projectsDraft.length,
      published: true,
    };
    setProjectsDraft((prev) => [newProj, ...prev]);
  };

  const handleSaveProject = async (project: ManagedProject) => {
    const fallbackThumbnail =
      DEFAULT_MANAGED_PROJECTS.find((p) => p.id === project.id)?.thumbnail ||
      '/src/assets/images/project_knowledge_portal_1798190502298.jpg';
    const persistedThumbnail = project.thumbnail.startsWith('data:image/')
      ? fallbackThumbnail
      : project.thumbnail;
    if (!isSafeUrl(project.liveUrl) || !isSafeUrl(project.repoUrl)) {
      setFeedback({
        kind: 'error',
        msg: 'Project links must start with https://, http://, or /.',
      });
      return;
    }
    setSavingKey(`proj-${project.id}`);
    setFeedback(null);
    try {
      await saveProject({ ...project, thumbnail: persistedThumbnail });
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: `Saved "${project.title}".` });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save project.' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setSavingKey(`del-proj-${id}`);
    setFeedback(null);
    try {
      await deleteProject(id);
      setProjectsDraft((prev) => prev.filter((p) => p.id !== id));
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'Project removed.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not remove project.' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleAddService = () => {
    setServicesDraft((prev) => [
      ...prev,
      {
        id: createSafeDocId('service'),
        title: 'New Service Offering',
        icon: 'code',
        description: 'Clear summary of how this service helps your clients.',
        deliverables: ['Discovery & planning', 'Responsive implementation'],
        sortOrder: prev.length,
      },
    ]);
  };

  const handleSaveService = async (service: ManagedService) => {
    setSavingKey(`srv-${service.id}`);
    setFeedback(null);
    try {
      await saveService(service);
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: `Saved "${service.title}".` });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save service.' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await deleteService(id);
      setServicesDraft((prev) => prev.filter((s) => s.id !== id));
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'Service deleted.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not delete service.' });
    }
  };

  const handleAddCert = () => {
    setCertsDraft((prev) => [
      ...prev,
      {
        id: createSafeDocId('cert'),
        title: 'New Certification Title',
        issuer: 'Issuing Organization',
        issuedDate: String(new Date().getFullYear()),
        credentialId: 'CERT-ID',
        summary: 'Brief summary of what this qualification covers.',
        verifyUrl: 'https://www.credly.com/',
        sortOrder: prev.length,
      },
    ]);
  };

  const handleSaveCert = async (cert: ManagedCertification) => {
    if (!isSafeUrl(cert.verifyUrl)) {
      setFeedback({ kind: 'error', msg: 'Verification link must start with https:// or http://.' });
      return;
    }
    setSavingKey(`cert-${cert.id}`);
    setFeedback(null);
    try {
      await saveCertification(cert);
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: `Saved "${cert.title}".` });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save certification.' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleDeleteCert = async (id: string) => {
    try {
      await deleteCertification(id);
      setCertsDraft((prev) => prev.filter((c) => c.id !== id));
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'Credential deleted.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not delete credential.' });
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation pills */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border-subtle bg-surface p-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSubTab(tab.id);
              setFeedback(null);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              subTab === tab.id
                ? 'bg-emerald-deep text-white'
                : 'text-text-secondary hover:bg-slate-band hover:text-espresso'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback && <StatusBanner kind={feedback.kind} message={feedback.msg} />}

      {/* 1. Profile & Hero */}
      {subTab === 'profile' && (
        <AdminCard
          title="Hero & Personal Profile"
          description="Edit your name, role title, education summary, headline, contact email, and social links."
          actions={
            <SaveButton
              saving={savingKey === 'profile'}
              label="Save Profile"
              onClick={() => void handleSaveProfile()}
            />
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <FieldLabel htmlFor="prof-name" label="Full Name" />
              <input
                id="prof-name"
                value={profileDraft.name}
                onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-initials" label="Avatar Initials" hint="Shown if image fails" />
              <input
                id="prof-initials"
                value={profileDraft.initials}
                onChange={(e) => setProfileDraft({ ...profileDraft, initials: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-role" label="Professional Title" />
              <input
                id="prof-role"
                value={profileDraft.role}
                onChange={(e) => setProfileDraft({ ...profileDraft, role: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-edu" label="Education Line (Below Portrait)" />
              <input
                id="prof-edu"
                value={profileDraft.education}
                onChange={(e) => setProfileDraft({ ...profileDraft, education: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div className="md:col-span-2">
              <FieldLabel htmlFor="prof-headline" label="Hero Headline" />
              <input
                id="prof-headline"
                value={profileDraft.heroHeadline}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, heroHeadline: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div className="md:col-span-2">
              <FieldLabel htmlFor="prof-sub" label="Hero Subtitle" />
              <textarea
                id="prof-sub"
                rows={3}
                value={profileDraft.heroSubtitle}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, heroSubtitle: e.target.value })
                }
                className={TEXTAREA_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-email" label="Public Contact Email" />
              <input
                id="prof-email"
                type="email"
                value={profileDraft.email}
                onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-loc" label="Location" />
              <input
                id="prof-loc"
                value={profileDraft.location}
                onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-avail" label="Availability Note" />
              <input
                id="prof-avail"
                value={profileDraft.availability}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, availability: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-resp" label="Typical Response Time" />
              <input
                id="prof-resp"
                value={profileDraft.responseTime}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, responseTime: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-gh" label="GitHub URL" />
              <input
                id="prof-gh"
                value={profileDraft.githubUrl}
                onChange={(e) => setProfileDraft({ ...profileDraft, githubUrl: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-li" label="LinkedIn URL" />
              <input
                id="prof-li"
                value={profileDraft.linkedinUrl}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, linkedinUrl: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-x" label="X / Twitter URL" />
              <input
                id="prof-x"
                value={profileDraft.xUrl}
                onChange={(e) => setProfileDraft({ ...profileDraft, xUrl: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-dr" label="Dribbble URL" />
              <input
                id="prof-dr"
                value={profileDraft.dribbbleUrl}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, dribbbleUrl: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-yt" label="YouTube URL" />
              <input
                id="prof-yt"
                value={profileDraft.youtubeUrl}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, youtubeUrl: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-ig" label="Instagram URL" />
              <input
                id="prof-ig"
                value={profileDraft.instagramUrl}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, instagramUrl: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prof-fb" label="Facebook URL" />
              <input
                id="prof-fb"
                value={profileDraft.facebookUrl}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, facebookUrl: e.target.value })
                }
                className={INPUT_CLS}
              />
            </div>
          </div>
        </AdminCard>
      )}

      {/* 2. About & Skills */}
      {subTab === 'about' && (
        <AdminCard
          title="About Section & Core Skills"
          description="Edit your biography paragraphs, bullet highlights, and skill group badges."
          actions={
            <SaveButton
              saving={savingKey === 'about'}
              label="Save About"
              onClick={() => void handleSaveAbout()}
            />
          }
        >
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <FieldLabel htmlFor="abt-eyebrow" label="Section Eyebrow" />
                <input
                  id="abt-eyebrow"
                  value={aboutDraft.eyebrow}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, eyebrow: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <FieldLabel htmlFor="abt-heading" label="Section Heading" />
                <input
                  id="abt-heading"
                  value={aboutDraft.heading}
                  onChange={(e) => setAboutDraft({ ...aboutDraft, heading: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
            </div>

            <div>
              <FieldLabel
                htmlFor="abt-paragraphs"
                label="Bio Paragraphs"
                hint="Separate paragraphs with a blank line"
              />
              <textarea
                id="abt-paragraphs"
                rows={5}
                value={aboutDraft.paragraphs.join('\n\n')}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    paragraphs: e.target.value.split(/\n{2,}/),
                  })
                }
                className={TEXTAREA_CLS}
              />
            </div>

            <div>
              <FieldLabel
                htmlFor="abt-highlights"
                label="Key Highlights"
                hint="One highlight per line"
              />
              <textarea
                id="abt-highlights"
                rows={4}
                value={aboutDraft.highlights.join('\n')}
                onChange={(e) =>
                  setAboutDraft({
                    ...aboutDraft,
                    highlights: e.target.value.split('\n'),
                  })
                }
                className={TEXTAREA_CLS}
              />
            </div>

            <div className="space-y-3 border-t border-border-subtle pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-espresso">Skill Groups</p>
                <button
                  type="button"
                  onClick={() =>
                    setAboutDraft({
                      ...aboutDraft,
                      skillGroups: [
                        ...aboutDraft.skillGroups,
                        { category: 'New Group', items: ['Skill 1', 'Skill 2'] },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold-soft/60 px-2.5 py-1 text-xs font-semibold text-gold-btn hover:bg-gold-soft cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Group
                </button>
              </div>
              {aboutDraft.skillGroups.map((group, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-slate-band/40 p-3 md:grid-cols-12 md:items-center"
                >
                  <div className="md:col-span-4">
                    <input
                      value={group.category}
                      onChange={(e) => {
                        const next = [...aboutDraft.skillGroups];
                        next[idx] = { ...group, category: e.target.value };
                        setAboutDraft({ ...aboutDraft, skillGroups: next });
                      }}
                      placeholder="Category name"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-7">
                    <input
                      value={group.items.join(', ')}
                      onChange={(e) => {
                        const next = [...aboutDraft.skillGroups];
                        next[idx] = {
                          ...group,
                          items: e.target.value.split(',').map((s) => s.trim()),
                        };
                        setAboutDraft({ ...aboutDraft, skillGroups: next });
                      }}
                      placeholder="React, TypeScript, Tailwind CSS"
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setAboutDraft({
                          ...aboutDraft,
                          skillGroups: aboutDraft.skillGroups.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Remove skill group"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle text-text-muted hover:border-red-300 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AdminCard>
      )}

      {/* 3. Impact Stats */}
      {subTab === 'stats' && (
        <AdminCard
          title="Key Impact Metrics"
          description="Edit the 4 highlight numbers displayed directly below the hero section."
          actions={
            <SaveButton
              saving={savingKey === 'stats'}
              label="Save Stats"
              onClick={() => void handleSaveStats()}
            />
          }
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {statsDraft.map((stat, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-border-subtle bg-slate-band/40 p-4"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel label="Metric Value" />
                    <input
                      value={stat.value}
                      onChange={(e) => {
                        const next = [...statsDraft];
                        next[idx] = { ...stat, value: e.target.value };
                        setStatsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div>
                    <FieldLabel label="Title" />
                    <input
                      value={stat.label}
                      onChange={(e) => {
                        const next = [...statsDraft];
                        next[idx] = { ...stat, label: e.target.value };
                        setStatsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
                <div>
                  <FieldLabel label="Short Description" />
                  <input
                    value={stat.detail}
                    onChange={(e) => {
                      const next = [...statsDraft];
                      next[idx] = { ...stat, detail: e.target.value };
                      setStatsDraft(next);
                    }}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* 4. Projects CRUD */}
      {subTab === 'projects' && (
        <AdminCard
          title="Projects & Case Studies"
          description="Add, edit, hide drafts, or remove featured case studies. Save each card after making edits."
          actions={
            <button
              type="button"
              onClick={handleAddProject}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gold-btn px-3.5 py-2 text-xs font-semibold text-white hover:bg-gold-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Project
            </button>
          }
        >
          <div className="space-y-5">
            {projectsDraft.map((project, idx) => (
              <div
                key={project.id}
                className="rounded-xl border border-border-subtle bg-slate-band/35 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-espresso">{project.title || 'Untitled Project'}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        project.published
                          ? 'bg-emerald-deep/10 text-emerald-deep'
                          : 'bg-slate-band text-text-secondary border border-border-subtle'
                      }`}
                    >
                      {project.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, published: !project.published };
                        setProjectsDraft(next);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-semibold text-espresso hover:border-gold cursor-pointer"
                    >
                      {project.published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Publish
                        </>
                      )}
                    </button>
                    <SaveButton
                      saving={savingKey === `proj-${project.id}`}
                      label="Save"
                      onClick={() => void handleSaveProject(project)}
                    />
                    <button
                      type="button"
                      onClick={() => void handleDeleteProject(project.id)}
                      aria-label={`Delete ${project.title}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface text-text-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <FieldLabel label="Project Title" />
                    <input
                      value={project.title}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, title: e.target.value };
                        setProjectsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-3">
                    <FieldLabel label="Category" />
                    <select
                      value={project.category}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = {
                          ...project,
                          category: e.target.value as ProjectCaseStudy['category'],
                        };
                        setProjectsDraft(next);
                      }}
                      className={INPUT_CLS}
                    >
                      <option value="AI Software">AI Software</option>
                      <option value="Web Development">Web Development</option>
                      <option value="Automation">Automation</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <FieldLabel label="Year" />
                    <input
                      value={project.year}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, year: e.target.value };
                        setProjectsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <FieldLabel label="Client / Organization" />
                    <input
                      value={project.client}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, client: e.target.value };
                        setProjectsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <FieldLabel label="Tags" hint="Comma separated" />
                    <input
                      value={project.tags.join(', ')}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = {
                          ...project,
                          tags: e.target.value.split(',').map((t) => t.trim()),
                        };
                        setProjectsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-12">
                    <FieldLabel label="Card Summary" />
                    <textarea
                      rows={2}
                      value={project.shortSummary}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, shortSummary: e.target.value };
                        setProjectsDraft(next);
                      }}
                      className={TEXTAREA_CLS}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <FieldLabel label="Problem Statement" />
                    <textarea
                      rows={3}
                      value={project.problem}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, problem: e.target.value };
                        setProjectsDraft(next);
                      }}
                      className={TEXTAREA_CLS}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <FieldLabel label="Solution Delivered" />
                    <textarea
                      rows={3}
                      value={project.solution}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, solution: e.target.value };
                        setProjectsDraft(next);
                      }}
                      className={TEXTAREA_CLS}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <FieldLabel label="Live Preview URL" />
                    <input
                      value={project.liveUrl}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, liveUrl: e.target.value };
                        setProjectsDraft(next);
                      }}
                      placeholder="https://..."
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-6">
                    <FieldLabel label="Repository / Details URL" />
                    <input
                      value={project.repoUrl}
                      onChange={(e) => {
                        const next = [...projectsDraft];
                        next[idx] = { ...project, repoUrl: e.target.value };
                        setProjectsDraft(next);
                      }}
                      placeholder="https://github.com/..."
                      className={INPUT_CLS}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* 5. Services CRUD */}
      {subTab === 'services' && (
        <AdminCard
          title="Services Offered"
          description="Edit the service cards and deliverables listed on your portfolio."
          actions={
            <button
              type="button"
              onClick={handleAddService}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gold-btn px-3.5 py-2 text-xs font-semibold text-white hover:bg-gold-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Service
            </button>
          }
        >
          <div className="space-y-4">
            {servicesDraft.map((service, idx) => (
              <div
                key={service.id}
                className="rounded-xl border border-border-subtle bg-slate-band/35 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-espresso">{service.title}</h4>
                  <div className="flex items-center gap-2">
                    <SaveButton
                      saving={savingKey === `srv-${service.id}`}
                      label="Save"
                      onClick={() => void handleSaveService(service)}
                    />
                    <button
                      type="button"
                      onClick={() => void handleDeleteService(service.id)}
                      aria-label={`Delete ${service.title}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface text-text-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-8">
                    <FieldLabel label="Service Title" />
                    <input
                      value={service.title}
                      onChange={(e) => {
                        const next = [...servicesDraft];
                        next[idx] = { ...service, title: e.target.value };
                        setServicesDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <FieldLabel label="Icon Style" />
                    <select
                      value={service.icon}
                      onChange={(e) => {
                        const next = [...servicesDraft];
                        next[idx] = {
                          ...service,
                          icon: e.target.value as ServiceItem['icon'],
                        };
                        setServicesDraft(next);
                      }}
                      className={INPUT_CLS}
                    >
                      <option value="cpu">AI / Chip Icon</option>
                      <option value="code">Web / Code Icon</option>
                      <option value="workflow">Automation Icon</option>
                    </select>
                  </div>
                  <div className="md:col-span-12">
                    <FieldLabel label="Description" />
                    <textarea
                      rows={2}
                      value={service.description}
                      onChange={(e) => {
                        const next = [...servicesDraft];
                        next[idx] = { ...service, description: e.target.value };
                        setServicesDraft(next);
                      }}
                      className={TEXTAREA_CLS}
                    />
                  </div>
                  <div className="md:col-span-12">
                    <FieldLabel label="Deliverables" hint="One item per line" />
                    <textarea
                      rows={3}
                      value={service.deliverables.join('\n')}
                      onChange={(e) => {
                        const next = [...servicesDraft];
                        next[idx] = {
                          ...service,
                          deliverables: e.target.value.split('\n'),
                        };
                        setServicesDraft(next);
                      }}
                      className={TEXTAREA_CLS}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* 6. Credentials CRUD */}
      {subTab === 'credentials' && (
        <AdminCard
          title="Certifications & Credentials"
          description="Keep your qualifications, issuing organizations, and verification links up to date."
          actions={
            <button
              type="button"
              onClick={handleAddCert}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gold-btn px-3.5 py-2 text-xs font-semibold text-white hover:bg-gold-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Credential
            </button>
          }
        >
          <div className="space-y-4">
            {certsDraft.map((cert, idx) => (
              <div
                key={cert.id}
                className="rounded-xl border border-border-subtle bg-slate-band/35 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-espresso">{cert.title}</h4>
                  <div className="flex items-center gap-2">
                    <SaveButton
                      saving={savingKey === `cert-${cert.id}`}
                      label="Save"
                      onClick={() => void handleSaveCert(cert)}
                    />
                    <button
                      type="button"
                      onClick={() => void handleDeleteCert(cert.id)}
                      aria-label={`Delete ${cert.title}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface text-text-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <FieldLabel label="Credential Title" />
                    <input
                      value={cert.title}
                      onChange={(e) => {
                        const next = [...certsDraft];
                        next[idx] = { ...cert, title: e.target.value };
                        setCertsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-4">
                    <FieldLabel label="Issuing Organization" />
                    <input
                      value={cert.issuer}
                      onChange={(e) => {
                        const next = [...certsDraft];
                        next[idx] = { ...cert, issuer: e.target.value };
                        setCertsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <FieldLabel label="Year" />
                    <input
                      value={cert.issuedDate}
                      onChange={(e) => {
                        const next = [...certsDraft];
                        next[idx] = { ...cert, issuedDate: e.target.value };
                        setCertsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-5">
                    <FieldLabel label="Credential ID" />
                    <input
                      value={cert.credentialId}
                      onChange={(e) => {
                        const next = [...certsDraft];
                        next[idx] = { ...cert, credentialId: e.target.value };
                        setCertsDraft(next);
                      }}
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-7">
                    <FieldLabel label="Verification URL" />
                    <input
                      value={cert.verifyUrl}
                      onChange={(e) => {
                        const next = [...certsDraft];
                        next[idx] = { ...cert, verifyUrl: e.target.value };
                        setCertsDraft(next);
                      }}
                      placeholder="https://www.credly.com/..."
                      className={INPUT_CLS}
                    />
                  </div>
                  <div className="md:col-span-12">
                    <FieldLabel label="Summary" />
                    <textarea
                      rows={2}
                      value={cert.summary}
                      onChange={(e) => {
                        const next = [...certsDraft];
                        next[idx] = { ...cert, summary: e.target.value };
                        setCertsDraft(next);
                      }}
                      className={TEXTAREA_CLS}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}
    </div>
  );
}
