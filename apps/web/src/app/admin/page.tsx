'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getAdminDashboard } from '../../services/admin.service';

interface DashboardData {
  counts: {
    totalUsers: number;
    totalPois: number;
    totalItineraries: number;
    totalReviews: number;
    activeTrips: number;
    totalGuides?: number;
    totalVisitEvents?: number;
    localUsers?: number;
    foreignUsers?: number;
    [key: string]: number | undefined;
  };
  recentUsers: Array<{
    id: string;
    email: string;
    role: string;
    createdAt: string;
    profile?: { fullName?: string };
  }>;
  topPois: Array<{
    id: string;
    title: string;
    status: string;
    category?: { name: string };
    _count?: { itineraryItems: number };
  }>;
  signupsByMonth: Record<string, number>;
  reviewsByStatus: Array<{ status: string; count: number }>;
  usersByCountry?: Array<{ country: string; count: number }>;
  uiUsage?: Array<{ device: string; count: number }>;
  travelMonths?: Array<{ month: string; count: number }>;
  travelMonthSegments?: Array<{ month: string; local: number; foreign: number }>;
  travelTimes?: Array<{ label: string; count: number }>;
  guidesByProvince?: Array<{ province: string; count: number }>;
  guidesByDistrict?: Array<{ district: string; count: number }>;
  guideSpecialization?: Array<{ specialization: string; count: number }>;
  reviewSentiment?: { positive: number; negative: number; neutral: number };
  popularPaths?: Array<{ path: string; count: number }>;
  guideApplications?: Array<{ status: string; count: number }>;
  tripCartUsage?: {
    totalTripsCreated: number;
    tripsWithItems: number;
    completionRate: number;
    byStatus: Array<{ status: string; count: number }>;
  };
}

type ChartDatum = {
  label: string;
  value: number;
  color?: string;
};

const CHART_COLORS = {
  blue: '#0072B2',
  green: '#009E73',
  orange: '#E69F00',
  vermillion: '#D55E00',
  purple: '#CC79A7',
  sky: '#56B4E9',
  yellow: '#F0E442',
  slate: '#475569',
  muted: '#E8EEF3',
  ink: '#0F172A',
} as const;

