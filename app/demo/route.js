import { NextResponse } from 'next/server';
import { getLiveDemoWorkspaceId } from '../../lib/server/auth';

export async function GET(request) {
  const response = NextResponse.redirect(new URL(`/workspace/${getLiveDemoWorkspaceId()}/trend-lab`, request.url));
  response.cookies.set('trendeo_demo', '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
