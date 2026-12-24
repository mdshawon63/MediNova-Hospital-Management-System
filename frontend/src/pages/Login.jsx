import { useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import api from '../api'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/auth/login/', { username, password })
      localStorage.setItem('access', res.data.access)
      localStorage.setItem('refresh', res.data.refresh)
      if (location.state?.from) {
        navigate(location.state.from, { state: { booking: location.state.booking } })
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      console.log(err)
      if (err.response?.status === 401) {
        setError('Username or password incorrect')
      } else {
        const status = err.response?.status || err.message
        setError(`Error: ${status} | URL: ${err.config?.baseURL}${err.config?.url}`)
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <form onSubmit={handleSubmit} className="w-80 rounded-xl bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-bold text-teal-700">MediNova Login</h1>

        <input
          className="mb-3 w-full rounded border p-2"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          className="mb-3 w-full rounded border p-2"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="mb-3 break-all text-sm text-red-600">{error}</p>}

        <button className="w-full rounded bg-teal-700 p-2 text-white">Login</button>
        <Link to="/register" className="mt-3 block text-center text-teal-700">Create Account</Link>
      </form>
    </div>
  )
}