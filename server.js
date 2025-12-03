import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import axios from "axios";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// ========================
// 1. EMAIL (Gmail / SendGrid)
// ========================
app.post("/send-email", async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_SENDER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL_SENDER,
      to,
      subject,
      html
    });

    res.json({ ok: true });
  } catch (error) {
    console.error("Error email:", error);
    res.status(500).json({ ok: false, error });
  }
});

// ========================
// 2. WHATSAPP (Twilio API)
// ========================
app.post("/send-whatsapp", async (req, res) => {
  try {
    const { to, message } = req.body;

    const url = `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ID}/Messages.json`;

    const params = new URLSearchParams();
    params.append("To", `whatsapp:${to}`);
    params.append("From", `whatsapp:${process.env.TWILIO_NUMBER}`);
    params.append("Body", message);

    const result = await axios.post(url, params, {
      auth: {
        username: process.env.TWILIO_ID,
        password: process.env.TWILIO_TOKEN
      }
    });

    res.json({ ok: true, info: result.data });
  } catch (error) {
    console.error("Error WhatsApp:", error);
    res.status(500).json({ ok: false, error });
  }
});

// ========================
app.listen(3000, () => console.log("Backend listo en puerto 3000"));
