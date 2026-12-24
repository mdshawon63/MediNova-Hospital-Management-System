import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

function getToday() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

export default function Home() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem("access"));
  const todayString = getToday();
  const [date, setDate] = useState(todayString);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/availability/", { params: { date } })
      .then((response) => setDoctors(response.data))
      .catch(() => setError("Doctor availability could not be loaded. Please try again."));
  }, [date]);

  function bookAppointment(doctorId, time) {
    const booking = { doctor: doctorId, date, time };
    if (isLoggedIn) {
      navigate("/appointments", { state: { booking } });
    } else {
      navigate("/login", { state: { from: "/appointments", booking } });
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <h1 className="text-2xl font-bold text-teal-700">MediNova</h1>
        <div className="flex gap-3">
          {isLoggedIn ? (
            <Link to="/dashboard" className="rounded bg-teal-700 px-4 py-2 text-white">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="rounded border border-teal-700 px-4 py-2 text-teal-700">
                Login
              </Link>
              <Link to="/register" className="rounded bg-teal-700 px-4 py-2 text-white">
                Create Account
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center">
        <p className="mb-3 font-semibold text-teal-700">Modern Hospital Management</p>
        <h2 className="max-w-3xl text-4xl font-bold text-slate-800 md:text-6xl">
          Better care, appointments, reports and billing
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-slate-600">
          MediNova keeps doctors, patients, appointments and hospital receipts in one simple place.
        </p>
        {!isLoggedIn && (
          <Link to="/register" className="mt-8 rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white">
            Get Started
          </Link>
        )}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">Our Doctors</h2>
            <p className="mt-2 text-slate-600">Choose a date to see available appointment times.</p>
          </div>
          <label className="grid gap-1 text-left font-medium text-slate-700">
            Appointment date
            <input
              type="date"
              min={todayString}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="rounded border bg-white p-2"
            />
          </label>
        </div>

        {error && <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
        {!error && doctors.length === 0 && (
          <p className="rounded bg-white p-5 text-slate-600 shadow">
            No doctors are available yet.
          </p>
        )}
        <div className="grid gap-4 md:grid-cols-2">
          {doctors.map((doctor) => (
            <article key={doctor.id} className="rounded-xl bg-white p-5 shadow">
              <h3 className="text-xl font-bold text-teal-800">Dr. {doctor.name}</h3>
              <p className="mt-1 text-slate-600">{doctor.specialization}</p>
              <p className="mt-1 font-medium">Fee: ৳{doctor.fee}</p>
              <h4 className="mt-4 font-semibold text-slate-800">Available times</h4>
              {doctor.slots.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {doctor.slots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => bookAppointment(doctor.id, slot)}
                      className="rounded border border-teal-700 px-3 py-1 text-teal-700 hover:bg-teal-700 hover:text-white"
                    >
                      {slot} · Book
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">No free times on this date.</p>
              )}
            </article>
          ))}
        </div>
        {!isLoggedIn && doctors.some((doctor) => doctor.slots.length > 0) && (
          <p className="mt-4 text-sm text-slate-600">You will be asked to log in before booking.</p>
        )}
      </section>
    </main>
  );
}
