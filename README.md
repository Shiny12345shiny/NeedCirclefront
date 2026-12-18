# NEEDCIRCLE – COMPLETE PROJECT DOCUMENTATION

## 1. Project Overview

**Project Name:** NeedCircle

**Project Type:** Full Stack Web Application

**Main Purpose:**

NeedCircle is a community-based item borrowing and lending platform.

Users can:
- Register and log in.
- List items they own.
- Browse items listed by other users.
- Request to borrow items.
- Accept or reject borrowing requests.
- Manage item handovers and returns.
- Upload condition photos.
- Raise disputes when problems occur.
- Upload evidence for disputes.
- Submit appeals after a final dispute decision.

A single user can act as both:
- Item Owner
- Borrower

## 2. Technologies Used

### Backend
- Python 3.10
- Django 5.2.19
- Django REST Framework 3.18.3
- Django SimpleJWT
- SQLite (local development)
- PostgreSQL (production)
- Pillow
- Gunicorn
- WhiteNoise
- django-cors-headers
- python-dotenv
- dj-database-url
- Requests

### Frontend
- React.js
- JavaScript
- Vite
- CSS
- Fetch API / custom apiRequest function
- LocalStorage
- JWT authentication

### Cloud and Deployment
- GitHub – Source code management
- Render – Backend and frontend deployment
- Supabase Storage – Evidence image storage

## 3. Project Folder Locations

### Backend
`D:\NeedCircle`

Important Django apps:
- accounts
- categories
- items
- bookings
- condition
- disputes
- handover
- needrequests
- reviews
- notifications

Important files:
- config/settings.py
- config/urls.py
- requirements.txt
- manage.py

### Frontend
`D:\needcircle-frontend`

Important files:
- src/App.jsx
- src/api.js
- Login.jsx
- Register.jsx
- Profile.jsx
- Disputes.jsx
- MyBookings.jsx
- BookingRequests.jsx
- Handover.jsx
- AddItem.jsx

The frontend uses React page-state navigation.

## 4. Authentication System

Authentication uses Django REST Framework and SimpleJWT.

Features:
- User registration
- User login
- JWT access token
- JWT refresh token
- Logout
- Change password
- User profile

Token configuration:
- Access token: 15 minutes
- Refresh token: 7 days

Frontend:
- Stores authentication tokens in LocalStorage.
- Sends access tokens through the Authorization Bearer header.
- Attempts token refresh when access expires.

Important:
The user ID is decoded from the JWT access token in the frontend.

Never expose secret keys or passwords in frontend code or GitHub.

## 5. Main Application Features

### A. Accounts
- Register
- Login
- Logout
- Profile
- Change password

### B. Categories
Current categories:
1. Electronic Gadgets
2. Books
3. Sports
4. Home Appliances
5. Clothing

### C. Items
- Add items
- View available items
- View item details
- Manage item availability
- Item conditions: NEW, GOOD, FAIR

### D. Bookings

Booking statuses:
- PENDING
- ACCEPTED
- REJECTED
- COMPLETED
- CANCELLED

Rules:
- Users cannot borrow their own items.
- Unavailable items cannot be booked.
- Duplicate pending or accepted bookings are blocked.
- Item owners accept or reject requests.
- Borrowers can cancel their requests.
- Owners can complete bookings.

Owner contact details are shown to borrowers after acceptance.

### E. Handover

Handover statuses:
- PENDING
- HANDED_OVER
- RETURN_REQUESTED
- RETURNED

Borrower and owner confirm the handover and return process.

### F. Condition Management

Condition types:
- BEFORE
- AFTER

Condition values:
- NEW
- GOOD
- FAIR
- DAMAGED

Condition evidence can be uploaded.

### G. Disputes

Features:
- Create disputes
- View disputes
- Borrower and owner access
- Owner response
- Upload evidence images
- Evidence descriptions
- Dispute history
- Appeal submission
- Admin dispute management

Dispute statuses:
- OPEN
- UNDER_REVIEW
- RESOLVED
- REJECTED

Appeal statuses:
- PENDING
- APPROVED
- REJECTED

### H. Reviews and Notifications

These are separate Django apps in the project and form part of the application.

## 6. Important Backend APIs

Base URL:

`https://needcircle-1.onrender.com/api`

Main endpoints:

