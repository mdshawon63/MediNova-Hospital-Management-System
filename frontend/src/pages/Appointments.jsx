import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import api from '../api'

const emptyForm = { doctor: '', patient: '', date: '', time: '', meeting_link: '' }

function getToday() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

export default function Appointments() {
  const location = useLocation()
  const booking = location.state?.booking
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [availability, setAvailability] = useState([])
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    date: getToday(),
    ...booking,
  }))
  const [isStaff, setIsStaff] = useState(false)
  const [authLoaded, setAuthLoaded] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.get('/auth/me/'), api.get('/doctors/')])
      .then(async ([userRes, doctorsRes]) => {
        if (!active) return
        const staff = Boolean(userRes.data.is_staff)
        setIsStaff(staff)
        setDoctors(doctorsRes.data)
        if (staff) {
          const [appointmentsRes, patientsRes] = await Promise.all([
            api.get('/appointments/'),
            api.get('/patients/'),
          ])
          if (!active) return
          setAppointments(appointmentsRes.data)
          setPatients(patientsRes.data)
        }
        setAuthLoaded(true)
      })
      .catch(() => {
        if (!active) return
        setError('Could not load appointment information. Please log in again.')
        setAuthLoaded(true)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!form.date) return
    api.get('/availability/', { params: { date: form.date } })
      .then((response) => setAvailability(response.data))
      .catch(() => setError('Could not load available times for this date.'))
  }, [form.date])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'doctor' ? { time: '' } : {}),
    }))
    setError('')
    setMessage('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const payload = {
        doctor: form.doctor,
        date: form.date,
        time: form.time,
        meeting_link: form.meeting_link,
      }
      if (isStaff) payload.patient = form.patient
      await api.post('/appointments/', payload)
      setForm((current) => ({ ...current, patient: '', time: '', meeting_link: '' }))
      setMessage('Appointment booked successfully.')
      if (isStaff) {
        const response = await api.get('/appointments/')
        setAppointments(response.data)
      }
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Could not book this appointment.'))
    }
  }

  async function changeStatus(item, status) {
    try {
      await api.put(`/appointments/${item.id}/`, { ...item, status })
      const response = await api.get('/appointments/')
      setAppointments(response.data)
    } catch (err) {
      setError(JSON.stringify(err.response?.data || 'Could not update appointment.'))
    }
  }

  const selectedDoctor = availability.find((doctor) => String(doctor.id) === String(form.doctor))

  if (!authLoaded) return <p className="p-6">Loading...</p>

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <Link to="/" className="text-teal-700 underline">← Home</Link>
      <h1 className="my-4 text-2xl font-bold text-teal-700">
        {isStaff ? 'Manage Appointments' : 'Book an Appointment'}
      </h1>

      <form onSubmit={handleSubmit} className="mb-4 flex flex-wrap gap-2">
        <select name="doctor" value={form.doctor} onChange={handleChange} className="rounded border bg-white p-2" required>
          <option value="">Doctor</option>
          {doctors.map((d) => <option key={d.id} value={d.id}>{d.username}</option>)}
        </select>
        {isStaff && (
          <select name="patient" value={form.patient} onChange={handleChange} className="rounded border bg-white p-2" required>
            <option value="">Patient</option>
            {patients.map((p) => <option key={p.id} value={p.id}>{p.username}</option>)}
          </select>
        )}
        <input name="date" type="date" min={getToday()} value={form.date} onChange={handleChange} className="rounded border bg-white p-2" required />
        <select name="time" value={form.time} onChange={handleChange} className="rounded border bg-white p-2" required>
          <option value="">Available time</option>
          {selectedDoctor?.slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
        </select>
        {isStaff && (
          <input name="meeting_link" type="url" placeholder="Meeting link" value={form.meeting_link} onChange={handleChange} className="rounded border bg-white p-2" />
        )}
        <button className="rounded bg-teal-700 px-4 text-white">Book</button>
      </form>

      {error && <p className="mb-3 text-red-600">{error}</p>}
      {message && <p className="mb-3 text-green-700">{message}</p>}

      {isStaff && appointments.map((item) => (
        <div key={item.id} className="mb-2 flex flex-wrap gap-3 rounded bg-white p-3 shadow">
          <span>{item.patient_name} → Dr. {item.doctor_name}</span>
          <span>{item.date} {item.time}</span>
          <select value={item.status} onChange={(e) => changeStatus(item, e.target.value)} className="rounded border">
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="done">Done</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {item.meeting_link && (
            <a href={item.meeting_link} target="_blank" rel="noreferrer" className="text-teal-700 underline">Join</a>
          )}
        </div>
      ))}
    </div>
  )
}