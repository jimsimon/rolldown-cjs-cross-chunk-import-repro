# Rolldown CJS Cross-Chunk Import Reproduction

This is a minimal reproduction for a Rolldown `1.1.1` output bug involving a CommonJS-wrapped ESM entry module and a cross-chunk import whose canonical local name collides with a local `var` in the importer.

The source is intentionally generic and does not contain application-specific code.

## Issue

`src/entry.js` is an ESM module that imports `SharedEnum` from `src/dependency.js`.

The entry also contains a CommonJS environment probe:

```js
typeof exports == "object"
typeof module == "object"
module.exports
```

That probe causes Rolldown to wrap the entry in its CommonJS runtime helper. When `src/dependency.js` is split into a separate manual chunk, Rolldown imports only the dependency chunk's init function and emits this broken reference inside the wrapped entry:

```js
var firstCondition = { kind: sharedValue.EventMatch };
```

`sharedValue` is also declared later in the wrapped entry:

```js
var sharedValue = class extends BaseAlias {};
```

At runtime the local `var sharedValue` is hoisted but still `undefined` when `sharedValue.EventMatch` is evaluated, so the generated bundle throws:

```text
TypeError: Cannot read properties of undefined (reading 'EventMatch')
```

## Expected Output

The generated entry chunk should import the dependency export under a deconflicted local name and use that name for the enum-like object:

```js
import { sharedValue as sharedValue$1, init_dependency } from "./dependency.js";

init_dependency();
var firstCondition = { kind: sharedValue$1.EventMatch };
var sharedValue = class extends BaseAlias {};
```

The exact minified export names can differ, but the important part is that the cross-chunk binding must be imported and deconflicted from the local `sharedValue`.

## Actual Output

Rolldown imports only the dependency chunk init function:

```js
import { t as init_dependency } from "./dependency.js";
```

Then it emits the cross-chunk reference as the colliding local name:

```js
var firstCondition = { kind: sharedValue.EventMatch };
```

## Run

```sh
npm install
npm run verify
```

`npm run verify` builds the fixture, prints the generated import lines, imports the generated bundle, and confirms that it throws the expected `TypeError`.

You can also inspect the generated files directly:

```sh
npm run build
sed -n '1,80p' dist/entry.js
sed -n '1,80p' dist/dependency.js
```
