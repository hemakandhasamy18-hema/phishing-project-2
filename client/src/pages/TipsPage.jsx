const tips = [
  {
    icon: '🔍',
    title: 'Inspect the Sender Domain',
    desc: 'Look past the display name. Check for subtle typos like "micros0ft-verify.xyz" or corporate roles using free webmail domains like Gmail.',
  },
  {
    icon: '⏳',
    title: 'Resist Artificial Urgency',
    desc: 'Scammers threaten immediate account suspension, legal action, or missed payments so you click before verifying.',
  },
  {
    icon: '🔗',
    title: 'Hover Before You Click',
    desc: 'Never trust link text alone. Check the actual destination URL, avoid raw IP links, and watch for "@" redirects or URL shorteners.',
  },
  {
    icon: '🔐',
    title: 'Enable Multi-Factor Authentication (MFA)',
    desc: 'Even if your password is exposed on a phishing site, MFA blocks attackers from signing in without your second factor.',
  },
  {
    icon: '📎',
    title: 'Treat Unexpected Attachments as Risky',
    desc: 'Avoid opening unsolicited .zip, .exe, .xlsm, or .docm files. Verify with the sender through a separate channel first.',
  },
  {
    icon: '📞',
    title: 'Verify Out-of-Band',
    desc: 'When an email asks for credentials, wire transfers, or payroll updates, call the organization or open their official app directly.',
  },
];

export const TipsPage = () => (
  <div>
    <div className="page-header">
      <div>
        <h1>Phishing Awareness Tips</h1>
        <p>Practical cybersecurity habits to protect your accounts and personal information.</p>
      </div>
    </div>

    <div className="features-grid" style={{ padding: 0, maxWidth: '100%' }}>
      {tips.map((tip) => (
        <div key={tip.title} className="card">
          <div style={{ fontSize: '1.8rem', marginBottom: 10 }}>{tip.icon}</div>
          <h3 style={{ marginBottom: 8 }}>{tip.title}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{tip.desc}</p>
        </div>
      ))}
    </div>
  </div>
);
