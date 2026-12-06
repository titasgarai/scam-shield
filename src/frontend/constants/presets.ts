import type { InputChannel } from '@/shared/types/scan';

export interface ChannelMeta {
  id: InputChannel;
  label: string;
  senderLabel: string;
  senderPlaceholder: string;
  contentLabel: string;
  contentPlaceholder: string;
}

export interface ScamPreset {
  id: string;
  label: string;
  tag: 'High Risk Sample' | 'Safe Control';
  channel: InputChannel;
  senderOrUrl: string;
  content: string;
}

export const CHANNELS: readonly ChannelMeta[] = [
  {
    id: 'message',
    label: 'Message / SMS',
    senderLabel: 'Sender Number or ID (Optional)',
    senderPlaceholder: 'e.g., VM-SBIALT or +91-98XXXXXX',
    contentLabel: 'Paste suspicious SMS, WhatsApp, or Telegram message',
    contentPlaceholder: 'Paste the full message text including any links...',
  },
  {
    id: 'email',
    label: 'Suspicious Email',
    senderLabel: 'Sender Email Address (Optional)',
    senderPlaceholder: 'e.g., support@hdfc-verify-alert.xyz',
    contentLabel: 'Paste email subject and body',
    contentPlaceholder: 'Paste the email text, claims, and any embedded links...',
  },
  {
    id: 'website',
    label: 'Website / Link',
    senderLabel: 'Suspicious URL or Domain',
    senderPlaceholder: 'e.g., http://sbi-kyc-update.xyz/login',
    contentLabel: 'Describe what the site asks you to do (or paste page text)',
    contentPlaceholder: 'e.g., Asks for netbanking login, OTP, or UPI PIN to unlock account...',
  },
  {
    id: 'offer',
    label: 'Fake Offer',
    senderLabel: 'Offer Link or Contact Handle (Optional)',
    senderPlaceholder: 'e.g., https://t.me/quick_earn_jobs or bit.ly/reward',
    contentLabel: 'Paste the job, prize, cashback, or investment offer',
    contentPlaceholder: 'Paste the full offer terms, promised payout, and any upfront fee...',
  },
];

export const SCAM_PRESETS: readonly ScamPreset[] = [
  {
    id: 'bank-kyc-sms',
    label: 'Fake Bank KYC SMS',
    tag: 'High Risk Sample',
    channel: 'message',
    senderOrUrl: 'http://sbi-kyc-update.xyz/verify',
    content:
      'URGENT SBI Alert: Your account will be blocked within 2 hours due to expired PAN KYC. Update KYC immediately with OTP and netbanking password at http://sbi-kyc-update.xyz/verify',
  },
  {
    id: 'fake-job-offer',
    label: 'WhatsApp Job Offer',
    tag: 'High Risk Sample',
    channel: 'offer',
    senderOrUrl: 'https://bit.ly/daily-task-bonus',
    content:
      'Congratulations! Earn Rs. 5,000 daily with our part-time job on WhatsApp liking videos. Pay Rs. 999 registration fee to unlock your first payout and contact us on Telegram: t.me/fast_payout_hr',
  },
  {
    id: 'spoofed-website',
    label: 'Lookalike Login Site',
    tag: 'High Risk Sample',
    channel: 'website',
    senderOrUrl: 'http://xn--pypal-4ve.com/secure-login',
    content:
      'PayPal Security Notice: Unusual sign-in detected. Enter your password and CVV at http://xn--pypal-4ve.com/secure-login within 30 min to avoid permanent suspension.',
  },
  {
    id: 'legit-statement',
    label: 'Legitimate Bank Email',
    tag: 'Safe Control',
    channel: 'email',
    senderOrUrl: 'statements@hdfcbank.com',
    content:
      'Your monthly HDFC Bank savings account e-statement for November 2026 is ready. You can view it anytime by logging directly into the official mobile app or https://www.hdfcbank.com. HDFC Bank never asks for OTP or PIN.',
  },
];
