import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

const emptyForm = { appointment: '', amount: '', method: 'cash' }

export default function Receipts() {
  const [payments, setPayments] = useState([])
  const [appointments, setAppointments] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')

  async function loadData() {
    const p = await api.get('/payments/')
    const a = await api.get('/appointments/')
    setPayments(p.data)
    setAppointments(a.data)
  }

  useEffect(() => {
    Promise.all([
      api.get('/payments/'),
      api.get('/appointments/'),
    ])
      .then(([paymentsRes, appointmentsRes]) => {
        setPayments(paymentsRes.data)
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
      const res = await api.post('/payments/', form)
      setSelected(res.data)
      setForm(emptyForm)
      loadData()
    } catch (err) {
      setError(JSON.stringify(err.response?.data))
    }
  }

  const paidIds = payments.map((p) => p.appointment)
  const unpaid = appointments.filter((a) => !paidIds.includes(a.id))

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="print:hidden">
        <Link to="/" className="text-teal-700 underline">← Dashboard</Link>
        <h1 className="my-4 text-2xl font-bold text-teal-700">Money Receipt</h1>

        <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
          <select name="appointment" value={form.appointment} onChange={handleChange} className="rounded border bg-white p-2" required>
            <option value="">Appointment</option>
            {unpaid.map((a) => (
              <option key={a.id} value={a.id}>{a.patient_name} ({a.date})</option>
            ))}
          </select>
          <input name="amount" type="number" min="1" placeholder="Amount" value={form.amount} onChange={handleChange} className="rounded border bg-white p-2" required />
          <select name="method" value={form.method} onChange={handleChange} className="rounded border bg-white p-2">
            <option value="cash">Cash</option>
            <option value="bkash">bKash</option>
            <option value="card">Card</option>
          </select>
          <button className="rounded bg-teal-700 px-4 text-white">Save</button>
        </form>

        {error && <p className="mb-3 text-red-600">{error}</p>}

        {payments.map((p) => (
          <button key={p.id} onClick={() => setSelected(p)} className="mb-2 block w-full rounded bg-white p-3 text-left shadow">
            {p.receipt_no} | {p.patient_name} | ৳{p.amount}
          </button>
        ))}
      </div>

      {selected && (
        <div className="mx-auto mt-6 max-w-sm border bg-white p-6">
          <h2 className="text-center text-xl font-bold">MediNova Hospital</h2>
          <p className="mb-4 text-center">Money Receipt</p>
          <p>Receipt No: {selected.receipt_no}</p>
          <p>Patient: {selected.patient_name}</p>
          <p>Doctor: {selected.doctor_name}</p>
          <p>Appointment: {selected.appointment_date}</p>
          <p>Method: {selected.method}</p>
          <p className="mt-2 text-lg font-bold">Amount: tk{selected.amount}</p>
          <p>তারিখ: {new Date(selected.paid_at).toLocaleDateString('en-GB')}</p>
          <button onClick={() => window.print()} className="mt-4 w-full rounded bg-teal-700 p-2 text-white print:hidden">
            Print / PDF
          </button>
        </div>
      )}
    </div>
  )
}