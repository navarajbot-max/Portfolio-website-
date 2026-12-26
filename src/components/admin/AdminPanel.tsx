import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSiteData } from '../../context/SiteDataContext';
import { fetchInquiries } from '../../lib/cmsService';
import AdminContentTab from './AdminContentTab';
import AdminInteractionsTab from './AdminInteractionsTab';
import AdminMediaTab from './AdminMediaTab';
import AdminSettingsTab from './AdminSettingsTab';
import { StatusBanner } from './AdminShared';

type AdminTabId = 'overview' | 'content' | 'media' | 'interactions' | 'settings';

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;

export default function AdminPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    user,
    authReady,
    isAdmin,
    authError,
    isSigningIn,
    signInAdmin,
    signOutAdmin,
    clearAuthError,
    profile,
    allProjects,
    services,
    certifications,
    hasCustomProfile,
  } = useSiteData();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [totalInquiries, setTotalInquiries] = useState<number>(0);
  const [unreadInquiries, setUnreadInquiries] = useState<number>(0);

  // Close with Escape & lock background scroll
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  // Load lightweight inquiry count when admin enters overview
  useEffect(() => {
    if (!open || !isAdmin) return;
    let active = true;
    fetchInquiries()
      .then((list) => {
        if (!active) return;
        setTotalInquiries(list.length);
        setUnreadInquiries(list.filter((i) => i.status === 'new').length);
      })
      .catch(() => {
        // Handled silently on KPI summary
      });
    return () => {
      active = false;
    };
  }, [open, isAdmin]);

  const handleInquiryCounts = useCallback((total: number, unread: number) => {
    setTotalInquiries(total);
    setUnreadInquiries(unread);
  }, []);

  const navItems: {
    id: AdminTabId;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'content', label: 'Website Content', icon: FileText },
    { id: 'media', label: 'Images & Media', icon: ImageIcon },
    {
      id: 'interactions',
      label: 'Interactions',
      icon: Inbox,
      badge: unreadInquiries > 0 ? unreadInquiries : undefined,
    },
    { id: 'settings', label: 'Settings & Access', icon: Settings },
  ];

  const publishedCount = allProjects.filter((p) => p.published).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="admin-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-label="Administrator Dashboard"
          className="fixed inset-0 z-50 flex flex-col bg-slate-band"
        >
          {/* Unauthenticated / Unauthorized Gate */}
          {!authReady ? (
            <div className="flex flex-1 items-center justify-center bg-emerald-deep text-white">
              <div className="flex items-center gap-3 text-sm font-semibold">
                <Loader2 className="h-5 w-5 animate-spin text-gold-light" />
                Verifying access...
              </div>
            </div>
          ) : !isAdmin ? (
            <div className="relative flex flex-1 flex-col items-center justify-center bg-emerald-deep px-5 py-10 text-white">
              <button
                type="button"
                onClick={onClose}
                aria-label="Return to website"
                className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-white/5 text-stone-200 transition-colors hover:border-gold hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: EASE_LUXE }}
                className="w-full max-w-md rounded-2xl border border-gold/30 bg-surface p-8 text-center text-espresso shadow-2xl"
              >
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-deep text-gold-light shadow-md">
                  <Lock className="h-6 w-6" aria-hidden="true" />
                </span>

                <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-espresso">
                  Admin Workspace
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  Sign in with your verified administrator Google account to manage website content, images, settings, and visitor inquiries.
                </p>

                {authError && (
                  <div className="mt-5 text-left">
                    <StatusBanner kind="error" message={authError} />
                  </div>
                )}

                {user && !isAdmin && !authError && (
                  <div className="mt-5 text-left">
                    <StatusBanner
                      kind="error"
                      message={`Signed in as ${user.email}, which does not have administrator privileges.`}
                    />
                  </div>
                )}

                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => {
                    clearAuthError();
                    void signInAdmin();
                  }}
                  className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-deep px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-rich disabled:opacity-60 cursor-pointer"
                >
                  {isSigningIn ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-gold-light" />
                  )}
                  {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                </button>

                {user && !isAdmin && (
                  <button
                    type="button"
                    onClick={() => void signOutAdmin()}
                    className="mt-3 inline-flex w-full items-center justify-center rounded-lg border border-border-subtle px-4 py-2 text-xs font-semibold text-text-secondary hover:bg-slate-band cursor-pointer"
                  >
                    Sign out of {user.email}
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-btn hover:text-gold-hover cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Return to portfolio
                </button>
              </motion.div>
            </div>
          ) : (
            /* Authenticated Admin Dashboard */
            <div className="flex h-full min-h-0 flex-col lg:flex-row">
              {/* Sidebar */}
              <aside className="flex shrink-0 flex-col justify-between border-b border-gold/20 bg-emerald-deep text-white lg:w-64 lg:border-b-0 lg:border-r">
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-gold/20 px-5 py-4">
                    <div>
                      <p className="text-xs font-bold tracking-wide text-gold-light uppercase">
                        Admin Panel
                      </p>
                      <p className="truncate text-sm font-extrabold text-white">{profile.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close admin panel"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gold/30 text-stone-200 hover:bg-white/10 hover:text-white cursor-pointer lg:hidden"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:gap-1.5">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'bg-gold-btn text-white shadow-sm'
                              : 'text-stone-200 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                          </span>
                          {item.badge !== undefined && (
                            <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-emerald-deep">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="hidden border-t border-gold/20 p-4 lg:block space-y-3">
                  <div className="rounded-xl bg-emerald-dark/70 px-3 py-2.5 text-[11px]">
                    <p className="font-semibold text-gold-light">Signed in as</p>
                    <p className="truncate text-stone-200">{user?.email}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gold/35 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/12 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      View Site
                    </button>
                    <button
                      type="button"
                      onClick={() => void signOutAdmin()}
                      aria-label="Sign out"
                      className="inline-flex items-center justify-center rounded-lg border border-gold/35 bg-white/5 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-red-900/40 hover:text-white cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </aside>

              {/* Main Workspace */}
              <div className="flex min-h-0 flex-1 flex-col">
                <header className="flex items-center justify-between gap-4 border-b border-border-subtle bg-surface px-5 py-4 sm:px-8">
                  <div>
                    <h1 className="text-lg font-extrabold tracking-tight text-espresso sm:text-xl">
                      {navItems.find((i) => i.id === activeTab)?.label}
                    </h1>
                    <p className="text-xs text-text-muted">
                      Changes publish securely to your live portfolio.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void signOutAdmin()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold text-espresso hover:border-gold cursor-pointer lg:hidden"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-deep px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-rich cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back to Site
                    </button>
                  </div>
                </header>

                <main className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
                  <div className="mx-auto max-w-5xl">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: EASE_LUXE }}
                      >
                        {activeTab === 'overview' && (
                          <div className="space-y-6">
                            {/* KPI Cards */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                              <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-text-muted">Projects</span>
                                  <FolderKanban className="h-4 w-4 text-gold-btn" />
                                </div>
                                <p className="mt-2 text-3xl font-extrabold text-emerald-deep tabular-nums">
                                  {publishedCount}
                                </p>
                                <p className="mt-1 text-[11px] text-text-muted">
                                  {allProjects.length} total ({allProjects.length - publishedCount} draft)
                                </p>
                              </div>

                              <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-text-muted">Services</span>
                                  <FileText className="h-4 w-4 text-gold-btn" />
                                </div>
                                <p className="mt-2 text-3xl font-extrabold text-emerald-deep tabular-nums">
                                  {services.length}
                                </p>
                                <p className="mt-1 text-[11px] text-text-muted">Active offerings</p>
                              </div>

                              <div className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-[var(--shadow-card)]">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-text-muted">Credentials</span>
                                  <Award className="h-4 w-4 text-gold-btn" />
                                </div>
                                <p className="mt-2 text-3xl font-extrabold text-emerald-deep tabular-nums">
                                  {certifications.length}
                                </p>
                                <p className="mt-1 text-[11px] text-text-muted">Listed certificates</p>
                              </div>

                              <div className="rounded-2xl border border-gold/40 bg-gold-soft/45 p-5 shadow-[var(--shadow-card)]">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-espresso">Inquiries</span>
                                  <Inbox className="h-4 w-4 text-emerald-deep" />
                                </div>
                                <p className="mt-2 text-3xl font-extrabold text-espresso tabular-nums">
                                  {totalInquiries}
                                </p>
                                <p className="mt-1 text-[11px] font-semibold text-gold-btn">
                                  {unreadInquiries} new message{unreadInquiries === 1 ? '' : 's'}
                                </p>
                              </div>
                            </div>

                            {!hasCustomProfile && (
                              <div className="rounded-2xl border border-gold/40 bg-surface p-5 shadow-[var(--shadow-card)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                  <h3 className="text-sm font-bold text-espresso">
                                    Ready to customize your live site?
                                  </h3>
                                  <p className="mt-0.5 text-xs text-text-secondary">
                                    Your site is currently using built-in starter content. Open Settings to sync all defaults into your database, or edit any section directly.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('settings')}
                                  className="inline-flex shrink-0 items-center justify-center rounded-lg bg-gold-btn px-4 py-2 text-xs font-semibold text-white hover:bg-gold-hover cursor-pointer"
                                >
                                  Go to Settings
                                </button>
                              </div>
                            )}

                            {/* Quick Action Grid */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                              <button
                                type="button"
                                onClick={() => setActiveTab('content')}
                                className="rounded-2xl border border-border-subtle bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md cursor-pointer"
                              >
                                <FileText className="h-5 w-5 text-emerald-deep" />
                                <p className="mt-3 text-sm font-bold text-espresso">Edit Content</p>
                                <p className="mt-1 text-xs text-text-secondary">
                                  Update hero, bio, projects, services & credentials.
                                </p>
                              </button>

                              <button
                                type="button"
                                onClick={() => setActiveTab('media')}
                                className="rounded-2xl border border-border-subtle bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md cursor-pointer"
                              >
                                <ImageIcon className="h-5 w-5 text-emerald-deep" />
                                <p className="mt-3 text-sm font-bold text-espresso">Manage Images</p>
                                <p className="mt-1 text-xs text-text-secondary">
                                  Swap your portrait photo and project cover visuals.
                                </p>
                              </button>

                              <button
                                type="button"
                                onClick={() => setActiveTab('interactions')}
                                className="rounded-2xl border border-border-subtle bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md cursor-pointer"
                              >
                                <Inbox className="h-5 w-5 text-emerald-deep" />
                                <p className="mt-3 text-sm font-bold text-espresso">View Inbox</p>
                                <p className="mt-1 text-xs text-text-secondary">
                                  Reply to contact inquiries & inspect assistant questions.
                                </p>
                              </button>

                              <button
                                type="button"
                                onClick={() => setActiveTab('settings')}
                                className="rounded-2xl border border-border-subtle bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md cursor-pointer"
                              >
                                <Settings className="h-5 w-5 text-emerald-deep" />
                                <p className="mt-3 text-sm font-bold text-espresso">Site Settings</p>
                                <p className="mt-1 text-xs text-text-secondary">
                                  Configure SEO title, banner, assistant & admin access.
                                </p>
                              </button>
                            </div>
                          </div>
                        )}

                        {activeTab === 'content' && <AdminContentTab />}
                        {activeTab === 'media' && <AdminMediaTab />}
                        {activeTab === 'interactions' && (
                          <AdminInteractionsTab onCountChange={handleInquiryCounts} />
                        )}
                        {activeTab === 'settings' && <AdminSettingsTab />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </main>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
