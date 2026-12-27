import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  FolderGit2,
  GitCommitHorizontal,
  Github,
  Star,
  Users,
} from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

interface GitHubCommitItem {
  sha: string;
  shortSha: string;
  repo: string;
  message: string;
  date: string;
  url: string;
}

interface GitHubActivityPayload {
  found: boolean;
  username: string;
  profileUrl: string;
  stats: {
    publicRepos: number;
    followers: number;
    stars: number;
    recentCommits: number;
    recentEvents: number;
  };
  commits: GitHubCommitItem[];
  dailyCounts: Record<string, number>;
  fetchedAt: string;
}

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

function extractGitHubUsername(githubUrl: string): string {
  try {
    const parsed = new URL(githubUrl);
    if (!parsed.hostname.includes('github.com')) return 'navarajbot';
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    if (segment && /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(segment)) {
      return segment;
    }
  } catch {
    // Fall back to default username when URL isn't configured
  }
  return 'navarajbot';
}

function safeCount(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
}

function formatRelativeDate(isoDate: string, isNepali: boolean): string {
  const time = Date.parse(isoDate);
  if (!Number.isFinite(time)) return '';
  const diffMs = Math.max(0, Date.now() - time);
  const diffHours = safeCount(Math.floor(diffMs / (1000 * 60 * 60)));
  if (diffHours < 1) return isNepali ? 'भर्खरै' : 'just now';
  if (diffHours < 24) return isNepali ? `${diffHours} घण्टा अघि` : `${diffHours}h ago`;
  const diffDays = safeCount(Math.floor(diffHours / 24));
  if (diffDays < 30) return isNepali ? `${diffDays} दिन अघि` : `${diffDays}d ago`;
  return new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function buildHeatmapWeeks(dailyCounts: Record<string, number>, weeks = 12) {
  const safeWeeks = Number.isFinite(weeks) && weeks > 0 ? Math.min(Math.floor(weeks), 52) : 12;
  const totalDays = safeWeeks * 7;
  const cells: { key: string; count: number; label: string }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = totalDays - 1; offset >= 0; offset--) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const key = day.toISOString().slice(0, 10);
    const count = safeCount(dailyCounts[key]);
    cells.push({
      key,
      count,
      label: `${day.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })}: ${count} ${count === 1 ? 'event' : 'events'}`,
    });
  }

  return cells;
}

function intensityClass(count: number): string {
  if (count <= 0) return 'bg-border-subtle/60';
  if (count === 1) return 'bg-emerald-deep/35';
  if (count <= 3) return 'bg-emerald-deep/65';
  return 'bg-[#DC143C]';
}

