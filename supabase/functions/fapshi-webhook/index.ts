// @ts-nocheck
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const BASE = Deno.env.get('FAPSHI_BASE_URL') || 'https://sandbox.fapshi.com'

const fapshi = (path, init = {}) =>
  fetch(`${BASE}${path}`, {
    ...init,
    signal: AbortSignal.timeout(20000),
    headers: {
      'Content-Type': 'application/json',
      apiuser: Deno.env.get('FAPSHI_API_USER') ?? '',
      apikey: Deno.env.get('FAPSHI_API_KEY') ?? '',
    },
  })

const admin = () =>
  createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')

const STATUS = { SUCCESSFUL: 'success', FAILED: 'failed', EXPIRED: 'expired' }

// Asks Fapshi for the truth, then records it. Never trusts the caller's word.
async function refresh(db, payment) {
  const res = await fapshi(`/payment-status/${encodeURIComponent(payment.provider_trans_id)}`)
  if (!res.ok) throw new Error('status_failed')
  const tx = await res.json()
  if (tx.externalId !== payment.reference) throw new Error('mismatch')
  const next = STATUS[tx.status]
  if (!next) return 'pending'
  if (next === 'success' && !(Number(tx.amount) >= payment.amount_xaf)) throw new Error('mismatch')
  const { data, error } = await db.rpc('apply_payment_status', {
    p_payment_id: payment.id,
    p_status: next,
  })
  if (error) throw new Error('apply_failed')
  return data
}

const digest = async (s) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))

async function secretMatches(given) {
  const expected = Deno.env.get('FAPSHI_WEBHOOK_SECRET')
  if (!expected || !given) return false
  const [a, b] = await Promise.all([digest(given), digest(expected)])
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]), 0) === 0
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  if (!(await secretMatches(req.headers.get('x-wh-secret')))) {
    return new Response('Unauthorized', { status: 401 })
  }

  try {
    const { transId, externalId } = await req.json()
    if (!transId) return new Response('ok')
    const db = admin()
    let { data: payment } = await db
      .from('payments').select('*').eq('provider_trans_id', String(transId)).maybeSingle()
    // The transId may never have been saved if the first request timed out
    if (!payment && externalId) {
      ;({ data: payment } = await db
        .from('payments').select('*').eq('reference', String(externalId)).maybeSingle())
      if (payment && !payment.provider_trans_id) {
        payment.provider_trans_id = String(transId)
        await db.from('payments').update({ provider_trans_id: payment.provider_trans_id }).eq('id', payment.id)
      }
    }
    if (payment) await refresh(db, payment)
    return new Response('ok')
  } catch {
    console.error('webhook_failed') // no payload in logs: it holds payer details
    return new Response('error', { status: 500 })
  }
})
