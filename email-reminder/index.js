require("dotenv").config();
const fs = require("fs");
const path = require("path");
const admin = require("firebase-admin");
const cron = require("node-cron");
const nodemailer = require("nodemailer");

const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");

if (!fs.existsSync(serviceAccountPath)) {
  console.error(
    "Missing serviceAccountKey.json! Download it from Firebase Console -> Project Settings -> Service accounts -> Generate new private key, and save it in email-reminder/serviceAccountKey.json."
  );
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

function getTomorrowDateString() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function sendDeadlineEmails() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error(
      "[StudyEye Email] Missing EMAIL_USER or EMAIL_PASS in email-reminder/.env"
    );
    return;
  }

  const tomorrow = getTomorrowDateString();
  console.log(`[StudyEye Email] Checking tasks due tomorrow (${tomorrow})...`);

  try {
    const snapshot = await db
      .collection("tasks")
      .where("dueDate", "==", tomorrow)
      .get();

    if (snapshot.empty) {
      console.log("[StudyEye Email] No tasks due tomorrow.");
      return;
    }

    for (const taskDoc of snapshot.docs) {
      const task = taskDoc.data();

      if (task.isCompleted === true || task.reminderEmailSent === true) {
        continue;
      }

      const userSnap = await db.collection("users").doc(task.userId).get();
      let studentEmail = userSnap.exists ? userSnap.data().email : null;
      let studentName = userSnap.exists
        ? userSnap.data().fullName || "Student"
        : "Student";

      if (!studentEmail) {
        try {
          const authUser = await admin.auth().getUser(task.userId);
          studentEmail = authUser.email || null;
          studentName = authUser.displayName || studentName;
        } catch {
          studentEmail = null;
        }
      }

      if (!studentEmail) {
        console.log(`[StudyEye Email] Email not found for task: ${taskDoc.id}`);
        continue;
      }

      await transporter.sendMail({
        from: `"StudyEye Reminder" <${process.env.EMAIL_USER}>`,
        to: studentEmail,
        subject: `Deadline Soon: "${task.title}" is due tomorrow!`,
        text: `Hello ${studentName},\n\nYour study task "${task.title}" (${task.subject || "General"}) is due tomorrow (${task.dueDate}).\n\nDescription: ${task.description || "No description"}\n\nKeep going! You're doing great!\n- StudyEye`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 16px; color: #1E293B;">
            <h2 style="color: #1D63DC;">StudyEye Deadline Reminder</h2>
            <p>Hello <strong>${studentName}</strong>,</p>
            <p>Your study task is due <strong>tomorrow (${task.dueDate})</strong>:</p>
            <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px;">
              <p style="margin: 4px 0;"><strong>Task:</strong> ${task.title}</p>
              <p style="margin: 4px 0;"><strong>Subject:</strong> ${task.subject || "General"}</p>
              <p style="margin: 4px 0;"><strong>Description:</strong> ${task.description || "No description"}</p>
            </div>
            <p style="margin-top: 16px;">Keep going! You're doing great!<br/><strong>StudyEye</strong></p>
          </div>
        `,
      });

      await taskDoc.ref.update({ reminderEmailSent: true });
      console.log(`[StudyEye Email] Sent reminder to ${studentEmail} for "${task.title}"`);
    }
  } catch (error) {
    console.error("[StudyEye Email] Error sending reminders:", error);
  }
}

if (process.argv.includes("--now")) {
  sendDeadlineEmails().then(() => process.exit(0));
} else {
  const schedule = process.env.CRON_SCHEDULE || "0 8 * * *";
  console.log(`[StudyEye Email] Cron service started. Schedule: "${schedule}"`);
  cron.schedule(schedule, sendDeadlineEmails);
}
