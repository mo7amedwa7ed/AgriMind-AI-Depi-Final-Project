/** Normalize a response to an array of flat row objects. */
export function toRows(payload) {
  const arr = Array.isArray(payload) ? payload : payload?.data || payload?.rows || [];
  return Array.isArray(arr) ? arr.filter((r) => r && typeof r === "object") : [];
}

/** Columns where at least 80% of rows hold finite numbers. */
export function numericColumns(rows) {
  if (!rows.length) return [];
  return Object.keys(rows[0]).filter((k) => {
    const ok = rows.filter((r) => r[k] !== null && r[k] !== "" && Number.isFinite(Number(r[k]))).length;
    return ok / rows.length >= 0.8;
  });
}

export function pearson(rows, a, b) {
  const pairs = rows
    .map((r) => [Number(r[a]), Number(r[b])])
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  const n = pairs.length;
  if (n < 3) return null;
  const mx = pairs.reduce((s, p) => s + p[0], 0) / n;
  const my = pairs.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  pairs.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
  if (sxx === 0 || syy === 0) return null;
  return sxy / Math.sqrt(sxx * syy);
}

export function correlationMatrix(rows, cols) {
  return cols.map((a) => cols.map((b) => (a === b ? 1 : pearson(rows, a, b))));
}

/** Strongest absolute correlations between distinct columns. */
export function topPairs(rows, cols, limit = 4) {
  const out = [];
  for (let i = 0; i < cols.length; i++)
    for (let j = i + 1; j < cols.length; j++) {
      const r = pearson(rows, cols[i], cols[j]);
      if (r !== null) out.push({ a: cols[i], b: cols[j], r });
    }
  return out.sort((x, y) => Math.abs(y.r) - Math.abs(x.r)).slice(0, limit);
}

export const prettify = (k) => k.replace(/[_-]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());


export function topPairsFromMatrix(labels = [], matrix = [], limit = 4) {
  const pairs = [];

  for (let i = 0; i < labels.length; i++) {
    for (let j = i + 1; j < labels.length; j++) {
      const value = matrix[i]?.[j];

      if (typeof value !== "number" || !Number.isFinite(value)) {
        continue;
      }

      pairs.push({ x: labels[i], y: labels[j], r: value });
    }
  }

  return pairs
    .sort((a, b) => Math.abs(b.r) - Math.abs(a.r))
    .slice(0, limit);
}

  String(key)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
