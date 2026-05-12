# Khorad Masjid Website - Product Requirements Document

## Original Problem Statement
Build a website for Khorad Masjid (located in Khorad Mahagama Godda, Jharkhand) with prayer times, donation button, and Ramzan challenge polling. Features needed: manual entry by admin, daily challenge tracking, modern minimal design with Islamic patterns, admin-controlled auto slider, 30-day Ramzan challenge (5 times prayer, Quran, Taraweeh). Rights reserved by "Salah Accountability Squad".

## Core Requirements
1. Multilingual support (English, Urdu, Hindi)
2. Prayer times display with live countdown
3. Hero slider with admin-controlled images
4. 30-day Salah Challenge tracker with Google login
5. Salah Commitment Registration
6. UPI Donation modal with admin-configurable UPI ID
7. Mobile-friendly menu with community resources
8. Masjid Gallery with admin uploads
9. Committee/Youth Group page (21 members)
10. Imam page with photo and contact
11. Urgent Message banner (scrolling marquee)
12. Google OAuth login for Salah tracking

## User Personas
- **Community Members**: View prayer times, register for Salah commitment, track Salah challenge with Google login
- **Admin**: Manage all content, view user Salah progress, configure UPI settings

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn UI
- **Backend**: FastAPI + MongoDB
- **i18n**: Custom Context API with translations for EN/UR/HI
- **Auth**: Emergent Google OAuth for user tracking

## What's Been Implemented (as of April 11, 2026)

### ✅ Completed Features
1. **Admin Authentication** - JWT-based login (admin/admin123)
2. **Prayer Times** - 12-hour format display with live countdown clock
3. **Hero Slider** - Admin can upload via URL or file upload
4. **Multilingual Support** - English, Urdu, Hindi with Language selector modal
5. **30-Day Salah Challenge** - Interactive tick/checkbox for 5 daily prayers + Quran + Taraweeh
   - Google OAuth login to track progress
   - Flower animations when completing prayers
   - Progress stats (total prayers, Quran days, Taraweeh days)
   - Admin panel shows all user progress
   - **Prayer time validation** - Can only mark a prayer AFTER its scheduled time has passed (fetched from Prayer Times API)
   - Shows countdown timer for prayers not yet available
6. **Salah Commitment Registration** - Form with Admin approval workflow
7. **UPI Donation Modal** - Admin-configurable UPI ID and QR code for ₹10 donations
   - **Donation Details Form** - After QR scan, users submit Name, Phone, Address, Amount, UTR number
   - **Admin Donation Records Tab** - View all donations with Accept/Reject/Pending status management
   - **Source Tracking** - Admin can see if donation came from "Imdaad (Support Masjid)" or "₹10 Website Maintenance"
8. **Imdaad Donation** - Homepage "Support Our Masjid" section with flexible donation amount
9. **Donation Analytics Dashboard** - Pie chart showing masjid finances
   - Month/Year selector (2025 onwards)
   - 6 fixed categories: Total Donation Received, Masjid Expense, Masjid Maintenance, Sadaqah, Zakat Fund, Event Expense
   - All amounts in Indian Rupees (₹)
   - Admin can manage data from Admin Panel
10. **Islamic Game Zone** - Coming soon placeholder after 30 Days Salah Challenge
11. **Email Subscription** - Footer subscription form for updates
    - Email validation and duplicate check
    - Admin can view and manage all subscribers
12. **Visitor Counter** - Tracks and displays total website visits in footer and admin panel
13. **Daily Motivation Quotes** - Islamic quotes with Prophet ﷺ sayings and reminders
    - Beautiful maroon/burgundy box between Prayer Times and Support Our Masjid
    - Shows English quote + Urdu translation
    - Source attribution (e.g., "Islamic Reminder")
    - Navigation arrows if multiple quotes
    - Admin can add, edit, delete, and reorder quotes
8. **Mobile Menu** - Quran Class, Halaqah, Meeting Room, WhatsApp links
9. **Masjid Gallery** - Public gallery page + Admin upload interface
10. **Committee/Youth Group** - 21-member management with rank, phone, experience
11. **Imam Page** - Name, photo, contact with "Call Now" button
12. **Urgent Message Banner** - Scrolling marquee controlled from admin
13. **About Masjid Page** - With "Coming Soon" history section
14. **Footer** - Social media links (Instagram, Facebook, Twitter, YouTube)

### API Endpoints
- `POST /api/admin/login` - Admin authentication
- `GET/POST /api/prayer-times` - Prayer times CRUD
- `GET/POST/PUT/DELETE /api/slider` - Hero slider management
- `GET/POST/DELETE /api/gallery` - Gallery images management
- `GET/POST/PUT/DELETE /api/committee` - Committee members management
- `GET/POST /api/imam` - Imam information management
- `GET/POST /api/urgent-message` - Urgent message management
- `GET/POST /api/upi-settings` - UPI settings management
- `POST /api/auth/session` - Google OAuth session exchange
- `GET /api/auth/me` - Get current authenticated user
- `POST /api/auth/logout` - Logout user
- `GET/POST /api/salah-progress` - User Salah progress tracking
- `GET /api/admin/salah-progress` - Admin view all users progress
- `POST /api/registrations` - Salah commitment registration
- `GET /api/registrations` - Admin view registrations
- `PUT /api/registrations/{id}/status` - Update registration status
- `POST /api/donations` - Submit donation details (public)
- `GET /api/admin/donations` - Admin view all donation records
- `PUT /api/admin/donations/{id}/status` - Update donation status (Accept/Reject/Pending)
- `DELETE /api/admin/donations/{id}` - Delete donation record

## Backlog / Future Tasks

### P1 - High Priority
- [ ] Implement Suggestions page/modal

### P2 - Medium Priority  
- [ ] Add actual masjid history content

### P3 - Low Priority
- [ ] Optimize image sizes for gallery
- [ ] Add image compression for uploads
