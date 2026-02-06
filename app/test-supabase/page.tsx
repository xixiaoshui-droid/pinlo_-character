// app/test-supabase/page.tsx
import React from 'react'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export default async function TestSupabasePage() {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.getUser()

  const isLoggedIn = !!data?.user

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Supabase Connection Test</h1>

      {error ? (
        <pre className="p-3 bg-red-50 text-red-700 rounded border border-red-200 overflow-auto">
          Error: {JSON.stringify(error, null, 2)}
        </pre>
      ) : null}

      <div className="p-3 bg-gray-50 rounded border">
        Status: <b>{isLoggedIn ? 'Logged in' : 'Logged out'}</b>
      </div>

      {isLoggedIn ? (
        <>
          <div className="p-3 bg-gray-50 rounded border">
            User id: <code>{data.user!.id}</code>
          </div>
          <div className="text-sm">
            <a href="/logout" className="text-blue-600 hover:underline">
              Log out
            </a>
          </div>
        </>
      ) : (
        <div className="text-sm text-gray-600">
          Not logged in yet.{' '}
          <a href="/login" className="text-blue-600 hover:underline">
            Log in
          </a>
        </div>
      )}
    </main>
  )
}