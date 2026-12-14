# StudyEye Email Reminder Service

A small Node.js backend service using **`node-cron`**, **`nodemailer`**, and **`firebase-admin`** to email students **1 day before** their study task deadline.

## Setup

1. Install dependencies inside this folder:
   ```bash
   cd email-reminder
   npm install
   ```

2. Add your Firebase service account key:
   - Open Firebase Console -> **Project Settings** -> **Service accounts** -> **Generate new private key**.
   - Save the downloaded JSON file as `email-reminder/serviceAccountKey.json`.

3. Create your `.env` file from `.env.example`:
   - Set `EMAIL_USER` to your Gmail address.
   - Set `EMAIL_PASS` to a 16-character **Gmail App Password** (from Google Account Security -> App passwords).

4. Run the reminder service:
   - Start daily scheduled job (runs at 8:00 AM every day):
     ```bash
     npm start
     ```
   - Or run immediately to test sending emails for tasks due tomorrow:
     ```bash
     npm run send-now
     ```
