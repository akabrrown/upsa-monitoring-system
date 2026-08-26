import { StatsBar } from '@/components/stats-bar';
import { OrgCard } from '@/components/org-card';
import { getOrganizations } from '@/lib/db/organizations';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const orgs = await getOrganizations();

  return (
    <main className="flex-1 bg-gray-50 pb-12">
      <div className="bg-white border-b border-gray-200 py-8 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-3xl font-bold text-gray-900">UPSA Dashboard</h1>
            <Link href="/feeds" className="px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition">
              View All Feeds &rarr;
            </Link>
          </div>
          <p className="text-gray-500 max-w-2xl">
            Track real-time social media updates across all major UPSA organizations.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <StatsBar />

        {/* Organizations Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Organizations Directory</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {orgs.map(org => (
              <OrgCard 
                key={org.id} 
                org={org} 
                isSubscribed={false} 
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
