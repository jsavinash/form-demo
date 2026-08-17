# Trial Observation - MERN Application

Pilot Plant Instant Insight - Gear Data Capture App for Trial Observations.

## Features

1. **CRUD Operations** - Create, Read, Update, Delete trial observations
2. **Save Draft / Load Draft** - Save form state as JSON file, reload later to continue
3. **Offline Support** - Submit while offline queues data locally, auto-syncs when connection is restored
4. **Filter & Sort** - Filter by days/user/trial group/location/objective/date, sortable columns
5. **Infinite Scroll** - Auto-load more observations as you scroll
6. **File Uploads** - Images (10×10MB), Video (1×100MB), Process files (Word/Excel/CSV)
7. **Auto-Calculated MOF** - Read-only computed field from D10/D50/D90

## Tech Stack

- **M**ongoDB + **M**ongoose
- **E**xpress.js
- **R**eact + **M**aterial-UI v5
- **N**ode.js

## Getting Started

### Prerequisites

- Node.js (>= 14)
- MongoDB (local instance on `mongodb://localhost:27017`)

### 1. Start MongoDB

```bash
mongod
```

### 2. Install & Start Server

```bash
cd server
npm install
npm run seed   # optional: seed demo data
npm run dev
```

Server runs on `http://localhost:5000`.

### 3. Install & Start Client

```bash
cd client
npm install
npm start
```

Client runs on `http://localhost:3000`.

Open `http://localhost:3000` in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/observations` | List with filters & pagination |
| GET | `/api/observations/:id` | Get single observation |
| POST | `/api/observations` | Create observation |
| PUT | `/api/observations/:id` | Update observation |
| DELETE | `/api/observations/:id` | Delete observation |
| POST | `/api/observations/sync` | Bulk sync offline observations |
| GET | `/api/trial-groups` | List trial groups |
| GET | `/api/trial-groups/:id/trials` | Get trials for group |

## Offline Mode Behavior

1. When offline, the app shows an **"Offline"** banner and warns before submit.
2. Submitting while offline saves the observation to `localStorage` queue and shows a warning toast.
3. A "pending sync" chip appears in the header.
4. When connection is restored (`online` event), the app **auto-syncs** all queued observations and clears the queue.
5. Drafts are also auto-saved to `localStorage` for mid-entry recovery.

## Draft Save/Load

- **Save Draft** - downloads a JSON file with all current form data.
- **Load Draft** - imports a previously saved JSON draft back into the form.
- **Auto-recover** - the app detects an unsaved draft in `localStorage` on load and notifies you.# form-demo
