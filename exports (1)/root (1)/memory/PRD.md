# Khorad Masjid Website - Product Requirements Document

## Original Problem Statement
Build a website for Khorad Masjid (located in Khorad Mahagama Godda, Jharkhand) with prayer times, donation button, and Ramzan challenge polling. Features needed: manual entry by admin, daily challenge tracking, modern minimal design with Islamic patterns, admin-controlled auto slider, 30-day Ramzan challenge (5 times prayer, Quran, Taraweeh). Rights reserved by "Salah Accountability Squad".

## Core Requirements
1. Multilingual support (English, Urdu, Hindi)
2. Prayer times display with live countdown
3. Hero slider with admin-controlled images
4. 30-day Ramzan Challenge tracker
5. Salah Commitment Registration
6. UPI Donation modal for website maintenance
7. Mobile-friendly menu with community resources
8. Masjid Gallery with admin uploads
9. Committee/Youth Group page (21 members)
10. Imam page with photo and contact

## User Personas
- **Community Members**: View prayer times, register for Salah commitment, track Ramzan challenge
- **Admin**: Manage prayer times, slider images, gallery, committee members, imam info, registrations

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn UI
- **Backend**: FastAPI + MongoDB
- **i18n**: Custom Context API with translations for EN/UR/HI

## What's Been Implemented (as of April 4, 2026)

### ✅ Completed Features
1. **Admin Authentication** - JWT-based login (admin/admin123)
2. **Prayer Times** - 12-hour format display with live countdown clock
3. **Hero Slider** - Admin can upload via URL or file upload
4. **Multilingual Support** - English, Urdu, Hindi with Language selector modal
5. **30-Day Ramzan Challenge** - Daily tracker for prayer, Quran, Taraweeh
6. **Salah Commitment Registration** - Form with Admin approval workflow
7. **UPI Donation Modal** - ₹10 website maintenance donation
8. **Mobile Menu** - Quran Class, Halaqah, Meeting Room, WhatsApp links
9. **Masjid Gallery** - Public gallery page + Admin upload interface
10. **Committee/Youth Group** - 21-member management with rank, phone, experience
11. **Imam Page** - Name, photo, contact with "Call Now" button
12. **Footer** - Location, WhatsApp, Map, Social media icons

### API Endpoints
- `POST /api/admin/login` - Admin authentication
- `GET/POST /api/prayer-times` - Prayer times CRUD
- `GET/POST/PUT/DELETE /api/slider` - Hero slider management
- `GET/POST/DELETE /api/gallery` - Gallery images management
- `GET/POST/PUT/DELETE /api/committee` - Committee members management
- `GET/POST /api/imam` - Imam information management
- `POST /api/registrations` - Salah commitment registration
- `GET /api/registrations` - Admin view registrations
- `PUT /api/registrations/{id}/status` - Update registration status

## Backlog / Future Tasks

### P1 - High Priority
- [ ] Implement About Masjid page
- [ ] Implement Suggestions page/modal

### P2 - Medium Priority
- [ ] Ramzan Challenge Polling mechanism (if different from tracker)
- [ ] Add actual URLs to Footer Social Media Icons

### P3 - Low Priority
- [ ] Optimize image sizes for gallery
- [ ] Add image compression for uploads
