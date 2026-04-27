import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-gray-100 flex flex-col">
      <header className="bg-hearst-navy text-white">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black tracking-tight">HEARST</span>
            <span className="text-2xl font-black text-hearst-red tracking-tight">360</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 max-w-lg w-full p-10 text-center">
          <CheckCircle className="mx-auto mb-5 text-emerald-500" size={56} />
          <h1 className="text-2xl font-bold text-hearst-navy mb-3">Story Submitted!</h1>
          <p className="text-gray-600 text-sm leading-relaxed mb-8">
            Thank you for your submission. The Hearst360 ESG team will review your story and may
            follow up with you for additional details.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="px-6 py-2.5 bg-hearst-red hover:bg-red-700 text-white font-semibold rounded-xl text-sm transition-colors"
            >
              Submit Another Story
            </Link>
            <a
              href="https://www.hearst360.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2.5 border border-gray-300 hover:border-gray-400 text-gray-600 font-semibold rounded-xl text-sm transition-colors"
            >
              Visit Hearst360
            </a>
          </div>
        </div>
      </main>

      <footer className="px-6 py-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Hearst. Internal Use Only.
      </footer>
    </div>
  );
}
