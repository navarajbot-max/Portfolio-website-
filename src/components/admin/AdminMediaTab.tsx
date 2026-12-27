import { Check, Image as ImageIcon, RotateCcw, Upload } from 'lucide-react';
import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import {
  CURATED_MEDIA_LIBRARY,
  DEFAULT_MANAGED_PROJECTS,
  DEFAULT_PROFILE_DATA,
  saveProfile,
  saveProject,
  type ManagedProject,
} from '../../lib/cmsService';
import {
  isLocalDataImage,
  processPortraitImageFile,
  processProjectImageFile,
} from '../../lib/imageUpload';
import { AdminCard, FieldLabel, INPUT_CLS, SaveButton, StatusBanner } from './AdminShared';

function isRenderableLocalImage(src: string): boolean {
  return isLocalDataImage(src) || src.startsWith('/');
}

export default function AdminMediaTab() {
  const {
    profile,
    allProjects,
    refreshSiteData,
    isAdmin,
    hasLocalPortrait,
    updateLocalPortrait,
    resetLocalPortrait,
    localProjectThumbnails,
    updateLocalProjectThumbnail,
    resetLocalProjectThumbnail,
  } = useSiteData();

  const portraitInputRef = useRef<HTMLInputElement>(null);
  const projectInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [headshotSrc, setHeadshotSrc] = useState(profile.headshotSrc);
  const [headshotAlt, setHeadshotAlt] = useState(profile.headshotAlt);
  const [savingPortrait, setSavingPortrait] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingProjectId, setUploadingProjectId] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<string>('portrait');
  const [projectDrafts, setProjectDrafts] = useState<Record<string, { src: string; alt: string }>>(
    () =>
      Object.fromEntries(
        allProjects.map((p) => [p.id, { src: p.thumbnail, alt: p.thumbnailAlt }]),
      ),
  );
  const [savingProjectId, setSavingProjectId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; msg: string } | null>(null);

  useEffect(() => {
    setHeadshotSrc(profile.headshotSrc);
  }, [profile.headshotSrc]);

  useEffect(() => {
    setHeadshotAlt(profile.headshotAlt);
  }, [profile.headshotAlt]);

  useEffect(() => {
    setProjectDrafts((prev) => {
      const next: Record<string, { src: string; alt: string }> = {};
      for (const p of allProjects) {
        next[p.id] = {
          src: p.thumbnail,
          alt: prev[p.id]?.alt ?? p.thumbnailAlt,
        };
      }
      return next;
    });
  }, [allProjects]);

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
      const saved = updateLocalPortrait(dataUrl);
      if (!saved) {
        setFeedback({
          kind: 'error',
          msg: 'Could not save the uploaded photo to browser storage. Please try a smaller image file.',
        });
        return;
      }
      setHeadshotSrc(dataUrl);
      setFeedback({
        kind: 'success',
        msg: 'Profile photo uploaded and saved locally — it will persist across reloads until replaced.',
      });
    } catch (error) {
      setFeedback({
        kind: 'error',
        msg: error instanceof Error ? error.message : 'Unable to upload image file.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleProjectFileUpload = async (
    project: ManagedProject,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!isAdmin) {
      setFeedback({
        kind: 'error',
        msg: 'Only authorized administrators can upload project images.',
      });
      return;
    }
    setUploadingProjectId(project.id);
    setFeedback(null);
    try {
      const dataUrl = await processProjectImageFile(file);
      const saved = updateLocalProjectThumbnail(project.id, dataUrl);
      if (!saved) {
        setFeedback({
          kind: 'error',
          msg: 'Could not save the uploaded image to browser storage. Please try a smaller image file.',
        });
        return;
      }
      setProjectDrafts((prev) => ({
        ...prev,
        [project.id]: {
          src: dataUrl,
          alt: prev[project.id]?.alt ?? project.thumbnailAlt,
        },
      }));
      setFeedback({
        kind: 'success',
        msg: `Uploaded thumbnail for "${project.title}" and saved locally.`,
      });
    } catch (error) {
      setFeedback({
        kind: 'error',
        msg: error instanceof Error ? error.message : 'Unable to upload project image file.',
      });
    } finally {
      setUploadingProjectId(null);
    }
  };

  const handleSavePortraitDetails = async () => {
    if (!isAdmin) {
      setFeedback({
        kind: 'error',
        msg: 'Only authorized administrators can update media.',
      });
      return;
    }
    setSavingPortrait(true);
    setFeedback(null);
    try {
      const persistedSrc = isLocalDataImage(headshotSrc)
        ? DEFAULT_PROFILE_DATA.headshotSrc
        : headshotSrc.startsWith('/')
          ? headshotSrc
          : DEFAULT_PROFILE_DATA.headshotSrc;
      await saveProfile({ ...profile, headshotSrc: persistedSrc, headshotAlt });
      await refreshSiteData(true);
      setFeedback({
        kind: 'success',
        msg: hasLocalPortrait
          ? 'Portrait description saved. Your uploaded photo remains active in local storage.'
          : 'Hero portrait details saved live.',
      });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not save portrait details. Please try again.' });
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
    const draft = projectDrafts[project.id] || {
      src: project.thumbnail,
      alt: project.thumbnailAlt,
    };
    setSavingProjectId(project.id);
    setFeedback(null);
    try {
      const fallbackThumb =
        DEFAULT_MANAGED_PROJECTS.find((p) => p.id === project.id)?.thumbnail ||
        '/src/assets/images/project_knowledge_portal_1798190502298.jpg';
      const persistedThumb = isLocalDataImage(draft.src)
        ? fallbackThumb
        : draft.src.startsWith('/')
          ? draft.src
          : fallbackThumb;
      await saveProject({ ...project, thumbnail: persistedThumb, thumbnailAlt: draft.alt });
      await refreshSiteData(true);
      setFeedback({
        kind: 'success',
        msg: localProjectThumbnails[project.id]
          ? `Saved description for "${project.title}". Your uploaded image remains active in local storage.`
          : `Updated thumbnail details for "${project.title}".`,
      });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not update project image. Please try again.' });
    } finally {
      setSavingProjectId(null);
    }
  };

  const applyCuratedImage = (src: string, alt: string) => {
    if (selectedTarget === 'portrait') {
      resetLocalPortrait();
      setHeadshotSrc(src);
      setHeadshotAlt(alt);
      setFeedback({
        kind: 'success',
        msg: 'Selected built-in asset for Hero Portrait — click Save Details to publish.',
      });
      return;
    }
    resetLocalProjectThumbnail(selectedTarget);
    setProjectDrafts((prev) => ({
      ...prev,
      [selectedTarget]: { src, alt },
    }));
    const proj = allProjects.find((p) => p.id === selectedTarget);
    setFeedback({
      kind: 'success',
      msg: `Selected built-in asset for "${proj?.title || 'Project'}" — click Update to publish.`,
    });
  };

  return (
    <div className="space-y-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.msg} />}

      {/* Hero Portrait Card — Local File Upload Only */}
      <AdminCard
        title="Profile Portrait Photo"
        description="Upload a local image file from your device. Uploaded photos are stored automatically in browser storage and persist across reloads until replaced."
        actions={
          <SaveButton
            saving={savingPortrait}
            label="Save Details"
            onClick={handleSavePortraitDetails}
          />
        }
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 items-start">
          <div className="md:col-span-4 flex flex-col items-center">
            <div className="h-36 w-36 overflow-hidden rounded-full border-4 border-gold/50 bg-slate-band shadow-md">
              {headshotSrc && isRenderableLocalImage(headshotSrc) ? (
                <img
                  src={headshotSrc}
                  alt={headshotAlt || 'Portrait preview'}
                  className="h-full w-full object-cover object-[50%_28%]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-text-muted">
                  <ImageIcon className="h-8 w-8" />
                </div>
              )}
            </div>
            <p className="mt-2 text-[11px] font-medium text-text-muted">Live circular crop preview</p>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div className="rounded-xl border border-dashed border-border-subtle bg-slate-band/60 p-4">
              <FieldLabel
                htmlFor="portrait-file-upload"
                label="Upload Local Image File"
                hint="PNG, JPG, WebP, or GIF (max 8 MB)"
              />
              {isAdmin ? (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <input
                    id="portrait-file-upload"
                    ref={portraitInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                    aria-label="Upload portrait image file"
                  />
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => portraitInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#003893] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#DC143C] disabled:opacity-60 cursor-pointer"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    {uploadingPhoto
                      ? 'Processing & Saving...'
                      : hasLocalPortrait
                        ? 'Replace Photo'
                        : 'Choose Image File'}
                  </button>
                  {hasLocalPortrait && (
                    <button
                      type="button"
                      onClick={() => {
                        if (resetLocalPortrait()) {
                          setFeedback({
                            kind: 'success',
                            msg: 'Removed uploaded portrait. Showing initials monogram until you upload a new photo.',
                          });
                        }
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-text-secondary transition-colors hover:border-[#DC143C]/50 hover:text-[#DC143C] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove Photo
                    </button>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-text-muted">
                  Administrator verification is required to upload or replace images.
                </p>
              )}
              <p className="mt-2.5 text-[11px] text-text-muted">
                {hasLocalPortrait
                  ? 'Custom uploaded photo is active and stored in local storage.'
                  : 'No custom photo uploaded yet — displaying the built-in NB monogram.'}
              </p>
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

      {/* Built-In Local Asset Gallery Picker */}
      <AdminCard
        title="Built-In Image Gallery"
        description="Choose a slot, then click any bundled local asset to apply it immediately."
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
                : projectDrafts[selectedTarget]?.src;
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

      {/* Project Thumbnails — Local File Upload Only */}
      <AdminCard
        title="Project Card Thumbnails"
        description="Upload local cover images for any case study. Uploaded thumbnails are saved automatically in local storage."
      >
        <div className="space-y-4">
          {allProjects.map((project) => {
            const draft = projectDrafts[project.id] || {
              src: project.thumbnail,
              alt: project.thumbnailAlt,
            };
            const hasLocalUpload = Boolean(localProjectThumbnails[project.id]);
            const isUploading = uploadingProjectId === project.id;

            return (
              <div
                key={project.id}
                className="grid grid-cols-1 gap-4 rounded-xl border border-border-subtle bg-slate-band/40 p-4 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-3">
                  <div className="aspect-[16/9] overflow-hidden rounded-lg border border-border-subtle bg-slate-band">
                    {draft.src && isRenderableLocalImage(draft.src) ? (
                      <img
                        src={draft.src}
                        alt={draft.alt || project.title}
                        className="h-full w-full object-cover"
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
                  {isAdmin && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        ref={(el) => {
                          projectInputRefs.current[project.id] = el;
                        }}
                        onChange={(e) => void handleProjectFileUpload(project, e)}
                        className="sr-only"
                        aria-label={`Upload cover image for ${project.title}`}
                      />
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => projectInputRefs.current[project.id]?.click()}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#003893] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#DC143C] disabled:opacity-60 cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {isUploading
                          ? 'Uploading...'
                          : hasLocalUpload
                            ? 'Replace Image'
                            : 'Upload Image File'}
                      </button>
                      {hasLocalUpload && (
                        <button
                          type="button"
                          onClick={() => {
                            if (resetLocalProjectThumbnail(project.id)) {
                              setFeedback({
                                kind: 'success',
                                msg: `Reverted "${project.title}" to its default bundled thumbnail.`,
                              });
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:border-[#DC143C]/50 hover:text-[#DC143C] cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Revert
                        </button>
                      )}
                      <span className="text-[11px] text-text-muted">
                        {hasLocalUpload ? 'Stored locally' : 'Bundled asset'}
                      </span>
                    </div>
                  )}
                  <input
                    type="text"
                    aria-label={`Alt text for ${project.title}`}
                    value={draft.alt}
                    onChange={(e) =>
                      setProjectDrafts((prev) => ({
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
