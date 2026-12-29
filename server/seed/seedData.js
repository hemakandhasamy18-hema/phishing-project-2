require('dotenv').config();
const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const EmailExample = require('../models/EmailExample');
const User = require('../models/User');

const sampleQuestions = [
  {
    question: 'Which URL is most likely a phishing attempt impersonating PayPal?',
    options: [
      'https://www.paypal.com/signin',
      'http://paypal.com.verify-account-now.xyz/login',
      'https://www.paypal.com/myaccount/summary',
      'https://developer.paypal.com/docs',
    ],
    correctAnswer: 1,
    explanation: 'The real domain is "verify-account-now.xyz", not "paypal.com". Attackers put trusted brand names in subdomains and use HTTP plus suspicious TLDs.',
    category: 'URL Safety',
    difficulty: 'Easy',
  },
  {
    question: 'What is a common psychological tactic used in phishing emails?',
    options: [
      'Providing clear contact information',
      'Creating a false sense of urgency or fear',
      'Addressing you by your full name',
      'Sending emails only during business hours',
    ],
    correctAnswer: 1,
    explanation: 'Phishers pressure victims with threats like "Your account will be suspended in 24 hours!" to make them act before thinking critically.',
    category: 'Social Engineering',
    difficulty: 'Easy',
  },
  {
    question: 'You receive an email from "support@bank-alerts-99.com" asking you to click a link and confirm your PIN. What should you do?',
    options: [
      'Click the link quickly to protect your account',
      'Reply asking if the email is legitimate',
      'Ignore the link and contact your bank via its official app or website',
      'Forward the email to your coworkers',
    ],
    correctAnswer: 2,
    explanation: 'Never use links or contact details inside a suspicious email. Always navigate directly to the official website or app.',
    category: 'Email Phishing',
    difficulty: 'Easy',
  },
  {
    question: 'Why is an email containing a link like "https://trusted.com@evil-site.top/login" dangerous?',
    options: [
      'The HTTPS prefix makes it automatically safe',
      'Browsers ignore everything before the "@" and navigate to "evil-site.top"',
      'It only works on mobile devices',
      'It is simply a malformed password reset link',
    ],
    correctAnswer: 1,
    explanation: 'In URL syntax, text before "@" is treated as user info, so the actual destination host is the domain after "@".',
    category: 'URL Safety',
    difficulty: 'Medium',
  },
  {
    question: 'Which email greeting is most commonly seen in mass phishing campaigns?',
    options: [
      'Hello Alex Morgan,',
      'Hi Jordan, regarding ticket #49210:',
      'Dear Valued Customer,',
      'Good morning Dr. Patel,',
    ],
    correctAnswer: 2,
    explanation: 'Mass phishing attacks rarely know the recipient\'s name and rely on generic greetings such as "Dear Valued Customer".',
    category: 'Email Phishing',
    difficulty: 'Easy',
  },
  {
    question: 'What does a padlock icon (HTTPS) in the browser address bar actually guarantee?',
    options: [
      'The website is 100% legitimate and trustworthy',
      'The connection between your browser and the site is encrypted',
      'The website has passed a government security audit',
      'The site cannot contain phishing forms',
    ],
    correctAnswer: 1,
    explanation: 'Many phishing sites now use free HTTPS certificates. The padlock only means encrypted transport — always verify the domain name itself.',
    category: 'URL Safety',
    difficulty: 'Medium',
  },
  {
    question: 'Which attachment file type is most risky when received unexpectedly via email?',
    options: [
      'invoice_report.txt',
      'payment_receipt.xlsm',
      'team_photo.png',
      'meeting_notes.pdf',
    ],
    correctAnswer: 1,
    explanation: '".xlsm" is a macro-enabled Excel workbook that can run malicious code if macros are enabled. Always verify unexpected attachments.',
    category: 'Email Phishing',
    difficulty: 'Medium',
  },
  {
    question: 'What is "spear phishing"?',
    options: [
      'A random spam email sent to millions of people',
      'A targeted phishing attack customized for a specific person or organization',
      'Phishing conducted only through Wi-Fi routers',
      'An automated antivirus alert',
    ],
    correctAnswer: 1,
    explanation: 'Spear phishing uses personalized details (such as job title, manager name, or recent projects) to trick a specific target.',
    category: 'Social Engineering',
    difficulty: 'Medium',
  },
  {
    question: 'What is the best defense if you accidentally entered your password on a phishing site?',
    options: [
      'Wait to see if anything unusual happens',
      'Delete the email and clear your browser history only',
      'Immediately change your password, enable MFA, and notify your IT/bank',
      'Reply to the attacker asking them to delete your data',
    ],
    correctAnswer: 2,
    explanation: 'Speed matters. Reset the password immediately (and anywhere you reused it), turn on Multi-Factor Authentication, and alert the relevant provider.',
    category: 'Password Security',
    difficulty: 'Easy',
  },
  {
    question: 'Which domain uses a potential Punycode / homograph attack technique?',
    options: [
      'https://github.com/login',
      'https://xn--pple-43d.com/verify',
      'https://support.google.com',
      'https://learn.microsoft.com',
    ],
    correctAnswer: 1,
    explanation: 'Domains starting with "xn--" use Punycode to encode international characters that can visually mimic letters like "a" in "apple".',
    category: 'URL Safety',
    difficulty: 'Hard',
  },
];