| Feature | Endpoint |
|---|---|
| Register | `/accounts/register/` |
| Login | `/accounts/login/` |
| Logout | `/accounts/logout/` |
| Profile | `/accounts/profile/` |
| Change password | `/accounts/change-password/` |
| Categories | `/categories/` |
| Items | `/items/` |
| Bookings | `/bookings/` |
| Handover | `/handover/` |
| Disputes | `/disputes/` |
| Admin disputes | `/disputes/admin/` |
| Dispute evidence | `/disputes/<id>/evidence/` |
| Owner response | `/disputes/<id>/owner-response/` |
| Condition evidence | `/disputes/condition/<id>/evidence/` |
| Appeal | `/disputes/<id>/appeal/` |
| Dispute history | `/disputes/<id>/history/` |

All protected APIs require a valid access token.

## 7. Supabase Image Storage

Cloudinary was being replaced with Supabase Storage for evidence images.

Supabase project:
- Project name: NeedCircle
- Bucket: `needcircle-evidence`
- Bucket visibility: PRIVATE

Render environment variables:
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`

These values must remain private.

Backend helper file:

`D:\NeedCircle\disputes\supabase_storage.py`

It handles:
1. Uploading evidence images.
2. Generating unique image paths.
3. Creating signed URLs.
4. Returning signed URLs for private images.

Image path format:

`evidence/<unique-id>.<extension>`

Signed URLs currently have a one-hour expiry.

EvidenceSerializer:
- Uploads images to Supabase.
- Stores the Supabase path in the database.
- Returns a signed image URL.
- Returns the uploader's username.
- Returns evidence creation date.
- Preserves existing external URLs.
- Avoids crashing when a legacy image path cannot be processed.

Important:
Deleting a Supabase image does not automatically delete its Evidence database record.

## 8. Deployment Information

### Backend
Render service:
`needcircle-1`

URL:
https://needcircle-1.onrender.com

### Frontend
Render service:
`needcirclefront`

URL:
https://needcirclefront.onrender.com

Frontend API base URL:

`https://needcircle-1.onrender.com/api`

Deployment workflow:
1. Make changes locally.
2. Save files.
3. Commit and push changes to GitHub.
4. Open Render Dashboard.
5. Select the relevant service.
6. Deploy latest commit.
7. Wait for Live status.
8. Test the application.

## 9. Important Debugging History

### Cloudinary migration
- Cloudinary storage was removed from Django settings.
- Supabase Storage was configured.
- Supabase REST API is used through Python Requests.
- Cloudinary package references still need final cleanup after successful testing.

### Render deployment error
Earlier error:

`ModuleNotFoundError: No module named 'cloudinary_storage'`

Cause: Render was still loading a Cloudinary app reference from settings.

### Disputes API problem
Observed:
- POST `/api/disputes/` returned 201 Created.
- GET `/api/disputes/` returned 500 Internal Server Error.

A temporary change replaced nested EvidenceSerializer with PrimaryKeyRelatedField.

That allowed testing whether nested evidence serialization was responsible.

The nested EvidenceSerializer was subsequently restored with safer Supabase URL handling.

### Authentication
A 401 error occurred when an access token was missing.

Logging in again successfully restored authenticated profile requests.

## 10. Current Known Status

Completed or configured:
- Django backend
- React frontend
- JWT authentication
- Main borrowing and lending features
- Dispute and appeal functionality
- Render deployment setup
- Supabase project
- Private Supabase evidence bucket
- Supabase environment variables
- Supabase storage helper
- Updated EvidenceSerializer

Needs final verification:
- Dispute list GET endpoint
- Evidence image uploads to Supabase
- Evidence image display in frontend
- Uploader names and dates
- Existing legacy evidence images
- Cloudinary package cleanup
- Final Render deployment health

Do not assume every feature is fully tested just because the deployment is Live.

## 11. Important Development Instructions

When continuing this project:
- Do not rewrite working files unnecessarily.
- Check the existing code before suggesting changes.
- Make small changes one at a time.
- Give complete replacement code when requested.
- Explain what a change does before asking the user to paste it.
- Use JavaScript, not TypeScript.
- Use simple English and Tanglish explanations.
- Give exact file paths.
- Test backend APIs using Postman when appropriate.
- Never expose environment secrets.
- Preserve existing project functionality.

## 12. How to Continue in a New Chat

Paste this summary and say:

"Continue my NeedCircle project from this summary. I am a beginner. Explain step by step in simple English/Tanglish. Don't change working code unnecessarily. First check the current status and help me finish the pending Supabase evidence upload and Disputes API testing."

END OF PROJECT DOCUMENTATION