export default function GitHubActivityTicker() {
  const { currentCode } = useLanguage();
  const { profile } = useSiteData();
  const isNepali = currentCode === 'ne';

  const username = useMemo(
    () => extractGitHubUsername(profile.githubUrl),
    [profile.githubUrl],
  );

  const [data, setData] = useState<GitHubActivityPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setUnavailable(false);

    fetch(`/api/github?username=${encodeURIComponent(username)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Request failed');
        return (await res.json()) as GitHubActivityPayload;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
      })
      .catch(() => {
        if (!active) return;
        setUnavailable(true);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [username]);

  const heatmapCells = useMemo(
    () => buildHeatmapWeeks(data?.dailyCounts ?? {}, 12),
    [data?.dailyCounts],
  );

  const commits = data?.commits ?? [];
  const profileUrl = data?.profileUrl || profile.githubUrl || `https://github.com/${username}`;

  const statItems = [
    {
      label: isNepali ? 'सार्वजनिक रिपो' : 'Public Repos',
      value: data?.found ? safeCount(data.stats.publicRepos) : '—',
      icon: FolderGit2,
    },
    {
      label: isNepali ? 'स्टारहरू' : 'Stars',
      value: data?.found ? safeCount(data.stats.stars) : '—',
      icon: Star,
    },
    {
      label: isNepali ? 'फलोअर्स' : 'Followers',
      value: data?.found ? safeCount(data.stats.followers) : '—',
      icon: Users,
    },
    {
      label: isNepali ? 'हालका कमिटहरू' : 'Recent Commits',
      value: data?.found ? safeCount(data.stats.recentCommits) : '—',
      icon: GitCommitHorizontal,
    },
  ];

  // Duplicate list only for continuous seamless marquee scrolling when commits exist
  const marqueeCommits = commits.length > 0 ? [...commits, ...commits] : [];
  const rawDuration = commits.length * 7;
  const tickerDuration = `${Number.isFinite(rawDuration) ? Math.max(24, rawDuration) : 24}s`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay: 0.08, ease: EASE_SMOOTH }}
      className="mt-12 overflow-hidden rounded-2xl border border-border-subtle bg-slate-band shadow-[var(--shadow-card)]"
    >
      {/* Top Row: Heading, Live Stats Strip, and GitHub Profile Link */}
      <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between lg:p-7">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-deep text-white shadow-xs">
            <Github className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-extrabold tracking-tight text-text-primary sm:text-lg">
              {isNepali ? 'लाइभ गिटहब गतिविधि' : 'Live GitHub Activity'}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-text-secondary">
              @{username} ·{' '}
              {isNepali
                ? 'सार्वजनिक योगदान तथ्याङ्क र हालका कमिटहरू'
                : 'Public contribution metrics & recent commits'}
            </p>
          </div>
        </div>

        {/* 4 Compact Stat Readouts */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex flex-col rounded-xl border border-border-subtle bg-surface px-4 py-2.5"
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-text-muted">
                  <Icon className="h-3.5 w-3.5 text-gold-btn" aria-hidden="true" />
                  {item.label}
                </span>
                <span className="mt-1 text-lg font-extrabold text-text-primary tabular-nums">
                  {loading ? (
                    <span className="inline-block h-5 w-10 animate-pulse rounded bg-border-subtle" />
                  ) : (
                    item.value
                  )}
                </span>
              </div>
            );
          })}
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-4 py-2 text-xs font-bold text-text-primary transition-colors hover:border-[#DC143C]/60 hover:text-gold-btn"
        >
          {isNepali ? 'गिटहब प्रोफाइल' : 'View on GitHub'}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Real 12-Week Public Event Activity Strip */}
      <div className="border-t border-border-subtle/80 px-6 py-4 lg:px-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-bold tracking-wider text-text-muted uppercase">
            {isNepali ? 'पछिल्लो १२ हप्ताको सार्वजनिक गतिविधि' : 'Past 12 Weeks · Public Activity'}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-text-muted">
            <span>{isNepali ? 'कम' : 'Less'}</span>
            <span className="h-2.5 w-2.5 rounded-[3px] bg-border-subtle/60" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-deep/35" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-deep/65" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#DC143C]" aria-hidden="true" />
            <span>{isNepali ? 'बढी' : 'More'}</span>
          </div>
        </div>

        <div
          aria-label={isNepali ? 'गिटहब योगदान ग्रिड' : 'GitHub public event activity grid'}
          className="mt-3 grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1 sm:gap-1.5"
        >
          {heatmapCells.map((cell) => (
            <span
              key={cell.key}
              title={cell.label}
              className={`h-3 w-3 rounded-[3px] transition-colors sm:h-3.5 sm:w-3.5 ${
                loading ? 'animate-pulse bg-border-subtle/50' : intensityClass(safeCount(cell.count))
              }`}
            />
          ))}
        </div>
      </div>

      {/* Scrolling Recent Commits Ticker */}
      <div className="border-t border-border-subtle bg-surface">
        {loading ? (
          <div className="flex items-center gap-3 px-6 py-3.5 text-xs font-medium text-text-muted">
            <GitCommitHorizontal className="h-4 w-4 shrink-0 text-gold-btn" aria-hidden="true" />
            <span>
              {isNepali ? 'हालका गिटहब कमिटहरू लोड हुँदै...' : 'Loading recent public commits...'}
            </span>
          </div>
        ) : commits.length > 0 ? (
          <div className="github-ticker-viewport relative flex items-center overflow-hidden">
            <div className="relative z-10 shrink-0 border-r border-border-subtle bg-surface px-4 py-3 text-[11px] font-bold tracking-wider text-gold-btn uppercase sm:px-5">
              {isNepali ? 'कमिटहरू' : 'Commits'}
            </div>
            <div className="min-w-0 flex-1 overflow-hidden py-2.5">
              <div
                className="github-ticker-track items-center gap-3 px-4"
                style={{ '--ticker-duration': tickerDuration } as CSSProperties}
              >
                {marqueeCommits.map((commit, idx) => (
                  <a
                    key={`${commit.sha}-${idx}`}
                    href={commit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border-subtle bg-slate-band px-3 py-1.5 text-xs transition-colors hover:border-[#DC143C]/50 hover:text-gold-btn"
                  >
                    <GitCommitHorizontal
                      className="h-3.5 w-3.5 shrink-0 text-emerald-deep"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] font-semibold text-emerald-deep">
                      {commit.shortSha}
                    </span>
                    <span className="max-w-[240px] truncate font-medium text-text-primary">
                      {commit.message}
                    </span>
                    <span className="font-mono text-[10px] text-text-muted">
                      {commit.repo} · {formatRelativeDate(commit.date, isNepali)}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3.5 text-xs text-text-secondary lg:px-7">
            <span className="inline-flex items-center gap-2">
              <GitCommitHorizontal className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
              {unavailable
                ? isNepali
                  ? 'अहिले गिटहब गतिविधि उपलब्ध छैन। कृपया प्रोफाइल सीधै हेर्नुहोस्।'
                  : 'GitHub activity could not be reached right now. View the profile directly on GitHub.'
                : data && !data.found
                  ? isNepali
                    ? `@${username} का लागि सार्वजनिक गिटहब प्रोफाइल फेला परेन।`
                    : `No public GitHub profile found for @${username} yet.`
                  : isNepali
                    ? 'अहिले कुनै हालको सार्वजनिक कमिट उपलब्ध छैन।'
                    : 'No recent public commits available for this profile yet.'}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
