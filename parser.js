// CIN and LLPIN validation and decoding logic

export const STATE_CODES = {
  AN: 'Andaman & Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DD: 'Daman & Diu',
  DL: 'Delhi',
  DN: 'Dadra & Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu & Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  OD: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TS: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  UK: 'Uttarakhand',
  UR: 'Uttarakhand',
  UP: 'Uttar Pradesh',
  WB: 'West Bengal',
};

export const COMPANY_TYPES = {
  PLC: 'Public Limited Company',
  PTC: 'Private Limited Company',
  OPC: 'One Person Company',
  GOI: 'Government of India Company',
  SGC: 'State Government Company',
  NPL: 'Not-for-Profit (Section 8)',
  ULL: 'Unlimited Liability Company',
  FTC: 'Foreign Company',
  GAP: 'Government-aided Public Company',
  GAT: 'Government-aided Private Company',
};

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Parse and validate a single CIN or LLPIN string.
 * @param {string} rawInput
 * @returns {object} Parsed result
 */
export function parseIdentifier(rawInput) {
  const input = rawInput.trim().toUpperCase();

  if (!input) {
    return null;
  }

  // Check if it looks like an LLPIN (contains hyphen or is 7-8 chars starting with letters)
  if (input.includes('-') || (input.length <= 10 && /^[A-Z]{3}/.test(input))) {
    return parseLLPIN(input, rawInput.trim());
  }

  return parseCIN(input, rawInput.trim());
}

function parseLLPIN(input, original) {
  const errors = [];

  if (!input.includes('-')) {
    errors.push('Missing hyphen (expected format: AAA-1234)');
  } else {
    const parts = input.split('-');
    if (parts.length !== 2) {
      errors.push('Invalid hyphen placement (expected format: AAA-1234)');
    } else {
      const [letters, digits] = parts;
      if (!/^[A-Z]{3}$/.test(letters)) {
        errors.push(`First part "${letters}" must be 3 letters (A–Z)`);
      }
      if (!/^\d{4}$/.test(digits)) {
        errors.push(`Second part "${digits}" must be 4 digits (0–9)`);
      }
    }
  }

  if (errors.length > 0) {
    return {
      raw: original,
      normalized: input,
      valid: false,
      entityType: 'LLP',
      listed: '—',
      state: '—',
      year: '—',
      companyType: '—',
      errors,
    };
  }

  return {
    raw: original,
    normalized: input,
    valid: true,
    entityType: 'LLP',
    listed: 'Unlisted',
    state: 'Not encoded in LLPIN',
    year: 'Not encoded in LLPIN',
    companyType: 'Limited Liability Partnership',
    errors: [],
  };
}

function parseCIN(input, original) {
  const errors = [];

  if (input.length !== 21) {
    errors.push(`Expected 21 characters, got ${input.length}`);
    return {
      raw: original,
      normalized: input,
      valid: false,
      entityType: 'Company',
      listed: '—',
      state: '—',
      year: '—',
      companyType: '—',
      errors,
    };
  }

  const listingChar = input[0];
  const industryCode = input.slice(1, 6);
  const stateCode = input.slice(6, 8);
  const yearStr = input.slice(8, 12);
  const typeCode = input.slice(12, 15);
  const rocNumber = input.slice(15, 21);

  let listed = '—';
  if (listingChar === 'L') {
    listed = 'Listed';
  } else if (listingChar === 'U') {
    listed = 'Unlisted';
  } else {
    errors.push(`1st character "${listingChar}" must be L (Listed) or U (Unlisted)`);
  }

  if (!/^\d{5}$/.test(industryCode)) {
    errors.push(`Characters 2–6 "${industryCode}" must be a 5-digit industry code`);
  }

  const state = STATE_CODES[stateCode] || '—';
  if (!STATE_CODES[stateCode]) {
    errors.push(`Characters 7–8 "${stateCode}" is not a valid Indian state/UT code`);
  }

  let year = '—';
  if (!/^\d{4}$/.test(yearStr)) {
    errors.push(`Characters 9–12 "${yearStr}" must be a 4-digit year`);
  } else {
    const yearNum = parseInt(yearStr, 10);
    if (yearNum < 1850 || yearNum > CURRENT_YEAR) {
      errors.push(`Year "${yearStr}" is out of valid range (1850–${CURRENT_YEAR})`);
    } else {
      year = yearStr;
    }
  }

  const companyType = COMPANY_TYPES[typeCode] || '—';
  if (!COMPANY_TYPES[typeCode]) {
    errors.push(`Characters 13–15 "${typeCode}" is not a recognized company type`);
  }

  if (!/^\d{6}$/.test(rocNumber)) {
    errors.push(`Last 6 characters "${rocNumber}" must be digits (ROC registration no.)`);
  }

  return {
    raw: original,
    normalized: input,
    valid: errors.length === 0,
    entityType: 'Company',
    listed: errors.length === 0 ? listed : listed !== '—' ? listed : '—',
    state,
    year,
    companyType,
    errors,
  };
}

/**
 * Parse a multiline string of CINs and LLPINs.
 * @param {string} text
 * @returns {Array<object>}
 */
export function parseBatch(text) {
  if (!text || !text.trim()) {
    return [];
  }
  const lines = text.split(/\r?\n/);
  const results = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const parsed = parseIdentifier(line);
    if (parsed) {
      results.push({ lineNumber: i + 1, ...parsed });
    }
  }
  return results;
}
