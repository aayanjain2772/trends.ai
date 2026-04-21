import { updateSupabaseSession } from './lib/supabase/middleware';

export function middleware(request) {
  return updateSupabaseSession(request);
}

export const config = {
  matcher: ['/workspace/:path*', '/login', '/signup', '/onboarding'],
};
