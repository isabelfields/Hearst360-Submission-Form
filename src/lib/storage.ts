import fs from 'fs';
import path from 'path';
import type { Submission } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.json');
export const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function getSubmissions(): Submission[] {
  ensureDirs();
  if (!fs.existsSync(SUBMISSIONS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(SUBMISSIONS_FILE, 'utf-8')) as Submission[];
  } catch {
    return [];
  }
}

function saveSubmissions(submissions: Submission[]): void {
  ensureDirs();
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(submissions, null, 2), 'utf-8');
}

export function getSubmission(id: string): Submission | null {
  return getSubmissions().find((s) => s.id === id) ?? null;
}

export function createSubmission(submission: Submission): Submission {
  const submissions = getSubmissions();
  submissions.unshift(submission);
  saveSubmissions(submissions);
  return submission;
}

export function updateSubmission(id: string, updates: Partial<Submission>): Submission | null {
  const submissions = getSubmissions();
  const idx = submissions.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  submissions[idx] = { ...submissions[idx], ...updates, updatedAt: new Date().toISOString() };
  saveSubmissions(submissions);
  return submissions[idx];
}

export function deleteSubmission(id: string): boolean {
  const submissions = getSubmissions();
  const idx = submissions.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  const [removed] = submissions.splice(idx, 1);
  saveSubmissions(submissions);
  // Clean up file if exists
  if (removed.fileName) {
    const filePath = path.join(UPLOADS_DIR, removed.fileName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  return true;
}
