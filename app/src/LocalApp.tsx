import { useState } from 'react'
import App from './App'
import { Login } from './CloudApp'
import { localIdeasStore } from './localData'
import { createLocalGoalsStore } from './goals/storage'
import { calendarDay, defaults, newActivity, newStep, type Board } from './goals/model'
import cafe from './cafe.jpg'

function dateIn(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return calendarDay(date)
}

async function demoBoard(): Promise<Board> {
  const friends = newActivity('goal', 'Cuidar mis amistades')
  friends.date = dateIn(180)
  friends.reason = 'Quiero cultivar amistades cercanas y recíprocas sin dejar de lado mis intereses.'
  friends.criterion = 'Hice espacio para mis amistades y para mí.'
  friends.stages = ['Elegir a quién cuidar', 'Hacer espacio', 'Revisar el equilibrio'].map((title, i) =>
    ({ id: crypto.randomUUID(), title, reviewDate: dateIn([-1, 90, 180][i]), reviewed: i === 0 }))
  friends.steps = ['Elegir dos amistades', 'Reservar una tarde para mí', 'Proponer una salida',
    'Compartir una ilusión', 'Revisar cómo me sentí'].map((title, i) => ({
      ...newStep(title), done: i < 2, stageId: friends.stages[Math.floor(i / 2)].id, date: i === 2 ? dateIn(1) : '',
    }))
  const baking = newActivity('goal', 'Hacer medialunas')
  baking.date = dateIn(3)
  baking.reason = 'Quiero compartir una merienda hecha por mí.'
  baking.criterion = 'Cuando las pruebe con mi familia.'
  baking.steps = ['Elegir la receta', 'Reservar un día', 'Comprar ingredientes',
    'Preparar las medialunas', 'Compartirlas'].map((title, i) => ({
      ...newStep(title), done: i < 3, date: i === 3 ? dateIn(2) : '',
    }))
  const task = { ...newActivity('task', 'Comprar una fuente'), date: calendarDay() }
  const example = {
    primaryId: friends.id, revision: 0, items: [friends, baking, task],
    preferences: { ...defaults, name: 'Pablo' },
    wishes: [{ id: crypto.randomUUID(), title: 'Visitar el mirador', done: false, activityId: null }],
  }
  const response = await fetch(cafe)
  if (response.ok) {
    const blob = await response.blob()
    friends.image = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  }
  return example
}

const goals = createLocalGoalsStore(await demoBoard())

export default function LocalApp() {
  const [open, setOpen] = useState(() => sessionStorage.getItem('my-brain:demo') === 'open')
  function connect(active: boolean) {
    if (active) sessionStorage.setItem('my-brain:demo', 'open')
    else sessionStorage.removeItem('my-brain:demo')
    setOpen(active)
  }
  if (!open) return <Login onDemo={() => connect(true)} />
  return <App store={localIdeasStore} goals={goals} onSignOut={() => connect(false)} />
}
