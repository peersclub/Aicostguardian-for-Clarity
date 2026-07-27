import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth-config';
import { redirect } from 'next/navigation';
import SustainabilityClient from './sustainability-client';

// Force dynamic rendering since we use authentication
export const dynamic = 'force-dynamic';

export default async function SustainabilitySettingsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/signin?callbackUrl=/settings/sustainability');
  }

  return <SustainabilityClient initialSession={session} />;
}