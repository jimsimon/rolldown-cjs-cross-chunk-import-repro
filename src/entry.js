import { SharedEnum as enumFromDependency } from "./dependency.js";

var detectedExports = typeof exports == "object" && exports && !exports.nodeType && exports;
var detectedModule =
  detectedExports && typeof module == "object" && module && !module.nodeType && module;
var detectedBuffer =
  detectedModule && detectedModule.exports === detectedExports ? globalThis.Buffer : void 0;

void detectedBuffer;

var firstCondition = { kind: enumFromDependency.EventMatch };
var secondCondition = { kind: enumFromDependency.ContainsDisplayName };
var BaseClass = class {};
var BaseAlias = BaseClass;
var sharedValue = class extends BaseAlias {};

console.log(firstCondition, secondCondition, sharedValue);
