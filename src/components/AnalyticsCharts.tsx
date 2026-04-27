'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import type { Submission } from '@/lib/types';

interface Props {
  submissions: Submission[];
}

const CATEGORY_COLORS: Record<string, string> = {
  Sustainability: '#059669',
  RISE: '#1B3A6B',
  Community: '#D97706',
};

const DIVISION_COLOR = '#0A1628';

function sectionLabel(v: string) {
  if (v.length > 16) return v.slice(0, 14) + '…';
  return v;
}

export default function AnalyticsCharts({ submissions }: Props) {
  // Submissions by division
  const byDivision = useMemo(() => {
    const counts: Record<string, number> = {};
    submissions.forEach((s) => {
      counts[s.division] = (counts[s.division] ?? 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name: sectionLabel(name), count }))
      .sort((a, b) => b.count - a.count);
  }, [submissions]);

  // Submissions by category
  const byCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    submissions.forEach((s) => {
      s.categories.forEach((c) => {
        counts[c] = (counts[c] ?? 0) + 1;
      });
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [submissions]);

  // Timeline: last 60 days grouped by week
  const timeline = useMemo(() => {
    const now = Date.now();
    const days = 60;
    const buckets: Record<string, number> = {};
    for (let i = days; i >= 0; i -= 7) {
      const d = new Date(now - i * 86400000);
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      buckets[key] = 0;
    }
    submissions.forEach((s) => {
      const d = new Date(s.createdAt);
      if (now - d.getTime() > days * 86400000) return;
      const bucketDate = new Date(d);
      const dayOffset = bucketDate.getDay();
      bucketDate.setDate(bucketDate.getDate() - dayOffset);
      const key = bucketDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (key in buckets) buckets[key]++;
      else {
        const closestKey = Object.keys(buckets).find(
          (k) => Math.abs(new Date(k + ' ' + d.getFullYear()).getTime() - bucketDate.getTime()) < 7 * 86400000
        );
        if (closestKey) buckets[closestKey]++;
      }
    });
    return Object.entries(buckets).map(([date, count]) => ({ date, count }));
  }, [submissions]);

  // Submissions by assigned section
  const bySection = useMemo(() => {
    const counts: Record<string, number> = { Unassigned: 0 };
    submissions.forEach((s) => {
      const key = s.assignedSection ?? 'Unassigned';
      counts[key] = (counts[key] ?? 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, count]) => ({ name: sectionLabel(name), count }));
  }, [submissions]);

  return (
    <div className="space-y-5">
      {/* Row 1: Division bar + Category pie */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* By Division */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Submissions by Division</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byDivision} layout="vertical" margin={{ left: 8, right: 16, top: 0, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={110} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(v) => [v, 'Submissions']}
              />
              <Bar dataKey="count" fill={DIVISION_COLOR} radius={[0, 4, 4, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* By Category */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Submissions by Category</h3>
          {byCategory.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-xs text-gray-400">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={byCategory}
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {byCategory.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[entry.name] ?? '#6B7280'}
                    />
                  ))}
                </Pie>
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(v) => [v, 'Submissions']}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Row 2: Timeline + Section assignment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Timeline */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Submissions Over Time (60 days)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={timeline} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} width={24} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(v) => [v, 'Submissions']}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#C8102E"
                strokeWidth={2}
                dot={{ r: 3, fill: '#C8102E' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* By Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Submissions by Section</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={bySection} layout="vertical" margin={{ left: 8, right: 16, top: 0, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={100} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(v) => [v, 'Submissions']}
              />
              <Bar dataKey="count" fill="#1B3A6B" radius={[0, 4, 4, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
