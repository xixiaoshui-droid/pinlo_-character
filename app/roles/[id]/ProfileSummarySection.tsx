'use client'

import { useState } from 'react'
import { saveConfirmedSummary } from '../actions'
import type { ProfileSummaryJson } from '@/lib/types/role-summary'

type Props = {
  roleId: string
  savedSummary: ProfileSummaryJson | null
}

export function ProfileSummarySection({ roleId, savedSummary }: Props) {
  const [profileInput, setProfileInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [proposed, setProposed] = useState<ProfileSummaryJson | null>(null)

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setProposed(null)
    const input = profileInput.trim()
    if (!input) {
      setError('Please enter some profile/context.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/roles/${roleId}/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileInput: input }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Request failed')
        return
      }
      setProposed(data.proposed)
    } catch {
      setError('Request failed')
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    if (!proposed) return
    void navigator.clipboard.writeText(JSON.stringify(proposed, null, 2))
  }

  function handleDismiss() {
    setProposed(null)
    setError(null)
  }

  return (
    <section className="space-y-4 p-4 bg-gray-50 rounded-lg border">
      <p className="text-sm text-gray-600">
        Not a companion chatbot or reply copilot. Only the summary you confirm is saved.
      </p>

      <form onSubmit={handleGenerate} className="space-y-2">
        <label htmlFor="profileInput" className="block text-sm font-medium text-gray-700">
          Profile / context
        </label>
        <textarea
          id="profileInput"
          value={profileInput}
          onChange={(e) => setProfileInput(e.target.value)}
          placeholder="Describe the person or context for a structured summary..."
          rows={4}
          disabled={loading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {loading ? 'Generating…' : 'Generate summary'}
        </button>
      </form>

      {error && (
        <div role="alert" className="p-3 bg-red-50 text-red-800 rounded border border-red-200 text-sm">
          {error}
        </div>
      )}

      {proposed && (
        <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 space-y-3">
          <h3 className="text-sm font-medium text-amber-900">Proposed summary (not saved)</h3>
          <div className="text-sm text-gray-800 space-y-2">
            <p><strong>Summary:</strong> {proposed.profile_summary}</p>
            {proposed.tags?.length ? (
              <p><strong>Tags:</strong> {proposed.tags.join(', ')}</p>
            ) : null}
            {proposed.style_dna ? <p><strong>Style:</strong> {proposed.style_dna}</p> : null}
            {proposed.boundaries ? <p><strong>Boundaries:</strong> {proposed.boundaries}</p> : null}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-100"
            >
              Copy
            </button>
            <form action={saveConfirmedSummary} className="inline">
              <input type="hidden" name="id" value={roleId} />
              <input type="hidden" name="payload" value={JSON.stringify(proposed)} />
              <button
                type="submit"
                className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Confirm & save
              </button>
            </form>
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {savedSummary && (
        <div className="p-4 bg-green-50 rounded-lg border border-green-200 space-y-2">
          <h3 className="text-sm font-medium text-green-900">Saved summary</h3>
          <div className="text-sm text-gray-800 space-y-2">
            <p><strong>Summary:</strong> {savedSummary.profile_summary}</p>
            {savedSummary.tags?.length ? (
              <p><strong>Tags:</strong> {savedSummary.tags.join(', ')}</p>
            ) : null}
            {savedSummary.style_dna ? <p><strong>Style:</strong> {savedSummary.style_dna}</p> : null}
            {savedSummary.boundaries ? <p><strong>Boundaries:</strong> {savedSummary.boundaries}</p> : null}
          </div>
        </div>
      )}
    </section>
  )
}
