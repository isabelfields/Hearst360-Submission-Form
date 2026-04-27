'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { FileText, Users, Clock, TrendingUp, Search, ChevronRight, Download } from 'lucide-react';
import type { Submission } from '@/lib/types';
import { DIVISIONS, CATEGORIES, SECTIONS } from '@/lib/types';
import AnalyticsCharts from '@/components/AnalyticsCharts';

const CATEGORY_COLORS: Record<string, string> = {
  Sustainability: 'bg-emerald-100 text-emerald-700',
  RISE: 'bg-blue-100 text-blue-700',
  Community: 'bg-amber-100 text-amber-700',
};

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  reviewed: 'bg-blue-100 text-blue-700',
  published: 'bg-green-100 text-green-700',
};

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
  color,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm font-medium text-gray-600">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDivision, setFilterDivision] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetch('/api/submissions')
      .then((r) => r.json())
      .then((data) => {
        setSubmissions(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const now = new Date();
  const thisMonth = useMemo(
    () =>
      submissions.filter((s) => {
        const d = new Date(s.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length,
    [submissions]
  );
  const pending = useMemo(() => submissions.filter((s) => s.status === 'pending').length, [submissions]);
  const published = useMemo(() => submissions.filter((s) => s.status === 'published').length, [submissions]);

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      const q = search.toLowerCase();
      if (
        q &&
        !s.title.toLowerCase().includes(q) &&
        !s.name.toLowerCase().includes(q) &&
        !s.business.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q)
      )
        return false;
      if (filterDivision && s.division !== filterDivision) return false;
      if (filterCategory && !s.categories.includes(filterCategory)) return false;
      if (filterSection && s.assignedSection !== filterSection) return false;
      if (filterStatus && s.status !== filterStatus) return false;
      return true;
    });
  }, [submissions, search, filterDivision, filterCategory, filterSection, filterStatus]);

  const hasFilters = search || filterDivision || filterCategory || filterSection || filterStatus;

  const exportCsv = () => {
    const header = ['ID', 'Date', 'Name', 'Email', 'Division', 'Business', 'Categories', 'Title', 'Section', 'Status'];
    const rows = filtered.map((s) => [
      s.id,
      new Date(s.createdAt).toLocaleDateString(),
      s.name,
      s.email,
      s.division,
      s.business,
      s.categories.join('; '),
      s.title,
      s.assignedSection ?? '',
      s.status,
    ]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hearst360-submissions-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 md:p-8 max-w-screen-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-hearst-navy">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Hearst360 Content Submissions</p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 px-4 py-2 bg-hearst-red hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <FileText size={15} />
          Open Submission Form
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Submissions"
          value={submissions.length}
          icon={FileText}
          color="bg-hearst-navy/10 text-hearst-navy"
        />
        <StatCard
          label="This Month"
          value={thisMonth}
          icon={TrendingUp}
          color="bg-hearst-red/10 text-hearst-red"
        />
        <StatCard
          label="Pending Review"
          value={pending}
          icon={Clock}
          color="bg-amber-100 text-amber-600"
        />
        <StatCard
          label="Published"
          value={published}
          icon={Users}
          color="bg-emerald-100 text-emerald-600"
        />
      </div>

      {/* Charts */}
      {!loading && submissions.length > 0 && (
        <div className="mb-8">
          <AnalyticsCharts submissions={submissions} />
        </div>
      )}

      {/* Submissions Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Table header / filters */}
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
            <h2 className="text-base font-bold text-gray-900 mr-auto">
              All Submissions
              {hasFilters && (
                <span className="ml-2 text-xs font-normal text-gray-500">
                  ({filtered.length} of {submissions.length})
                </span>
              )}
            </h2>
            <button
              onClick={exportCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 hover:border-gray-400 rounded-lg text-xs font-medium text-gray-600 transition-colors"
            >
              <Download size={13} />
              Export CSV
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search title, name, brand…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-hearst-blue"
              />
            </div>
            {/* Division */}
            <select
              value={filterDivision}
              onChange={(e) => setFilterDivision(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-hearst-blue"
            >
              <option value="">All Divisions</option>
              {DIVISIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            {/* Category */}
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-hearst-blue"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {/* Section */}
            <select
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-hearst-blue"
            >
              <option value="">All Sections</option>
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {/* Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-hearst-blue"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="published">Published</option>
            </select>
            {hasFilters && (
              <button
                onClick={() => {
                  setSearch('');
                  setFilterDivision('');
                  setFilterCategory('');
                  setFilterSection('');
                  setFilterStatus('');
                }}
                className="px-3 py-1.5 text-xs font-medium text-gray-500 hover:text-hearst-red transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-16 text-center text-gray-400 text-sm">Loading submissions…</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <FileText size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm text-gray-500">
              {hasFilters ? 'No submissions match your filters.' : 'No submissions yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Submitter
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Division
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Section
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(s.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 text-xs">{s.name}</p>
                      <p className="text-xs text-gray-400">{s.business}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">{s.division}</td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="text-xs font-medium text-gray-900 truncate">{s.title}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {s.categories.map((c) => (
                          <span
                            key={c}
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[c] ?? 'bg-gray-100 text-gray-600'}`}
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {s.assignedSection ?? (
                        <span className="text-gray-300 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[s.status] ?? 'bg-gray-100 text-gray-600'}`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/submissions/${s.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-hearst-blue hover:text-hearst-navy transition-colors"
                      >
                        View <ChevronRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
