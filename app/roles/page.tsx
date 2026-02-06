import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { createRole } from './actions'

export default async function RolesPage() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: roles } = await supabase
    .from('roles')
    .select('id, name, created_at')
    .order('created_at', { ascending: false })

  return (
    <main className="p-6 max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Roles</h1>
        <Link href="/test-supabase" className="text-sm text-blue-600 hover:underline">
          Account
        </Link>
      </div>

      <section>
        <h2 className="text-sm font-medium text-gray-700 mb-2">Create role</h2>
        <form action={createRole} className="space-y-3 p-4 bg-gray-50 rounded-lg border">
          <div>
            <label htmlFor="name" className="block text-sm text-gray-600 mb-1">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="e.g. Assistant"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="system_prompt" className="block text-sm text-gray-600 mb-1">
              System prompt
            </label>
            <textarea
              id="system_prompt"
              name="system_prompt"
              rows={3}
              placeholder="Optional instructions for this role..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Create role
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-sm font-medium text-gray-700 mb-2">Your roles</h2>
        {!roles?.length ? (
          <p className="text-sm text-gray-500 p-4 bg-gray-50 rounded-lg border">
            No roles yet. Create one above.
          </p>
        ) : (
          <ul className="space-y-2">
            {roles.map((role) => (
              <li key={role.id}>
                <Link
                  href={`/roles/${role.id}`}
                  className="block p-3 bg-gray-50 rounded-lg border hover:bg-gray-100"
                >
                  <span className="font-medium">{role.name}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    {new Date(role.created_at).toLocaleDateString()}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
