import { Database, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import {
  addAdminUser,
  fetchAdminUsers,
  importDefaultsToFirestore,
  removeAdminUser,
  saveSettings,
  type AdminUserRecord,
  type SiteSettingsData,
} from '../../lib/cmsService';
import { BOOTSTRAPPED_ADMIN_EMAIL, EMAIL_REGEX, ID_REGEX } from '../../lib/validation';
import { AdminCard, FieldLabel, INPUT_CLS, SaveButton, StatusBanner, TEXTAREA_CLS } from './AdminShared';

export default function AdminSettingsTab() {
  const { settings, isOwner, refreshSiteData } = useSiteData();
  const [draft, setDraft] = useState<SiteSettingsData>(settings);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; msg: string } | null>(null);

  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');
  const [savingAdmin, setSavingAdmin] = useState(false);

  const loadAdmins = useCallback(async () => {
    if (!isOwner) return;
    try {
      const list = await fetchAdminUsers();
      setAdmins(list);
    } catch {
      // Ignore quietly if not owner
    }
  }, [isOwner]);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const handleSaveSettings = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await saveSettings(draft);
      await refreshSiteData(true);
      setFeedback({ kind: 'success', msg: 'Website settings saved and applied live.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Failed to save settings. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handleImportDefaults = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      await importDefaultsToFirestore();
      await refreshSiteData(true);
      setFeedback({
        kind: 'success',
        msg: 'All starter portfolio content has been synced into your database and is ready to edit.',
      });
    } catch {
      setFeedback({
        kind: 'error',
        msg: 'Could not sync starter content right now. Please try again.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleAddAdmin = async () => {
    if (!ID_REGEX.test(newAdminUid.trim())) {
      setFeedback({ kind: 'error', msg: 'Please enter a valid Firebase User ID (UID).' });
      return;
    }
    if (!EMAIL_REGEX.test(newAdminEmail.trim())) {
      setFeedback({ kind: 'error', msg: 'Please enter a valid email address.' });
      return;
    }
    setSavingAdmin(true);
    setFeedback(null);
    try {
      await addAdminUser({
        uid: newAdminUid.trim(),
        email: newAdminEmail.trim(),
        label: newAdminLabel.trim() || 'Co-Admin',
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminLabel('');
      await loadAdmins();
      setFeedback({ kind: 'success', msg: 'Authorized administrator added.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not add administrator.' });
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    try {
      await removeAdminUser(uid);
      setAdmins((prev) => prev.filter((a) => a.uid !== uid));
      setFeedback({ kind: 'success', msg: 'Administrator access revoked.' });
    } catch {
      setFeedback({ kind: 'error', msg: 'Could not remove administrator.' });
    }
  };

  return (
    <div className="space-y-6">
      {feedback && <StatusBanner kind={feedback.kind} message={feedback.msg} />}

      <AdminCard
        title="General Site Settings & SEO"
        description="Control your browser tab title, search description, announcement banner, and footer summary."
        actions={
          <SaveButton
            saving={saving}
            label="Save Settings"
            onClick={() => void handleSaveSettings()}
          />
        }
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <FieldLabel htmlFor="set-title" label="Website Title (Browser Tab & SEO)" />
            <input
              id="set-title"
              type="text"
              value={draft.siteTitle}
              onChange={(e) => setDraft({ ...draft, siteTitle: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          <div className="md:col-span-2">
            <FieldLabel htmlFor="set-seo" label="Search Engine Description" hint="Max 320 chars" />
            <textarea
              id="set-seo"
              rows={2}
              value={draft.seoDescription}
              onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })}
              className={TEXTAREA_CLS}
            />
          </div>

          <div className="md:col-span-2">
            <FieldLabel htmlFor="set-footer" label="Footer Tagline" />
            <input
              id="set-footer"
              type="text"
              value={draft.footerTagline}
              onChange={(e) => setDraft({ ...draft, footerTagline: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          <div className="rounded-xl border border-border-subtle bg-slate-band/50 p-4 space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-espresso">Show Top Announcement Strip</p>
                <p className="text-[11px] text-text-muted">Display a subtle banner above the navigation bar.</p>
              </div>
              <input
                type="checkbox"
                checked={draft.showAnnouncement}
                onChange={(e) => setDraft({ ...draft, showAnnouncement: e.target.checked })}
                className="h-4 w-4 accent-emerald-deep"
              />
            </label>
            <input
              type="text"
              value={draft.announcementText}
              onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
              placeholder="e.g., Currently booking new projects for next month"
              className={INPUT_CLS}
            />
          </div>

          <div className="rounded-xl border border-border-subtle bg-slate-band/50 p-4 space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-espresso">Enable Floating AI Assistant</p>
                <p className="text-[11px] text-text-muted">Show or hide the bottom-right visitor chat helper.</p>
              </div>
              <input
                type="checkbox"
                checked={draft.showAssistant}
                onChange={(e) => setDraft({ ...draft, showAssistant: e.target.checked })}
                className="h-4 w-4 accent-emerald-deep"
              />
            </label>
            <p className="text-[11px] text-text-muted">
              Customize its welcome message and default reply below.
            </p>
          </div>

          <div>
            <FieldLabel htmlFor="set-greeting" label="AI Assistant Welcome Message" />
            <textarea
              id="set-greeting"
              rows={2}
              value={draft.assistantGreeting}
              onChange={(e) => setDraft({ ...draft, assistantGreeting: e.target.value })}
              className={TEXTAREA_CLS}
            />
          </div>

          <div>
            <FieldLabel htmlFor="set-fallback" label="AI Assistant Default Reply" />
            <textarea
              id="set-fallback"
              rows={2}
              value={draft.assistantFallback}
              onChange={(e) => setDraft({ ...draft, assistantFallback: e.target.value })}
              className={TEXTAREA_CLS}
            />
          </div>
        </div>
      </AdminCard>

      {/* One-Click Database Sync */}
      <AdminCard
        title="Starter Content Sync"
        description="Copy the built-in portfolio sections, projects, services, and credentials into your live database in one click so they are backed up and ready to edit across devices."
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-btn">
              <Database className="h-5 w-5" />
            </span>
            <span>Safe to run once when starting out. Note: this resets edited items back to starter copy.</span>
          </div>
          <SaveButton
            saving={seeding}
            label="Sync Default Content"
            onClick={() => void handleImportDefaults()}
          />
        </div>
      </AdminCard>

      {/* Owner-Only Admin Access Management */}
      {isOwner && (
        <AdminCard
          title="Administrator Access"
          description="Only the primary owner account can grant or revoke additional administrators."
        >
          <div className="rounded-xl border border-gold/30 bg-gold-soft/45 px-4 py-3 flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-deep" />
            <div className="text-xs">
              <p className="font-bold text-espresso">Primary Owner Account</p>
              <p className="text-text-secondary">{BOOTSTRAPPED_ADMIN_EMAIL} (Verified Google Sign-In)</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <FieldLabel htmlFor="adm-uid" label="User UID" />
              <input
                id="adm-uid"
                type="text"
                value={newAdminUid}
                onChange={(e) => setNewAdminUid(e.target.value)}
                placeholder="Firebase Auth UID"
                className={INPUT_CLS}
              />
            </div>
            <div className="md:col-span-4">
              <FieldLabel htmlFor="adm-email" label="Email" />
              <input
                id="adm-email"
                type="email"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="colleague@example.com"
                className={INPUT_CLS}
              />
            </div>
            <div className="md:col-span-2">
              <FieldLabel htmlFor="adm-label" label="Role Label" />
              <input
                id="adm-label"
                type="text"
                value={newAdminLabel}
                onChange={(e) => setNewAdminLabel(e.target.value)}
                placeholder="Editor"
                className={INPUT_CLS}
              />
            </div>
            <div className="md:col-span-2 flex">
              <button
                type="button"
                onClick={() => void handleAddAdmin()}
                disabled={savingAdmin}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-deep px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-rich disabled:opacity-60 cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          {admins.length > 0 && (
            <div className="mt-5 divide-y divide-border-subtle rounded-xl border border-border-subtle">
              {admins.map((admin) => (
                <div
                  key={admin.uid}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-espresso">{admin.email}</p>
                    <p className="text-text-muted">
                      {admin.label} · UID: <span className="font-mono">{admin.uid}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveAdmin(admin.uid)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-text-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    aria-label={`Remove ${admin.email}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      )}
    </div>
  );
}
