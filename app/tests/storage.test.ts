import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createClient } from '@supabase/supabase-js'
import { generateRecoveryKey, importRecoveryKey, type Sealed } from '../src/encryption'
import { defaults, emptyBoard, GoalConflict, newActivity, newStep, type Board } from '../src/goals/model'
import { createCloudGoalsStore, createLocalGoalsStore, localGoalsStore } from '../src/goals/storage'

const owner = '10000000-0000-4000-8000-000000000001'

function example(): Board {
  const item = newActivity('goal', 'Cuidar mis amistades')
  const step = newStep('Proponer una salida')
  step.date = '2027-01-08'
  step.stories = [{ id: crypto.randomUUID(), photo: 'data:image/jpeg;base64,/9j/2Q==' }]
  item.steps = [step]
  return {
    revision: 0, items: [item], primaryId: item.id,
    preferences: { ...defaults, name: 'Persona de prueba' },
    wishes: [{ id: crypto.randomUUID(), title: 'Reunirnos', done: false, activityId: item.id }],
  }
}

test('IndexedDB inicia una vez, detecta dos ediciones simultáneas y conserva un tablero vacío', async () => {
  const initial = example()
  const tab = createLocalGoalsStore(initial)
  const secondTab = createLocalGoalsStore(example())
  assert.deepEqual(await tab.load(), initial)
  assert.deepEqual(await secondTab.load(), initial)

  const attempts = [initial, { ...initial, primaryId: null }]
  const results = await Promise.allSettled([tab.save(attempts[0]), secondTab.save(attempts[1])])
  const winner = results.findIndex((result) => result.status === 'fulfilled')
  assert.notEqual(winner, -1)
  const lost = results[1 - winner]
  assert.ok(lost.status === 'rejected' && lost.reason instanceof GoalConflict)
  const actual = await localGoalsStore.load()
  assert.deepEqual(actual, { ...attempts[winner], revision: 1 })
  assert.deepEqual(await tab.save(attempts[winner]), actual)

  const cleared = await tab.save({ ...emptyBoard(), revision: 1 })
  assert.deepEqual(await createLocalGoalsStore(example()).load(), cleared)
  assert.deepEqual(cleared, { ...emptyBoard(), revision: 2 })
})

type Row = { revision: number; sealed: Sealed }

// Keep Supabase's real request builder and replace only the PostgREST transport.
async function cloud() {
  const rows = new Map<string, Row>()
  const fault = { loseResponse: false, denyAccess: false }
  const transport: typeof fetch = async (input, options) => {
    const request = new Request(input, options)
    const url = new URL(request.url)
    assert.equal(url.pathname, '/rest/v1/encrypted_goals')
    if (fault.denyAccess) return Response.json({ code: '42501' }, { status: 403 })
    const body = request.method === 'GET' ? null : await request.json()
    const id = body?.owner_id ?? url.searchParams.get('owner_id')?.slice(3)
    assert.ok(id)
    const previous = rows.get(id)
    if (request.method === 'GET') return Response.json(previous ? [previous] : [])
    if (request.method === 'POST') {
      if (previous) return Response.json({ code: '23505' }, { status: 409 })
    } else {
      assert.equal(request.method, 'PATCH')
      if (!previous || url.searchParams.get('revision') !== 'eq.' + previous.revision) {
        return Response.json([])
      }
    }
    const { revision, sealed } = body
    rows.set(id, { revision, sealed })
    if (fault.loseResponse) return Response.json({ code: 'timeout' }, { status: 500 })
    return Response.json([{ revision }])
  }
  const client = createClient('https://example.invalid', 'sb_publishable_test', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: transport },
  })
  const key = await importRecoveryKey(generateRecoveryKey())
  const store = createCloudGoalsStore(client, owner, key)
  return { rows, fault, client, key, store }
}

test('La cuenta cifra fotos, pasos y fechas y vincula el contenido al usuario, clave y revisión', async () => {
  const { store, rows, key, client } = await cloud()
  assert.deepEqual(await store.load(), emptyBoard())
  const draft = example()
  const saved = await store.save(draft)
  const row = rows.get(owner)!
  assert.equal(saved.revision, 1)
  assert.equal(draft.revision, 0)
  assert.deepEqual(await store.load(), saved)
  assert.doesNotMatch(JSON.stringify(row), /amistades|Proponer|2027-01-08|data:image|Persona|Reunirnos/)
  const stranger = '20000000-0000-4000-8000-000000000002'
  rows.set(stranger, row)
  await assert.rejects(createCloudGoalsStore(client, stranger, key).load(), /cifrados/)
  const wrong = await importRecoveryKey(generateRecoveryKey())
  await assert.rejects(createCloudGoalsStore(client, owner, wrong).load(), /cifrados/)
  rows.set(owner, { ...row, revision: 2 })
  await assert.rejects(store.load(), /cifrados/)
})

test('Reintentar tras perder la respuesta no duplica altas ni cierres y rechaza cambios concurrentes', async () => {
  const { store, fault } = await cloud()
  const draft = example()
  fault.loseResponse = true
  await assert.rejects(store.save(draft), /guardar/)
  fault.loseResponse = false
  const saved = await store.save(draft)
  assert.equal(saved.revision, 1)
  await assert.rejects(store.save(example()), GoalConflict)

  const when = new Date().toISOString()
  const completed = { ...saved.items[0], completedAt: when, updatedAt: when }
  const next = { ...saved, items: [completed], primaryId: null }
  fault.loseResponse = true
  await assert.rejects(store.save(next), /guardar/)
  fault.loseResponse = false
  assert.deepEqual(await store.save(next), { ...next, revision: 2 })
  await assert.rejects(store.save({ ...saved, primaryId: null }), GoalConflict)
  assert.deepEqual(await store.load(), { ...next, revision: 2 })
})

test('La confirmación corresponde al contenido enviado aunque se siga editando el borrador', async () => {
  const { store } = await cloud()
  const draft = example()
  const pending = store.save(draft)
  draft.items[0].title = 'Edición posterior'
  const confirmed = await pending
  assert.equal(confirmed.items[0].title, 'Cuidar mis amistades')
  assert.deepEqual(confirmed, await store.load())
})

test('Una consulta rechazada nunca se presenta como una cuenta vacía', async () => {
  const { store, fault } = await cloud()
  fault.denyAccess = true
  await assert.rejects(store.load(), /consultar/)
  await assert.rejects(store.save(example()), /guardar/)
})
