export function flattenKeys(value, prefix = '') {
  if (Array.isArray(value)) {
    if (value.length === 0) return [prefix];
    return value.flatMap((item, index) =>
      flattenKeys(item, prefix ? `${prefix}.${index}` : `${index}`),
    );
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value);
    if (entries.length === 0) return [prefix];
    return entries.flatMap(([key, child]) => flattenKeys(child, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

export function findLocaleKeyMismatches(messagesByLocale, reference) {
  const problems = [];
  const referenceMessages = messagesByLocale[reference];
  if (!referenceMessages) return [`missing reference locale "${reference}"`];

  const referenceKeys = new Set(flattenKeys(referenceMessages));

  for (const [locale, messages] of Object.entries(messagesByLocale)) {
    if (locale === reference) continue;
    const keys = new Set(flattenKeys(messages));
    for (const key of referenceKeys) {
      if (!keys.has(key)) problems.push(`[${locale}] missing "${key}" (present in ${reference})`);
    }
    for (const key of keys) {
      if (!referenceKeys.has(key))
        problems.push(`[${locale}] has extra "${key}" (not in ${reference})`);
    }
  }

  return problems;
}
