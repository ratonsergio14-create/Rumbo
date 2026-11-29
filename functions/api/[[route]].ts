import { Hono } from 'hono'

type Env = { Bindings: { DB: D1Database } }
const app = new Hono<Env>().basePath('/api')
const uid = () => crypto.randomUUID()
const shortSlug = () => Math.random().toString(36).slice(2, 8)
const jsonArray = (value: unknown) => JSON.stringify(Array.isArray(value) ? value : [])
const parseBody = async (c: any) => { try { return await c.req.json() } catch { return {} } }

app.get('/guides', async c => {
  const { results } = await c.env.DB.prepare('SELECT * FROM trips WHERE is_curated = 1 ORDER BY title').all()
  return c.json(results || [])
})

app.post('/trips', async c => {
  const body = await parseBody(c)
  const id = uid()
  let title = String(body.title || 'Nuevo viaje').trim().slice(0, 100)
  let currency = String(body.currency || '€').slice(0, 8)
  let budget = Number(body.budget_target || 0)
  let days = Math.max(1, Math.min(30, Number(body.days_count || 1)))
  let category = String(body.category || 'Escapada')
  let participants: string[] = Array.isArray(body.participants) ? body.participants : []
  let stops: any[] = [], expenses: any[] = [], checklist: any[] = []
  if (body.sourceSlug) {
    const source = await c.env.DB.prepare('SELECT * FROM trips WHERE slug = ?').bind(body.sourceSlug).first<any>()
    if (!source) return c.json({ error: 'Guía no encontrada' }, 404)
    title = String(body.title || source.title)
    currency = String(body.currency || source.currency)
    budget = Number(body.budget_target ?? source.budget_target)
    days = Math.max(1, Math.min(30, Number(body.days_count || source.days_count)))
    category = source.category || category
    participants = JSON.parse(source.participants || '[]')
    stops = (await c.env.DB.prepare('SELECT * FROM stops WHERE trip_id = ? ORDER BY day_number, sort_order').bind(source.id).all()).results || []
    expenses = (await c.env.DB.prepare('SELECT * FROM expenses WHERE trip_id = ?').bind(source.id).all()).results || []
    checklist = (await c.env.DB.prepare('SELECT * FROM checklist_items WHERE trip_id = ?').bind(source.id).all()).results || []
  }
  let slug = shortSlug()
  for (let i=0; i<6; i++) {
    const exists = await c.env.DB.prepare('SELECT id FROM trips WHERE slug = ?').bind(slug).first()
    if (!exists) break
    slug = shortSlug()
  }
  await c.env.DB.prepare('INSERT INTO trips (id,slug,title,currency,budget_target,days_count,is_curated,category,participants) VALUES (?,?,?,?,?,?,0,?,?)').bind(id,slug,title,currency,budget,days,category,jsonArray(participants)).run()
  for (const s of stops) await c.env.DB.prepare('INSERT INTO stops (id,trip_id,day_number,sort_order,time_label,title,category,note,cost,paid_by,split_between,author_name,votes,visited,affiliate_type) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,?)').bind(uid(),id,s.day_number,s.sort_order,s.time_label,s.title,s.category,s.note,s.cost,s.paid_by,s.split_between || '[]',s.author_name,s.votes || 0,s.affiliate_type || null).run()
  for (const e of expenses) await c.env.DB.prepare('INSERT INTO expenses (id,trip_id,title,amount,paid_by,split_between,is_settlement) VALUES (?,?,?,?,?,?,0)').bind(uid(),id,e.title,e.amount,e.paid_by,e.split_between || '[]').run()
  for (const x of checklist) await c.env.DB.prepare('INSERT INTO checklist_items (id,trip_id,label,completed,author_name,is_essential,affiliate_url) VALUES (?,?,?,0,?,?,?)').bind(uid(),id,x.label,x.author_name,x.is_essential,x.affiliate_url).run()
  return c.json({ id, slug, title }, 201)
})

app.get('/trips/:slug', async c => {
  const trip = await c.env.DB.prepare('SELECT * FROM trips WHERE slug = ?').bind(c.req.param('slug')).first<any>()
  if (!trip) return c.json({ error: 'Viaje no encontrado' }, 404)
  const [stops, expenses, checklist] = await Promise.all([
    c.env.DB.prepare('SELECT * FROM stops WHERE trip_id = ? ORDER BY day_number, sort_order').bind(trip.id).all(),
    c.env.DB.prepare('SELECT * FROM expenses WHERE trip_id = ? ORDER BY created_at DESC').bind(trip.id).all(),
    c.env.DB.prepare('SELECT * FROM checklist_items WHERE trip_id = ? ORDER BY is_essential DESC').bind(trip.id).all(),
  ])
  const decode = (rows: any[]) => rows.map(row => ({ ...row, split_between: safeParse(row.split_between, [] ) }))
  return c.json({ ...trip, participants: safeParse(trip.participants, []), stops: decode(stops.results || []), expenses: decode(expenses.results || []), checklist: checklist.results || [] })
})
function safeParse(value: any, fallback: any) { try { return JSON.parse(value || 'null') ?? fallback } catch { return fallback } }

