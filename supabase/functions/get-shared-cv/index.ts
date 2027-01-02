// @ts-nocheck
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Cache-Control': 'no-store',
}

const notFound = () => new Response(JSON.stringify({ ok: false, error: 'not_found' }), {
  status: 404,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
})

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return notFound()
  }

  let input
  try {
    input = await req.json()
  } catch {
    return notFound()
  }

  const token = typeof input?.token === 'string' ? input.token : ''
  if (!/^[0-9a-fA-F]{64}$/.test(token)) return notFound()

  const db = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  )

  const shareResult = await db
    .from('cv_shares')
    .select('user_id,cv_id,enabled,show_email,show_phone')
    .eq('token', token)
    .maybeSingle()

  if (shareResult.error || !shareResult.data?.enabled) return notFound()

  const ownerId = shareResult.data.user_id
  const entitlementResult = await db
    .from('entitlements')
    .select('id')
    .eq('user_id', ownerId)
    .gt('expires_at', new Date().toISOString())
    .limit(1)

  if (entitlementResult.error || !entitlementResult.data?.length) return notFound()

  const [cvResult, profileResult, itemsResult] = await Promise.all([
    db.from('cvs').select('region_id,template_id,content').eq('id', shareResult.data.cv_id).eq('user_id', ownerId).maybeSingle(),
    db.from('profiles').select('display_name,summary,defaults').eq('id', ownerId).maybeSingle(),
    db.from('profile_items').select('id,section,data,sort_order').eq('user_id', ownerId).order('sort_order'),
  ])

  if (cvResult.error || profileResult.error || itemsResult.error) return notFound()
  if (!cvResult.data || !profileResult.data) return notFound()

  const content = cvResult.data.content && typeof cvResult.data.content === 'object'
    ? cvResult.data.content
    : {}
  const hidden = content.hidden && typeof content.hidden === 'object' ? content.hidden : {}
  const hiddenExperience = new Set(Array.isArray(hidden.experience) ? hidden.experience : [])
  const hiddenEducation = new Set(Array.isArray(hidden.education) ? hidden.education : [])
  const hiddenProjects = new Set(Array.isArray(hidden.projects) ? hidden.projects : [])
  const hiddenSkills = new Set(Array.isArray(hidden.skills) ? hidden.skills : [])

  const summaryOverride = typeof content.summary === 'string' && content.summary.trim()
    ? content.summary
    : (profileResult.data.summary || '')

  const sections = {
    experience: [],
    education: [],
    skills: { frontend: [], backend: [], mobile: [], other: [] },
    projects: [],
    more: { certifications: [], awards: [], languages: [], publications: [], grants: [] },
  }

  for (const row of itemsResult.data || []) {
    const data = row.data && typeof row.data === 'object' ? row.data : {}
    if (row.section === 'experience' && !hiddenExperience.has(row.id)) {
      sections.experience.push({
        title: data.title || '',
        company: data.company || '',
        start: data.start || '',
        end: data.end || '',
        result: data.result || '',
      })
    } else if (row.section === 'education' && !hiddenEducation.has(row.id)) {
      sections.education.push({
        degree: data.degree || '',
        school: data.school || '',
        field: data.field || '',
        classification: data.classification || '',
        gpa: data.gpa || '',
        startYear: data.startYear || '',
        endYear: data.endYear || '',
      })
    } else if (row.section === 'projects' && !hiddenProjects.has(row.id)) {
      const projectLink = typeof data.link === 'string' &&
        (/^https?:\/\//i.test(data.link))
        ? data.link
        : ''
      sections.projects.push({
        title: data.title || '',
        stack: data.stack || '',
        link: projectLink,
        result: data.result || '',
      })
    } else if (row.section === 'skills') {
      const group = data.group
      const skill = data.skill || data.name || ''
      if (group in sections.skills && skill && !hiddenSkills.has(skill)) {
        sections.skills[group].push(skill)
      }
    } else if (row.section === 'certifications') {
      const value = data.value || data.text || ''
      if (value) sections.more.certifications.push(value)
    } else if (row.section === 'awards') {
      const value = data.value || data.text || ''
      if (value) sections.more.awards.push(value)
    } else if (row.section === 'languages') {
      const value = data.value || data.text || ''
      if (value) sections.more.languages.push(value)
    } else if (row.section === 'publications') {
      const value = data.value || data.text || ''
      if (value) {
        if (data.kind === 'grant') sections.more.grants.push(value)
        else sections.more.publications.push(value)
      }
    }
  }

  const result = {
    name: profileResult.data.display_name || '',
    summary: summaryOverride,
    sections,
    region: cvResult.data.region_id,
    template: cvResult.data.template_id,
  }

  if (shareResult.data.show_email) {
    const authResult = await db.auth.admin.getUserById(ownerId)
    if (!authResult.error && authResult.data?.user?.email) {
      result.email = authResult.data.user.email
    }
  }
  if (shareResult.data.show_phone) {
    const defaults = profileResult.data.defaults && typeof profileResult.data.defaults === 'object'
      ? profileResult.data.defaults
      : {}
    if (typeof defaults.phone === 'string' && defaults.phone) result.phone = defaults.phone
  }

  return new Response(JSON.stringify({ ok: true, data: result }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
})
