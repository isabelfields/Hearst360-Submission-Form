'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DIVISIONS, CATEGORIES } from '@/lib/types';
import { Upload, X, Loader2 } from 'lucide-react';

export default function SubmissionFormPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    division: '',
    business: '',
    categories: [] as string[],
    title: '',
    description: '',
  });

  const setField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const toggleCategory = (cat: string) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
    if (errors.categories) setErrors((prev) => ({ ...prev, categories: '' }));
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (errors.file) setErrors((prev) => ({ ...prev, file: '' }));
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address';
    if (!form.division) e.division = 'Please select a division';
    if (!form.business.trim()) e.business = 'Business / Brand name is required';
    if (form.categories.length === 0) e.categories = 'Select at least one category';
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (selectedFile) {
      const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
      if (!allowed.includes(selectedFile.type)) e.file = 'File must be a JPG, PNG, GIF, or PDF';
      if (selectedFile.size > 10 * 1024 * 1024) e.file = 'File must be smaller than 10 MB';
    }
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('email', form.email);
      fd.append('division', form.division);
      fd.append('business', form.business);
      form.categories.forEach((c) => fd.append('categories', c));
      fd.append('title', form.title);
      fd.append('description', form.description);
      if (selectedFile) fd.append('file', selectedFile);

      const res = await fetch('/api/submissions', { method: 'POST', body: fd });
      if (!res.ok) throw new Error('Submission failed');
      router.push('/success');
    } catch {
      setErrors({ submit: 'Something went wrong. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-hearst-blue transition-colors ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300 hover:border-gray-400'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-gray-100">
      {/* Header */}
      <header className="bg-hearst-navy text-white">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl font-black tracking-tight">HEARST</span>
            <span className="text-2xl font-black text-hearst-red tracking-tight">360</span>
          </div>
          <h1 className="text-2xl font-bold">Content Submission Portal</h1>
          <p className="text-blue-300 text-sm mt-1.5">
            Submit your story or update for consideration in the Hearst360 Annual Report
          </p>
        </div>
      </header>

      {/* Progress indicator */}
      <div className="bg-hearst-blue text-white">
        <div className="max-w-3xl mx-auto px-6 py-3 flex items-center gap-6 text-xs font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-white text-hearst-navy flex items-center justify-center font-bold text-xs">1</span>
            Fill in details
          </span>
          <span className="flex-1 h-px bg-blue-500" />
          <span className="flex items-center gap-1.5 text-blue-300">
            <span className="w-5 h-5 rounded-full border border-blue-400 flex items-center justify-center text-xs">2</span>
            Review &amp; submit
          </span>
          <span className="flex-1 h-px bg-blue-500" />
          <span className="flex items-center gap-1.5 text-blue-300">
            <span className="w-5 h-5 rounded-full border border-blue-400 flex items-center justify-center text-xs">3</span>
            Confirmation
          </span>
        </div>
      </div>

      {/* Form */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} noValidate>
          {/* Section 1: About You */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-5 overflow-hidden">
            <div className="px-6 md:px-8 py-5 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                About You
              </h2>
            </div>
            <div className="px-6 md:px-8 py-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Full Name <span className="text-hearst-red">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                    className={inputClass('name')}
                    placeholder="Jane Smith"
                  />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Email Address <span className="text-hearst-red">*</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setField('email', e.target.value)}
                    className={inputClass('email')}
                    placeholder="jane@hearst.com"
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Division <span className="text-hearst-red">*</span>
                  </label>
                  <select
                    value={form.division}
                    onChange={(e) => setField('division', e.target.value)}
                    className={inputClass('division')}
                  >
                    <option value="">Select a division…</option>
                    {DIVISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  {errors.division && (
                    <p className="text-red-500 text-xs mt-1">{errors.division}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Business / Brand <span className="text-hearst-red">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.business}
                    onChange={(e) => setField('business', e.target.value)}
                    className={inputClass('business')}
                    placeholder="e.g. Cosmopolitan, KSAT-TV"
                  />
                  {errors.business && (
                    <p className="text-red-500 text-xs mt-1">{errors.business}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Your Story */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 mb-5 overflow-hidden">
            <div className="px-6 md:px-8 py-5 border-b border-gray-100 bg-gray-50">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                Your Story
              </h2>
            </div>
            <div className="px-6 md:px-8 py-6 space-y-5">
              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2.5">
                  Category <span className="text-hearst-red">*</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {CATEGORIES.map((cat) => {
                    const selected = form.categories.includes(cat);
                    const colorMap: Record<string, string> = {
                      Sustainability: 'bg-emerald-600 border-emerald-600 text-white',
                      RISE: 'bg-hearst-blue border-hearst-blue text-white',
                      Community: 'bg-amber-500 border-amber-500 text-white',
                    };
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={`px-5 py-2 rounded-full border-2 text-sm font-semibold transition-all ${
                          selected
                            ? colorMap[cat]
                            : 'border-gray-300 text-gray-600 hover:border-gray-400'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                {errors.categories && (
                  <p className="text-red-500 text-xs mt-2">{errors.categories}</p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Headline / Title <span className="text-hearst-red">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  className={inputClass('title')}
                  placeholder="Give your story a compelling headline"
                />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Description / Copy <span className="text-hearst-red">*</span>
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows={7}
                  className={`${inputClass('description')} resize-y`}
                  placeholder="Tell your story. Include relevant details, context, impact, and any data or metrics that support it…"
                />
                {errors.description && (
                  <p className="text-red-500 text-xs mt-1">{errors.description}</p>
                )}
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Supporting File{' '}
                  <span className="text-xs text-gray-400 font-normal">(optional)</span>
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const file = e.dataTransfer.files[0];
                    if (file) handleFileChange(file);
                  }}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                    dragOver
                      ? 'border-hearst-blue bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  }`}
                >
                  {selectedFile ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="text-sm text-gray-700">
                        <span className="font-semibold">{selectedFile.name}</span>
                        <span className="text-gray-400 ml-2 text-xs">
                          ({(selectedFile.size / 1024 / 1024).toFixed(1)} MB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFileChange(null)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="mx-auto h-9 w-9 text-gray-400 mb-3" />
                      <p className="text-sm text-gray-600">
                        Drag &amp; drop or{' '}
                        <label className="text-hearst-blue font-semibold cursor-pointer hover:underline">
                          browse to upload
                          <input
                            type="file"
                            className="hidden"
                            accept=".jpg,.jpeg,.png,.gif,.webp,.pdf"
                            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                          />
                        </label>
                      </p>
                      <p className="text-xs text-gray-400 mt-1.5">JPG, PNG, GIF, PDF — max 10 MB</p>
                    </>
                  )}
                </div>
                {errors.file && <p className="text-red-500 text-xs mt-1">{errors.file}</p>}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 px-6 md:px-8 py-6">
            {errors.submit && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {errors.submit}
              </div>
            )}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <p className="text-xs text-gray-400">
                Fields marked <span className="text-hearst-red font-semibold">*</span> are required.
                Your submission will be reviewed by the Hearst360 ESG team.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3 bg-hearst-red hover:bg-red-700 disabled:bg-gray-400 text-white font-bold rounded-xl transition-colors text-sm whitespace-nowrap"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Submitting…
                  </>
                ) : (
                  'Submit Story →'
                )}
              </button>
            </div>
          </div>
        </form>
      </main>

      <footer className="max-w-3xl mx-auto px-6 py-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Hearst. Internal Use Only.
      </footer>
    </div>
  );
}
