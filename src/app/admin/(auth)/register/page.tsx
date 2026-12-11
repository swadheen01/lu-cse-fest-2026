import { redirect } from 'next/navigation';

// Admin sign-up is closed: one committee account for now.
export default function AdminRegisterPage() {
  redirect('/admin/login');
}
