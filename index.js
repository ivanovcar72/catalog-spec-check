// Independent, generic implementation. No marketplace integrations or private data.
const UNITS = Object.freeze({
  mm: ['length', 1], cm: ['length', 10], m: ['length', 1000],
  in: ['length', 25.4], ft: ['length', 304.8],
  g: ['mass', 1], kg: ['mass', 1000], lb: ['mass', 453.59237]
});
const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const finite = n => typeof n === 'number' && Number.isFinite(n);

export function quantity(value) {
  if (finite(value)) return {amount: value, dimension: 'scalar'};
  if (typeof value !== 'string') return null;
  const m = value.trim().match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*([a-z]+)$/i);
  if (!m || !own(UNITS, m[2].toLowerCase())) return null;
  const [dimension, scale] = UNITS[m[2].toLowerCase()];
  const amount = Number(m[1]) * scale;
  return finite(amount) ? {amount, dimension} : null;
}

function checkRule(rule) {
  if (!rule || typeof rule.field !== 'string' || !rule.field.trim())
    throw new TypeError('Every rule needs a field name');
  if (rule.op === 'equals') {
    if (!['string', 'number', 'boolean'].includes(typeof rule.value) ||
        (typeof rule.value === 'number' && !finite(rule.value)))
      throw new TypeError('equals requires a finite primitive');
    return;
  }
  if (rule.op === 'between') {
    const min = quantity(rule.min), max = quantity(rule.max);
    if (!min || !max || min.dimension !== max.dimension || min.amount > max.amount)
      throw new TypeError('between requires compatible ordered bounds');
    return;
  }
  throw new TypeError('Unknown rule operator');
}

export function validate(spec, rules) {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec) || !Array.isArray(rules))
    throw new TypeError('Expected a specification object and a rules array');
  for (const rule of rules) checkRule(rule);
  const checks = rules.map(rule => {
    const base = {field: rule.field, op: rule.op};
    if (!own(spec, rule.field) || spec[rule.field] === null || spec[rule.field] === undefined || spec[rule.field] === '')
      return {...base, status: 'unknown', reason: 'missing_value'};
    const observed = spec[rule.field];
    if (rule.op === 'equals') {
      if (typeof observed !== typeof rule.value || (typeof observed === 'number' && !finite(observed)))
        return {...base, status: 'unknown', reason: 'incompatible_value'};
      return {...base, status: observed === rule.value ? 'pass' : 'fail'};
    }
    const value = quantity(observed), min = quantity(rule.min), max = quantity(rule.max);
    if (!value || value.dimension !== min.dimension)
      return {...base, status: 'unknown', reason: 'incompatible_unit_or_value'};
    const tolerance = 8 * Number.EPSILON * Math.max(1, Math.abs(value.amount), Math.abs(min.amount), Math.abs(max.amount));
    return {...base, status: value.amount >= min.amount - tolerance && value.amount <= max.amount + tolerance ? 'pass' : 'fail'};
  });
  const status = checks.some(c => c.status === 'fail') ? 'fail'
    : !checks.length || checks.some(c => c.status === 'unknown') ? 'unknown' : 'pass';
  return {status, checks};
}
