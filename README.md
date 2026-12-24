# 🏥 MediNova Hospital Management System

A full stack hospital management web application for managing doctors, patients, appointments, medical reports and money receipts.

## ✨ Features

- Public home page showing doctors and their free appointment slots by date
- Patient registration and JWT login
- Online appointment booking based on each doctor's weekly schedule
- Double booking protection
- Staff dashboard for doctors, patients, appointments, reports and receipts
- Appointment status: pending, confirmed, done, cancelled
- Meeting link for online consultation
- Printable money receipt (cash, bKash or card is recorded; no online payment gateway)

## 🛠️ Tech Stack

| Part | Technology |
|---|---|
| Backend | Python, Django, Django REST Framework (APIView) |
| Authentication | JWT (Simple JWT) |
| Frontend | React, Vite, Tailwind CSS, Axios, React Router |
| Database | PostgreSQL |

## 📁 Project Structure

```
medinova/
├── backend/
│   ├── config/      # settings and main URLs
│   ├── accounts/    # custom user, registration, roles
│   └── hospital/    # doctors, schedules, patients, appointments, reports, payments
└── frontend/
    └── src/
        ├── pages/
        ├── components/
        └── api.js
```

## 🚀 Run Locally

Requirements: Python 3.12+, Node.js, PostgreSQL.

### 1. Clone

```bash
git clone https://github.com/mdshawon63/medinova-hospital.git
cd medinova-hospital
```

### 2. Backend (Windows PowerShell)

Create a PostgreSQL database, then:

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env`:

```
SECRET_KEY=your-long-random-secret-key
DEBUG=True
DB_NAME=your_database_name
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

```powershell
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### 3. Frontend (new terminal, from the project root)

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```
VITE_API_URL=http://127.0.0.1:8000/api
```

```powershell
npm run dev
```

Open `http://localhost:5173`.

## 🔗 API Endpoints

| Endpoint | Purpose | Access |
|---|---|---|
| `/api/auth/register/` | Create a patient account | Public |
| `/api/auth/login/` | Get JWT tokens | Public |
| `/api/auth/refresh/` | Refresh access token | Public (refresh token) |
| `/api/auth/me/` | Current user | Logged in |
| `/api/availability/?date=YYYY-MM-DD` | Free slots | Public |
| `/api/doctors/` | Doctors | Public read, staff write |
| `/api/appointments/` | Appointments | Logged in can book, staff can view |
| `/api/patients/` | Patients | Staff |
| `/api/reports/` | Reports | Staff |
| `/api/payments/` | Receipts | Staff |

## ⚠️ Note

This is a learning project. Use dummy data only, not real patient information.

## 👨‍💻 Author

**MD Shawon Sikdar**, Full Stack Developer
GitHub: [@mdshawon63](https://github.com/mdshawon63)