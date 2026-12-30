import { motion } from 'framer-motion';
import { ArrowUpRight, GitCommitHorizontal, Github } from 'lucide-react';
import { type CSSProperties, useEffect, useMemo, useState } from 'react';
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
    // Fall back to default username
  }
  return 'navarajbot';
}

function safeCount(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
}

function formatRelativeDate(isoDate: string): string {
  const time = Date.parse(isoDate);
  if (!Number.isFinite(time)) return '';
  const diffMs = Math.max(0, Date.now() - time);
  const diffHours = safeCount(Math.floor(diffMs / (1000 * 60 * 60)));
  if (diffHours < 1) return 'just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = safeCount(Math.floor(diffHours / 24));
  if (diffDays < 30) return `${diffDays}d ago`;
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
  if (count <= 0) return 'bg-[#003893]/8';
  if (count === 1) return 'bg-[#003893]/30';
  if (count <= 3) return 'bg-[#003893]/70';
  return 'bg-[#DC143C]';
}

export default function GitHubActivityTicker() {
  const { profile } = useSiteData();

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
    { label: 'Repos', value: data?.found ? safeCount(data.stats.publicRepos) : '—' },
    { label: 'Stars', value: data?.found ? safeCount(data.stats.stars) : '—' },
    { label: 'Followers', value: data?.found ? safeCount(data.stats.followers) : '—' },
    { label: 'Commits', value: data?.found ? safeCount(data.stats.recentCommits) : '—' },
  ];

  const marqueeCommits = commits.length > 0 ? [...commits, ...commits] : [];
  const rawDuration = commits.length * 7;
  const tickerDuration = `${Number.isFinite(rawDuration) ? Math.max(24, rawDuration) : 24}s`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, delay: 0.08, ease: EASE_SMOOTH }}
      className="mt-12 overflow-hidden rounded-xl border border-[#003893]/16 bg-white text-[#003893] shadow-[0_10px_28px_-20px_rgba(0,56,147,0.22)]"
    >
      <div className="flex flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between lg:p-7">
        <div className="flex items-center gap-3.5">
          <Github className="h-5 w-5 shrink-0 text-[#003893]" aria-hidden="true" />
          <div>
            <h3 className="text-base font-bold tracking-tight text-[#003893]">
              Live GitHub Activity
            </h3>
            <p className="font-mono text-xs text-[#52658A]">@{username}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
          {statItems.map((item) => (
            <div key={item.label}>
              <p className="font-mono text-[11px] text-[#52658A]">{item.label}</p>
              <p className="mt-0.5 font-mono text-lg font-semibold text-[#003893] tabular-nums">
                {loading ? '…' : item.value}
              </p>
            </div>
          ))}
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#003893]/25 bg-white px-4 py-2 text-xs font-semibold text-[#003893] whitespace-nowrap transition-colors hover:border-[#003893] hover:bg-[#003893] hover:text-white"
        >
          View GitHub
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* 12-Week Public Activity Strip */}
      <div className="border-t border-[#003893]/10 px-6 py-4 lg:px-7">
        <div
          aria-label="GitHub public event activity grid"
          className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1 sm:gap-1.5"
        >
          {heatmapCells.map((cell) => (
            <span
              key={cell.key}
              title={cell.label}
              className={`h-3 w-3 rounded-[3px] sm:h-3.5 sm:w-3.5 ${
                loading ? 'bg-[#003893]/8' : intensityClass(safeCount(cell.count))
              }`}
            />
          ))}
        </div>
      </div>

      {/* Recent Commits Ticker */}
      <div className="border-t border-[#003893]/10 bg-[#F7F9FC]">
        {loading ? (
          <div className="flex items-center gap-2.5 px-6 py-3 font-mono text-xs text-[#52658A]">
            <GitCommitHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Loading recent public commits...</span>
          </div>
        ) : commits.length > 0 ? (
          <div className="github-ticker-viewport relative flex items-center overflow-hidden">
            <div className="relative z-10 shrink-0 border-r border-[#003893]/12 bg-[#003893] px-4 py-3 font-mono text-[11px] font-medium text-white">
              Commits
            </div>
            <div className="min-w-0 flex-1 overflow-hidden py-2.5">
              <div
                className="github-ticker-track items-center gap-4 px-4"
                style={{ '--ticker-duration': tickerDuration } as CSSProperties}
              >
                {marqueeCommits.map((commit, idx) => (
                  <a
                    key={`${commit.sha}-${idx}`}
                    href={commit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 font-mono text-xs text-[#003893] transition-colors hover:text-[#DC143C]"
                  >
                    <span className="font-semibold text-[#DC143C]">{commit.shortSha}</span>
                    <span className="max-w-[240px] truncate">{commit.message}</span>
                    <span className="text-[#52658A]">
                      {commit.repo} · {formatRelativeDate(commit.date)}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-6 py-3 font-mono text-xs text-[#52658A]">
            <GitCommitHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {unavailable
                ? 'GitHub activity could not be reached right now.'
                : data && !data.found
                  ? `No public GitHub profile found for @${username} yet.`
                  : 'No recent public commits available for this profile yet.'}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
