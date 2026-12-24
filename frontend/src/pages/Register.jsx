import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'

export default function Register() {
  const [form, setForm] = useState({ username: '', password: '', phone: '', age: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await api.post('/auth/register/', form)
      navigate('/login')
    } catch (err) {
      setError(JSON.stringify(err.response?.data))
    }
  }

  const fields = [
    ['username', 'text', 'Username'],
    ['password', 'password', 'Password'],
    ['phone', 'tel', 'Phone'],
    ['age', 'number', 'Age'],
  ]

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <form onSubmit={handleSubmit} className="w-80 rounded-xl bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-bold text-teal-700">Create Account</h1>
        {fields.map(([name, type, label]) => (
          <input key={name} type={type} placeholder={label} value={form[name]}
            onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            className="mb-3 w-full rounded border p-2" required={name !== 'phone'} />
        ))}
        {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
        <button className="w-full rounded bg-teal-700 p-2 text-white">Register</button>
        <Link to="/login" className="mt-3 block text-center text-teal-700">you have alredy account? Login</Link>
      </form>
    </div>
  )
}