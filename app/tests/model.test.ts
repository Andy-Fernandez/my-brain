import assert from 'node:assert/strict'
import test from 'node:test'
import {
  emptyBoard, formatDate, GoalConflict, newActivity, newStep, nextAction, progress, putActivity, validateBoard,
} from '../src/goals/model'

test('El principal es único y cerrar el secundario no cambia el progreso ni crea duplicados', () => {
  const goal = newActivity('goal', 'Cuidar amistades')
  goal.steps = [{ ...newStep('Proponer una salida'), done: true }, newStep('Salir')]
  const second = newActivity('goal', 'Preparar la merienda')
  const first = putActivity(emptyBoard(), goal, true)
  const board = putActivity(first, second, true)
  assert.equal(board.primaryId, second.id)
  const switched = putActivity(board, goal, true)
  const done = { ...second, completedAt: new Date().toISOString() }
  const retried = putActivity(putActivity(switched, done), done)
  assert.equal(retried.primaryId, goal.id)
  assert.equal(retried.items.length, 2)
  assert.equal(retried.items.filter(i => i.completedAt).length, 1)
  assert.equal(progress(retried.items.find(i => i.id === goal.id)!).text, '1 de 2 pasos')
  assert.equal(putActivity(retried, { ...goal, completedAt: done.completedAt }).primaryId, null)
  assert.doesNotThrow(() => validateBoard(retried))
})

test('La fecha del paso tiene prioridad y la revisión pendiente sirve como alternativa', () => {
  const activity = newActivity('goal', 'Viajar')
  activity.stages = ['2027-02-15', '2027-02-19', '2027-02-16'].map((reviewDate, i) => ({
    id: crypto.randomUUID(), title: 'Etapa ' + i, reviewDate, reviewed: i === 0,
  }))
  assert.equal(nextAction(activity).title, 'Etapa 2')
  activity.steps = [newStep('Elegir destino')]
  assert.equal(nextAction(activity).date, 'Revisión · ' + formatDate('2027-02-16'))
  activity.steps[0].date = '2027-02-12'
  assert.equal(nextAction(activity).date, formatDate('2027-02-12'))
  activity.steps[0].done = true
  assert.equal(nextAction(activity).label, 'Próxima revisión')
})

test('Un deseo se vincula una sola vez y su marca permanece independiente', () => {
  const wish = { id: crypto.randomUUID(), title: 'Salir', done: false, activityId: null }
  const first = { ...emptyBoard(), wishes: [wish] }
  const task = newActivity('task', wish.title)
  const board = putActivity(first, task, true, wish.id)
  assert.equal(board.primaryId, null)
  assert.equal(board.wishes?.[0].activityId, task.id)
  assert.equal(board.wishes?.[0].done, false)
  assert.throws(() => putActivity(board, newActivity('goal', wish.title), false, wish.id), GoalConflict)
})

test('El módulo rechaza enlaces rotos, fechas inválidas, fotos externas y pasos duplicados', () => {
  const step = newStep('Revisar')
  const item = newActivity('task', 'Pendiente')
  const board = putActivity(emptyBoard(), item)
  assert.throws(() => validateBoard({ ...board, primaryId: item.id }))
  for (const fields of [
    { date: '2027-02-29' }, { steps: [step, step] }, { steps: [{ ...step, stageId: 'missing' }] },
    { image: 'https://example.invalid/a.jpg' }, { completedAt: 'ayer' },
  ]) {
    assert.throws(() => validateBoard({ ...board, items: [{ ...item, ...fields }] }))
  }
})
