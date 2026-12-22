# UDAAN — Event Management & Fest Platform (MERN Stack)

A complete full-stack MERN (MongoDB, Express, React, Node.js) event management platform built for **UDAAN**.

## Features Implemented
1. **User Authentication & RBAC**: Registration, Login, Email Verification, Forgot/Reset Password, and Role-Based Access (`admin`, `event_manager`, `volunteer`, `participant`).
2. **Event Management**: Create, edit, and delete events, categories, rules, schedules, individual/team registration modes, and participant capacity limits.
3. **Participant Management**: Register solo or as a team, create and manage team members, view passes, and track registration status.
4. **Admin Dashboard**: Overview KPIs, user & role management, full event management, and participant roster.
5. **Event Manager Dashboard**: View assigned events, manage participants & rounds, and assign volunteers with responsibilities.
6. **Volunteer Dashboard**: View assigned events & responsibilities, participant details, and assist with attendance.
7. **QR Attendance System**: HMAC-signed unique participant QR passes, camera + manual QR scanner, registration verification, and duplicate check-in prevention.
8. **Notifications**: Admin/Manager announcements, event updates, and registration alerts.

## Quick Start

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/udaan` (or update `server/.env`).

### 2. Start Backend (`server/`)
```bash
cd server
npm install
npm run dev
```
The server automatically seeds initial demo users, events, registrations, and announcements on first run.

### 3. Start Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

## Demo Accounts (Password: `Password123!`)
- **Admin**: `admin@udaan.org`
- **Event Manager**: `manager@udaan.org`
- **Volunteer**: `volunteer@udaan.org`
- **Participant**: `participant@udaan.org`
