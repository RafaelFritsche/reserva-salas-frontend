import React, { useEffect, useState } from 'react'
import { getSalas, addSala, deleteSala, getReservas, addReserva, deleteReserva } from '../api.js'

function fmt(dt) {
  return new Date(dt).toLocaleString()
}

function isValidDateRange(i, f) {
  if (!i || !f) return false
  const di = new Date(i)
  const df = new Date(f)
  return di < df
}

export default function App() {
  const [salas, setSalas] = useState([])
  const [reservas, setReservas] = useState([])
  const [err, setErr] = useState('')

  async function refresh() {
    setSalas(await getSalas())
    setReservas(await getReservas())
  }
  useEffect(() => { refresh() }, [])

  // Forms state
  const [nome, setNome] = useState('Sala A')
  const [cap, setCap] = useState(8)

  const [salaId, setSalaId] = useState('') // obrigar o usuário a escolher
  const [titulo, setTitulo] = useState('Reunião')
  const [inicio, setInicio] = useState(() => new Date().toISOString().slice(0,16))
  const [fim, setFim] = useState(() => new Date(Date.now()+60*60*1000).toISOString().slice(0,16))

  const reservaInvalida = !salaId || !titulo.trim() || !isValidDateRange(inicio, fim)

  async function onAddSala(e){
    e.preventDefault()
    setErr('')
    const nomeOk = nome.trim()
    const capOk = Number(cap) > 0
    if (!nomeOk) return setErr('Informe o nome da sala.')
    if (!capOk) return setErr('Capacidade deve ser maior que zero.')
    try {
      await addSala({ nome: nomeOk, capacidade: Number(cap) })
      setNome('')
      setCap(1)
      await refresh()
    } catch (e) {
      setErr(e.erro || 'Falha ao salvar sala')
    }
  }

  async function onAddReserva(e){
    e.preventDefault()
    setErr('')
    if (!salaId) return setErr('Selecione uma sala.')
    if (!titulo.trim()) return setErr('Informe um título.')
    if (!isValidDateRange(inicio, fim)) return setErr('A data/hora de fim deve ser depois do início.')
    try {
      await addReserva({ salaId, titulo: titulo.trim(), inicio, fim })
      await refresh()
    } catch (e) {
      setErr(e.erro || 'Falha ao salvar reserva')
    }
  }

  return (
    <div className="container">
      <h1>Reserva de Salas</h1>
      {err && <div className="err">⚠ {err}</div>}

      <div className="grid" style={{marginTop:16}}>
        <div className="card">
          <h3>Salas</h3>
          <form onSubmit={onAddSala}>
            <label>Nome</label>
            <input value={nome} onChange={e=>setNome(e.target.value)} required />
            <label>Capacidade</label>
            <input type="number" min="1" value={cap} onChange={e=>setCap(e.target.value)} required />
            <button type="submit">Adicionar sala</button>
          </form>

          <table className="table" style={{marginTop:12}}>
            <thead>
              <tr><th>Nome</th><th>Capacidade</th><th style={{width:80}}></th></tr>
            </thead>
            <tbody>
              {salas.map(s => (
                <tr key={s.id}>
                  <td>{s.nome}</td>
                  <td>{s.capacidade}</td>
                  <td><button onClick={()=>deleteSala(s.id).then(refresh)}>Excluir</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Nova reserva</h3>
          <form onSubmit={onAddReserva}>
            <label>Sala</label>
            <select value={salaId} onChange={e=>setSalaId(e.target.value)} required>
              <option value="" disabled>Selecione...</option>
              {salas.map(s=> <option key={s.id} value={s.id}>{s.nome}</option>)}
            </select>
            {!salaId && <div className="err small">Selecione uma sala.</div>}

            <label>Título</label>
            <input value={titulo} onChange={e=>setTitulo(e.target.value)} required />
            {!titulo.trim() && <div className="err small">Informe um título.</div>}

            <div className="row">
              <div style={{flex:1}}>
                <label>Início</label>
                <input type="datetime-local" value={inicio} onChange={e=>setInicio(e.target.value)} required />
              </div>
              <div style={{flex:1}}>
                <label>Fim</label>
                <input type="datetime-local" value={fim} onChange={e=>setFim(e.target.value)} required />
              </div>
            </div>
            {!isValidDateRange(inicio, fim) && (
              <div className="err small">A data/hora de fim deve ser depois do início.</div>
            )}

            <button type="submit" disabled={reservaInvalida}>Reservar</button>
          </form>

          <h3 style={{marginTop:16}}>Reservas</h3>
          <table className="table">
            <thead>
              <tr><th>Título</th><th>Sala</th><th>Início</th><th>Fim</th><th style={{width:80}}></th></tr>
            </thead>
            <tbody>
              {reservas.map(r => {
                const sala = salas.find(s => s.id === r.salaId)
                return (
                  <tr key={r.id}>
                    <td>{r.titulo}</td>
                    <td>{sala ? sala.nome : r.salaId}</td>
                    <td>{fmt(r.inicio)}</td>
                    <td>{fmt(r.fim)}</td>
                    <td><button onClick={()=>deleteReserva(r.id).then(refresh)}>Excluir</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
