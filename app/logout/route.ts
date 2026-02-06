import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

async function signOutAndRedirect(request: Request) {
  const supabase = await createSupabaseServerClient()
  await supabase.auth.signOut()
  const url = new URL(request.url)
  return NextResponse.redirect(new URL('/login', url.origin))
}

export async function GET(request: Request) {
  return signOutAndRedirect(request)
}

export async function POST(request: Request) {
  return signOutAndRedirect(request)
}
