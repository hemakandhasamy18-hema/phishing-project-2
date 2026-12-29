/**
 * Safe Static URL Analyzer
 * IMPORTANT: Never fetches, resolves, or opens the submitted URL.
 * Performs purely lexical and structural pattern analysis.
 */

const SUSPICIOUS_TLDS = [
  '.xyz', '.top', '.club', '.work', '.click', '.link', '.info', '.online',
  '.site', '.icu', '.gq', '.ml', '.cf', '.tk', '.ga', '.zip', '.mov', '.support',
  '.security', '.verify', '.account', '.login', '.update', '.bank',
];

const SHORTENER_DOMAINS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'cutt.ly', 'rb.gy', 'shorturl.at', 'rebrand.ly',
];

const SUSPICIOUS_KEYWORDS = [
  'login', 'signin', 'sign-in', 'verify', 'verification', 'secure', 'account',
  'update', 'confirm', 'banking', 'password', 'credential', 'wallet', 'suspend',
  'suspended', 'alert', 'urgent', 'unlock', 'billing', 'invoice', 'payment',
  'paypal', 'microsoft', 'apple', 'amazon', 'google', 'netflix', 'support',
];

const BRAND_NAMES = [
  'paypal', 'google', 'microsoft', 'apple', 'amazon', 'netflix', 'facebook',
  'instagram', 'linkedin', 'chase', 'wellsfargo', 'bankofamerica', 'citibank',
  'dropbox', 'docusign', 'steam', 'github',
];

const normalizeUrl = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return { error: 'URL cannot be empty' };
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return { dangerousScheme: true, raw: trimmed };
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    return { parsed, hadScheme: /^https?:\/\//i.test(trimmed), raw: trimmed };
  } catch {
    return { error: 'Invalid URL format. Please enter a valid web address (e.g., https://example.com).' };
  }
};

const isIPv4 = (hostname) => /^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname);
const isIPv6 = (hostname) => hostname.startsWith('[') && hostname.endsWith(']');

