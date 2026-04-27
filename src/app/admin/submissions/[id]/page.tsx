'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Trash2,
  Download,
  Loader2,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import type { Submission } from '@/lib/types';
import { DIVISIONS, CATEGORIES, SECTIONS } from '@/lib/types';

const CATEGORY_COLORS: Record<string, string> = {
  Sustainability: 'bg-emerald-100 text-emerald-700 border-emerald-300',
  RISE: 'bg-blue-100 text-blue-700 border-blue-300',
  Community: 'bg-amber-100 text-amber-700 border-amber-300',
};

const CATEGORY_SELECTED: Record<string, string> = {
  Sustainability: 'bg-emerald-600 text-white border-emerald-600',
  RISE: 'bg-hearst-blue text-white border-hearst-blue',
  Community: 'bg-amber-500 text-white border-amber-500',
};

export default function SubmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    division: '',
    business: '',
    categories: [] as string[],
    title: '',
    description: '',
    assignedSection: '' as string,
    status: 'pending' as Submission['status'],
  });

  useEffect(() => {
    fetch(`/api/submissions/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((data: Submission) => {
        setSubmission(data);
        setForm({
          name: data.name,
          email: data.email,
          division: data.division,
          business: data.business,
          categories: data.categories,
          title: data.title,
          description: data.description,
          assignedSection: data.assignedSection ?? '',
          status: data.status,
        });
        setLoading(false);
      })
      .catch(() => {
        setError('Submission not found.');
        setLoading(false);
      });
  }, [id]);

  const setField = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const toggleCategory = (cat: string) =>
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/submissions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          assignedSection: form.assignedSection || null,
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      const updated: Submission = await res.json();
      setSubmission(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/submissions/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      router.push('/admin');
    } catch {
      setError('Failed to delete submission.');
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-hearst-blue hover:border-gray-400 transition-colors';

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-64">
        <Loader2 className="animate-spin text-gray-400" size={28} />
      </div>
    );
  }

  if (error && !submission) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 mb-4">{error}</p>
        <Link href="/admin" className="text-hearst-blue text-sm hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin"
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-hearst-navy transition-colors"
        >
          <ArrowLeft size={16} />
          Dashboard
        </Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm text-gray-700 font-medium truncate max-w-xs">{submission?.title}</span>
      </div>

      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-xl font-bold text-hearst-navy">Edit Submission</h1>
          {submission && (
            <p className="text-xs text-gray-400 mt-1">
              Submitted{' '}
              {new Date(submission.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
              {submission.updatedAt !== submission.createdAt && (
                <> · Last updated {new Date(submission.updatedAt).toLocaleDateString()}</>
              )}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {confirmDelete ? (
            <>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 text-xs font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                {deleting ? <Loader2 size={13} className="animate-spin" /> : <AlertTriangle size={13} />}
                Confirm Delete
              </button>
            </>
          ) : (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 rounded-lg transition-colors"
            >
              <Trash2 size={13} />
              Delete
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-hearst-navy hover:bg-hearst-blue disabled:bg-gray-400 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : saved ? (
              <CheckCircle size={14} />
            ) : (
              <Save size={14} />
            )}
            {saving ? 'Saving…' : saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column: main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Submitter info */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                Submitter
              </h2>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setField('email', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Division</label>
                  <select
                    value={form.division}
                    onChange={(e) => setField('division', e.target.value)}
                    className={inputClass}
                  >
                    {DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Business / Brand
                  </label>
                  <input
                    type="text"
                    value={form.business}
                    onChange={(e) => setField('business', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Story content */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                Story Content
              </h2>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Description / Copy
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows={10}
                  className={`${inputClass} resize-y`}
                />
              </div>
            </div>
          </div>

          {/* File attachment */}
          {submission?.fileName && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                  Attached File
                </h2>
              </div>
              <div className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {submission.fileOriginalName ?? submission.fileName}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {submission.fileType}
                  </p>
                </div>
                <a
                  href={`/api/files/${submission.fileName}`}
                  download={submission.fileOriginalName}
                  className="flex items-center gap-2 px-4 py-2 bg-hearst-navy hover:bg-hearst-blue text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <Download size={13} />
                  Download
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Right column: admin controls */}
        <div className="space-y-5">
          {/* Status */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Status</h2>
            </div>
            <div className="px-5 py-4">
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-hearst-blue"
              >
                <option value="pending">Pending Review</option>
                <option value="reviewed">Reviewed</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          {/* Assign to Section */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                Assign to Section
              </h2>
            </div>
            <div className="px-5 py-4 space-y-2">
              <button
                type="button"
                onClick={() => setField('assignedSection', '')}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                  !form.assignedSection
                    ? 'bg-hearst-navy text-white border-hearst-navy'
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}
              >
                Unassigned
              </button>
              {SECTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setField('assignedSection', sec)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                    form.assignedSection === sec
                      ? 'bg-hearst-blue text-white border-hearst-blue'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          {/* Retag Category */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                Categories
              </h2>
            </div>
            <div className="px-5 py-4 space-y-2">
              {CATEGORIES.map((cat) => {
                const selected = form.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
                      selected
                        ? CATEGORY_SELECTED[cat]
                        : `${CATEGORY_COLORS[cat]} hover:opacity-80`
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
