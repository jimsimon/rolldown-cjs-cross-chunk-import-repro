# Rolldown CJS Import Name Collision Reproduction

This is a minimal reproduction for a Rolldown `1.1.1` output bug involving a CommonJS-wrapped ESM entry module and an imported binding whose canonical local name collides with a local `var` in the importer.

The source is intentionally generic and does not contain application-specific code.

## Issue

`src/entry.js` is an ESM module that imports `SharedEnum` from `src/dependency.js`.

The entry also contains a CommonJS environment probe:

```js
typeof exports == "object"
typeof module == "object"
module.exports
```

That probe causes Rolldown to wrap the entry in its CommonJS runtime helper. Rolldown lowers `src/dependency.js` to an ESM init function and emits this broken reference inside the wrapped entry:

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

The generated output should keep the dependency binding and the wrapped entry's local `var` in separate generated names:

```js
var sharedValue$1;
var init_dependency = __esmMin(() => {
  sharedValue$1 = /* dependency value */;
});
init_dependency();
var firstCondition = { kind: sharedValue$1.EventMatch };
var sharedValue = class extends BaseAlias {};
```

The exact generated names can differ, but the important part is that the imported dependency binding must be deconflicted from the local `sharedValue` declared inside the wrapper callback.

## Actual Output

Rolldown keeps the dependency binding and the wrapped entry's local `var` as the same generated name:

```js
var sharedValue;
var init_dependency = __esmMin(() => {
  sharedValue = /* dependency value */;
});
var require_entry = __commonJSMin((exports, module) => {
  init_dependency();
  var firstCondition = { kind: sharedValue.EventMatch };
  var sharedValue = class extends BaseAlias {};
});
```

The inner `var sharedValue` shadows the dependency binding from the outer scope.

## Scope

This is not specific to `manualChunks`. The reduced case in this repository does not configure `manualChunks` and still reproduces the runtime failure.

Manual chunks or other code-splitting settings can make the same bug appear in cross-chunk output. In that shape, the generated entry imports only the dependency init function and still references the colliding dependency binding name. The underlying problem is the same symbol deconfliction bug across Rolldown's generated ESM init function and CommonJS wrapper callback.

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
```