const analyzeUrl = (rawUrl) => {
  const normalized = normalizeUrl(rawUrl);

  if (normalized.error) {
    return { error: normalized.error };
  }

  if (normalized.dangerousScheme) {
    return {
      url: normalized.raw,
      riskScore: 100,
      riskLevel: 'High',
      indicators: [
        {
          type: 'dangerous_scheme',
          severity: 'high',
          title: 'Dangerous URL Scheme Detected',
          description: 'URLs starting with javascript:, data:, vbscript:, or file: can execute code or expose local resources.',
        },
      ],
      summary: 'High risk: This URL uses a dangerous non-web protocol scheme and should never be opened.',
    };
  }

  const { parsed, hadScheme, raw } = normalized;
  const hostname = parsed.hostname.toLowerCase();
  const fullUrl = parsed.href;
  const lowerUrl = fullUrl.toLowerCase();
  const indicators = [];
  let score = 0;

  const addIndicator = (type, severity, points, title, description) => {
    score += points;
    indicators.push({ type, severity, title, description });
  };

  // 1. HTTPS check
  if (parsed.protocol !== 'https:') {
    addIndicator(
      'no_https',
      'medium',
      hadScheme ? 20 : 12,
      'Missing HTTPS Encryption',
      'The URL does not use HTTPS. Unencrypted HTTP connections can be intercepted and are common on phishing pages.'
    );
  }

  // 2. IP-based URL
  if (isIPv4(hostname) || isIPv6(hostname)) {
    addIndicator(
      'ip_address',
      'high',
      35,
      'IP Address Used Instead of Domain',
      `The host (${hostname}) is a raw IP address. Legitimate organizations almost always use recognizable domain names.`
    );
  }

  // 3. @ symbol in URL (misleading authority trick)
  if (raw.includes('@')) {
    addIndicator(
      'at_symbol',
      'high',
      30,
      'Contains "@" Symbol (Misleading Link)',
      'Attackers insert "@" so everything before it looks like a trusted site while the browser actually navigates after it.'
    );
  }

  // 4. URL length
  if (fullUrl.length > 75) {
    addIndicator(
      'long_url',
      fullUrl.length > 120 ? 'medium' : 'low',
      fullUrl.length > 120 ? 15 : 8,
      'Unusually Long URL',
      `This URL is ${fullUrl.length} characters long. Long URLs are often used to hide the true destination or pack tracking/obfuscation data.`
    );
  }

  // 5. Excessive subdomains
  const parts = hostname.split('.').filter(Boolean);
  if (!isIPv4(hostname) && parts.length > 3) {
    addIndicator(
      'subdomains',
      'medium',
      parts.length > 4 ? 22 : 14,
      'Excessive Subdomains',
      `The domain contains ${parts.length - 2} subdomains (${hostname}). Phishing kits frequently bury the real domain behind fake brand subdomains.`
    );
  }

  // 6. Suspicious TLD
  const matchedTld = SUSPICIOUS_TLDS.find((tld) => hostname.endsWith(tld));
  if (matchedTld) {
    addIndicator(
      'suspicious_tld',
      'medium',
      18,
      'High-Risk Top-Level Domain (TLD)',
      `The domain ends in "${matchedTld}", a TLD frequently abused for disposable phishing campaigns.`
    );
  }

  // 7. URL shortener
  if (SHORTENER_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`))) {
    addIndicator(
      'url_shortener',
      'medium',
      18,
      'URL Shortener Detected',
      'Shortened links obscure the real destination domain. Verify where it leads before trusting it.'
    );
  }

  // 8. Brand impersonation in subdomain or hyphenated lookalike
  const registeredDomain = parts.length >= 2 ? parts.slice(-2).join('.') : hostname;
  const subdomainPart = parts.length > 2 ? parts.slice(0, -2).join('.') : '';
  const impersonatedBrand = BRAND_NAMES.find((brand) => {
    const inSubdomain = subdomainPart.includes(brand);
    const lookalikeInDomain = registeredDomain.includes(brand) && !registeredDomain.startsWith(`${brand}.`);
    return inSubdomain || lookalikeInDomain;
  });

  if (impersonatedBrand) {
    addIndicator(
      'brand_impersonation',
      'high',
      30,
      `Possible Brand Impersonation ("${impersonatedBrand}")`,
      `The word "${impersonatedBrand}" appears in a suspicious position on domain "${registeredDomain}". Check whether this is truly the official website.`
    );
  }

  // 9. Suspicious phishing keywords in host/path
  const pathAndHost = `${hostname}${parsed.pathname}${parsed.search}`.toLowerCase();
  const matchedKeywords = SUSPICIOUS_KEYWORDS.filter((kw) => pathAndHost.includes(kw));
  if (matchedKeywords.length > 0) {
    const uniqueKw = [...new Set(matchedKeywords)].slice(0, 6);
    const pts = Math.min(uniqueKw.length * 6, 22);
    addIndicator(
      'suspicious_keywords',
      uniqueKw.length >= 3 ? 'high' : 'low',
      pts,
      'Sensitive / Action Keywords Found',
      `Detected keywords commonly used in phishing lures: ${uniqueKw.join(', ')}.`
    );
  }

  // 10. Excessive hyphens in domain
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 2) {
    addIndicator(
      'hyphens',
      'medium',
      hyphenCount >= 4 ? 18 : 10,
      'Multiple Hyphens in Domain',
      `The hostname contains ${hyphenCount} hyphens. Attackers often combine brand words with hyphens (e.g., secure-login-bank.com).`
    );
  }

  // 11. Punycode / IDN homograph indicator
  if (hostname.includes('xn--')) {
    addIndicator(
      'punycode',
      'high',
      28,
      'Punycode / Homograph Domain Detected',
      'The domain contains "xn--", which can be used to render lookalike Unicode characters mimicking legitimate brands.'
    );
  }

  // 12. Non-standard port
  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    addIndicator(
      'non_standard_port',
      'medium',
      15,
      'Non-Standard Port Specified',
      `The URL specifies port ${parsed.port}, which is unusual for legitimate public web services.`
    );
  }

  // 13. Heavy percent-encoding / unusual characters
  const encodedMatches = (lowerUrl.match(/%[0-9a-f]{2}/g) || []).length;
  if (encodedMatches >= 4 || (lowerUrl.match(/\/\//g) || []).length > 1) {
    addIndicator(
      'obfuscation',
      'medium',
      16,
      'URL Obfuscation Patterns',
      'Excessive URL encoding or double slashes detected in the path, often used to hide malicious redirects.'
    );
  }

  const riskScore = Math.min(100, Math.round(score));
  let riskLevel = 'Low';
  if (riskScore >= 60) {
    riskLevel = 'High';
  } else if (riskScore >= 30) {
    riskLevel = 'Medium';
  }

  let summary = '';
  if (riskLevel === 'Low') {
    summary = 'No major phishing indicators were detected. Still remain cautious with unexpected links and verify the sender.';
  } else if (riskLevel === 'Medium') {
    summary = 'This URL shows several suspicious characteristics. Do not enter credentials or download files without verifying it independently.';
  } else {
    summary = 'High phishing risk detected! Multiple strong warning signs were found. Do NOT open this link or share any personal information.';
  }

  return {
    url: raw,
    riskScore,
    riskLevel,
    indicators,
    summary,
  };
};

module.exports = { analyzeUrl };
