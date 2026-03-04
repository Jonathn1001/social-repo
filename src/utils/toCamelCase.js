/**
 * Convert a snake_case string to camelCase.
 * e.g. "created_at" → "createdAt"
 *
 * @param {string} str
 * @returns {string}
 */
const snakeToCamel = (str) =>
  str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());

/**
 * Recursively transform all object keys from snake_case to camelCase.
 * Handles plain objects and arrays; other values are returned as-is.
 *
 * @param {unknown} value
 * @returns {unknown}
 */
const toCamelCase = (value) => {
  if (Array.isArray(value)) {
    return value.map(toCamelCase);
  }

  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [
        snakeToCamel(key),
        toCamelCase(val),
      ]),
    );
  }

  return value;
};

module.exports = { toCamelCase };
