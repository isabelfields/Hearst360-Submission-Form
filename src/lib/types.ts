export interface Submission {
  id: string;
  name: string;
  email: string;
  division: string;
  business: string;
  categories: string[];
  title: string;
  description: string;
  fileName?: string;
  fileOriginalName?: string;
  fileType?: string;
  assignedSection?: string | null;
  status: 'pending' | 'reviewed' | 'published';
  createdAt: string;
  updatedAt: string;
}

export const DIVISIONS = [
  'Corporate',
  'Magazines',
  'Television',
  'Newspapers',
  'Hearst Health',
  'Hearst Transportation',
  'Fitch Ratings',
  'Hearst Ventures',
] as const;

export const CATEGORIES = ['Sustainability', 'RISE', 'Community'] as const;

export const SECTIONS = [
  'Recent News',
  'Inspiring Consumers',
  'Innovating Businesses',
  'Supporting Communities',
] as const;

export type Division = (typeof DIVISIONS)[number];
export type Category = (typeof CATEGORIES)[number];
export type Section = (typeof SECTIONS)[number];
