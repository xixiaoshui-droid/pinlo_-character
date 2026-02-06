import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { updateRole, deleteRole } from '../actions'
import { ProfileSummarySection } from './ProfileSummarySection'
import type { ProfileSummaryJson } from '@/lib/types/role-summary'

export default async function RolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: role, error } = await supabase
    .from('roles')
    .select('id, name, system_prompt, profile_summary_json')
    .eq('id', id)
    .single()

  if (error || !role) notFound()

  const savedSummary =
    role.profile_summary_json != null &&
    typeof role.profile_summary_json === 'object' &&
    'profile_summary' in role.profile_summary_json
      ? (role.profile_summary_json as ProfileSummaryJson)
      : null

  return (
    <main className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/roles" className="text-sm text-blue-600 hover:underline">
          ← Roles
        </Link>
      </div>

      <h1 className="text-xl font-semibold">Edit role</h1>

      <ProfileSummarySection roleId={id} savedSummary={savedSummary} />

      <form action={updateRole.bind(null, id)} className="space-y-3 p-4 bg-gray-50 rounded-lg border">
        <div>
          <label htmlFor="name" className="block text-sm text-gray-600 mb-1">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            defaultValue={role.name}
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
            rows={5}
            defaultValue={role.system_prompt ?? ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Save
        </button>
      </form>

      <form action={deleteRole} className="mt-4">
        <input type="hidden" name="id" value={role.id} />
        <button
          type="submit"
          className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
        >
          Delete
        </button>
      </form>
    </main>
  )
}