const STAT_CARDS = [
  { key: 'totalUsers', label: 'Registered Users', href: '/admin/users', tint: 'bg-slate-50 text-slate-900 border-slate-200' },
  { key: 'localUsers', label: 'Local Users', href: '/admin/users', tint: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
  { key: 'foreignUsers', label: 'Foreign Users', href: '/admin/users', tint: 'bg-blue-50 text-blue-900 border-blue-200' },
  { key: 'totalGuides', label: 'Guides', href: '/admin/YourServices', tint: 'bg-amber-50 text-amber-900 border-amber-200' },
  { key: 'totalItineraries', label: 'Trip Plans', href: '/admin/itineraries', tint: 'bg-teal-50 text-teal-900 border-teal-200' },
  { key: 'activeTrips', label: 'Active Trips', href: '/admin/itineraries', tint: 'bg-orange-50 text-orange-900 border-orange-200' },
  { key: 'totalReviews', label: 'Reviews', href: '/admin/reviews', tint: 'bg-rose-50 text-rose-900 border-rose-200' },
  { key: 'totalVisitEvents', label: 'Visits', href: '/admin/system', tint: 'bg-violet-50 text-violet-900 border-violet-200' },
] as const;

function formatCompact(value: number) {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

function Section({
  title,
  subtitle,
  actionHref,
  actionLabel,
  children,
  className = '',
}: {
  title: string;
  subtitle: string;
  actionHref?: string;
  actionLabel?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft ${className}`}>
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div>
          <h3 className="text-[15px] font-display font-bold text-slate-900">{title}</h3>
          <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>
        </div>
        {actionHref && actionLabel && (
          <Link href={actionHref} className="text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950">
            {actionLabel}
          </Link>
        )}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return <p className="py-12 text-center text-sm text-slate-400">{label}</p>;
}

function DonutChart({
  segments,
  size = 200,
  strokeWidth = 20,
  centerLabel,
  centerValue,
  centerSubtext,
}: {
  segments: ChartDatum[];
  size?: number;
  strokeWidth?: number;
  centerLabel: string;
  centerValue: string;
  centerSubtext?: string;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-4 2xl:flex-row 2xl:items-start">
      <div className="relative shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={CHART_COLORS.muted}
            strokeWidth={strokeWidth}
          />
          {segments.map((segment) => {
            const segmentLength = total > 0 ? (segment.value / total) * circumference : 0;
            const circle = (
              <circle
                key={segment.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color || CHART_COLORS.blue}
                strokeWidth={strokeWidth}
                strokeLinecap="butt"
                strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                strokeDashoffset={-offset}
              />
            );
            offset += segmentLength;
            return circle;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">{centerLabel}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-slate-950">{centerValue}</p>
          {centerSubtext ? <p className="mt-1 text-xs text-slate-500">{centerSubtext}</p> : null}
        </div>
      </div>
      <div className="w-full min-w-0 space-y-3">
        {segments.map((segment) => {
          const share = total > 0 ? Math.round((segment.value / total) * 100) : 0;
          return (
            <div key={segment.label} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: segment.color || CHART_COLORS.blue }} />
                <span className="truncate text-sm font-medium text-slate-700">{segment.label}</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">{segment.value}</p>
                <p className="text-[11px] text-slate-500">{share}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function HorizontalBarChart({
  items,
  emptyLabel,
  color = CHART_COLORS.blue,
}: {
  items: ChartDatum[];
  emptyLabel: string;
  color?: string;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  if (!items.length) return <EmptyState label={emptyLabel} />;

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label} className="grid grid-cols-[minmax(0,132px)_1fr_36px] items-center gap-3">
          <span className="truncate text-sm font-medium text-slate-600">{item.label}</span>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max((item.value / max) * 100, item.value > 0 ? 4 : 0)}%`,
                backgroundColor: item.color || color,
              }}
            />
          </div>
          <span className="text-right text-sm font-bold text-slate-700">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function VerticalBarChart({
  items,
  emptyLabel,
  color = CHART_COLORS.blue,
  height = 220,
}: {
  items: ChartDatum[];
  emptyLabel: string;
  color?: string;
  height?: number;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  if (!items.length) return <EmptyState label={emptyLabel} />;

  return (
    <div className="space-y-4">
      <div className="flex h-[220px] items-end gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 pb-4 pt-6">
        {items.map((item) => (
          <div key={item.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
            <span className="text-xs font-semibold text-slate-700">{item.value}</span>
            <div
              className="w-full rounded-t-xl"
              style={{
                height: `${Math.max((item.value / max) * (height - 50), item.value > 0 ? 10 : 2)}px`,
                backgroundColor: item.color || color,
              }}
            />
            <span className="text-[11px] font-medium text-slate-500">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StackedBarChart({
  items,
  emptyLabel,
}: {
  items: Array<{ month: string; local: number; foreign: number }>;
  emptyLabel: string;
}) {
  const max = Math.max(...items.map((item) => item.local + item.foreign), 1);

  if (!items.length) return <EmptyState label={emptyLabel} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: CHART_COLORS.blue }} />
          <span>Foreign</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: CHART_COLORS.green }} />
          <span>Local</span>
        </div>
      </div>
      <div className="flex h-[240px] items-end gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-4 pb-4 pt-6">
        {items.map((item) => {
          const total = item.local + item.foreign;
          const height = Math.max((total / max) * 168, total > 0 ? 10 : 2);
          const foreignHeight = total > 0 ? (item.foreign / total) * height : 0;
          const localHeight = total > 0 ? (item.local / total) * height : 0;

          return (
            <div key={item.month} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">{total}</span>
              <div className="flex w-full flex-col overflow-hidden rounded-t-xl">
                <div style={{ height: `${Math.max(foreignHeight, item.foreign > 0 ? 6 : 0)}px`, backgroundColor: CHART_COLORS.blue }} />
                <div style={{ height: `${Math.max(localHeight, item.local > 0 ? 6 : 0)}px`, backgroundColor: CHART_COLORS.green }} />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{item.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LineChart({
  items,
  emptyLabel,
}: {
  items: ChartDatum[];
  emptyLabel: string;
}) {
  if (!items.length) return <EmptyState label={emptyLabel} />;

  const max = Math.max(...items.map((item) => item.value), 1);
  const chartWidth = 520;
  const chartHeight = 220;
  const paddingX = 24;
  const paddingY = 20;
  const innerWidth = chartWidth - paddingX * 2;
  const innerHeight = chartHeight - paddingY * 2;
  const stepX = items.length > 1 ? innerWidth / (items.length - 1) : 0;

  const points = items.map((item, index) => {
    const x = paddingX + index * stepX;
    const y = paddingY + innerHeight - (item.value / max) * innerHeight;
    return { ...item, x, y };
  });

  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="h-[220px] w-full">
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const y = paddingY + innerHeight - tick * innerHeight;
            return (
              <line
                key={tick}
                x1={paddingX}
                y1={y}
                x2={chartWidth - paddingX}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="4 4"
              />
            );
          })}
          <polyline fill="none" stroke={CHART_COLORS.orange} strokeWidth="3" points={polyline} />
          {points.map((point) => (
            <g key={point.label}>
              <circle cx={point.x} cy={point.y} r="5" fill={CHART_COLORS.orange} />
              <text x={point.x} y={point.y - 12} textAnchor="middle" fontSize="11" fill={CHART_COLORS.slate} fontWeight="600">
                {point.value}
              </text>
            </g>
          ))}
          {points.map((point) => (
            <text key={`${point.label}-axis`} x={point.x} y={chartHeight - 2} textAnchor="middle" fontSize="11" fill="#64748B">
              {point.label}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}

function TripPlanDonut({
  tripCartUsage,
}: {
  tripCartUsage?: DashboardData['tripCartUsage'];
}) {
  const created = tripCartUsage?.totalTripsCreated ?? 0;
  const withItems = tripCartUsage?.tripsWithItems ?? 0;
  const remaining = Math.max(created - withItems, 0);
  const completionRate = tripCartUsage?.completionRate ?? 0;

  return (
    <DonutChart
      segments={[
        { label: 'Trips with items', value: withItems, color: CHART_COLORS.green },
        { label: 'Trips without items', value: remaining, color: CHART_COLORS.orange },
      ]}
      centerLabel="Completion"
      centerValue={`${completionRate}%`}
      centerSubtext={`${withItems}/${created} planned`}
    />
  );
}

function ReviewSentimentCards({ sentiment }: { sentiment?: DashboardData['reviewSentiment'] }) {
  const data = sentiment || { positive: 0, neutral: 0, negative: 0 };

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="rounded-xl bg-emerald-50 p-4 text-center text-emerald-900">
        <p className="text-2xl font-bold">{data.positive}</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-wider">Positive</p>
      </div>
      <div className="rounded-xl bg-amber-50 p-4 text-center text-amber-900">
        <p className="text-2xl font-bold">{data.neutral}</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-wider">Neutral</p>
      </div>
      <div className="rounded-xl bg-rose-50 p-4 text-center text-rose-900">
        <p className="text-2xl font-bold">{data.negative}</p>
        <p className="mt-1 text-[10px] font-bold uppercase tracking-wider">Negative</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const signupSeries = useMemo(
    () =>
      Object.entries(data?.signupsByMonth || {}).map(([month, count]) => ({
        label: month,
        value: count,
      })),
    [data?.signupsByMonth],
  );

  const uiUsageSeries = useMemo(
    () =>
      (data?.uiUsage || []).map((item) => ({
        label: item.device,
        value: item.count,
        color: item.device.toLowerCase() === 'mobile' ? CHART_COLORS.blue : CHART_COLORS.orange,
      })),
    [data?.uiUsage],
  );

  const countrySeries = useMemo(
    () => (data?.usersByCountry || []).map((item) => ({ label: item.country, value: item.count })),
    [data?.usersByCountry],
  );

  const timeSeries = useMemo(
    () => (data?.travelTimes || []).map((item) => ({ label: item.label, value: item.count })),
    [data?.travelTimes],
  );

  const placesSeries = useMemo(
    () => data?.topPois.map((poi) => ({ label: poi.title, value: poi._count?.itineraryItems ?? 0 })) || [],
    [data?.topPois],
  );

  const guideSpecializationSeries = useMemo(
    () => (data?.guideSpecialization || []).map((item) => ({ label: item.specialization, value: item.count })),
    [data?.guideSpecialization],
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary" />
          <p className="text-sm text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-600">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="admin-dashboard-page space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-950">Platform Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Consistent KPI charts for registrations, travel planning, guide coverage, and user behavior.
          </p>
        </div>
        <Link href="/" className="inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800">
          Back to Website
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className={`rounded-2xl border p-5 transition-transform duration-200 hover:-translate-y-0.5 ${card.tint}`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-60">{card.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight">{formatCompact(data.counts[card.key] ?? 0)}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Section title="Recent Users" subtitle="Newest registrations" actionHref="/admin/users" actionLabel="View all" className="xl:col-span-4">
          <div className="space-y-3">
            {data.recentUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{user.profile?.fullName || user.email.split('@')[0]}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{user.role}</p>
                  <p className="text-xs text-slate-400">{new Date(user.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="UI Usage" subtitle="Donut split of mobile vs desktop usage" className="xl:col-span-4">
          <DonutChart
            segments={uiUsageSeries}
            centerLabel="Sessions"
            centerValue={String(uiUsageSeries.reduce((sum, item) => sum + item.value, 0))}
            centerSubtext="mobile vs desktop"
          />
        </Section>

        <Section title="Country Distribution" subtitle="Horizontal bars for registered users by country" actionHref="/admin/users" actionLabel="Users" className="xl:col-span-4">
          <HorizontalBarChart items={countrySeries} emptyLabel="No country data yet" color={CHART_COLORS.blue} />
        </Section>

        <Section title="Registration Trend" subtitle="Line chart with connected monthly signup points" className="xl:col-span-6">
          <LineChart items={signupSeries} emptyLabel="No signup data yet" />
        </Section>

        <Section title="Travel Calendar" subtitle="Stacked monthly travel plans with foreign users as the base layer" className="xl:col-span-6">
          <StackedBarChart items={data.travelMonthSegments || []} emptyLabel="No travel month data yet" />
        </Section>

        <Section title="Trip Plan KPI" subtitle="Donut view of completion with the key metric in the center" actionHref="/admin/itineraries" actionLabel="Trips" className="xl:col-span-5">
          <TripPlanDonut tripCartUsage={data.tripCartUsage} />
        </Section>

        <Section title="Travel Start Times" subtitle="Bar chart of preferred start time bands" className="xl:col-span-3">
          <VerticalBarChart items={timeSeries} emptyLabel="No travel time data yet" color={CHART_COLORS.orange} />
        </Section>

        <Section title="Most Added Places" subtitle="Horizontal bar chart of itinerary usage by place" actionHref="/explore" actionLabel="Explore" className="xl:col-span-4">
          <HorizontalBarChart items={placesSeries} emptyLabel="No itinerary usage yet" color={CHART_COLORS.green} />
        </Section>

        <Section title="Guide Specialization" subtitle="Bar chart of guide specialties" actionHref="/admin/YourServices" actionLabel="Manage" className="xl:col-span-4">
          <HorizontalBarChart items={guideSpecializationSeries} emptyLabel="No specialization data yet" color={CHART_COLORS.purple} />
        </Section>

        <Section title="Guide Distribution" subtitle="Province and district coverage split" actionHref="/admin/YourServices" actionLabel="Guides" className="xl:col-span-4">
          <div className="space-y-5">
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">By Province / Region</p>
              <HorizontalBarChart
                items={(data.guidesByProvince || []).map((item) => ({ label: item.province, value: item.count }))}
                emptyLabel="No guide region data yet"
                color={CHART_COLORS.sky}
              />
            </div>
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">By District / Coverage</p>
              <HorizontalBarChart
                items={(data.guidesByDistrict || []).map((item) => ({ label: item.district, value: item.count }))}
                emptyLabel="No district data yet"
                color={CHART_COLORS.yellow}
              />
            </div>
          </div>
        </Section>

        <Section title="Guide Pipeline" subtitle="Applications pending, approved and rejected" actionHref="/admin/guide-applications" actionLabel="Review" className="xl:col-span-4">
          <HorizontalBarChart
            items={(data.guideApplications || []).map((item) => ({
              label: item.status,
              value: item.count,
              color:
                item.status === 'APPROVED'
                  ? CHART_COLORS.green
                  : item.status === 'REJECTED'
                    ? CHART_COLORS.vermillion
                    : CHART_COLORS.orange,
            }))}
            emptyLabel="No application data yet"
          />
        </Section>

        <Section title="Review KPI" subtitle="Sentiment split and moderation counts" actionHref="/admin/reviews" actionLabel="Reviews" className="xl:col-span-4">
          <ReviewSentimentCards sentiment={data.reviewSentiment} />
          <div className="mt-5">
            <HorizontalBarChart
              items={(data.reviewsByStatus || []).map((item) => ({ label: item.status, value: item.count }))}
              emptyLabel="No reviews yet"
              color={CHART_COLORS.vermillion}
            />
          </div>
        </Section>

        <Section title="Popular Paths" subtitle="Most visited routes across the website" className="xl:col-span-4">
          <HorizontalBarChart
            items={(data.popularPaths || []).map((item) => ({ label: item.path, value: item.count }))}
            emptyLabel="No visit path data yet"
            color={CHART_COLORS.slate}
          />
        </Section>
      </div>
    </div>
  );
}
