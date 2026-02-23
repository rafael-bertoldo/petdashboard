import { Injectable } from '@nestjs/common';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer = require('nodemailer');

@Injectable()
export class MailService {
  private transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && port && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(port),
        secure: port === '465',
        auth: { user, pass },
      });
    } else {
      this.transporter = null;
    }
  }

  async sendUnlockCode(to: string, code: string): Promise<void> {
    const subject = 'Pet Dashboard – Código de desbloqueio';
    const html = `
      <p>Você solicitou o desbloqueio da sua conta.</p>
      <p><strong>Código de desbloqueio:</strong> <code style="font-size:18px;background:#f0f0f0;padding:4px 8px;">${code}</code></p>
      <p>Este código expira em 15 minutos. Se não foi você, ignore este e-mail.</p>
    `;

    if (this.transporter) {
      await this.transporter.sendMail({
        from: process.env.MAIL_FROM ?? 'noreply@petdashboard.local',
        to,
        subject,
        html,
      });
    } else {
      console.log('[MailService] No SMTP configured. Unlock code for', to, ':', code);
    }
  }
}
