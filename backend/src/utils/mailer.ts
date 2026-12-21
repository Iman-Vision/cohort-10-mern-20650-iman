import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../config/env.js";
import { AppError } from "./AppError.js";

let transporter: Transporter | undefined;

export const sendMail = async (to: string, subject: string, text: string): Promise<void> => {
  if (!env.smtp) {
    throw new AppError("Email is not configured on this server.", 503, "EMAIL_NOT_CONFIGURED");
  }
  transporter ??= nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  await transporter.sendMail({ from: env.smtp.from, to, subject, text });
};
