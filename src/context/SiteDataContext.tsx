import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  checkIsCoAdmin,
  DEFAULT_ABOUT_DATA,
  DEFAULT_MANAGED_CERTIFICATIONS,
  DEFAULT_MANAGED_PROJECTS,
  DEFAULT_MANAGED_SERVICES,
  DEFAULT_PROFILE_DATA,
  DEFAULT_SETTINGS_DATA,
  DEFAULT_STATS_DATA,
  fetchPublicPortfolioData,
  type ManagedCertification,
  type ManagedProject,
  type ManagedService,
  type SiteAboutData,
  type SiteProfileData,
  type SiteSettingsData,
} from '../lib/cmsService';
import {
  clearLocalPortraitOverride,
  clearLocalProjectThumbnail,
  loadLocalPortraitOverride,
  loadLocalProjectThumbnails,
  saveLocalPortraitOverride,
  saveLocalProjectThumbnail,
} from '../lib/imageUpload';
import { auth, ensureFirestoreNetwork, googleProvider, testConnection } from '../lib/firebase';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/validation';
import type { StatItem } from '../data/siteContent';

interface SiteDataContextValue {
  // Public content (Firestore overrides merged over defaults)
  profile: SiteProfileData;
  about: SiteAboutData;
  stats: StatItem[];
  settings: SiteSettingsData;
  projects: ManagedProject[];
  allProjects: ManagedProject[];
  services: ManagedService[];
  certifications: ManagedCertification[];
  hasCustomProfile: boolean;
  hasCustomAbout: boolean;
  hasCustomStats: boolean;
  hasCustomSettings: boolean;
  hasCustomProjects: boolean;
  hasCustomServices: boolean;
  hasCustomCertifications: boolean;
  dataLoaded: boolean;
  refreshSiteData: (includeDrafts?: boolean) => Promise<void>;
  hasLocalPortrait: boolean;
  updateLocalPortrait: (dataUrl: string) => boolean;
  resetLocalPortrait: () => boolean;
  localProjectThumbnails: Record<string, string>;
  updateLocalProjectThumbnail: (projectId: string, dataUrl: string) => boolean;
  resetLocalProjectThumbnail: (projectId: string) => boolean;

  // Auth & Admin state
  user: User | null;
  authReady: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  authError: string | null;
  isSigningIn: boolean;
  signInAdmin: () => Promise<boolean>;
  signOutAdmin: () => Promise<void>;
  clearAuthError: () => void;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<SiteProfileData>(DEFAULT_PROFILE_DATA);
  const [about, setAbout] = useState<SiteAboutData>(DEFAULT_ABOUT_DATA);
  const [stats, setStats] = useState<StatItem[]>(DEFAULT_STATS_DATA);
  const [settings, setSettings] = useState<SiteSettingsData>(DEFAULT_SETTINGS_DATA);
  const [allProjects, setAllProjects] = useState<ManagedProject[]>(DEFAULT_MANAGED_PROJECTS);
  const [services, setServices] = useState<ManagedService[]>(DEFAULT_MANAGED_SERVICES);
  const [certifications, setCertifications] = useState<ManagedCertification[]>(
    DEFAULT_MANAGED_CERTIFICATIONS,
  );

  const [hasCustomProfile, setHasCustomProfile] = useState(false);
  const [hasCustomAbout, setHasCustomAbout] = useState(false);
  const [hasCustomStats, setHasCustomStats] = useState(false);
  const [hasCustomSettings, setHasCustomSettings] = useState(false);
  const [hasCustomProjects, setHasCustomProjects] = useState(false);
  const [hasCustomServices, setHasCustomServices] = useState(false);
  const [hasCustomCertifications, setHasCustomCertifications] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [localPortraitOverride, setLocalPortraitOverride] = useState<string | null>(() =>
    typeof window !== 'undefined' ? loadLocalPortraitOverride() : null,
  );
  const [localProjectThumbnails, setLocalProjectThumbnails] = useState<Record<string, string>>(
    () => (typeof window !== 'undefined' ? loadLocalProjectThumbnails() : {}),
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const refreshSiteData = useCallback(async (includeDrafts = false) => {
    const reachable = await testConnection();
    if (!reachable) {
      setDataLoaded(true);
      return;
    }
    try {
      const result = await fetchPublicPortfolioData(includeDrafts);
      if (result.profile) {
        setProfile(result.profile);
        setHasCustomProfile(true);
      }
      if (result.about) {
        setAbout(result.about);
        setHasCustomAbout(true);
      }
      if (result.stats) {
        setStats(result.stats);
        setHasCustomStats(true);
      }
      if (result.settings) {
        setSettings(result.settings);
        setHasCustomSettings(true);
      }
      if (result.projects) {
        setAllProjects(result.projects);
        setHasCustomProjects(true);
      }
      if (result.services) {
        setServices(result.services);
        setHasCustomServices(true);
      }
      if (result.certifications) {
        setCertifications(result.certifications);
        setHasCustomCertifications(true);
      }
    } catch {
      // Keep default siteContent values visible gracefully
    } finally {
      setDataLoaded(true);
    }
  }, []);

  // Run startup Firestore connection test and load public portfolio data only when reachable
  useEffect(() => {
    let active = true;
    void (async () => {
      if (!active) return;
      await refreshSiteData(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshSiteData]);

  // Sync document <title> and meta description if admin customized settings
  useEffect(() => {
    if (!hasCustomSettings) return;
    if (settings.siteTitle) {
      document.title = settings.siteTitle;
    }
    if (settings.seoDescription) {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (meta) meta.content = settings.seoDescription;
    }
  }, [hasCustomSettings, settings.siteTitle, settings.seoDescription]);

  // Subscribe to Firebase Auth state & resolve admin permissions
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsOwner(false);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const emailLower = (nextUser.email || '').toLowerCase();
      const ownerMatch =
        nextUser.emailVerified && emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      if (ownerMatch) {
        setIsOwner(true);
        setIsAdmin(true);
        setAuthReady(true);
        const reachable = await testConnection();
        if (reachable) {
          void refreshSiteData(true);
        }
        return;
      }

      const reachable = await testConnection();
      const coAdmin =
        nextUser.emailVerified && reachable ? await checkIsCoAdmin(nextUser.uid) : false;
      setIsOwner(false);
      setIsAdmin(coAdmin);
      setAuthReady(true);
      if (coAdmin && reachable) {
        void refreshSiteData(true);
      }
    });

    return unsubscribe;
  }, [refreshSiteData]);

