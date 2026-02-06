'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export async function createRole(formData: FormData) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const name = (formData.get('name') as string)?.trim()
  const system_prompt = (formData.get('system_prompt') as string)?.trim() ?? ''
  if (!name) return { error: 'Name is required' }

  const { error } = await supabase
    .from('roles')
    .insert({ user_id: user.id, name, system_prompt })

  if (error) return { error: error.message }
  redirect('/roles')
}

export async function updateRole(id: string, formData: FormData) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const name = (formData.get('name') as string)?.trim()
  const system_prompt = (formData.get('system_prompt') as string)?.trim() ?? ''
  if (!name) return { error: 'Name is required' }

  const { error } = await supabase
    .from('roles')
    .update({ name, system_prompt })
    .eq('id', id)

  if (error) return { error: error.message }
  redirect('/roles')
}

export async function deleteRole(formData: FormData) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const id = formData.get('id') as string | null
  if (!id) redirect('/roles')

  const { error } = await supabase.from('roles').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/roles')
  redirect('/roles')
}

export async function saveConfirmedSummary(formData: FormData) {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const roleId = formData.get('id') as string | null
  const payload = formData.get('payload') as string | null
  if (!roleId || !payload) redirect(roleId ? `/roles/${roleId}` : '/roles')

  let parsed: unknown
  try {
    parsed = JSON.parse(payload) as unknown
  } catch {
    return { error: 'Invalid JSON' }
  }
  if (typeof parsed !== 'object' || parsed === null || !('profile_summary' in parsed)) {
    return { error: 'Invalid summary shape' }
  }

  const { error } = await supabase
    .from('roles')
    .update({ profile_summary_json: parsed })
    .eq('id', roleId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/roles')
  revalidatePath(`/roles/${roleId}`)
  redirect(`/roles/${roleId}`)
}
