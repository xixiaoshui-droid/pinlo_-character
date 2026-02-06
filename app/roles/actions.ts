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
