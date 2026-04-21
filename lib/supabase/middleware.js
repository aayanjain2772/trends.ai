import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import { hasSupabaseEnv } from '../env';

export function updateSupabaseSession(request) {
  if (!hasSupabaseEnv()) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookieList) {
        cookieList.forEach(({ name, value, options }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookieList.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  void supabase.auth.getUser();
  return response;
}
