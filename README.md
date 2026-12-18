# Platinum Urban Gloss — CartLetter demo

## Included
- Responsive premium detailing website
- Appointment request form with PostgreSQL persistence
- Admin API endpoints for appointment viewing/status updates
- WhatsApp contact, Google listing link, service sections and mobile navigation
- Security basics: Helmet, request size limit, API rate limiting, parameterised SQL, honeypot

## Important content notes
- This is an independent concept preview, not an official Platinum Urban Gloss website.
- Hero/gallery images are illustrative sample photography, not verified business work.
- Service categories are proposed placeholders; confirm the business's actual services and prices before launch.
- The listing snapshot reported 5.0/5 from 9 Google reviews. No customer review text is invented.

## Deploy (GitHub → Render)
1. Create a GitHub repository named `platinum-urban-gloss-demo`.
2. Upload all files in this folder (not the ZIP itself).
3. In Render, create a Blueprint from the repository; Render reads `render.yaml`.
4. Set `DATABASE_URL` to the internal URL of the Render PostgreSQL database.
5. Set `ADMIN_PASSWORD` to a unique long password. Keep it private.
6. Deploy and test `/api/health` and submit a test appointment.
7. Do not publish `.env`, database credentials or admin passwords.

## Admin endpoints
- Login: POST `/api/admin/login` with JSON `{ "password": "..." }`
- List: GET `/api/admin/appointments` with `Authorization: Bearer <SESSION_SECRET>`
- Update: PATCH `/api/admin/appointments/:id` with JSON `{ "status": "contacted" }`

The demo login returns a token equal to SESSION_SECRET. For a production client site, replace this simple demo authentication with proper session-based authentication, CSRF protection, role management and audit logging before handing it over.
