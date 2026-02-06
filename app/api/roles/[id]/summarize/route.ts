import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { summarizeProfileInput } from '@/lib/openrouter'

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: roleId } = await context.params
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized', code: 'unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const profileInput = typeof body.profileInput === 'string' ? body.profileInput.trim() : ''
  if (!profileInput) {
    return NextResponse.json(
      { error: 'profileInput is required', code: 'missing_input' },
      { status: 400 }
    )
  }

  const { data: role } = await supabase
    .from('roles')
    .select('id')
    .eq('id', roleId)
    .eq('user_id', user.id)
    .single()

  if (!role) {
    return NextResponse.json(
      { error: 'Role not found', code: 'role_not_found' },
      { status: 404 }
    )
  }

  try {
    const proposed = await summarizeProfileInput(profileInput)
    return NextResponse.json({ proposed })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'LLM request failed'
    return NextResponse.json(
      { error: message, code: 'llm_error' },
      { status: 502 }
    )
  }
}
