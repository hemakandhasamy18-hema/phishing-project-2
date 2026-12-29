/**
 * Educational Email Pattern Checker
 * Analyzes pasted email sender, subject, and body for common phishing indicators.
 */

const URGENCY_PHRASES = [
  'urgent', 'immediately', 'within 24 hours', 'within 48 hours', 'act now',
  'account suspended', 'account will be closed', 'final notice', 'verify now',
  'action required', 'locked', 'unauthorized', 'expires today', 'limited time',
];

const CREDENTIAL_PHRASES = [
  'password', 'passcode', 'pin', 'ssn', 'social security', 'credit card',
  'bank account', 'login credentials', 'verify your account', 'confirm your identity',
  'billing information', 'wire transfer', 'gift card', 'otp', 'one-time code',
];

const GENERIC_GREETINGS = [
  'dear customer', 'dear user', 'dear valued customer', 'dear account holder',
  'hello user', 'dear member', 'dear client',
];

const REWARD_PHRASES = [
  'congratulations', 'you have won', 'claim your prize', 'free gift',
  'inheritance', 'lottery', 'refund approved', 'bonus payment',
];

const FREE_EMAIL_DOMAINS = [
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'protonmail.com', 'mail.com',
];

const CORPORATE_SENDER_HINTS = [
  'bank', 'paypal', 'microsoft', 'apple', 'amazon', 'irs', 'hr', 'payroll',
  'support', 'security', 'admin', 'it desk', 'helpdesk',
];

const analyzeEmailPattern = ({ sender = '', subject = '', body = '' }) => {
  const senderLower = String(sender).toLowerCase().trim();
  const subjectLower = String(subject).toLowerCase().trim();
  const bodyLower = String(body).toLowerCase().trim();
  const combined = `${subjectLower}\n${bodyLower}`;

  const indicators = [];
  let score = 0;

  const addFinding = (severity, points, title, description) => {
    score += points;
    indicators.push({ severity, title, description });
  };

  // Urgency language
  const urgencyMatches = URGENCY_PHRASES.filter((p) => combined.includes(p));
  if (urgencyMatches.length > 0) {
    addFinding(
      urgencyMatches.length >= 2 ? 'high' : 'medium',
      Math.min(urgencyMatches.length * 12, 28),
      'Urgency or Pressure Tactics',
      `Detected phrases creating false urgency: ${urgencyMatches.slice(0, 5).map((m) => `"${m}"`).join(', ')}.`
    );
  }

  // Credential or financial requests
  const credMatches = CREDENTIAL_PHRASES.filter((p) => combined.includes(p));
  if (credMatches.length > 0) {
    addFinding(
      'high',
      Math.min(credMatches.length * 14, 32),
      'Requests for Sensitive Information',
      `Mentions sensitive data or payment requests: ${credMatches.slice(0, 5).map((m) => `"${m}"`).join(', ')}.`
    );
  }

  // Generic greeting
  const genericMatch = GENERIC_GREETINGS.find((g) => bodyLower.includes(g));
  if (genericMatch) {
    addFinding(
      'low',
      10,
      'Generic Greeting',
      `Uses "${genericMatch}" instead of addressing you by your real name.`
    );
  }

  // Reward / too-good-to-be-true lures
  const rewardMatches = REWARD_PHRASES.filter((p) => combined.includes(p));
  if (rewardMatches.length > 0) {
    addFinding(
      'medium',
      18,
      'Prize / Reward Lure',
      `Contains classic bait language: ${rewardMatches.slice(0, 4).map((m) => `"${m}"`).join(', ')}.`
    );
  }

  // Sender domain spoofing hint
  if (senderLower) {
    const usesFreeEmail = FREE_EMAIL_DOMAINS.some((d) => senderLower.endsWith(`@${d}`));
    const claimsCorporate = CORPORATE_SENDER_HINTS.some(
      (h) => senderLower.includes(h) || subjectLower.includes(h)
    );
    if (usesFreeEmail && claimsCorporate) {
      addFinding(
        'high',
        26,
        'Suspicious Sender Domain',
        `Sender "${sender}" uses a free webmail provider while referencing a corporate, banking, or support role.`
      );
    }
    if (/(\d{2,}|[a-z]+-[a-z]+-|\.(xyz|top|tk|ml|click|icu)$)/.test(senderLower)) {
      addFinding(
        'medium',
        16,
        'Unusual Sender Address Pattern',
        `The sender address "${sender}" contains patterns common in disposable or lookalike phishing domains.`
      );
    }
  }

  // Embedded HTTP or raw IP links
  if (/http:\/\/[^\s]+/i.test(body)) {
    addFinding(
      'medium',
      16,
      'Insecure HTTP Link in Email',
      'The message body contains an unencrypted http:// link. Hover over links without clicking to verify their real target.'
    );
  }
  if (/https?:\/\/(?:\d{1,3}\.){3}\d{1,3}/i.test(body)) {
    addFinding(
      'high',
      28,
      'IP-Based Link in Email',
      'The message includes a link pointing to a raw IP address rather than a legitimate domain name.'
    );
  }

  // Attachment warning
  if (/\.(zip|exe|scr|js|docm|xlsm|bat|rar)\b/i.test(combined)) {
    addFinding(
      'high',
      24,
      'Risky Attachment File Type Mentioned',
      'References executable or macro-enabled file types that are frequently used to deliver malware.'
    );
  }

  const riskScore = Math.min(100, Math.round(score));
  const riskLevel = riskScore >= 60 ? 'High' : riskScore >= 30 ? 'Medium' : 'Low';

  const summary =
    riskLevel === 'High'
      ? 'This email exhibits strong phishing characteristics. Do not click links, download attachments, or reply with personal data.'
      : riskLevel === 'Medium'
      ? 'Several suspicious patterns were found. Verify the sender through an independent, official channel before taking action.'
      : 'Few or no common phishing patterns were detected, though you should always remain cautious with unexpected emails.';

  return {
    riskScore,
    riskLevel,
    indicators,
    summary,
  };
};

module.exports = { analyzeEmailPattern };
