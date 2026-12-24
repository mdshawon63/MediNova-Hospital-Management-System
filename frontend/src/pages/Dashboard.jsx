import { useCallback, useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  const logout = useCallback(() => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    navigate('/login')
  }, [navigate])

  useEffect(() => {
    api.get('/auth/me/')
      .then((res) => setUser(res.data))
      .catch(() => logout())
  }, [logout])

  if (!user) return <p className="p-6">Loading...</p>

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <h1 className="text-2xl font-bold text-teal-700">
        স্বাগতম, {user.username}
      </h1>
      <p className="mt-2">Role: {user.role}</p>

      {user.is_staff ? (
        <div className="mt-4 space-y-2">
          <Link to="/doctors" className="block text-teal-700 underline">Doctor List</Link>
          <Link to="/patients" className="block text-teal-700 underline">Patient List</Link>
          <Link to="/appointments" className="block text-teal-700 underline">Appointments</Link>
          <Link to="/reports" className="block text-teal-700 underline">Reports</Link>
          <Link to="/receipts" className="block text-teal-700 underline">Money Receipt</Link>
        </div>
      ) : (
        <p className="mt-4">account create succesfull </p>
      )}

      <button onClick={logout} className="mt-6 rounded bg-red-600 px-4 py-2 text-white">
        Logout
      </button>
    </div>
  )
}