app.patch('/trips/:slug/participants', async c => {
  const trip = await c.env.DB.prepare('SELECT id,participants FROM trips WHERE slug = ?').bind(c.req.param('slug')).first<any>()
  if (!trip) return c.json({ error: 'Viaje no encontrado' }, 404)
  const body = await parseBody(c)
  const old: string[] = safeParse(trip.participants, [])
  let list: string[]
  if (Array.isArray(body.participants)) list = body.participants
  else if (body.name) list = [...old, String(body.name)]
  else return c.json({ error: 'Indica participants o name' }, 400)
  list = [...new Set(list.map((x:string) => String(x).trim()).filter(Boolean))].slice(0, 30)
  await c.env.DB.prepare('UPDATE trips SET participants = ? WHERE id = ?').bind(JSON.stringify(list),trip.id).run()
  return c.json({ participants: list })
})

app.post('/trips/:slug/stops', async c => {
  const trip = await app.fetch(new Request(new URL('/api/trips/'+c.req.param('slug'),c.req.url)), c.env)
  if (!trip.ok) return c.json({ error: 'Viaje no encontrado' }, 404)
  const t = await c.env.DB.prepare('SELECT id FROM trips WHERE slug = ?').bind(c.req.param('slug')).first<any>()
  const b = await parseBody(c)
  const result = await c.env.DB.prepare('INSERT INTO stops (id,trip_id,day_number,sort_order,time_label,title,category,note,cost,paid_by,split_between,author_name,affiliate_type) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(uid(),t.id,Number(b.day_number||0),Number(b.sort_order||0),b.time_label||'',String(b.title||'Nueva parada'),b.category||'Plan',b.note||'',Number(b.cost||0),b.paid_by||null,jsonArray(b.split_between),b.author_name||null,b.affiliate_type||null).run()
  return c.json({ id: result.meta?.last_row_id }, 201)
})

app.patch('/stops/:id', async c => {
  const b = await parseBody(c)
  const allowed = ['day_number','sort_order','time_label','title','category','note','cost','paid_by','split_between','author_name','votes','visited','affiliate_type']
  const sets: string[] = [], vals: any[] = []
  for (const key of allowed) if (key in b) { sets.push(key+' = ?'); vals.push(key === 'split_between' ? jsonArray(b[key]) : b[key]) }
  if (!sets.length) return c.json({ ok: true })
  vals.push(c.req.param('id'))
  const r = await c.env.DB.prepare('UPDATE stops SET '+sets.join(',')+' WHERE id = ?').bind(...vals).run()
  return c.json({ ok: true, changed: r.meta?.changes || 0 })
})

app.post('/trips/:slug/expenses', async c => {
  const t = await c.env.DB.prepare('SELECT id FROM trips WHERE slug = ?').bind(c.req.param('slug')).first<any>()
  if (!t) return c.json({ error: 'Viaje no encontrado' }, 404)
  const b = await parseBody(c)
  const id = uid()
  await c.env.DB.prepare('INSERT INTO expenses (id,trip_id,title,amount,paid_by,split_between,is_settlement) VALUES (?,?,?,?,?,?,?)').bind(id,t.id,String(b.title||'Gasto'),Number(b.amount||0),String(b.paid_by||''),jsonArray(b.split_between),b.is_settlement?1:0).run()
  return c.json({ id },201)
})
app.delete('/expenses/:id', async c => {
  await c.env.DB.prepare('DELETE FROM expenses WHERE id = ?').bind(c.req.param('id')).run()
  return c.json({ ok: true })
})
app.post('/trips/:slug/checklist', async c => {
  const t = await c.env.DB.prepare('SELECT id FROM trips WHERE slug = ?').bind(c.req.param('slug')).first<any>()
  if (!t) return c.json({ error: 'Viaje no encontrado' },404)
  const b = await parseBody(c), id = uid()
  await c.env.DB.prepare('INSERT INTO checklist_items (id,trip_id,label,author_name,is_essential,affiliate_url) VALUES (?,?,?,?,?,?)').bind(id,t.id,String(b.label||'Preparativo'),b.author_name||null,b.is_essential?1:0,b.affiliate_url||null).run()
  return c.json({ id },201)
})
app.patch('/checklist/:id', async c => {
  const b = await parseBody(c)
  if ('completed' in b) await c.env.DB.prepare('UPDATE checklist_items SET completed = ? WHERE id = ?').bind(b.completed?1:0,c.req.param('id')).run()
  if ('label' in b) await c.env.DB.prepare('UPDATE checklist_items SET label = ? WHERE id = ?').bind(b.label,c.req.param('id')).run()
  return c.json({ ok:true })
})

app.notFound(c => c.json({ error: 'Endpoint no encontrado' },404))
app.onError((err,c) => { console.error(err); return c.json({ error: 'Error interno del servidor' },500) })
export const onRequest = (context: any) => app.fetch(context.request, context.env)
