import { Check, Image as ImageIcon, Link2, RotateCcw, Upload } from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import {
  CURATED_MEDIA_LIBRARY,
  saveProfile,
  saveProject,
  type ManagedProject,
} from '../../lib/cmsService';
import { processPortraitImageFile } from '../../lib/imageUpload';
import { isSafeUrl } from '../../lib/validation';
import { AdminCard, FieldLabel, INPUT_CLS, SaveButton, StatusBanner } from './AdminShared';

export default function AdminMediaTab() {
  const {
    profile,
    allProjects,
    refreshSiteData,
    isAdmin,
    hasLocalPortrait,
    updateLocalPortrait,
    resetLocalPortrait,
  } = useSiteData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [headshotSrc, setHeadshotSrc] = useState(profile.headshotSrc);
  const [headshotAlt, setHeadshotAlt] = useState(profile.headshotAlt);
  const [savingPortrait, setSavingPortrait] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; msg: string } | null>(null);

  useEffect(() => {
    setHeadshotSrc(profile.headshotSrc);
  }, [profile.headshotSrc]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isAdmin) {
      setFeedback({
        kind: 'error',
        msg: 'Only authorized administrators can upload profile photos.',
      });
      return;
    }
    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const dataUrl = await processPortraitImageFile(file);
      const updated = updateLocalPortrait(dataUrl);
      if (!updated) {
        setFeedback({
          kind: 'error',
          msg: 'Administrator verification is required to update the profile photo.',
        });
        return;
      }
      setHeadshotSrc(dataUrl);
      setFeedback({
        kind: 'success',
        msg: 'Profile photo uploaded and updated across the site.',
      });
    } catch (error) {
      setFeedback({
        kind: 'error',
        msg: error instanceof Error ? error.message : 'Unable to upload image.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };
  const [selectedTarget, setSelectedTarget] = useState<string>('portrait');
  const [projectUrlDrafts, setProjectUrlDrafts] = useState<Record<string, { src: string; alt: string }>>(
    () =>
      Object.fromEntries(
        allProjects.map((p) => [p.id, { src: p.thumbnail, alt: p.thumbnailAlt }]),
      ),
  );
  const [savingProjectId, setSavingProjectId] = useState<string | null>(null);

  const handleSavePortrait = async () => {
    if (!isAdmin) {
      setFeedback({
        kind: 'error',
        msg: 'Only authorized administrators can update media.',
      });
      return;
    }
    if (!isSafeUrl(headshotSrc)) {
      setFeedback({
        kind: 'error',
        msg: 'Please enter a valid https:// image link or a relative path starting with /.',
      });
      return;
    }
    setSavingPortrait(true);
    setFeedback(null);
    try {
      resetLocalPortrait();
      await saveProfile({ ...profile, headshotSrc, headshotAlt });
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'Hero portrait image updated live.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save portrait image. Please try again.' });
    } finally {
      setSavingPortrait(false);
    }
  };

  const handleSaveProjectMedia = async (project: ManagedProject) => {
    if (!isAdmin) {
      setFeedback({
        kind: 'error',
        msg: 'Only authorized administrators can update project media.',
      });
      return;
    }
    const draft = projectUrlDrafts[project.id] || {
      src: project.thumbnail,
      alt: project.thumbnailAlt,
    };
    if (!isSafeUrl(draft.src)) {
      setFeedback({
        kind: 'error',
        msg: 'Project image URL must start with https://, http://, or /.',
      });
      return;
    }
    setSavingProjectId(project.id);
    setFeedback(null);
    try {
      await saveProject({ ...project, thumbnail: draft.src, thumbnailAlt: draft.alt });
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: `Updated thumbnail for "${project.title}".` });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not update project image. Please try again.' });
    } finally {
      setSavingProjectId(null);
    }
  };

  const applyCuratedImage = (src: string, alt: string) => {
    if (selectedTarget === 'portrait') {
      setHeadshotSrc(src);
      setHeadshotAlt(alt);
      setFeedback({ kind: 'success', msg: 'Selected image for Hero Portrait — click Save to publish.' });
      return;
    }
    setProjectUrlDrafts((prev) => ({
      ...prev,
      [selectedTarget]: { src, alt },
    }));
    const proj = allProjects.find((p) => p.id === selectedTarget);
    setFeedback({
      kind: 'success',
      msg: `Selected image for "${proj?.title || 'Project'}" — click Update Image to publish.`,
    });
  };

  return (
    <div className="space-y-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.msg} />}

      {/* Hero Portrait Card */}
      <AdminCard
        title="Profile Portrait Photo"
        description="Update your main portrait shown in the hero section. Use a safe https:// link or pick one from the gallery below."
        actions={
          <SaveButton
            saving={savingPortrait}
            label="Save Portrait"
            onClick={handleSavePortrait}
          />
        }
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-start">
          <div className="md:col-span-3 flex flex-col items-center">
            <div className="h-36 w-36 overflow-hidden rounded-full border-4 border-gold/50 bg-slate-band shadow-md">
              {headshotSrc && (headshotSrc.startsWith('data:image/') || isSafeUrl(headshotSrc)) ? (
                <img
                  src={headshotSrc}
                  alt={headshotAlt || 'Portrait preview'}
                  className="h-full w-full object-cover object-[50%_28%]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-text-muted">
                  <ImageIcon className="h-8 w-8" />
                </div>
              )}
            </div>
            {isAdmin && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                  aria-label="Upload portrait image file"
                />
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#003893] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#DC143C] disabled:opacity-60 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                </button>
                {hasLocalPortrait && (
                  <button
                    type="button"
                    onClick={() => {
                      if (resetLocalPortrait()) {
                        setFeedback({ kind: 'success', msg: 'Reverted to default portrait URL.' });
                      }
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-text-muted hover:text-[#DC143C] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Reset upload
                  </button>
                )}
              </>
            )}
            <p className="mt-1.5 text-[11px] font-medium text-text-muted">Live circular crop preview</p>
          </div>

          <div className="md:col-span-9 space-y-4">
            <div>
              <FieldLabel htmlFor="portrait-src" label="Portrait Image URL" hint="https:// or /path" />
              <div className="relative">
                <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="portrait-src"
                  type="text"
                  value={headshotSrc.startsWith('data:image/') ? '' : headshotSrc}
                  onChange={(e) => setHeadshotSrc(e.target.value)}
                  className={`${INPUT_CLS} pl-9`}
                  placeholder={
                    headshotSrc.startsWith('data:image/')
                      ? 'Uploaded photo active — enter https:// URL to replace'
                      : 'https://example.com/your-photo.jpg'
                  }
                />
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="portrait-alt" label="Accessibility Description (Alt Text)" />
              <input
                id="portrait-alt"
                type="text"
                value={headshotAlt}
                onChange={(e) => setHeadshotAlt(e.target.value)}
                className={INPUT_CLS}
                placeholder="Studio portrait of Navaraj Bot"
              />
            </div>
          </div>
        </div>
      </AdminCard>

      {/* Built-In Curated Gallery Picker */}
      <AdminCard
        title="Built-In Image Gallery"
        description="Choose where to apply an image, then click any thumbnail to fill its URL instantly."
      >
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-espresso">Apply selected image to:</span>
          <select
            aria-label="Target slot for gallery image"
            value={selectedTarget}
            onChange={(e) => setSelectedTarget(e.target.value)}
            className="min-h-[38px] rounded-lg border border-border-subtle bg-slate-band px-3 py-1.5 text-xs font-semibold text-espresso focus:border-gold focus:outline-none"
          >
            <option value="portrait">Hero Portrait Photo</option>
            {allProjects.map((project) => (
              <option key={project.id} value={project.id}>
                Project: {project.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {CURATED_MEDIA_LIBRARY.map((item) => {
            const activeSrc =
              selectedTarget === 'portrait'
                ? headshotSrc
                : projectUrlDrafts[selectedTarget]?.src;
            const isSelected = activeSrc === item.src;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => applyCuratedImage(item.src, item.alt)}
                className={`group overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-gold ring-2 ring-gold/30'
                    : 'border-border-subtle hover:border-gold/60'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-band">
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                  {isSelected && (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-deep text-white shadow-sm">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
                <div className="bg-surface px-3 py-2">
                  <p className="truncate text-xs font-bold text-espresso">{item.label}</p>
                  <p className="text-[11px] text-text-muted">{item.category}</p>
                </div>
              </button>
            );
          })}
        </div>
      </AdminCard>

      {/* Project Thumbnails */}
      <AdminCard
        title="Project Card Thumbnails"
        description="Swap any case study cover image and description quickly."
      >
        <div className="space-y-4">
          {allProjects.map((project) => {
            const draft = projectUrlDrafts[project.id] || {
              src: project.thumbnail,
              alt: project.thumbnailAlt,
            };
            return (
              <div
                key={project.id}
                className="grid grid-cols-1 gap-4 rounded-xl border border-border-subtle bg-slate-band/40 p-4 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-3">
                  <div className="aspect-[16/9] overflow-hidden rounded-lg border border-border-subtle bg-slate-band">
                    {draft.src && isSafeUrl(draft.src) ? (
                      <img
                        src={draft.src}
                        alt={draft.alt || project.title}
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-text-muted">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="md:col-span-7 space-y-2.5">
                  <p className="text-sm font-bold text-espresso">{project.title}</p>
                  <input
                    type="text"
                    aria-label={`Image URL for ${project.title}`}
                    value={draft.src}
                    onChange={(e) =>
                      setProjectUrlDrafts((prev) => ({
                        ...prev,
                        [project.id]: { ...draft, src: e.target.value },
                      }))
                    }
                    placeholder="https://example.com/project-cover.jpg"
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    aria-label={`Alt text for ${project.title}`}
                    value={draft.alt}
                    onChange={(e) =>
                      setProjectUrlDrafts((prev) => ({
                        ...prev,
                        [project.id]: { ...draft, alt: e.target.value },
                      }))
                    }
                    placeholder="Describe this project image"
                    className={INPUT_CLS}
                  />
                </div>
                <div className="md:col-span-2 flex md:justify-end">
                  <SaveButton
                    saving={savingProjectId === project.id}
                    label="Update"
                    onClick={() => handleSaveProjectMedia(project)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </AdminCard>
    </div>
  );
}
