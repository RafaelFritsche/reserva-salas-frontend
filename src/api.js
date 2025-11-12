const API = import.meta.env.VITE_API_URL || 'http://localhost:5080'

export async function getSalas() {
  const r = await fetch(`${API}/api/salas`, { credentials: 'include' })
  return r.json()
}
export async function addSala(data) {
  const r = await fetch(`${API}/api/salas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ id: '00000000-0000-0000-0000-000000000000', ...data })
  })
  if (!r.ok) throw await r.json()
  return r.json()
}
export async function deleteSala(id) {
  await fetch(`${API}/api/salas/${id}`, { method: 'DELETE', credentials: 'include' })
}

export async function getReservas() {
  const r = await fetch(`${API}/api/reservas`, { credentials: 'include' })
  return r.json()
}

export async function addReserva(data) {
  const r = await fetch(`${API}/api/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ id: '00000000-0000-0000-0000-000000000000', ...data })
  })
  if (!r.ok) throw await r.json()
  return r.json()
}
export async function deleteReserva(id) {
  await fetch(`${API}/api/reservas/${id}`, { method: 'DELETE', credentials: 'include' })
}