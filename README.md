# Catalog Spec Check

A small, dependency-free JavaScript library for validating structured catalog data against explicit requirements. It distinguishes a confirmed match, a confirmed mismatch, and missing or incompatible evidence. This distinction helps prevent data gaps from being treated as successful matches.

## Quick start

Requires Node.js 18 or newer. No installation or API key is needed.

```js
import { validate } from './index.js';

const result = validate(
  { width: '900 mm', color: 'blue' },
  [
    { field: 'width', op: 'between', min: '80 cm', max: '1 m' },
    { field: 'color', op: 'equals', value: 'blue' }
  ]
);
console.log(result.status); // pass
```

## Supported rules

- `equals`: strict comparison of strings, booleans or finite numbers.
- `between`: inclusive numeric or unit-aware range; compatible units are converted to a common base. Supported units: mm, cm, m, in, ft, g, kg, lb.
- Each check returns `pass`, `fail`, or `unknown`. Overall failure takes precedence over unknown; empty rules produce unknown.

Only explicitly structured input is accepted. No product scraping, site automation, AI calls, automatic unit inference, or verification of the actual truth of seller claims. String equality is case-sensitive. Units must be explicit for physical quantities.

## Tests

```sh
npm test
```

## Status

Initial standalone prototype, independently implemented from recurring requirements-validation problems in catalog workflows. There is no claim of external adoption or production readiness. Source code is released under the MIT License. This package is not published to npm.
