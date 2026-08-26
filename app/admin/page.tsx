import { Nav } from '@/components/nav';
import { Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { getAllHandles } from '@/lib/db/organizations';
import { timeAgo } from '@/lib/utils';
import { ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { CreateOrgDialog } from '@/components/create-org-dialog';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const handles = await getAllHandles();

  const failingHandles = handles.filter((h: any) => h.failure_count > 0);
  const okHandles = handles.filter((h: any) => h.failure_count === 0);

  return (
    <>
      <main className="flex-1 bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <ShieldAlert className="w-8 h-8 text-blue-600" />
                System Admin
              </h1>
              <p className="text-gray-500 mt-2">Monitor handle health, scraper status, and manage organizations.</p>
            </div>
            
            <div>
              <CreateOrgDialog />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-900">{handles.length}</div>
                <p className="text-sm text-gray-500 font-medium">Total Tracked Handles</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{okHandles.length}</div>
                <p className="text-sm text-gray-500 font-medium">Healthy Handles</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-red-600">{failingHandles.length}</div>
                <p className="text-sm text-gray-500 font-medium">Failing Handles</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Handle Health Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 font-medium">Organization</th>
                      <th className="px-6 py-3 font-medium">Platform</th>
                      <th className="px-6 py-3 font-medium">Handle / URL</th>
                      <th className="px-6 py-3 font-medium">Last Checked</th>
                      <th className="px-6 py-3 font-medium">Failures</th>
                    </tr>
                  </thead>
                  <tbody>
                    {handles.map((handle: any) => {
                      const org = handle.organizations as any;
                      const isFailing = handle.failure_count > 0;
                      
                      return (
                        <tr key={handle.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                          <td className="px-6 py-4">
                            {isFailing ? (
                              <XCircle className="w-5 h-5 text-red-500" />
                            ) : (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            )}
                          </td>
                          <td className="px-6 py-4 font-medium text-gray-900">
                            {org?.name}
                          </td>
                          <td className="px-6 py-4">
                            <Badge variant="outline" className="capitalize">
                              {handle.platform}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-gray-500 truncate max-w-[200px]" title={handle.handle || handle.url}>
                            {handle.handle || handle.url}
                          </td>
                          <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                            {timeAgo(handle.last_checked_at)}
                          </td>
                          <td className="px-6 py-4">
                            {isFailing ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                {handle.failure_count}
                              </span>
                            ) : (
                              <span className="text-gray-400">0</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