const sampleEmails = [
  {
    subject: 'URGENT: Your Account Will Be Suspended in 24 Hours!',
    senderName: 'Account Security Team',
    senderEmail: 'security-alert@micros0ft-verify.xyz',
    body: `Dear Valued Customer,

We detected unusual sign-in activity on your account. If you do not verify your identity within 24 hours, your account will be permanently suspended.

Click here to confirm your password immediately:
http://microsoft.login-verify.xyz/confirm

Thank you,
Security Desk`,
    isPhishing: true,
    category: 'Account Security',
    difficulty: 'Easy',
    indicators: [
      { label: 'Suspicious Sender', text: 'security-alert@micros0ft-verify.xyz', reason: 'Uses a zero instead of "o" in Microsoft and a high-risk .xyz domain.' },
      { label: 'False Urgency', text: 'suspended in 24 hours', reason: 'Pressures you to act quickly without verifying.' },
      { label: 'Generic Greeting', text: 'Dear Valued Customer', reason: 'Real providers usually address you by name.' },
      { label: 'Fake Link', text: 'http://microsoft.login-verify.xyz/confirm', reason: 'Insecure HTTP link pointing to a deceptive domain.' },
    ],
    explanation: 'This is a classic credential-harvesting phishing email combining typosquatting, urgency, a generic greeting, and a deceptive HTTP link.',
  },
  {
    subject: 'Monthly Security Newsletter — April Edition',
    senderName: 'Internal IT Security',
    senderEmail: 'security-newsletter@company.example',
    body: `Hi Team,

Here is our monthly security reminder:
- Enable multi-factor authentication (MFA) on all work accounts.
- Never approve unexpected push notifications.
- Report suspicious emails using the Outlook "Report Phishing" button.

No action or login is required from this email.

Best regards,
IT Security Team`,
    isPhishing: false,
    category: 'IT Support',
    difficulty: 'Easy',
    indicators: [],
    explanation: 'This is a legitimate informational email. It uses a consistent internal sender domain, asks for no credentials or urgent clicks, and gives helpful advice.',
  },
  {
    subject: 'Overdue Invoice #INV-88421 — Immediate Wire Transfer',
    senderName: 'Billing Department',
    senderEmail: 'billing.desk92@gmail.com',
    body: `Dear Client,

Your invoice #INV-88421 for $4,850.00 is overdue. Please open the attached file invoice_88421.xlsm and complete the wire transfer to our updated bank account today to avoid late fees.

Regards,
Accounts Receivable`,
    isPhishing: true,
    category: 'Invoice',
    difficulty: 'Medium',
    indicators: [
      { label: 'Free Email Domain', text: 'billing.desk92@gmail.com', reason: 'Legitimate corporate billing departments do not use random Gmail addresses.' },
      { label: 'Risky Attachment', text: 'invoice_88421.xlsm', reason: 'Macro-enabled Excel files can execute malware.' },
      { label: 'Financial Pressure', text: 'wire transfer ... today', reason: 'Requests an irreversible payment change with urgency.' },
    ],
    explanation: 'Business Email Compromise (BEC) and invoice scams use urgent payment requests and macro-enabled attachments from spoofed or free email accounts.',
  },
  {
    subject: 'Delivery Attempt Failed — Reschedule Now',
    senderName: 'Express Courier',
    senderEmail: 'tracking@parcel-redelivery.top',
    body: `Hello User,

We attempted to deliver your package today but no one was home. Pay a $1.99 redelivery fee within 12 hours or your parcel will be returned to sender.

Reschedule here: http://198.51.100.42/parcel/pay`,
    isPhishing: true,
    category: 'Shipping',
    difficulty: 'Easy',
    indicators: [
      { label: 'Suspicious TLD', text: 'parcel-redelivery.top', reason: 'Courier companies use their official domains, not .top domains.' },
      { label: 'IP-Based Link', text: 'http://198.51.100.42/parcel/pay', reason: 'Points to a raw IP address over unencrypted HTTP.' },
      { label: 'Small Fee Lure', text: '$1.99 redelivery fee', reason: 'Small fees are used to steal full credit card details.' },
    ],
    explanation: 'Package delivery phishing lures victims with a small fee to harvest credit card numbers via an unencrypted IP-based URL.',
  },
  {
    subject: 'Your Order Confirmation #ORD-55219',
    senderName: 'Northwind Books',
    senderEmail: 'orders@northwindbooks.example',
    body: `Hi Maya,

Thank you for your order! Your book "Practical Cybersecurity" is scheduled to ship on Thursday.

You can track your shipment anytime by signing in directly to your Northwind Books account. We never ask for your password via email.

Thank you for shopping with us,
Northwind Books`,
    isPhishing: false,
    category: 'General',
    difficulty: 'Easy',
    indicators: [],
    explanation: 'Legitimate order confirmation: addresses the customer by name, matches the company domain, avoids urgent threats, and does not include suspicious links.',
  },
  {
    subject: 'Updated Payroll Direct Deposit Form Required',
    senderName: 'HR Payroll',
    senderEmail: 'hr-payroll-update@company-benefits.club',
    body: `Dear Member,

Due to a payroll migration, all employees must submit their bank routing and account numbers before 5:00 PM today or salary payments will be delayed.

Reply directly to this email with your details or login at:
https://bit.ly/3xFakePayroll`,
    isPhishing: true,
    category: 'HR / Payroll',
    difficulty: 'Hard',
    indicators: [
      { label: 'Lookalike Domain', text: 'company-benefits.club', reason: 'HR emails come from your organization\'s primary domain, not a .club lookalike.' },
      { label: 'URL Shortener', text: 'https://bit.ly/3xFakePayroll', reason: 'Hides the true destination of the link.' },
      { label: 'Sensitive Request', text: 'bank routing and account numbers', reason: 'Asks you to email banking details directly.' },
    ],
    explanation: 'Payroll diversion attacks impersonate HR to steal direct deposit funds. Always confirm payroll changes directly with HR inside your company intranet.',
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    await Quiz.deleteMany({});
    await Quiz.insertMany(sampleQuestions);
    console.log(`Seeded ${sampleQuestions.length} quiz questions.`);

    await EmailExample.deleteMany({});
    await EmailExample.insertMany(sampleEmails);
    console.log(`Seeded ${sampleEmails.length} email examples.`);

    // Create default demo admin if not already present (change password in production!)
    const adminEmail = 'admin@phishguard.local';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Platform Admin',
        email: adminEmail,
        password: process.env.SEED_ADMIN_PASSWORD || 'Admin@12345',
        role: 'admin',
      });
      console.log(`Created demo admin account: ${adminEmail}`);
    } else {
      console.log('Demo admin account already exists.');
    }

    console.log('Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
