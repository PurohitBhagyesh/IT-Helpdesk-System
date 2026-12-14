const crypto = require('crypto');

const KEYWORD_RULES = {
  NETWORK: ['wifi', 'wi-fi', 'internet', 'router', 'network', 'connection', 'vpn', 'dns', 'ethernet', 'ip', 'slow', 'bandwidth'],
  HARDWARE: ['laptop', 'keyboard', 'mouse', 'monitor', 'printer', 'screen', 'battery', 'charger', 'display', 'power', 'device', 'macbook', 'pc', 'hardware'],
  SOFTWARE: ['application', 'software', 'crash', 'error', 'install', 'update', 'browser', 'chrome', 'freeze', 'bug', 'app', 'excel', 'slack', 'outlook'],
  ACCESS: ['password', 'login', 'account', 'permission', 'access', 'username', 'locked', 'credential', 'auth', 'sign in', 'reset', 'mfa', '2fa']
};

const SOLUTIONS = {
  NETWORK: 'Verify your Wi-Fi or Ethernet adapter is enabled, toggle Airplane Mode, or check the nearest router/access point.',
  HARDWARE: 'Check power and display cables, verify battery delivery, and perform a 15-second hard power reset.',
  SOFTWARE: 'Restart the affected application, clear browser cache, and check for pending updates.',
  ACCESS: 'Verify Caps Lock and account email format, or request a directory credential reset.'
};

/**
 * Classifies an incident description into Category, Priority, and Suggested Solution.
 */
function analyzeProblem(description = '') {
  const lower = String(description).toLowerCase();
  const scores = { NETWORK: 0, HARDWARE: 0, SOFTWARE: 0, ACCESS: 0 };

  for (const [category, keywords] of Object.entries(KEYWORD_RULES)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[category] += 2;
    }
  }

  let bestCategory = 'SOFTWARE';
  let maxScore = 0;
  for (const [category, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      bestCategory = category;
    }
  }

  const highKeywords = ['urgent', 'emergency', 'outage', 'security', 'critical', 'black', 'stopped', 'broken', 'production', 'cannot work', 'down'];
  const lowKeywords = ['password', 'how to', 'inquiry', 'general', 'minor', 'feature', 'access request'];

  let priority = 'MEDIUM';
  if (highKeywords.some(k => lower.includes(k))) {
    priority = 'HIGH';
  } else if (lowKeywords.some(k => lower.includes(k))) {
    priority = 'LOW';
  }

  return {
    category: bestCategory,
    priority,
    suggestedSolution: SOLUTIONS[bestCategory]
  };
}

function hashPassword(plain) {
  return crypto.createHash('sha256').update(String(plain)).digest('hex');
}

module.exports = { analyzeProblem, hashPassword };
