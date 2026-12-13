import nodemailer from 'nodemailer'

export function createMailer(cfg) {
  if (!cfg.smtpUrl) {
    return {
      async sendCode(email, code) {
        console.log(`[dev mail] sign-in code for ${email}: ${code}`)
      },
    }
  }
  const transport = nodemailer.createTransport(cfg.smtpUrl)
  return {
    async sendCode(email, code) {
      await transport.sendMail({
        from: cfg.mailFrom,
        to: email,
        subject: `Your sign-in code: ${code}`,
        text: `Your sign-in code is ${code}. It expires in 10 minutes.`,
      })
    },
  }
}
