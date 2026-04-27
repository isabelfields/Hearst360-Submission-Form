import { redirect } from 'next/navigation';

// The full submissions table lives on the main dashboard page.
export default function SubmissionsRedirect() {
  redirect('/admin');
}
