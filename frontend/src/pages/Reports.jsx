import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

const emptyForm = { appointment: '', title: '', details: '', report_date: '' }

export default function Reports() {
  const [reports, setReports] = useState([])
  const [appointments, setAppointments] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  async function loadData() {
    const r = await api.get('/reports/')
    const a = await api.get('/appointments/')
    setReports(r.data)
    setAppointments(a.data)
  }

  useEffect(() => {
    Promise.all([
      api.get('/reports/'),
      api.get('/appointments/'),
    ])
      .then(([reportsRes, appointmentsRes]) => {
        setReports(reportsRes.data)
        setAppointments(appointmentsRes.data)
      })
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/reports/', form)
      setForm(emptyForm)
      loadData()
    } catch (err) {
      setError(JSON.stringify(err.response?.data))
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <Link to="/" className="text-teal-700 underline">← Dashboard</Link>
      <h1 className="my-4 text-2xl font-bold text-teal-700">Reports</h1>

      <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
        <select name="appointment" value={form.appointment} onChange={handleChange} className="rounded border bg-white p-2" required>
          <option value="">Appointment</option>
          {appointments.map((a) => (
            <option key={a.id} value={a.id}>{a.patient_name} ({a.date})</option>
          ))}
        </select>
        <input name="title" placeholder="Report title" value={form.title} onChange={handleChange} className="rounded border bg-white p-2" required />
        <input name="details" placeholder="Details" value={form.details} onChange={handleChange} className="rounded border bg-white p-2" />
        <input name="report_date" type="date" value={form.report_date} onChange={handleChange} className="rounded border bg-white p-2" required />
        <button className="rounded bg-teal-700 px-4 text-white">Add</button>
      </form>

      {error && <p className="mb-3 text-red-600">{error}</p>}

      {reports.map((r) => (
        <div key={r.id} className="mb-2 rounded bg-white p-3 shadow">
          <b>{r.title}</b> | {r.patient_name} | {r.report_date}
          <p>{r.details}</p>
        </div>
      ))}
    </div>
  )
}