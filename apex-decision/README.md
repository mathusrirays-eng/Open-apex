# OpenApex AI — Clinical Decision Support Application

> **Standardized Decision Tree on Management of Open Apex Cases**  
> An AI-Based Clinical Decision Support Application for Endodontics

---

## 📋 Overview

OpenApex AI implements a standardized clinical decision tree for managing open apex (immature) teeth, based on AAE 2016 guidelines. The application guides clinicians through evidence-based treatment selection including:

- 🌱 **Regenerative Endodontics** — for immature necrotic teeth
- 🦷 **Apexification** — MTA or calcium hydroxide apical barrier
- 🔧 **Root Canal Treatment** — near-complete root development
- 📋 **Follow-Up Monitoring** — watchful waiting protocol
- 🏥 **Specialist Referral** — complex cases

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite + React Router |
| Styling | Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (Email/Password only) |
| PDF Export | jsPDF + AutoTable |
| Charts | Recharts |

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB running locally (or MongoDB Atlas URI)
- npm or yarn

### 1. Clone / Extract the project

```bash
cd apex-decision
```

### 2. Install all dependencies

```bash
npm run install:all
```

This installs root, client, and server dependencies.

### 3. Configure environment

```bash
cp .env.example server/.env
# Edit server/.env with your MongoDB URI if needed
```

### 4. Seed the database (optional but recommended)

```bash
npm run seed
```

This creates demo users and sample patient/case data.

**Demo Credentials:**
- Admin: `admin@openapex.com` / `admin123`
- Doctor: `doctor@openapex.com` / `doctor123`

### 5. Start the application

```bash
npm run dev
```

This starts both servers concurrently:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

---

## 📁 Project Structure

```
apex-decision/
├── client/                     # React frontend
│   ├── src/
│   │   ├── pages/              # 15 page components
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── NewPatientPage.jsx
│   │   │   ├── PatientRecordsPage.jsx
│   │   │   ├── PatientDetailPage.jsx
│   │   │   ├── AssessmentPage.jsx
│   │   │   ├── DecisionTreePage.jsx
│   │   │   ├── AIRecommendationPage.jsx
│   │   │   ├── CaseHistoryPage.jsx
│   │   │   ├── ReportsPage.jsx
│   │   │   ├── ResearchPage.jsx
│   │   │   ├── AboutPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Loader.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── decisionTree.js  # Full clinical decision logic
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Express backend
│   ├── models/
│   │   ├── User.js
│   │   ├── Patient.js
│   │   ├── Case.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── patients.js
│   │   ├── cases.js
│   │   ├── dashboard.js
│   │   └── admin.js
│   ├── middleware/
│   │   └── auth.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
│
├── database/
│   └── mongodb-schema.js
├── .env.example
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/password` | Change password |

### Patients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patients` | List patients |
| POST | `/api/patients` | Create patient |
| GET | `/api/patients/:id` | Get patient |
| PUT | `/api/patients/:id` | Update patient |
| DELETE | `/api/patients/:id` | Delete patient |

### Cases
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cases` | List cases |
| POST | `/api/cases` | Create case |
| GET | `/api/cases/:id` | Get case |
| DELETE | `/api/cases/:id` | Delete case |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Get statistics |

### Admin (admin role only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:id` | Update user role |
| DELETE | `/api/admin/users/:id` | Delete user |
| GET | `/api/admin/logs` | Audit logs |

---

## 🌳 Decision Tree Logic

The clinical decision tree (`client/src/utils/decisionTree.js`) implements the AAE 2016 protocol:

**Input Variables:**
1. Pulp vitality status
2. Active infection presence
3. Root development stage (< 25%, 25-50%, 50-75%, > 75%)
4. Apical diameter (narrow/moderate/wide/blunderbuss)
5. Periapical lesion presence
6. Trauma history
7. Patient age
8. Patient compliance / medical status

**Output Outcomes with confidence scores:**
- Regenerative Endodontics (88-92%)
- Apexification (79-93%)
- Root Canal Treatment (90%)
- Follow-Up Monitoring (75-85%)
- Specialist Referral (80-91%)

---

## 📄 License

For educational and clinical research purposes. Not a substitute for professional clinical judgment.

---

## ⚠️ Disclaimer

OpenApex AI is a clinical decision **support** tool. All treatment decisions must be made by licensed dental practitioners based on complete clinical examination, radiographic assessment, and professional judgment.
