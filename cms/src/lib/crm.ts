/**
 * Adds people to the AAMA CRM (Frappe CRM on admin.aama.lk) as leads.
 *
 * Needs these on the Roar app (Settings → Environment):
 *   FRAPPE_URL         https://admin.aama.lk
 *   FRAPPE_API_KEY     API key of the CRM user the website acts as
 *   FRAPPE_API_SECRET  its API secret: a secret, set it only in the Roar console
 *   FRAPPE_LEAD_OWNER  optional: the CRM user new leads are given to (else the CRM's own rules decide)
 * Until they are set, nothing is sent and the CMS keeps its own copy only.
 */

type Lead = {
  name: string
  phone?: string | null
  email?: string | null
  business?: string | null
  source: string
  note: { title: string; content: string }
}

export type CrmResult = { lead: string; existing: boolean }

const TIMEOUT = 8_000

export const crmConfigured = () =>
  Boolean(process.env.FRAPPE_URL && process.env.FRAPPE_API_KEY && process.env.FRAPPE_API_SECRET)

async function call(path: string, init: RequestInit = {}) {
  const base = String(process.env.FRAPPE_URL).replace(/\/$/, '')
  const res = await fetch(base + path, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `token ${process.env.FRAPPE_API_KEY}:${process.env.FRAPPE_API_SECRET}`,
    },
    signal: AbortSignal.timeout(TIMEOUT),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = body?.exception || body?.message || body?._server_messages || res.statusText
    throw new Error(`CRM ${init.method || 'GET'} ${path.split('?')[0]}: ${res.status} ${String(msg).slice(0, 300)}`)
  }
  return body?.data
}

const resource = (doctype: string) => `/api/resource/${encodeURIComponent(doctype)}`

/** Finds an open lead with the same email or mobile number, so a repeat download does not make a duplicate. */
async function findLead(phone?: string | null, email?: string | null): Promise<string | null> {
  for (const [field, value] of [
    ['email', email],
    ['mobile_no', phone],
  ] as const) {
    if (!value) continue
    const q = new URLSearchParams({
      filters: JSON.stringify([[field, '=', value], ['converted', '=', 0]]),
      fields: JSON.stringify(['name']),
      limit_page_length: '1',
    })
    const rows = await call(`${resource('CRM Lead')}?${q}`)
    if (rows?.[0]?.name) return rows[0].name
  }
  return null
}

/** Creates the lead (or finds the existing one) and adds a note saying what they did. */
export async function pushLead(l: Lead): Promise<CrmResult> {
  const [first, ...rest] = l.name.trim().split(/\s+/)
  let lead = await findLead(l.phone, l.email)
  const existing = Boolean(lead)
  if (!lead) {
    const doc = await call(resource('CRM Lead'), {
      method: 'POST',
      body: JSON.stringify({
        first_name: first,
        last_name: rest.join(' ') || undefined,
        email: l.email || undefined,
        mobile_no: l.phone || undefined,
        organization: l.business || undefined,
        source: l.source,
        status: 'New',
        lead_owner: process.env.FRAPPE_LEAD_OWNER || undefined,
      }),
    })
    lead = doc.name as string
  }
  await call(resource('FCRM Note'), {
    method: 'POST',
    body: JSON.stringify({
      title: l.note.title,
      content: l.note.content,
      reference_doctype: 'CRM Lead',
      reference_docname: lead,
    }),
  })
  return { lead: lead!, existing }
}