  const signInAdmin = useCallback(async (): Promise<boolean> => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedIn = cred.user;
      const emailLower = (signedIn.email || '').toLowerCase();
      const ownerMatch =
        signedIn.emailVerified && emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      if (ownerMatch) {
        setIsOwner(true);
        setIsAdmin(true);
        await ensureFirestoreNetwork();
        await refreshSiteData(true);
        return true;
      }

      await ensureFirestoreNetwork();
      const coAdmin = signedIn.emailVerified ? await checkIsCoAdmin(signedIn.uid) : false;
      if (coAdmin) {
        setIsOwner(false);
        setIsAdmin(true);
        await refreshSiteData(true);
        return true;
      }

      setAuthError(
        'This Google account does not have administrator access. Please sign in with the authorized admin email.',
      );
      return false;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in right now.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in was canceled before completing.');
      } else {
        setAuthError('Google sign-in failed. Please try again.');
      }
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }, [refreshSiteData]);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
    setIsOwner(false);
    setIsAdmin(false);
    setAuthError(null);
    void refreshSiteData(false);
  }, [refreshSiteData]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const updateLocalPortrait = useCallback(
    (dataUrl: string): boolean => {
      if (!isAdmin || !auth.currentUser?.emailVerified) {
        return false;
      }
      if (!saveLocalPortraitOverride(dataUrl)) {
        return false;
      }
      setLocalPortraitOverride(dataUrl);
      return true;
    },
    [isAdmin],
  );

  const resetLocalPortrait = useCallback((): boolean => {
    if (!isAdmin || !auth.currentUser?.emailVerified) {
      return false;
    }
    setLocalPortraitOverride(null);
    clearLocalPortraitOverride();
    return true;
  }, [isAdmin]);

  const updateLocalProjectThumbnail = useCallback(
    (projectId: string, dataUrl: string): boolean => {
      if (!isAdmin || !auth.currentUser?.emailVerified) {
        return false;
      }
      if (!saveLocalProjectThumbnail(projectId, dataUrl)) {
        return false;
      }
      setLocalProjectThumbnails((prev) => ({ ...prev, [projectId]: dataUrl }));
      return true;
    },
    [isAdmin],
  );

  const resetLocalProjectThumbnail = useCallback(
    (projectId: string): boolean => {
      if (!isAdmin || !auth.currentUser?.emailVerified) {
        return false;
      }
      clearLocalProjectThumbnail(projectId);
      setLocalProjectThumbnails((prev) => {
        if (!(projectId in prev)) return prev;
        const { [projectId]: _removed, ...rest } = prev;
        return rest;
      });
      return true;
    },
    [isAdmin],
  );

  const effectiveProfile: SiteProfileData = localPortraitOverride
    ? { ...profile, headshotSrc: localPortraitOverride }
    : profile;

  const effectiveAllProjects: ManagedProject[] = allProjects.map((project) =>
    localProjectThumbnails[project.id]
      ? { ...project, thumbnail: localProjectThumbnails[project.id] }
      : project,
  );

  const visibleProjects = effectiveAllProjects.filter((p) => p.published);

  return (
    <SiteDataContext.Provider
      value={{
        profile: effectiveProfile,
        about,
        stats,
        settings,
        projects: visibleProjects,
        allProjects: effectiveAllProjects,
        services,
        certifications,
        hasCustomProfile,
        hasCustomAbout,
        hasCustomStats,
        hasCustomSettings,
        hasCustomProjects,
        hasCustomServices,
        hasCustomCertifications,
        dataLoaded,
        refreshSiteData,
        hasLocalPortrait: Boolean(localPortraitOverride),
        updateLocalPortrait,
        resetLocalPortrait,
        localProjectThumbnails,
        updateLocalProjectThumbnail,
        resetLocalProjectThumbnail,
        user,
        authReady,
        isOwner,
        isAdmin,
        authError,
        isSigningIn,
        signInAdmin,
        signOutAdmin,
        clearAuthError,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used within SiteDataProvider');
  }
  return ctx;
}
