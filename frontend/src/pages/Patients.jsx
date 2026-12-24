import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

const emptyForm = { user: '', age: '', blood_group: '', address: '' }

export default function Patients() {
  const [patients, setPatients] = useState([])
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  async function loadData() {
    const patientRes = await api.get('/patients/')
    const userRes = await api.get('/auth/patient-users/')
    setPatients(patientRes.data)
    setUsers(userRes.data)
  }

  useEffect(() => {
    Promise.all([
      api.get('/patients/'),
      api.get('/auth/patient-users/'),
    ])
      .then(([patientRes, userRes]) => {
        setPatients(patientRes.data)
        setUsers(userRes.data)
      })
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/patients/', form)
      setForm(emptyForm)
      loadData()
    } catch (err) {
      setError(JSON.stringify(err.response?.data))
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <Link to="/" className="text-teal-700 underline">← Dashboard</Link>
      <h1 className="my-4 text-2xl font-bold text-teal-700">Patient List</h1>

      <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
        <select name="user" value={form.user} onChange={handleChange} className="rounded border bg-white p-2" required>
          <option value="">User remove</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
        </select>
        <input name="age" type="number" min="0" placeholder="Age" value={form.age} onChange={handleChange} className="rounded border bg-white p-2" required />
        <input name="blood_group" placeholder="Blood Group" maxLength="3" value={form.blood_group} onChange={handleChange} className="rounded border bg-white p-2" />
        <input name="address" placeholder="Address" value={form.address} onChange={handleChange} className="rounded border bg-white p-2" />
        <button className="rounded bg-teal-700 px-4 text-white">Add</button>
      </form>

      {error && <p className="mb-3 text-red-600">{error}</p>}

      {patients.map((p) => (
        <div key={p.id} className="mb-2 rounded bg-white p-3 shadow">
          <b>{p.username}</b> | age: {p.age} | Blood: {p.blood_group} | {p.address}
        </div>
      ))}
    </div>
  )
}