import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { upsertUser } from '@/lib/db/users';
import { log } from '@/lib/logger';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const supabase = await createClient();
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data.user) {
      // Ensure user record exists in our custom users table
      await upsertUser({
        id: data.user.id,
        email: data.user.email
      });
    }

    return NextResponse.json({ user: data.user });
  } catch (error) {
    log('error', 'Registration failed', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
