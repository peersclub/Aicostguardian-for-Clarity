import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  // Redirect to the new summary page
  redirect('/summary')
}