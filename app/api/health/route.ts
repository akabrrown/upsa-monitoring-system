import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import { log } from '@/lib/logger';
import type { HealthCheckResult } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = createServiceClient();
  const startTime = Date.now();
  
  const result: HealthCheckResult = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: { status: 'ok' },
      notifications: { status: 'ok' }
    }
  };

  try {
    // Check DB
    const { count, error: dbError } = await supabase
      .from('organizations')
      .select('*', { count: 'exact', head: true });
      
    if (dbError) throw dbError;
    result.checks.database.latency_ms = Date.now() - startTime;

    // Check notifications
    const { count: pendingCount, error: notifError } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');
      
    if (notifError) throw notifError;
    result.checks.notifications.pending_count = pendingCount ?? 0;
    
  } catch (error) {
    result.status = 'degraded';
    result.checks.database.status = 'error';
    result.checks.database.error = error instanceof Error ? error.message : String(error);
    log('error', 'Health check failed', error);
  }

  return NextResponse.json(result, { 
    status: result.status === 'healthy' ? 200 : 503 
  });
}
