import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

const emptyForm = { user: '', specialization: '', fee: '' }

export default function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  async function loadData() {
    try {
      const doctorRes = await api.get('/doctors/')
      const userRes = await api.get('/auth/doctor-users/')
      setDoctors(doctorRes.data)
      setUsers(userRes.data)
    } catch {
      setError('try to log in')
    }
  }

  useEffect(() => {
    Promise.all([
      api.get('/doctors/'),
      api.get('/auth/doctor-users/'),
    ])
      .then(([doctorRes, userRes]) => {
        setDoctors(doctorRes.data)
        setUsers(userRes.data)
      })
      .catch(() => setError('try to log in'))
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/doctors/', form)
      setForm(emptyForm)
      loadData()
    } catch (err) {
      setError(JSON.stringify(err.response?.data))
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('can remove?')) return
    setError('')
    try {
      await api.delete(`/doctors/${id}/`)
      loadData()
    } catch (err) {
      setError(err.response?.data?.error || 'cannot remove')
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <Link to="/" className="text-teal-700 underline">← Dashboard</Link>
      <h1 className="my-4 text-2xl font-bold text-teal-700">Doctor List</h1>

      <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
        <select name="user" value={form.user} onChange={handleChange}
          className="rounded border bg-white p-2" required>
          <option value="">User remove</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.username}</option>
          ))}
        </select>
        <input name="specialization" value={form.specialization}
          onChange={handleChange} placeholder="Specialization"
          className="rounded border bg-white p-2" required />
        <input name="fee" type="number" min="0" value={form.fee}
          onChange={handleChange} placeholder="Fee"
          className="rounded border bg-white p-2" required />
        <button className="rounded bg-teal-700 px-4 text-white">Add</button>
      </form>

      {error && <p className="mb-3 text-red-600">{error}</p>}

      <div className="grid gap-3 md:grid-cols-3">
        {doctors.map((d) => (
          <div key={d.id} className="rounded-xl bg-white p-4 shadow">
            <h2 className="font-bold">Dr. {d.name || d.username}</h2>
            <p>{d.specialization}</p>
            <p>Fee: ৳{d.fee}</p>
            <button onClick={() => handleDelete(d.id)}
              className="mt-2 text-red-600">Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}