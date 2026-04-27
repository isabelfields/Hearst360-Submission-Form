import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { writeFile } from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { createSubmission, getSubmissions, UPLOADS_DIR } from '@/lib/storage';
import type { Submission } from '@/lib/types';

export async function GET() {
  const submissions = getSubmissions();
  return NextResponse.json(submissions);
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const division = String(formData.get('division') ?? '').trim();
    const business = String(formData.get('business') ?? '').trim();
    const categories = formData.getAll('categories').map(String);
    const title = String(formData.get('title') ?? '').trim();
    const description = String(formData.get('description') ?? '').trim();

    if (!name || !email || !division || !business || categories.length === 0 || !title || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let fileName: string | undefined;
    let fileOriginalName: string | undefined;
    let fileType: string | undefined;

    const fileEntry = formData.get('file');
    if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
      const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
      if (!allowed.includes(fileEntry.type)) {
        return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
      }
      if (fileEntry.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: 'File too large' }, { status: 400 });
      }

      const ext = path.extname(fileEntry.name) || '';
      fileName = `${uuidv4()}${ext}`;
      fileOriginalName = fileEntry.name;
      fileType = fileEntry.type;

      const bytes = await fileEntry.arrayBuffer();
      await writeFile(path.join(UPLOADS_DIR, fileName), Buffer.from(bytes));
    }

    const now = new Date().toISOString();
    const submission: Submission = {
      id: uuidv4(),
      name,
      email,
      division,
      business,
      categories,
      title,
      description,
      fileName,
      fileOriginalName,
      fileType,
      assignedSection: null,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    createSubmission(submission);
    return NextResponse.json(submission, { status: 201 });
  } catch (err) {
    console.error('POST /api/submissions error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
