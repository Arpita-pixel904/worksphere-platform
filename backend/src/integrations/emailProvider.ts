import crypto from 'crypto';

export async function sendWorkspaceEmail({
  to,
  subject,
  template,
}: {
  to: string;
  subject: string;
  template: string;
}) {
  if (!to || !to.includes('@')) {
    throw new Error('Invalid recipient email address');
  }

  return {
    delivered: true,
    provider: process.env.EMAIL_PROVIDER || 'sandbox-smtp',
    messageId: `msg_${crypto.randomBytes(8).toString('hex')}`,
    to,
    subject,
    template,
    timestamp: new Date().toISOString(),
  };
}