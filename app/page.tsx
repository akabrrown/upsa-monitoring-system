import { redirect } from 'next/navigation';
import { Nav } from '@/components/nav';
import { Button } from '@/components/ui';
import Link from 'next/link';

export default function Home() {
  return (
    <>
      <Nav />
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-3xl space-y-8">
          <div className="inline-block px-3 py-1 rounded-full bg-primary-100 text-primary-900 text-sm font-semibold mb-4">
            Version 2.0 Live
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-gray-900 leading-tight">
            Never miss an update from <span className="text-primary-900">UPSA</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Real-time tracking for 15+ UPSA organizations across Instagram, TikTok, Twitter, Facebook, and more. Get notified instantly or digest style.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button asChild size="lg" className="text-lg px-8 h-14">
              <Link href="/dashboard">View Dashboard</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 h-14 bg-white">
              <Link href="/auth/register">Create Free Account</Link>
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}
