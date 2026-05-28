# LeadScore CRM — Full Stack Lead Scoring Dashboard

> A professional CRM-style **Lead Scoring Dashboard** for Real Estate & Plot Sales companies. Automatically prioritizes customer leads as **Hot 🔥**, **Warm ☀️**, or **Cold ❄️** based on purchase intent and behavior scoring.

Built as a showcase-quality internship/resume project using the MERN-style stack with MySQL.

---

## 🎯 Features

| Feature | Details |
|---|---|
| 🔐 Auth | JWT + bcryptjs, role-based (Admin/Agent) |
| 📊 Dashboard | Live stats, Pie/Bar/Line charts (Recharts) |
| 🎯 Lead Scoring | Auto-calculated score & category on create/update |
| 📋 Lead Management | Full CRUD, search, filter, sort, paginate |
| 👥 Agent Management | Leaderboard, assign leads, conversion tracking |
| 📅 Follow-ups | Missed follow-up alerts, status tracking |
| 📤 Export | CSV + PDF export (react-csv + jsPDF) |
| 🔔 Notifications | react-toastify for all actions |
| 📱 Responsive | Mobile, Tablet, Desktop |
| 🌙 Dark Mode | Full dark theme with glassmorphism |

---

## 🚀 Tech Stack

**Frontend:** React, Vite, Tailwind CSS, Recharts, React Router DOM, Axios  
**Backend:** Node.js, Express.js, JWT, bcryptjs  
**Database:** MySQL + Sequelize ORM  
**Deployment:** Vercel + Render + Railway MySQL

---

## 📦 Installation & Setup

### Prerequisites
- Node.js v18+
- MySQL 8+

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd "Lead Scoring Dashboard"
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MySQL credentials
```

### 3. Create MySQL Database
```sql
CREATE DATABASE lead_scoring_db;
```

### 4. Start Backend
```bash
cd server
npm run dev
```
The server runs at `http://localhost:5000`

### 5. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The frontend runs at `http://localhost:5173`

---

## 🌱 Database Seeding (Demo Data)

To populate with sample data:
```bash
cd server
npm run db:seed
```

**Demo Credentials:**
| Role | Email | Password |
|---|---|---|
| Admin | admin@realestate.com | admin123 |
| Agent | rajesh@realestate.com | agent123 |

---

## 🎯 Lead Scoring Rules

| Factor | Points |
|---|---|
| Budget > 1 Crore | +50 |
| Budget > 50 Lakhs | +30 |
| High Urgency | +25 |
| Site Visit Interested | +25 |
| Questions Asked > 5 | +20 |
| Medium Urgency | +15 |
| Returning Customer | +15 |

**Categories:**
- 🔥 **Hot Lead** — Score ≥ 80
- ☀️ **Warm Lead** — Score ≥ 50
- ❄️ **Cold Lead** — Score < 50

---

## 📡 API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

### Leads
```
GET    /api/leads          ?search, category, status, agentId, sortBy, page, limit
GET    /api/leads/:id
POST   /api/leads
PUT    /api/leads/:id
DELETE /api/leads/:id
GET    /api/leads/:id/score-breakdown
```

### Agents
```
GET    /api/agents
GET    /api/agents/:id
POST   /api/agents
PUT    /api/agents/:id
DELETE /api/agents/:id
```

### Follow-ups
```
GET  /api/followups/:leadId
GET  /api/followups/missed
POST /api/followups
PUT  /api/followups/:id
```

### Dashboard
```
GET /api/dashboard/stats
```

---

## 🌍 Deployment

### Frontend → Vercel
1. Push `client/` folder to GitHub
2. Import to Vercel
3. Set environment variable: `VITE_API_URL=https://your-backend.onrender.com`
4. Deploy

### Backend → Render
1. Push `server/` folder to GitHub
2. Create a new **Web Service** on Render
3. Build command: `npm install`
4. Start command: `node app.js`
5. Add environment variables from `.env.example`

### Database → Railway
1. Create new MySQL service on Railway
2. Copy the connection string to your Render environment variables

---

## 📂 Project Structure

```
Lead Scoring Dashboard/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # StatCard, LeadBadge, Sidebar, etc.
│   │   ├── pages/         # Dashboard, Leads, Agents, etc.
│   │   ├── context/       # AuthContext
│   │   ├── services/      # Axios API
│   │   ├── utils/         # scoreUtils.js
│   │   └── routes/        # ProtectedRoute
│   └── vercel.json
│
└── server/                 # Node.js Backend
    ├── controllers/       # Business logic
    ├── models/            # Sequelize models
    ├── routes/            # Express routes
    ├── middleware/        # Auth, Role, Validation
    ├── utils/             # scoreCalculator.js
    ├── seeders/           # Demo data
    └── app.js
```

---

## 🛡️ Security Features
- JWT Authentication with expiry
- bcryptjs password hashing (salt rounds: 12)
- Input validation with express-validator
- Helmet security headers
- CORS configuration
- Express rate limiting
- SQL injection prevention via Sequelize ORM

---

## 📝 License

MIT License — Free to use for educational and personal projects.

---

*Built with ❤️ for Real Estate Lead Management*
