/*! dsh-sub2api-quota 0.1.0 | browser bundle | MIT */
window.__ModuleLoader__.load({
  id: "dsh-sub2api-quota",
  factory(require) {
    "use strict";
    var module = { exports: {} };
    var exports = module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  ENTRY_ID: () => ENTRY_ID,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var React6 = __toESM(require("react"), 1);

// src/client/styles/quota.css
var quota_default = "/*\n * Sub2API Quota \u2014 all plugin styles.\n *\n * Every rule is namespaced `sq-` and reads the shell's `--dsw-alias-*` tokens,\n * so light/dark themes, font size, and focus rings follow DSH. The only literal\n * colors are the liquid level's three bands, which are product artwork.\n */\n\n/* \u2500\u2500 frame overlay root \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.sq-root {\n  position: absolute;\n  inset: 0;\n  /* The overlay layer makes its direct children interactive; this wrapper must\n     stay click-through so the app underneath keeps working. */\n  pointer-events: none;\n  z-index: 1;\n  font-family: var(--dsw-font-family, var(--dsh-font-family-text, system-ui, sans-serif));\n}\n\n/* \u2500\u2500 ball \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.sq-ball {\n  position: absolute;\n  display: grid;\n  place-items: center;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  background: transparent;\n  cursor: grab;\n  pointer-events: auto;\n  touch-action: none;\n  user-select: none;\n  -webkit-tap-highlight-color: transparent;\n  box-shadow: var(--dsw-elevation-soft, 0 2px 10px rgba(0, 0, 0, 0.16));\n}\n\n.sq-ball:active {\n  cursor: grabbing;\n}\n\n.sq-ball:focus-visible {\n  outline: none;\n  box-shadow: 0 0 0 var(--dsw-focus-ring-width, 2px)\n    var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n}\n\n.sq-ball[data-dragging='true'] {\n  cursor: grabbing;\n}\n\n.sq-ball-svg {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  display: block;\n  border-radius: 50%;\n  overflow: hidden;\n}\n\n.sq-ball-shell {\n  fill: var(--dsw-alias-bg-layer-2, #f2f3f5);\n}\n\n.sq-ball-empty {\n  fill: var(--dsw-alias-bg-layer-2, #f2f3f5);\n}\n\n.sq-liquid {\n  transition: transform 300ms cubic-bezier(0.4, 0, 0.2, 1);\n  will-change: transform;\n}\n\n.sq-wave {\n  animation: sq-wave 5.5s linear infinite;\n  will-change: transform;\n}\n\n@keyframes sq-wave {\n  from {\n    transform: translateX(0);\n  }\n  to {\n    transform: translateX(-50px);\n  }\n}\n\n.sq-ball-ring {\n  stroke: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));\n  stroke-width: 1.5;\n  fill: none;\n}\n\n.sq-ball-label {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 0;\n  line-height: 1;\n  font-size: 11px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: -0.01em;\n  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);\n  transition: color 200ms linear;\n  pointer-events: none;\n}\n\n.sq-ball-window {\n  font-size: 8px;\n  font-weight: 500;\n  opacity: 0.9;\n  letter-spacing: 0.04em;\n  margin-top: 1px;\n}\n\n.sq-ball-sim {\n  position: absolute;\n  right: -2px;\n  top: -2px;\n  font-size: 7px;\n  font-weight: 700;\n  letter-spacing: 0.04em;\n  padding: 1px 3px;\n  border-radius: 4px;\n  background: var(--dsw-alias-state-business-primary, #4d6bfe);\n  color: var(--dsw-alias-label-primary-foreground, #fff);\n  pointer-events: none;\n}\n\n/* \u2500\u2500 hover card \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.sq-panel {\n  position: absolute;\n  width: 262px;\n  max-height: min(72vh, 520px);\n  overflow: auto;\n  box-sizing: border-box;\n  padding: 10px 11px 9px;\n  border-radius: 12px;\n  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));\n  background: var(--dsw-alias-bg-layer-2, #fff);\n  color: var(--dsw-alias-label-primary, #1f2329);\n  box-shadow: var(--dsw-elevation-panel, 0 12px 32px rgba(0, 0, 0, 0.18));\n  pointer-events: auto;\n  font-size: 12px;\n  line-height: 1.45;\n  z-index: 2;\n  overscroll-behavior: contain;\n}\n\n.sq-panel-head {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n}\n\n.sq-mark {\n  flex: none;\n  width: 22px;\n  height: 22px;\n  border-radius: 7px;\n  display: grid;\n  place-items: center;\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 14%, transparent);\n  color: var(--dsw-alias-state-business-primary, #4d6bfe);\n}\n\n.sq-head-text {\n  min-width: 0;\n  flex: 1 1 auto;\n}\n\n.sq-title {\n  font-size: 12.5px;\n  font-weight: 600;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.sq-subtitle {\n  font-size: 11px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.sq-icon-button {\n  flex: none;\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 0;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  cursor: pointer;\n}\n\n.sq-icon-button:hover {\n  background: var(--dsw-alias-card-fill-hover, rgba(0, 0, 0, 0.06));\n  color: var(--dsw-alias-label-primary, #1f2329);\n}\n\n.sq-icon-button:focus-visible {\n  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: 1px;\n}\n\n.sq-notice {\n  margin: 7px 0 0;\n  padding: 5px 7px;\n  border-radius: 7px;\n  font-size: 11px;\n  line-height: 1.4;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  background: var(--dsw-alias-card-fill, rgba(0, 0, 0, 0.04));\n}\n\n.sq-notice[data-tone='warn'] {\n  color: var(--dsw-alias-label-primary, #1f2329);\n  background: color-mix(in srgb, #eab308 18%, transparent);\n}\n\n.sq-rows {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  margin-top: 10px;\n}\n\n.sq-row {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n}\n\n.sq-row-head {\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n}\n\n.sq-row-name {\n  font-weight: 600;\n  font-size: 11.5px;\n}\n\n.sq-row-chip {\n  font-size: 9.5px;\n  padding: 0 4px;\n  border-radius: 4px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  background: var(--dsw-alias-card-fill, rgba(0, 0, 0, 0.05));\n  white-space: nowrap;\n}\n\n.sq-row-value {\n  margin-left: auto;\n  font-variant-numeric: tabular-nums;\n  font-weight: 600;\n  font-size: 11.5px;\n}\n\n.sq-bar {\n  position: relative;\n  height: 5px;\n  border-radius: 999px;\n  overflow: hidden;\n  background: var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.08));\n}\n\n.sq-bar-fill {\n  position: absolute;\n  inset: 0 auto 0 0;\n  border-radius: 999px;\n  background: var(--dsw-alias-state-business-primary, #4d6bfe);\n  transition: width 300ms cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.sq-bar-fill[data-tone='ok'] {\n  background: #22c55e;\n}\n\n.sq-bar-fill[data-tone='warn'] {\n  background: #eab308;\n}\n\n.sq-bar-fill[data-tone='bad'] {\n  background: #ef4444;\n}\n\n.sq-row-meta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 2px 8px;\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n.sq-panel-foot {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-top: 10px;\n  padding-top: 8px;\n  border-top: 0.5px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.08));\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n.sq-foot-status {\n  flex: 1 1 auto;\n  min-width: 0;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.sq-foot-status[data-tone='bad'] {\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n}\n\n.sq-text-button {\n  border: 0;\n  background: transparent;\n  padding: 2px 4px;\n  border-radius: 6px;\n  color: var(--dsw-alias-state-business-primary, #4d6bfe);\n  font: inherit;\n  font-size: 10.5px;\n  cursor: pointer;\n}\n\n.sq-text-button:hover {\n  background: var(--dsw-alias-card-fill-hover, rgba(0, 0, 0, 0.06));\n}\n\n.sq-text-button:focus-visible {\n  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: 1px;\n}\n\n.sq-empty {\n  margin-top: 10px;\n  padding: 10px;\n  text-align: center;\n  border-radius: 8px;\n  background: var(--dsw-alias-card-fill, rgba(0, 0, 0, 0.04));\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n/* \u2500\u2500 shared controls \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.sq-switch {\n  position: relative;\n  flex: none;\n  width: 34px;\n  height: 20px;\n  padding: 0;\n  border: 0;\n  border-radius: 999px;\n  background: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.16));\n  cursor: pointer;\n  transition: background 160ms ease;\n}\n\n.sq-switch[aria-checked='true'] {\n  background: var(--dsw-alias-state-business-primary, #4d6bfe);\n}\n\n.sq-switch:focus-visible {\n  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: 2px;\n}\n\n.sq-switch-thumb {\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  background: var(--dsw-alias-switch-thumb, #fff);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);\n  transition: transform 160ms cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.sq-switch[aria-checked='true'] .sq-switch-thumb {\n  transform: translateX(14px);\n}\n\n.sq-field {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n}\n\n.sq-label {\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--dsw-alias-label-primary, #1f2329);\n}\n\n.sq-hint {\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  line-height: 1.4;\n}\n\n.sq-input,\n.sq-select {\n  box-sizing: border-box;\n  width: 100%;\n  min-width: 0;\n  padding: 5px 7px;\n  border-radius: 7px;\n  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.16));\n  background: var(--dsw-alias-bg-layer-1, #fff);\n  color: var(--dsw-alias-label-primary, #1f2329);\n  font: inherit;\n  font-size: 12px;\n}\n\n.sq-input:focus-visible,\n.sq-select:focus-visible {\n  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: 0;\n}\n\n.sq-input[readonly] {\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n.sq-range {\n  width: 100%;\n  accent-color: var(--dsw-alias-state-business-primary, #4d6bfe);\n}\n\n.sq-button {\n  padding: 4px 10px;\n  border-radius: 7px;\n  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.16));\n  background: var(--dsw-alias-bg-layer-1, #fff);\n  color: var(--dsw-alias-label-primary, #1f2329);\n  font: inherit;\n  font-size: 11.5px;\n  white-space: nowrap;\n  flex: none;\n  cursor: pointer;\n}\n\n.sq-button:hover:not(:disabled) {\n  background: var(--dsw-alias-card-fill-hover, rgba(0, 0, 0, 0.05));\n}\n\n.sq-button:disabled {\n  opacity: 0.55;\n  cursor: default;\n}\n\n.sq-button:focus-visible {\n  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: 1px;\n}\n\n.sq-button[data-variant='primary'] {\n  background: var(--dsw-alias-state-business-primary, #4d6bfe);\n  border-color: transparent;\n  color: var(--dsw-alias-label-primary-foreground, #fff);\n}\n\n.sq-button[data-variant='danger'] {\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n}\n\n/* \u2500\u2500 quick settings inside the card \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.sq-quick {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  margin-top: 9px;\n}\n\n.sq-quick-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.sq-quick-label {\n  flex: 1 1 auto;\n  min-width: 0;\n  font-size: 11.5px;\n}\n\n.sq-quick-value {\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  font-variant-numeric: tabular-nums;\n}\n\n/* \u2500\u2500 settings page \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.sq-settings {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  padding: 2px 2px 24px;\n  max-width: 760px;\n  color: var(--dsw-alias-label-primary, #1f2329);\n  font-size: 12.5px;\n  line-height: 1.5;\n}\n\n.sq-settings-title {\n  margin: 0;\n  font-size: 15px;\n  font-weight: 600;\n}\n\n.sq-settings-intro {\n  margin: 0;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  font-size: 11.5px;\n}\n\n.sq-card {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 12px;\n  border-radius: 12px;\n  border: 0.5px solid var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.08));\n  background: var(--dsw-alias-card-fill, rgba(0, 0, 0, 0.02));\n}\n\n.sq-card-title {\n  margin: 0;\n  font-size: 12.5px;\n  font-weight: 600;\n}\n\n.sq-setting-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n}\n\n.sq-setting-text {\n  flex: 1 1 auto;\n  min-width: 0;\n}\n\n.sq-setting-name {\n  font-size: 12px;\n  font-weight: 500;\n}\n\n.sq-setting-desc {\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n.sq-profile {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 10px;\n  border-radius: 10px;\n  border: 0.5px solid var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.12));\n  background: var(--dsw-alias-bg-layer-1, #fff);\n}\n\n.sq-profile[data-active='true'] {\n  border-color: var(--dsw-alias-state-business-primary, #4d6bfe);\n  box-shadow: inset 0 0 0 0.5px var(--dsw-alias-state-business-primary, #4d6bfe);\n}\n\n.sq-profile-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.sq-profile-name {\n  font-weight: 600;\n  font-size: 12px;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.sq-badge {\n  font-size: 9.5px;\n  padding: 1px 5px;\n  border-radius: 5px;\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4d6bfe) 16%, transparent);\n  color: var(--dsw-alias-state-business-primary, #4d6bfe);\n  white-space: nowrap;\n  max-width: 200px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  flex: none;\n}\n\n.sq-badge[data-tone='muted'] {\n  background: var(--dsw-alias-card-fill, rgba(0, 0, 0, 0.06));\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n.sq-badge[data-tone='bad'] {\n  background: color-mix(in srgb, #ef4444 16%, transparent);\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n}\n\n.sq-grid-2 {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  gap: 8px;\n}\n\n.sq-key-row {\n  display: flex;\n  gap: 6px;\n  align-items: center;\n}\n\n.sq-key-row .sq-input {\n  flex: 1 1 auto;\n}\n\n.sq-note {\n  padding: 7px 9px;\n  border-radius: 8px;\n  font-size: 11px;\n  background: var(--dsw-alias-card-fill, rgba(0, 0, 0, 0.04));\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n.sq-note[data-tone='warn'] {\n  background: color-mix(in srgb, #eab308 18%, transparent);\n  color: var(--dsw-alias-label-primary, #1f2329);\n}\n\n.sq-note[data-tone='bad'] {\n  background: color-mix(in srgb, #ef4444 14%, transparent);\n  color: var(--dsw-alias-label-primary, #1f2329);\n}\n\n.sq-inline-list {\n  margin: 0;\n  padding-left: 16px;\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n/* \u2500\u2500 reduced motion \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n@media (prefers-reduced-motion: reduce) {\n  .sq-wave {\n    animation: none;\n  }\n\n  .sq-liquid,\n  .sq-bar-fill,\n  .sq-switch,\n  .sq-switch-thumb {\n    transition: none;\n  }\n}\n\n/* An explicit user setting wins over the system preference in the other\n   direction: `data-motion=\"off\"` also stops the animation. */\n.sq-root[data-motion='off'] .sq-wave,\n.sq-panel[data-motion='off'] .sq-wave {\n  animation: none;\n}\n\n.sq-root[data-motion='off'] .sq-liquid,\n.sq-panel[data-motion='off'] .sq-bar-fill {\n  transition: none;\n}\n";

// src/client/i18n.ts
var NS = "sub2api-quota";
var EN = {
  "section.label": "Sub2API quota",
  "section.description": "Monitors the subscription and key quota of one Sub2API endpoint.",
  "ball.ariaSimulated": "Sub2API quota, simulated data",
  "ball.title": "Sub2API quota",
  "ball.titleDetail": "Sub2API quota, {window} window ({source}): {percent} remaining",
  "common.unknown": "N/A",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.remove": "Remove",
  "common.add": "Add",
  "common.close": "Close",
  "common.test": "Test connection",
  "common.testing": "Testing\u2026",
  "common.loading": "Loading\u2026",
  "common.saved": "Saved",
  "common.saveFailed": "Could not save",
  "common.simulated": "SIMULATED",
  "common.source": "Source: {source}",
  "common.settings": "Settings",
  "common.back": "Back",
  "unit.day": "d",
  "unit.hour": "h",
  "unit.minute": "m",
  "unit.second": "s",
  "window.5h": "5h",
  "window.1d": "1d",
  "window.7d": "7d",
  "window.1m": "1m",
  "window.total": "Total",
  "tag.5h": "5h",
  "tag.1d": "1d",
  "tag.7d": "7d",
  "tag.1m": "1m",
  "tag.total": "\u03A3",
  "quota.remaining": "Remaining {percent}%",
  "quota.amounts": "{remaining} of {limit}",
  "quota.remainderOnly": "{remaining} left",
  "quota.unlimited": "Unlimited",
  "quota.noLimit": "No limit",
  "quota.resetIn": "Resets in {time}",
  "quota.resetAt": "Resets at {time}",
  "quota.noReset": "No reset time provided",
  "quota.expiredAt": "Expired {time}",
  "source.api-key": "API key",
  "source.subscription": "Subscription",
  "source.wallet": "Wallet",
  "panel.mixed": "API key and subscription quotas are different dimensions; each row is labeled.",
  "panel.stale": "Showing the last successful reading; the newest request failed.",
  "panel.updated": "Updated {time}",
  "panel.never": "never",
  "panel.refresh": "Refresh",
  "panel.refreshing": "Refreshing\u2026",
  "panel.settings": "Settings",
  "panel.expires": "Subscription ends {time}",
  "panel.keyExpires": "API key ends {time}",
  "panel.no5h": "This endpoint reports no 5h window, and the ball is set to read the 5h window only.",
  "panel.noShortWindow": "This endpoint reports no 5h or 1d window, so the ball stays at N/A; the card still lists every window it does report.",
  "panel.hint": "Click the ball to pin, Esc to close",
  "status.ok": "OK",
  "status.unconfigured": "Not configured",
  "status.unauthorized": "API key rejected (401)",
  "status.forbidden": "Access denied (403)",
  "status.not-found": "Endpoint not found (404)",
  "status.rate-limited": "Rate limited (429)",
  "status.server-error": "Server error",
  "status.network": "Network error",
  "status.timeout": "Request timed out",
  "status.redirect": "Unexpected redirect",
  "status.bad-json": "Response was not JSON",
  "status.bad-shape": "Unexpected response shape",
  "quotaState.exhausted": "Quota exhausted",
  "quotaState.expired": "Subscription expired",
  "quotaState.invalid": "Key is not valid",
  "quotaState.unlimited": "Unlimited",
  "quick.title": "Quick settings",
  "quick.activeProfile": "Active profile",
  "quick.interval": "Refresh every {seconds}s",
  "quick.ballSize": "Ball size",
  "quick.showAmounts": "Show amounts",
  "quick.animate": "Animate liquid",
  "quick.showReset": "Show reset countdowns",
  "quick.fullSettings": "All settings: Settings \u2192 Sub2API quota",
  "quick.disabled": "The floating ball is disabled.",
  "settings.title": "Sub2API quota",
  "settings.intro": "Reads GET {endpoint} with a stored API key and shows the result in the floating ball. The key is stored by the DSH credential provider and never leaves the Host process.",
  "settings.enabled": "Enable the floating ball",
  "settings.enabledHint": "Hides the ball and the hover card; the Host keeps refreshing no more than needed.",
  "settings.profiles": "Sub2API endpoints",
  "settings.profilesHint": "Only the active endpoint is displayed in the ball. The first version shows the active configuration only.",
  "settings.profileName": "Display name",
  "settings.baseUrl": "Base URL",
  "settings.baseUrlHint": "Accepts a host, a /v1 root, a full /v1/usage URL, or a reverse-proxy prefix.",
  "settings.credentialRef": "Credential reference",
  "settings.credentialRefHint": "A name such as SUB2API_API_KEY. The value is stored by DSH, not in this plugin.",
  "settings.apiKey": "API key",
  "settings.apiKeyPlaceholder": "Paste the key to store it",
  "settings.apiKeyStored": "Stored ({masked})",
  "settings.apiKeyBadgeOn": "Key saved",
  "settings.apiKeyBadgeOff": "No key",
  "settings.apiKeyFromEnv": "Resolved from {source}",
  "settings.sourceFile": "the credential file",
  "settings.sourceEnv": "an environment variable",
  "settings.sourceUnknown": "the DSH credential provider",
  "settings.apiKeyMissing": "Not set",
  "settings.apiKeyClear": "Remove stored key",
  "settings.apiKeyClearShort": "Remove",
  "settings.apiKeyHint": "Stored through the DSH credential provider; never written to configuration, localStorage, logs, or this page.",
  "settings.active": "Active",
  "settings.makeActive": "Make active",
  "settings.addProfile": "Add endpoint",
  "settings.resolvedEndpoint": "Requests {url}",
  "settings.interval": "Auto refresh interval (seconds)",
  "settings.intervalHint": "15\u20133600 seconds, default 60.",
  "settings.ballSize": "Ball size (px)",
  "settings.ballSizeValue": "{size} px",
  "settings.resetPosition": "Reset ball position",
  "settings.resetPositionHint": "Moves the ball back to the bottom-right corner.",
  "settings.behaviour": "Behaviour",
  "settings.showAmounts": "Show remaining and total amounts",
  "settings.showReset": "Show reset countdowns when the endpoint provides a reset time",
  "settings.animate": "Animate the liquid surface",
  "settings.animateHint": "Turning this off (or the system reduced-motion preference) stops the wave and the 300 ms level transition.",
  "settings.quotaSource": "Quota dimension",
  "settings.quotaSourceAuto": "Auto (label every dimension)",
  "settings.quotaSourceApiKey": "API key windows only",
  "settings.quotaSourceSubscription": "Subscription windows only",
  "settings.quotaSourceHint": "API key windows (5h/1d/7d) and subscription windows (daily/weekly/monthly) are never mixed silently.",
  "settings.ballMetric": "Ball reads (remaining %)",
  "settings.ballMetric5h": "5h key window only (gray N/A when missing)",
  "settings.ballMetricAuto": "5h first, then a 1d window",
  "settings.ballMetricHint": "The ball shows remaining percent and fills the liquid to that level: the 5h key window first, then a 1d window. It never falls back to 7d or 1m; open the card for those.",
  "settings.language": "Language",
  "settings.languageAuto": "Follow DSH",
  "settings.languageEn": "English",
  "settings.languageZh": "\u4E2D\u6587",
  "settings.mock": "Simulated data",
  "settings.mockOff": "Off (real requests)",
  "settings.mockWarn": "Simulated mode replaces every number with a generated scenario. The ball and the panel show a SIMULATED badge; never leave it on for real monitoring.",
  "settings.diagnostics": "Diagnostics",
  "settings.lastRequest": "Last request: {status}",
  "settings.lastSuccess": "Last success: {time}",
  "settings.version": "Version {version}",
  "settings.warnings": "Configuration warnings",
  "settings.testOk": "OK in {ms} ms{mode}",
  "settings.testFailed": "{status} after {ms} ms: {message}",
  "settings.testMode": ", mode {mode}",
  "settings.testNeedsConfig": "Save the endpoint and key before testing.",
  "settings.writeUnavailable": "This profile does not expose a writable settings form; values below are read-only.",
  "settings.profileRemoved": "Removed {name}",
  "icon.label": "Sub2API quota"
};
var ZH = {
  "section.label": "Sub2API \u989D\u5EA6",
  "section.description": "\u76D1\u63A7\u5355\u4E2A Sub2API \u7AEF\u70B9\u7684\u8BA2\u9605\u4E0E API Key \u989D\u5EA6\u3002",
  "ball.ariaSimulated": "Sub2API \u989D\u5EA6\uFF0C\u6A21\u62DF\u6570\u636E",
  "ball.title": "Sub2API \u989D\u5EA6",
  "ball.titleDetail": "Sub2API \u989D\u5EA6\uFF0C{window}\u7A97\u53E3\uFF08{source}\uFF09\uFF1A\u5269\u4F59 {percent}",
  "common.unknown": "N/A",
  "common.save": "\u4FDD\u5B58",
  "common.cancel": "\u53D6\u6D88",
  "common.remove": "\u5220\u9664",
  "common.add": "\u6DFB\u52A0",
  "common.close": "\u5173\u95ED",
  "common.test": "\u6D4B\u8BD5\u8FDE\u63A5",
  "common.testing": "\u6D4B\u8BD5\u4E2D\u2026",
  "common.loading": "\u52A0\u8F7D\u4E2D\u2026",
  "common.saved": "\u5DF2\u4FDD\u5B58",
  "common.saveFailed": "\u4FDD\u5B58\u5931\u8D25",
  "common.simulated": "\u6A21\u62DF\u6570\u636E",
  "common.source": "\u6765\u6E90\uFF1A{source}",
  "common.settings": "\u8BBE\u7F6E",
  "common.back": "\u8FD4\u56DE",
  "unit.day": "\u5929",
  "unit.hour": "\u5C0F\u65F6",
  "unit.minute": "\u5206",
  "unit.second": "\u79D2",
  "window.5h": "5 \u5C0F\u65F6",
  "window.1d": "1 \u5929",
  "window.7d": "7 \u5929",
  "window.1m": "1 \u4E2A\u6708",
  "window.total": "\u603B\u989D\u5EA6",
  "tag.5h": "5h",
  "tag.1d": "1\u5929",
  "tag.7d": "7\u5929",
  "tag.1m": "1\u6708",
  "tag.total": "\u603B",
  "quota.remaining": "\u5269\u4F59 {percent}%",
  "quota.amounts": "{remaining} / {limit}",
  "quota.remainderOnly": "\u5269\u4F59 {remaining}",
  "quota.unlimited": "\u65E0\u9650\u5236",
  "quota.noLimit": "\u672A\u8BBE\u7F6E\u9650\u989D",
  "quota.resetIn": "{time}\u540E\u91CD\u7F6E",
  "quota.resetAt": "{time} \u91CD\u7F6E",
  "quota.noReset": "\u63A5\u53E3\u672A\u63D0\u4F9B\u91CD\u7F6E\u65F6\u95F4",
  "quota.expiredAt": "{time} \u5DF2\u8FC7\u671F",
  "source.api-key": "API Key",
  "source.subscription": "\u8BA2\u9605",
  "source.wallet": "\u94B1\u5305\u4F59\u989D",
  "panel.mixed": "API Key \u989D\u5EA6\u4E0E\u8BA2\u9605\u989D\u5EA6\u662F\u4E24\u79CD\u53E3\u5F84\uFF0C\u6BCF\u4E00\u884C\u90FD\u6807\u6CE8\u4E86\u6765\u6E90\u3002",
  "panel.stale": "\u6B63\u5728\u663E\u793A\u6700\u540E\u4E00\u6B21\u6210\u529F\u7684\u6570\u636E\uFF1B\u6700\u65B0\u8BF7\u6C42\u5931\u8D25\u4E86\u3002",
  "panel.updated": "\u66F4\u65B0\u4E8E {time}",
  "panel.never": "\u5C1A\u672A\u6210\u529F",
  "panel.refresh": "\u5237\u65B0",
  "panel.refreshing": "\u5237\u65B0\u4E2D\u2026",
  "panel.settings": "\u8BBE\u7F6E",
  "panel.expires": "\u8BA2\u9605\u5230\u671F\uFF1A{time}",
  "panel.keyExpires": "Key \u5230\u671F\uFF1A{time}",
  "panel.no5h": "\u8BE5\u7AEF\u70B9\u6CA1\u6709\u4E0A\u62A5 5 \u5C0F\u65F6\u7A97\u53E3\uFF0C\u800C\u5706\u7403\u88AB\u8BBE\u4E3A\u53EA\u8BFB\u53D6 5 \u5C0F\u65F6\u7A97\u53E3\u3002",
  "panel.noShortWindow": "\u8BE5\u7AEF\u70B9\u6CA1\u6709\u4E0A\u62A5 5 \u5C0F\u65F6\u6216 1 \u5929\u7A97\u53E3\uFF0C\u5706\u7403\u4FDD\u6301 N/A\uFF1B\u5361\u7247\u4ECD\u4F1A\u5217\u51FA\u63A5\u53E3\u4E0A\u62A5\u7684\u6240\u6709\u7A97\u53E3\u3002",
  "panel.hint": "\u70B9\u51FB\u5706\u7403\u53EF\u56FA\u5B9A\uFF0CEsc \u5173\u95ED",
  "status.ok": "\u6B63\u5E38",
  "status.unconfigured": "\u672A\u914D\u7F6E",
  "status.unauthorized": "API Key \u65E0\u6548\uFF08401\uFF09",
  "status.forbidden": "\u62D2\u7EDD\u8BBF\u95EE\uFF08403\uFF09",
  "status.not-found": "\u63A5\u53E3\u4E0D\u5B58\u5728\uFF08404\uFF09",
  "status.rate-limited": "\u8BF7\u6C42\u8FC7\u4E8E\u9891\u7E41\uFF08429\uFF09",
  "status.server-error": "\u670D\u52A1\u7AEF\u9519\u8BEF",
  "status.network": "\u7F51\u7EDC\u9519\u8BEF",
  "status.timeout": "\u8BF7\u6C42\u8D85\u65F6",
  "status.redirect": "\u610F\u5916\u7684\u91CD\u5B9A\u5411",
  "status.bad-json": "\u54CD\u5E94\u4E0D\u662F JSON",
  "status.bad-shape": "\u54CD\u5E94\u7ED3\u6784\u4E0D\u7B26\u5408\u9884\u671F",
  "quotaState.exhausted": "\u989D\u5EA6\u5DF2\u7528\u5C3D",
  "quotaState.expired": "\u8BA2\u9605\u5DF2\u8FC7\u671F",
  "quotaState.invalid": "Key \u4E0D\u53EF\u7528",
  "quotaState.unlimited": "\u65E0\u9650\u5236",
  "quick.title": "\u5FEB\u6377\u8BBE\u7F6E",
  "quick.activeProfile": "\u5F53\u524D\u914D\u7F6E",
  "quick.interval": "\u6BCF {seconds} \u79D2\u5237\u65B0",
  "quick.ballSize": "\u5706\u7403\u5927\u5C0F",
  "quick.showAmounts": "\u663E\u793A\u91D1\u989D",
  "quick.animate": "\u6C34\u6CE2\u52A8\u753B",
  "quick.showReset": "\u663E\u793A\u91CD\u7F6E\u5012\u8BA1\u65F6",
  "quick.fullSettings": "\u5168\u90E8\u8BBE\u7F6E\uFF1A\u8BBE\u7F6E \u2192 Sub2API \u989D\u5EA6",
  "quick.disabled": "\u60AC\u6D6E\u5706\u7403\u5DF2\u5173\u95ED\u3002",
  "settings.title": "Sub2API \u989D\u5EA6",
  "settings.intro": "\u4F7F\u7528\u5DF2\u4FDD\u5B58\u7684 API Key \u8BF7\u6C42 GET {endpoint}\uFF0C\u5E76\u628A\u7ED3\u679C\u663E\u793A\u5728\u60AC\u6D6E\u5706\u7403\u4E0A\u3002API Key \u7531 DSH \u51ED\u636E\u7BA1\u7406\u5668\u4FDD\u5B58\uFF0C\u4E0D\u4F1A\u79BB\u5F00 Host \u8FDB\u7A0B\u3002",
  "settings.enabled": "\u542F\u7528\u60AC\u6D6E\u5706\u7403",
  "settings.enabledHint": "\u5173\u95ED\u540E\u9690\u85CF\u5706\u7403\u4E0E\u60AC\u6D6E\u5361\u7247\uFF0CHost \u53EA\u505A\u6700\u4F4E\u9650\u5EA6\u7684\u5237\u65B0\u3002",
  "settings.profiles": "Sub2API \u7AEF\u70B9",
  "settings.profilesHint": "\u5706\u7403\u53EA\u663E\u793A\u5F53\u524D\u6FC0\u6D3B\u7684\u7AEF\u70B9\u3002\u7B2C\u4E00\u7248\u4EC5\u5C55\u793A\u5F53\u524D\u6FC0\u6D3B\u914D\u7F6E\u7684\u989D\u5EA6\u3002",
  "settings.profileName": "\u663E\u793A\u540D\u79F0",
  "settings.baseUrl": "Base URL",
  "settings.baseUrlHint": "\u652F\u6301\u57DF\u540D\u3001/v1 \u6839\u5730\u5740\u3001\u5B8C\u6574 /v1/usage \u5730\u5740\uFF0C\u6216\u53CD\u5411\u4EE3\u7406\u8DEF\u5F84\u524D\u7F00\u3002",
  "settings.credentialRef": "\u51ED\u636E\u5F15\u7528\u540D",
  "settings.credentialRefHint": "\u4F8B\u5982 SUB2API_API_KEY\u3002\u771F\u6B63\u7684\u503C\u7531 DSH \u4FDD\u5B58\uFF0C\u4E0D\u5199\u5728\u672C\u63D2\u4EF6\u91CC\u3002",
  "settings.apiKey": "API Key",
  "settings.apiKeyPlaceholder": "\u7C98\u8D34 Key \u4EE5\u4FDD\u5B58",
  "settings.apiKeyStored": "\u5DF2\u4FDD\u5B58\uFF08{masked}\uFF09",
  "settings.apiKeyBadgeOn": "Key \u5DF2\u4FDD\u5B58",
  "settings.apiKeyBadgeOff": "\u672A\u8BBE\u7F6E Key",
  "settings.apiKeyFromEnv": "\u6765\u81EA {source}",
  "settings.sourceFile": "\u51ED\u636E\u6587\u4EF6",
  "settings.sourceEnv": "\u73AF\u5883\u53D8\u91CF",
  "settings.sourceUnknown": "DSH \u51ED\u636E\u7BA1\u7406\u5668",
  "settings.apiKeyMissing": "\u672A\u8BBE\u7F6E",
  "settings.apiKeyClear": "\u5220\u9664\u5DF2\u4FDD\u5B58\u7684 Key",
  "settings.apiKeyClearShort": "\u5220\u9664",
  "settings.apiKeyHint": "\u901A\u8FC7 DSH \u51ED\u636E\u7BA1\u7406\u5668\u4FDD\u5B58\uFF0C\u7EDD\u4E0D\u5199\u5165\u914D\u7F6E\u3001localStorage\u3001\u65E5\u5FD7\u6216\u672C\u9875\u9762\u3002",
  "settings.active": "\u5F53\u524D",
  "settings.makeActive": "\u8BBE\u4E3A\u5F53\u524D",
  "settings.addProfile": "\u6DFB\u52A0\u7AEF\u70B9",
  "settings.resolvedEndpoint": "\u8BF7\u6C42 {url}",
  "settings.interval": "\u81EA\u52A8\u5237\u65B0\u95F4\u9694\uFF08\u79D2\uFF09",
  "settings.intervalHint": "15\u20133600 \u79D2\uFF0C\u9ED8\u8BA4 60\u3002",
  "settings.ballSize": "\u5706\u7403\u5927\u5C0F\uFF08px\uFF09",
  "settings.ballSizeValue": "{size} px",
  "settings.resetPosition": "\u91CD\u7F6E\u5706\u7403\u4F4D\u7F6E",
  "settings.resetPositionHint": "\u628A\u5706\u7403\u653E\u56DE\u53F3\u4E0B\u89D2\u3002",
  "settings.behaviour": "\u663E\u793A\u4E0E\u884C\u4E3A",
  "settings.showAmounts": "\u663E\u793A\u5269\u4F59\u989D\u5EA6\u4E0E\u603B\u989D\u5EA6",
  "settings.showReset": "\u63A5\u53E3\u63D0\u4F9B\u91CD\u7F6E\u65F6\u95F4\u65F6\u663E\u793A\u5012\u8BA1\u65F6",
  "settings.animate": "\u6C34\u6CE2\u52A8\u753B",
  "settings.animateHint": "\u5173\u95ED\u8BE5\u9879\uFF08\u6216\u7CFB\u7EDF\u542F\u7528\u51CF\u5C11\u52A8\u6001\u6548\u679C\uFF09\u540E\u4E0D\u518D\u64AD\u653E\u6C34\u6CE2\uFF0C\u4E5F\u4E0D\u518D\u505A 300ms \u6DB2\u4F4D\u8FC7\u6E21\u3002",
  "settings.quotaSource": "\u989D\u5EA6\u53E3\u5F84",
  "settings.quotaSourceAuto": "\u81EA\u52A8\uFF08\u6BCF\u884C\u6807\u6CE8\u6765\u6E90\uFF09",
  "settings.quotaSourceApiKey": "\u4EC5 API Key \u7A97\u53E3",
  "settings.quotaSourceSubscription": "\u4EC5\u8BA2\u9605\u7A97\u53E3",
  "settings.quotaSourceHint": "API Key \u7A97\u53E3\uFF085h/1d/7d\uFF09\u4E0E\u8BA2\u9605\u7A97\u53E3\uFF08\u65E5/\u5468/\u6708\uFF09\u4E0D\u4F1A\u88AB\u65E0\u63D0\u793A\u5730\u6DF7\u5408\u3002",
  "settings.ballMetric": "\u5706\u7403\u8BFB\u53D6\uFF08\u5269\u4F59\u767E\u5206\u6BD4\uFF09",
  "settings.ballMetric5h": "\u4EC5 5 \u5C0F\u65F6 Key \u7A97\u53E3\uFF08\u7F3A\u5931\u65F6\u663E\u793A\u7070\u8272 N/A\uFF09",
  "settings.ballMetricAuto": "5 \u5C0F\u65F6\u4F18\u5148\uFF0C\u5176\u6B21\u53D6 1 \u5929\u7A97\u53E3",
  "settings.ballMetricHint": "\u5706\u7403\u663E\u793A\u5269\u4F59\u767E\u5206\u6BD4\uFF0C\u6DB2\u4F4D\u4E5F\u6309\u5269\u4F59\u91CF\u586B\u5145\uFF1A\u4F18\u5148 5 \u5C0F\u65F6 Key \u7A97\u53E3\uFF0C\u5176\u6B21\u53D6 1 \u5929\u7A97\u53E3\uFF1B\u4E0D\u4F1A\u56DE\u9000\u5230 7 \u5929\u6216 1 \u4E2A\u6708\uFF0C\u8FD9\u4E24\u9879\u8BF7\u5728\u5361\u7247\u4E2D\u67E5\u770B\u3002",
  "settings.language": "\u8BED\u8A00",
  "settings.languageAuto": "\u8DDF\u968F DSH",
  "settings.languageEn": "English",
  "settings.languageZh": "\u4E2D\u6587",
  "settings.mock": "\u6A21\u62DF\u6570\u636E",
  "settings.mockOff": "\u5173\u95ED\uFF08\u771F\u5B9E\u8BF7\u6C42\uFF09",
  "settings.mockWarn": "\u6A21\u62DF\u6A21\u5F0F\u4F1A\u7528\u751F\u6210\u7684\u573A\u666F\u66FF\u6362\u6240\u6709\u6570\u5B57\uFF0C\u5706\u7403\u4E0E\u9762\u677F\u4F1A\u663E\u793A\u201C\u6A21\u62DF\u6570\u636E\u201D\u6807\u8BC6\uFF1B\u8BF7\u52FF\u5728\u771F\u5B9E\u76D1\u63A7\u65F6\u5F00\u542F\u3002",
  "settings.diagnostics": "\u8BCA\u65AD",
  "settings.lastRequest": "\u6700\u8FD1\u4E00\u6B21\u8BF7\u6C42\uFF1A{status}",
  "settings.lastSuccess": "\u6700\u8FD1\u4E00\u6B21\u6210\u529F\uFF1A{time}",
  "settings.version": "\u7248\u672C {version}",
  "settings.warnings": "\u914D\u7F6E\u8B66\u544A",
  "settings.testOk": "\u8FDE\u63A5\u6B63\u5E38\uFF0C\u8017\u65F6 {ms} ms{mode}",
  "settings.testFailed": "{status}\uFF0C\u8017\u65F6 {ms} ms\uFF1A{message}",
  "settings.testMode": "\uFF0C\u6A21\u5F0F {mode}",
  "settings.testNeedsConfig": "\u8BF7\u5148\u4FDD\u5B58\u7AEF\u70B9\u4E0E Key \u518D\u6D4B\u8BD5\u3002",
  "settings.writeUnavailable": "\u5F53\u524D\u914D\u7F6E\u6CA1\u6709\u53EF\u5199\u7684\u8BBE\u7F6E\u8868\u5355\uFF0C\u4E0B\u9762\u7684\u503C\u53EA\u80FD\u67E5\u770B\u3002",
  "settings.profileRemoved": "\u5DF2\u5220\u9664 {name}",
  "icon.label": "Sub2API \u989D\u5EA6"
};
function interpolate(template, params) {
  if (params === void 0) return template;
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    const value = params[key];
    return value === void 0 ? match : String(value);
  });
}
function translator(lang) {
  const primary = lang === "zh" ? ZH : EN;
  return (key, params) => interpolate(primary[key] ?? EN[key] ?? key, params);
}

// src/client/i18n-runtime.ts
function languageOfLocale(locale) {
  return locale.toLowerCase().startsWith("zh") ? "zh" : "en";
}
function createI18n(initialLocale) {
  let preference = "auto";
  let locale = initialLocale;
  let revision = 0;
  let snapshot = {
    preference,
    locale,
    lang: languageOfLocale(locale),
    revision
  };
  const listeners = /* @__PURE__ */ new Set();
  const publish = () => {
    revision += 1;
    snapshot = {
      preference,
      locale,
      lang: preference === "auto" ? languageOfLocale(locale) : preference,
      revision
    };
    for (const listener of [...listeners]) listener();
  };
  const translate = (lang) => translator(lang);
  let table = translate(snapshot.lang);
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setPreference(next) {
      if (next === preference) return;
      preference = next;
      table = translate(preference === "auto" ? languageOfLocale(locale) : preference);
      publish();
    },
    setLocale(next) {
      if (next === locale) return;
      locale = next;
      if (preference === "auto") table = translate(languageOfLocale(locale));
      publish();
    },
    t: (key, params) => table(key, params)
  };
}

// src/client/store.ts
var POSITION_STORAGE_KEY = "dsh-sub2api-quota.position.v1";
function readStoredPosition() {
  try {
    const raw = globalThis.localStorage?.getItem(POSITION_STORAGE_KEY);
    if (raw === null || raw === void 0) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed;
    const x = record.x;
    const y = record.y;
    if (typeof x !== "number" || typeof y !== "number") return null;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  } catch {
    return null;
  }
}
function writeStoredPosition(position) {
  try {
    globalThis.localStorage?.setItem(POSITION_STORAGE_KEY, JSON.stringify(position));
  } catch {
  }
}
function clearStoredPosition() {
  try {
    globalThis.localStorage?.removeItem(POSITION_STORAGE_KEY);
  } catch {
  }
}
function createStore() {
  let state = {
    view: null,
    error: null,
    fetching: false,
    panel: "hidden",
    position: readStoredPosition(),
    quickSettings: false,
    viewAt: null
  };
  const listeners = /* @__PURE__ */ new Set();
  const emit = () => {
    for (const listener of [...listeners]) listener();
  };
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(patch) {
      state = { ...state, ...patch };
      emit();
    },
    setPosition(position) {
      writeStoredPosition(position);
      state = { ...state, position };
      emit();
    },
    resetPosition() {
      clearStoredPosition();
      state = { ...state, position: null };
      emit();
    },
    readStoredPosition
  };
}

// src/client/rpc.ts
var RPC_CHANNEL = "/sub2api-quota";
var QuotaRpcError = class extends Error {
  /** Host-declared code, or `transport`. */
  code;
  /**
   * @param code - failure class.
   * @param message - sanitized message.
   */
  constructor(code, message) {
    super(message);
    this.name = "QuotaRpcError";
    this.code = code;
  }
};
function createRpc(readSurface) {
  const call = async (endpoint, payload) => {
    const surface = readSurface();
    if (surface === void 0) throw new QuotaRpcError("unavailable", "Connection is not available in this client");
    let result;
    try {
      result = await surface.call(RPC_CHANNEL, endpoint, payload);
    } catch (error) {
      throw new QuotaRpcError("transport", error instanceof Error ? error.message : String(error));
    }
    if (result.ok) return result.value;
    throw new QuotaRpcError(result.error.code, result.error.message);
  };
  return {
    usage: () => call("usage", {}),
    refresh: () => call("refresh", {}),
    admin: () => call("admin", {}),
    setKey: (ref, apiKey) => call("key/set", { ref, apiKey }).then((value) => value.key),
    clearKey: (ref) => call("key/clear", { ref }).then((value) => value.key),
    test: (profileId) => call("key/test", { profileId })
  };
}
function fallbackConfig() {
  return {
    enabled: true,
    profiles: [],
    activeProfileId: "",
    refreshIntervalSec: 60,
    ballSize: 36,
    animateLiquid: true,
    showAmounts: true,
    showResetTime: true,
    quotaSource: "auto",
    language: "auto",
    ballMetric: "auto",
    mockScenario: "off"
  };
}

// src/shared/types.ts
var DEFAULT_BASE_URL = "https://api.brl0.top";
var DEFAULT_CREDENTIAL_REF = "SUB2API_API_KEY";
var MIN_REFRESH_SEC = 15;
var MAX_REFRESH_SEC = 3600;
var MIN_BALL_SIZE = 24;
var MAX_BALL_SIZE = 64;
var WAVE_PERIOD = 50;

// src/client/actions.ts
var HOVER_CLOSE_DELAY_MS = 180;
function draftsOf(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (typeof entry !== "object" || entry === null) return [];
    const record = entry;
    return [{
      id: typeof record.id === "string" ? record.id : "",
      name: typeof record.name === "string" ? record.name : "Sub2API",
      baseUrl: typeof record.baseUrl === "string" ? record.baseUrl : DEFAULT_BASE_URL,
      apiKeyRef: typeof record.apiKeyRef === "string" ? record.apiKeyRef : DEFAULT_CREDENTIAL_REF
    }];
  });
}
function createActions(deps) {
  const { store, rpc } = deps;
  let hoverTimer = null;
  const clearHoverTimer = () => {
    if (hoverTimer !== null) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
  };
  const applyView = (view) => {
    store.update({ view, error: null, fetching: false, viewAt: Date.now() });
  };
  const fail = (error) => {
    const message = error instanceof Error ? error.message : String(error);
    deps.logger.warn("sub2api-quota: %s", message);
    store.update({ error: message, fetching: false });
  };
  const poll = () => {
    store.update({ fetching: true });
    void rpc.usage().then(applyView).catch(fail);
  };
  const refresh = () => {
    store.update({ fetching: true });
    void rpc.refresh().then(applyView).catch(fail);
  };
  const formProfiles = () => {
    const form = deps.getForm();
    if (form !== void 0) {
      const snapshot = form.getSnapshot();
      const value = snapshot.value;
      if (typeof value === "object" && value !== null) {
        const drafts = draftsOf(value.profiles);
        if (drafts.length > 0) return drafts;
      }
    }
    const hostProfiles = store.getSnapshot().view?.config.profiles;
    if (hostProfiles === void 0 || hostProfiles.length === 0) return [];
    return hostProfiles.map((profile) => ({
      id: profile.id,
      name: profile.name,
      baseUrl: profile.baseUrl,
      apiKeyRef: profile.apiKeyRef
    }));
  };
  const writeProfiles = async (profiles, activeId) => {
    const form = deps.getForm();
    if (form === void 0) return false;
    const ops = [{ op: "set", path: ["profiles"], value: profiles.map((profile) => ({ ...profile })) }];
    if (activeId !== void 0) ops.push({ op: "set", path: ["activeProfileId"], value: activeId });
    const ok = await form.mutate(ops);
    poll();
    return ok;
  };
  return {
    poll,
    refresh,
    setPanel(mode) {
      clearHoverTimer();
      store.update({ panel: mode, quickSettings: mode === "hidden" ? false : store.getSnapshot().quickSettings });
    },
    hoverEnter() {
      clearHoverTimer();
      if (store.getSnapshot().panel === "hidden") store.update({ panel: "hover" });
    },
    hoverLeave() {
      clearHoverTimer();
      if (store.getSnapshot().panel !== "hover") return;
      hoverTimer = setTimeout(() => {
        hoverTimer = null;
        if (store.getSnapshot().panel === "hover") store.update({ panel: "hidden", quickSettings: false });
      }, deps.hoverCloseDelayMs ?? HOVER_CLOSE_DELAY_MS);
    },
    clickBall() {
      clearHoverTimer();
      const state = store.getSnapshot();
      if (state.panel === "pinned") store.update({ panel: "hidden", quickSettings: false });
      else store.update({ panel: "pinned" });
    },
    closePanel() {
      clearHoverTimer();
      store.update({ panel: "hidden", quickSettings: false });
    },
    toggleQuickSettings() {
      store.update({ quickSettings: !store.getSnapshot().quickSettings });
    },
    moveTo(position) {
      store.update({ position });
    },
    commitPosition(position) {
      store.setPosition(position);
    },
    resetPosition() {
      store.resetPosition();
    },
    async saveField(field, value) {
      const form = deps.getForm();
      if (form === void 0) return false;
      const ok = await form.set(field, value);
      if (ok) poll();
      return ok;
    },
    saveProfiles(profiles) {
      return writeProfiles(profiles);
    },
    setActiveProfile(id) {
      const form = deps.getForm();
      if (form === void 0) return Promise.resolve(false);
      return form.set("activeProfileId", id).then((ok) => {
        if (ok) refresh();
        return ok;
      });
    },
    async addProfile() {
      const existing = formProfiles();
      const used = new Set(existing.map((profile) => profile.id));
      let index = existing.length + 1;
      while (used.has(`profile-${String(index)}`)) index += 1;
      const draft = {
        id: `profile-${String(index)}`,
        name: `Sub2API ${String(index)}`,
        baseUrl: DEFAULT_BASE_URL,
        apiKeyRef: DEFAULT_CREDENTIAL_REF
      };
      const next = [...existing, draft];
      const ok = await writeProfiles(next);
      return ok ? next : null;
    },
    async removeProfile(id) {
      const existing = formProfiles();
      const next = existing.filter((profile) => profile.id !== id);
      const activeId = store.getSnapshot().view?.config.activeProfileId ?? next[0]?.id;
      const nextActive = next.some((profile) => profile.id === activeId) ? activeId : next[0]?.id;
      return writeProfiles(next, nextActive);
    },
    saveKey(ref, apiKey) {
      return rpc.setKey(ref, apiKey).then((key) => {
        store.update({ error: null });
        poll();
        return key;
      });
    },
    clearKey(ref) {
      return rpc.clearKey(ref).then((key) => {
        poll();
        return key;
      });
    },
    test(profileId) {
      return rpc.test(profileId);
    },
    admin() {
      return rpc.admin();
    },
    config() {
      return store.getSnapshot().view?.config ?? fallbackConfig();
    },
    formAvailable() {
      return deps.getForm() !== void 0;
    },
    formWritable() {
      const form = deps.getForm();
      return form !== void 0 && form.getSnapshot().writable !== false;
    },
    formSnapshot() {
      const form = deps.getForm();
      return form?.getSnapshot() ?? { status: "unavailable", value: void 0, writable: false };
    },
    subscribeForm(listener) {
      const form = deps.getForm();
      return form?.subscribe(listener) ?? (() => {
      });
    },
    profiles: formProfiles
  };
}

// src/client/settings-namespace.ts
var ENTRY_ID = "sub2api-quota";
function pickNamespace(view) {
  const namespaces = view?.namespaces ?? [];
  for (const entry of namespaces) {
    if (entry.ns === ENTRY_ID) return entry.ns;
  }
  for (const entry of namespaces) {
    if (entry.ns.endsWith(`:${ENTRY_ID}`)) return entry.ns;
  }
  return void 0;
}

// src/client/components/Ball.tsx
var React4 = __toESM(require("react"), 1);

// src/shared/format.ts
function clampPercent(value) {
  if (value === null || value === void 0 || !Number.isFinite(value)) return null;
  if (value <= 0) return 0;
  if (value >= 100) return 100;
  return value;
}
function formatPercentNumber(value, digits = 0) {
  if (value === null || value === void 0 || !Number.isFinite(value)) return null;
  const bounded = Math.min(100, Math.max(0, value));
  return bounded.toFixed(digits);
}
function formatAmount(value, unit, digits = 2) {
  if (value === null || value === void 0 || !Number.isFinite(value)) return null;
  const magnitude = value.toFixed(digits);
  switch (unit) {
    case "USD":
      return `$${magnitude}`;
    case "CNY":
      return `\xA5${magnitude}`;
    case "CREDITS":
      return `${magnitude}`;
    case "PERCENT":
      return `${magnitude}%`;
    default:
      return magnitude;
  }
}
function countdown(target, now) {
  if (target === null) return null;
  const millis = Date.parse(target);
  if (!Number.isFinite(millis)) return null;
  const remainingMs = millis - now;
  if (remainingMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, remainingMs: 0, expired: true };
  }
  const totalSeconds = Math.floor(remainingMs / 1e3);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds % 86400 / 3600),
    minutes: Math.floor(totalSeconds % 3600 / 60),
    seconds: totalSeconds % 60,
    remainingMs,
    expired: false
  };
}
function clockTime(instant) {
  if (instant === null) return null;
  const millis = typeof instant === "number" ? instant : Date.parse(instant);
  if (!Number.isFinite(millis)) return null;
  const date = new Date(millis);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}
function elapsed(since, now) {
  if (since === null || !Number.isFinite(since)) {
    return { milliseconds: 0, seconds: 0, minutes: 0, hours: 0 };
  }
  const milliseconds = Math.max(0, now - since);
  return {
    milliseconds,
    seconds: Math.floor(milliseconds / 1e3),
    minutes: Math.floor(milliseconds / 6e4),
    hours: Math.floor(milliseconds / 36e5)
  };
}
function liquidColor(usedPercent) {
  if (usedPercent === null || !Number.isFinite(usedPercent)) return null;
  if (usedPercent < 60) return "#22C55E";
  if (usedPercent < 85) return "#EAB308";
  return "#EF4444";
}

// src/client/display.ts
function ballReading(snapshot, config) {
  const empty = { window: null, windowId: null, source: null, level: null, used: null, simulated: false };
  if (snapshot === null) return empty;
  const preferred = snapshot.preferredWindow;
  if (preferred !== "5h" && preferred !== "1d") return { ...empty, simulated: snapshot.simulated };
  if (config.ballMetric === "5h" && preferred !== "5h") return { ...empty, simulated: snapshot.simulated };
  const candidates = snapshot.windows.filter((window2) => window2.window === preferred);
  const chosen = candidates.find((window2) => window2.source === "api-key") ?? candidates.find((window2) => window2.available) ?? null;
  if (chosen === null) return { ...empty, simulated: snapshot.simulated };
  return {
    window: chosen,
    windowId: chosen.window,
    source: chosen.source,
    level: clampPercent(chosen.remainingPercent),
    used: clampPercent(chosen.usedPercent),
    simulated: snapshot.simulated
  };
}
function windowLabel(id, t) {
  return t(`window.${id}`);
}
function sourceLabel(source, t) {
  return t(`source.${source}`);
}
function statusLabel(status, t) {
  return t(`status.${status.state}`);
}
function remainingPercentText(window2) {
  const percent = formatPercentNumber(window2.remainingPercent, 0);
  return percent;
}
function remainingBarPercent(window2) {
  return clampPercent(window2.remainingPercent);
}
function amountsText(window2, showAmounts, t) {
  if (!showAmounts) return null;
  if (window2.unlimited) return t("quota.unlimited");
  if (window2.limit !== null && window2.remaining !== null) {
    const remaining = formatAmount(window2.remaining, window2.unit);
    const limit = formatAmount(window2.limit, window2.unit);
    if (remaining !== null && limit !== null) return t("quota.amounts", { remaining, limit });
  }
  if (window2.remaining !== null) {
    const remaining = formatAmount(window2.remaining, window2.unit);
    if (remaining !== null) return t("quota.remainderOnly", { remaining });
  }
  return null;
}
function durationText(parts, t) {
  if (parts.days > 0) return `${String(parts.days)}${t("unit.day")} ${String(parts.hours)}${t("unit.hour")}`;
  if (parts.hours > 0) return `${String(parts.hours)}${t("unit.hour")} ${String(parts.minutes)}${t("unit.minute")}`;
  return `${String(parts.minutes)}${t("unit.minute")} ${String(parts.seconds)}${t("unit.second")}`;
}
function resetText(window2, showResetTime, now, t) {
  if (!showResetTime) return null;
  const parts = countdown(window2.resetAt, now);
  if (parts === null) return null;
  if (parts.expired) {
    const clock = clockTime(window2.resetAt);
    return clock === null ? null : t("quota.resetAt", { time: clock });
  }
  return t("quota.resetIn", { time: durationText(parts, t) });
}
function updatedText(viewAt, now, t) {
  if (viewAt === null) return t("panel.updated", { time: t("panel.never") });
  const parts = elapsed(viewAt, now);
  let time;
  if (parts.minutes < 1) time = `${String(parts.seconds)}${t("unit.second")}`;
  else if (parts.hours < 1) time = `${String(parts.minutes)}${t("unit.minute")}`;
  else time = `${String(parts.hours)}${t("unit.hour")}`;
  return t("panel.updated", { time });
}
function hasMixedSources(snapshot) {
  if (snapshot === null) return false;
  return new Set(snapshot.windows.map((window2) => window2.source)).size > 1;
}

// src/client/components/Panel.tsx
var React3 = __toESM(require("react"), 1);

// src/client/components/icons.tsx
var React = __toESM(require("react"), 1);
function QuotaMark({ size = 16, className }) {
  return React.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": true,
      className,
      focusable: false
    },
    React.createElement("path", {
      d: "M12 3.2c3.4 3.6 6.3 6.9 6.3 10.2A6.3 6.3 0 0 1 12 19.7a6.3 6.3 0 0 1-6.3-6.3C5.7 10.1 8.6 6.8 12 3.2Z",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinejoin: "round"
    }),
    React.createElement("path", {
      d: "M6.4 14.2c1.7-.9 3.2.9 5.6.9s3.9-1.8 5.6-.9",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round"
    })
  );
}
function RefreshIcon({ size = 14, className }) {
  return React.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": true,
      className,
      focusable: false
    },
    React.createElement("path", {
      d: "M20 12a8 8 0 1 1-2.6-5.9M20 4v4.6h-4.6",
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    })
  );
}
function SectionIcon({ size = 18, active }) {
  return React.createElement(
    "span",
    {
      className: "sq-section-icon",
      style: { display: "inline-flex", color: active === true ? "currentColor" : "inherit" }
    },
    React.createElement(QuotaMark, { size })
  );
}

// src/client/components/QuickSettings.tsx
var React2 = __toESM(require("react"), 1);
var INTERVALS = [15, 30, 60, 120, 300, 600];
var MIN_SIZE = 24;
var MAX_SIZE = 64;
function ToggleRow(props) {
  return React2.createElement(
    "div",
    { className: "sq-quick-row" },
    React2.createElement("span", { className: "sq-quick-label" }, props.label),
    React2.createElement(
      "button",
      {
        type: "button",
        role: "switch",
        "aria-checked": props.checked,
        "aria-label": props.label,
        className: "sq-switch",
        disabled: props.disabled,
        onClick: () => {
          props.onChange(!props.checked);
        }
      },
      React2.createElement("span", { className: "sq-switch-thumb" })
    )
  );
}
function QuickSettings(props) {
  const { useQuota, actions, t } = props;
  const view = useQuota((state) => state.view);
  const config = view?.config ?? fallbackConfig();
  const writable = actions.formWritable();
  return React2.createElement(
    "div",
    { className: "sq-quick" },
    React2.createElement(
      "div",
      { className: "sq-field" },
      React2.createElement("label", { className: "sq-label", htmlFor: "sq-quick-profile" }, t("quick.activeProfile")),
      React2.createElement(
        "select",
        {
          id: "sq-quick-profile",
          className: "sq-select",
          value: config.activeProfileId,
          disabled: !writable || config.profiles.length === 0,
          onChange: (event) => {
            void actions.setActiveProfile(event.currentTarget.value);
          }
        },
        ...config.profiles.map((profile) => React2.createElement("option", { key: profile.id, value: profile.id }, profile.name))
      )
    ),
    React2.createElement(
      "div",
      { className: "sq-field" },
      React2.createElement("label", { className: "sq-label", htmlFor: "sq-quick-interval" }, t("quick.interval", { seconds: config.refreshIntervalSec })),
      React2.createElement(
        "select",
        {
          id: "sq-quick-interval",
          className: "sq-select",
          value: String(config.refreshIntervalSec),
          disabled: !writable,
          onChange: (event) => {
            void actions.saveField("refreshIntervalSec", Number(event.currentTarget.value));
          }
        },
        ...(INTERVALS.includes(config.refreshIntervalSec) ? [] : [config.refreshIntervalSec]).concat(INTERVALS).map((seconds) => React2.createElement("option", { key: seconds, value: String(seconds) }, `${String(seconds)} s`))
      )
    ),
    React2.createElement(
      "div",
      { className: "sq-field" },
      React2.createElement(
        "div",
        { className: "sq-quick-row" },
        React2.createElement("span", { className: "sq-quick-label" }, t("quick.ballSize")),
        React2.createElement("span", { className: "sq-quick-value" }, `${String(config.ballSize)} px`)
      ),
      React2.createElement("input", {
        className: "sq-range",
        type: "range",
        min: MIN_SIZE,
        max: MAX_SIZE,
        step: 2,
        value: config.ballSize,
        disabled: !writable,
        "aria-label": t("quick.ballSize"),
        onChange: (event) => {
          void actions.saveField("ballSize", Number(event.currentTarget.value));
        }
      })
    ),
    React2.createElement(ToggleRow, {
      label: t("quick.showAmounts"),
      checked: config.showAmounts,
      disabled: !writable,
      onChange: (next) => {
        void actions.saveField("showAmounts", next);
      }
    }),
    React2.createElement(ToggleRow, {
      label: t("quick.animate"),
      checked: config.animateLiquid,
      disabled: !writable,
      onChange: (next) => {
        void actions.saveField("animateLiquid", next);
      }
    }),
    React2.createElement(ToggleRow, {
      label: t("quick.showReset"),
      checked: config.showResetTime,
      disabled: !writable,
      onChange: (next) => {
        void actions.saveField("showResetTime", next);
      }
    }),
    React2.createElement("p", { className: "sq-hint" }, t("quick.fullSettings"))
  );
}

// src/client/components/Panel.tsx
var PANEL_WIDTH = 262;
var PANEL_GAP = 10;
var EDGE = 8;
var HEIGHT_ESTIMATE = 220;
function clamp(value, minimum, maximum) {
  if (maximum < minimum) return minimum;
  return Math.min(Math.max(value, minimum), maximum);
}
function barTone(remaining) {
  if (remaining === null) return void 0;
  if (remaining < 5) return "bad";
  if (remaining < 20) return "warn";
  return "ok";
}
function Panel(props) {
  const { view, box, ballLeft, ballTop, ballSize, actions, t, useQuota, useI18n } = props;
  const quickSettings = useQuota((state) => state.quickSettings);
  const fetching = useQuota((state) => state.fetching);
  const viewAt = useQuota((state) => state.viewAt);
  const [now, setNow] = React3.useState(() => Date.now());
  const [height, setHeight] = React3.useState(HEIGHT_ESTIMATE);
  const panelRef = React3.useRef(null);
  const titleId = React3.useId();
  const hasReset = view?.snapshot?.windows.some((window2) => window2.resetAt !== null) === true;
  React3.useEffect(() => {
    if (!hasReset) return void 0;
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1e3);
    return () => {
      clearInterval(timer);
    };
  }, [hasReset]);
  React3.useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      actions.closePanel();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [actions]);
  React3.useLayoutEffect(() => {
    const element = panelRef.current;
    if (element === null) return;
    const measured = element.offsetHeight;
    setHeight((previous) => Math.abs(previous - measured) < 2 ? previous : measured);
  });
  const config = view?.config ?? fallbackConfig();
  const snapshot = view?.snapshot ?? null;
  const status = view?.status;
  const profile = config.profiles.find((candidate) => candidate.id === config.activeProfileId) ?? config.profiles[0];
  const profileName = snapshot?.profileName ?? profile?.name ?? t("ball.title");
  const planName = snapshot?.planName ?? profile?.usageUrl ?? "";
  const mixed = hasMixedSources(snapshot);
  const above = ballTop > box.height * 0.55;
  const rawTop = above ? ballTop - height - PANEL_GAP : ballTop + ballSize + PANEL_GAP;
  const top = clamp(rawTop, EDGE, Math.max(EDGE, box.height - height - EDGE));
  const left = clamp(ballLeft + ballSize / 2 - PANEL_WIDTH / 2, EDGE, Math.max(EDGE, box.width - PANEL_WIDTH - EDGE));
  const notices = [];
  if (snapshot?.simulated === true) {
    notices.push(React3.createElement(
      "p",
      { className: "sq-notice", "data-tone": "warn", key: "sim" },
      `${t("common.simulated")} \u2014 ${t("settings.mockWarn")}`
    ));
  }
  if (snapshot !== null && view?.stale === true && status !== void 0 && status.state !== "ok") {
    notices.push(React3.createElement("p", { className: "sq-notice", "data-tone": "warn", key: "stale" }, t("panel.stale")));
  }
  if (mixed) {
    notices.push(React3.createElement("p", { className: "sq-notice", "data-tone": "warn", key: "mixed" }, t("panel.mixed")));
  }
  if (snapshot !== null && config.ballMetric === "5h" && !snapshot.windows.some((window2) => window2.window === "5h")) {
    notices.push(React3.createElement("p", { className: "sq-notice", key: "no5h" }, t("panel.no5h")));
  } else if (snapshot !== null && config.ballMetric !== "5h" && snapshot.preferredWindow === null) {
    notices.push(React3.createElement("p", { className: "sq-notice", key: "noshort" }, t("panel.noShortWindow")));
  }
  const rows = snapshot === null ? [React3.createElement(
    "div",
    { className: "sq-empty", key: "empty" },
    status === void 0 ? t("common.loading") : statusLabel(status, t)
  )] : snapshot.windows.map((window2) => renderWindowRow(window2, config, mixed, now, t));
  const footStatus = status === void 0 ? t("common.loading") : status.state === "ok" ? t("status.ok") : `${statusLabel(status, t)}${status.httpStatus === void 0 ? "" : ` \xB7 ${String(status.httpStatus)}`}`;
  const footBad = status !== void 0 && status.state !== "ok";
  return React3.createElement(
    "div",
    {
      className: "sq-panel",
      ref: panelRef,
      role: "dialog",
      "aria-labelledby": titleId,
      "data-motion": config.animateLiquid ? "on" : "off",
      "data-mode": "card",
      style: { left: `${String(Math.round(left))}px`, top: `${String(Math.round(top))}px` },
      onPointerEnter: () => {
        actions.hoverEnter();
      },
      onPointerLeave: () => {
        actions.hoverLeave();
      }
    },
    React3.createElement(
      "div",
      { className: "sq-panel-head" },
      React3.createElement("span", { className: "sq-mark" }, React3.createElement(QuotaMark, { size: 14 })),
      React3.createElement(
        "div",
        { className: "sq-head-text" },
        React3.createElement("div", { className: "sq-title", id: titleId, title: profileName }, profileName),
        React3.createElement("div", { className: "sq-subtitle", title: planName }, planName)
      ),
      React3.createElement(
        "button",
        {
          type: "button",
          className: "sq-icon-button",
          onClick: () => {
            actions.refresh();
          },
          title: fetching ? t("panel.refreshing") : t("panel.refresh"),
          "aria-label": fetching ? t("panel.refreshing") : t("panel.refresh"),
          disabled: fetching,
          style: fetching ? { opacity: 0.6 } : void 0
        },
        React3.createElement(RefreshIcon, { size: 14 })
      )
    ),
    ...notices,
    quickSettings ? React3.createElement(QuickSettings, { ...props }) : React3.createElement("div", { className: "sq-rows" }, ...rows),
    React3.createElement(
      "div",
      { className: "sq-panel-foot" },
      React3.createElement(
        "span",
        { className: "sq-foot-status", "data-tone": footBad ? "bad" : void 0 },
        // Without a successful reading there is no "updated" fact to report.
        snapshot === null ? footStatus : `${updatedText(viewAt, now, t)} \xB7 ${footStatus}`
      ),
      React3.createElement(
        "button",
        {
          type: "button",
          className: "sq-text-button",
          onClick: () => {
            actions.toggleQuickSettings();
          },
          "aria-pressed": quickSettings,
          title: quickSettings ? t("common.back") : t("panel.settings")
        },
        quickSettings ? t("common.back") : t("panel.settings")
      )
    )
  );
}
function renderWindowRow(window2, config, mixed, now, t) {
  const remaining = remainingBarPercent(window2);
  const percentText = window2.unlimited ? "\u221E" : remainingPercentText(window2) === null ? t("common.unknown") : `${String(remainingPercentText(window2))}%`;
  const amounts = amountsText(window2, config.showAmounts, t);
  const reset = resetText(window2, config.showResetTime, now, t);
  const meta = [amounts, reset].filter((value) => value !== null);
  return React3.createElement(
    "div",
    { className: "sq-row", key: `${window2.source}:${window2.window}` },
    React3.createElement(
      "div",
      { className: "sq-row-head" },
      React3.createElement("span", { className: "sq-row-name" }, windowLabel(window2.window, t)),
      mixed ? React3.createElement("span", { className: "sq-row-chip" }, sourceLabel(window2.source, t)) : null,
      React3.createElement(
        "span",
        { className: "sq-row-value" },
        window2.unlimited ? "\u221E" : t("quota.remaining", { percent: percentText.replace("%", "") })
      )
    ),
    React3.createElement(
      "div",
      {
        className: "sq-bar",
        role: "progressbar",
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": remaining === null ? void 0 : Math.round(remaining),
        "aria-label": windowLabel(window2.window, t)
      },
      remaining === null ? null : React3.createElement("div", {
        className: "sq-bar-fill",
        "data-tone": barTone(remaining),
        style: { width: `${String(remaining)}%` }
      })
    ),
    meta.length === 0 ? null : React3.createElement(
      "div",
      { className: "sq-row-meta" },
      ...meta.map((text, index) => React3.createElement("span", { key: index }, text))
    )
  );
}

// src/client/components/Ball.tsx
var MIN_SIZE2 = 24;
var MAX_SIZE2 = 64;
var EDGE_RIGHT = 20;
var EDGE_BOTTOM = 24;
var DRAG_INSET = 4;
var DRAG_THRESHOLD = 4;
function wavePath(baseline, amplitude, from = -100, to = 200) {
  const step = WAVE_PERIOD / 2;
  const segments = [];
  let index = 0;
  for (let x = from; x < to; x += step) {
    const controlX = x + step / 2;
    const controlY = baseline + (index % 2 === 0 ? -amplitude : amplitude);
    segments.push(`Q ${String(controlX)} ${String(controlY)} ${String(x + step)} ${String(baseline)}`);
    index += 1;
  }
  return `M ${String(from)} ${String(baseline)} ${segments.join(" ")} L ${String(to)} 130 L ${String(from)} 130 Z`;
}
function clamp2(value, minimum, maximum) {
  if (maximum < minimum) return minimum;
  return Math.min(Math.max(value, minimum), maximum);
}
function useBoxSize(ref) {
  const [size, setSize] = React4.useState({ width: 0, height: 0 });
  React4.useLayoutEffect(() => {
    const element = ref.current;
    if (element === null) return void 0;
    const measure = () => {
      setSize((previous) => {
        const next = { width: element.clientWidth, height: element.clientHeight };
        return previous.width === next.width && previous.height === next.height ? previous : next;
      });
    };
    measure();
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : void 0;
    observer?.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref]);
  return size;
}
function labelColor(level, fill) {
  if (fill === null || level === null || level < 48) return "var(--dsw-alias-label-primary, #1f2329)";
  if (fill === "#22C55E" || fill === "#EF4444") return "#ffffff";
  return "#3b2f00";
}
function Ball(props) {
  const { useQuota, useI18n, actions, t } = props;
  const view = useQuota((state) => state.view);
  const position = useQuota((state) => state.position);
  const panel = useQuota((state) => state.panel);
  useI18n((snapshot2) => snapshot2.revision);
  const rootRef = React4.useRef(null);
  const box = useBoxSize(rootRef);
  const uid = React4.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const clipId = `sq-clip-${uid}`;
  const [dragging, setDragging] = React4.useState(false);
  const dragRef = React4.useRef(null);
  const lastPosition = React4.useRef(null);
  const suppressClick = React4.useRef(false);
  const config = view?.config ?? fallbackConfig();
  const size = clamp2(config.ballSize, MIN_SIZE2, MAX_SIZE2);
  const snapshot = view?.snapshot ?? null;
  const reading = ballReading(snapshot, config);
  const level = reading.level;
  const fill = liquidColor(reading.used);
  const motion = config.animateLiquid ? "on" : "off";
  const maxX = Math.max(DRAG_INSET, box.width - size - DRAG_INSET);
  const maxY = Math.max(DRAG_INSET, box.height - size - DRAG_INSET);
  const ballLeft = position === null ? box.width - EDGE_RIGHT - size : clamp2(position.x, DRAG_INSET, maxX);
  const ballTop = position === null ? box.height - EDGE_BOTTOM - size : clamp2(position.y, DRAG_INSET, maxY);
  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    const element = rootRef.current;
    if (element === null) return;
    const root = element.getBoundingClientRect();
    const own = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      originX: own.left - root.left,
      originY: own.top - root.top,
      moved: false
    };
    lastPosition.current = { x: own.left - root.left, y: own.top - root.top };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (drag === null) return;
    const dx = event.clientX - drag.pointerX;
    const dy = event.clientY - drag.pointerY;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    if (!drag.moved) {
      drag.moved = true;
      setDragging(true);
    }
    const next = {
      x: clamp2(drag.originX + dx, DRAG_INSET, maxX),
      y: clamp2(drag.originY + dy, DRAG_INSET, maxY)
    };
    lastPosition.current = next;
    actions.moveTo(next);
  };
  const onPointerUp = (event) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (drag?.moved === true && lastPosition.current !== null) {
      suppressClick.current = true;
      actions.commitPosition(lastPosition.current);
    }
  };
  const onClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    actions.clickBall();
  };
  const onKeyDown = (event) => {
    const step = event.shiftKey ? 16 : 8;
    let next = null;
    if (event.key === "ArrowLeft") next = { x: clamp2(ballLeft - step, DRAG_INSET, maxX), y: ballTop };
    else if (event.key === "ArrowRight") next = { x: clamp2(ballLeft + step, DRAG_INSET, maxX), y: ballTop };
    else if (event.key === "ArrowUp") next = { x: ballLeft, y: clamp2(ballTop - step, DRAG_INSET, maxY) };
    else if (event.key === "ArrowDown") next = { x: ballLeft, y: clamp2(ballTop + step, DRAG_INSET, maxY) };
    if (next === null) return;
    event.preventDefault();
    actions.commitPosition(next);
  };
  if (!config.enabled) return null;
  const label = level === null ? t("common.unknown") : `${String(Math.round(level))}%`;
  const windowTag = reading.windowId === null ? null : t(`tag.${reading.windowId}`);
  const sourceName = reading.source === null ? null : sourceLabel(reading.source, t);
  const detail = windowTag === null || sourceName === null ? t("ball.title") : t("ball.titleDetail", {
    window: windowTag,
    source: sourceName,
    percent: level === null ? t("common.unknown") : `${String(Math.round(level))}%`
  });
  const aria = reading.simulated ? `${t("ball.ariaSimulated")} \u2014 ${detail}` : detail;
  const showWindowTag = reading.windowId !== null && reading.windowId !== "5h";
  const transform = `translateY(${String(100 - (level ?? 0))}px)`;
  return React4.createElement(
    "div",
    {
      className: "sq-root",
      ref: rootRef,
      "data-motion": motion,
      "data-mode": panel
    },
    React4.createElement(
      "button",
      {
        type: "button",
        className: "sq-ball",
        "aria-label": aria,
        "aria-haspopup": "dialog",
        "aria-expanded": panel !== "hidden",
        "data-dragging": dragging ? "true" : void 0,
        title: detail,
        style: {
          width: `${String(size)}px`,
          height: `${String(size)}px`,
          ...position === null ? { right: `${String(EDGE_RIGHT)}px`, bottom: `${String(EDGE_BOTTOM)}px` } : { left: `${String(ballLeft)}px`, top: `${String(ballTop)}px` }
        },
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
        onPointerEnter: () => {
          actions.hoverEnter();
        },
        onPointerLeave: () => {
          actions.hoverLeave();
        },
        onClick,
        onKeyDown,
        onFocus: () => {
          actions.hoverEnter();
        }
      },
      React4.createElement(
        "svg",
        { className: "sq-ball-svg", viewBox: "0 0 100 100", "aria-hidden": true, focusable: "false" },
        React4.createElement(
          "defs",
          null,
          React4.createElement(
            "clipPath",
            { id: clipId },
            React4.createElement("circle", { cx: 50, cy: 50, r: 49 })
          )
        ),
        React4.createElement(
          "g",
          { clipPath: `url(#${clipId})` },
          React4.createElement("circle", { cx: 50, cy: 50, r: 49, className: "sq-ball-empty" }),
          React4.createElement(
            "g",
            { className: "sq-liquid", style: { transform } },
            React4.createElement(
              "g",
              { className: "sq-wave" },
              React4.createElement("path", {
                d: wavePath(0, 2.5, -100, 200),
                fill: fill ?? "transparent"
              })
            ),
            React4.createElement("rect", {
              x: -100,
              y: 3,
              width: 300,
              height: 130,
              fill: fill ?? "transparent"
            })
          )
        ),
        React4.createElement("circle", { cx: 50, cy: 50, r: 49, className: "sq-ball-ring" })
      ),
      React4.createElement(
        "span",
        { className: "sq-ball-label", style: { color: labelColor(level, fill) } },
        label,
        showWindowTag && windowTag !== null ? React4.createElement("span", { className: "sq-ball-window" }, windowTag) : null
      ),
      reading.simulated ? React4.createElement("span", { className: "sq-ball-sim", "aria-hidden": true }, "SIM") : null
    ),
    panel === "hidden" ? null : React4.createElement(Panel, {
      ...props,
      view,
      box,
      ballLeft,
      ballTop,
      ballSize: size
    })
  );
}

// src/client/settings/SettingsPage.tsx
var React5 = __toESM(require("react"), 1);
function Row({ label, description, children }) {
  return React5.createElement(
    "div",
    { className: "sq-setting-row" },
    React5.createElement(
      "div",
      { className: "sq-setting-text" },
      React5.createElement("div", { className: "sq-setting-name" }, label),
      description === void 0 ? null : React5.createElement("div", { className: "sq-setting-desc" }, description)
    ),
    children
  );
}
function Switch(props) {
  return React5.createElement(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": props.checked,
      "aria-label": props.label,
      className: "sq-switch",
      disabled: props.disabled,
      onClick: () => {
        props.onChange(!props.checked);
      }
    },
    React5.createElement("span", { className: "sq-switch-thumb" })
  );
}
function shortMask(masked) {
  if (masked.length <= 21) return masked;
  return `${masked.slice(0, 12)}\u2026${masked.slice(-4)}`;
}
function sourceText(source, t) {
  if (source === null || source === void 0) return t("settings.sourceUnknown");
  if (source === "file" || source === "keychain") return t("settings.sourceFile");
  if (source === "env" || source === "environment" || source === "process") return t("settings.sourceEnv");
  return source;
}
function SettingsPage(props) {
  const { useQuota, useI18n, actions, t } = props;
  const view = useQuota((state) => state.view);
  const viewAt = useQuota((state) => state.viewAt);
  const error = useQuota((state) => state.error);
  useI18n((snapshot) => snapshot.revision);
  const [admin, setAdmin] = React5.useState(null);
  const [adminError, setAdminError] = React5.useState(null);
  const [tests, setTests] = React5.useState({});
  const [keyDrafts, setKeyDrafts] = React5.useState({});
  const [fieldDrafts, setFieldDrafts] = React5.useState({});
  const [intervalDraft, setIntervalDraft] = React5.useState(null);
  const [saveState, setSaveState] = React5.useState("idle");
  const [busy, setBusy] = React5.useState(false);
  const config = view?.config ?? fallbackConfig();
  const writable = actions.formWritable();
  React5.useEffect(() => {
    actions.poll();
    void actions.admin().then(setAdmin).catch((failure) => {
      setAdminError(failure instanceof Error ? failure.message : String(failure));
    });
  }, [actions]);
  const flash = (saved) => {
    setSaveState(saved ? "saved" : "failed");
    window.setTimeout(() => {
      setSaveState("idle");
    }, 2200);
  };
  const commit = (promise) => {
    void promise.then(flash).catch(() => {
      flash(false);
    });
  };
  const saveField = (field, value) => {
    commit(actions.saveField(field, value));
  };
  const profiles = actions.profiles();
  const activeProfileId = config.activeProfileId;
  const draftOf = (profile) => ({
    ...profile,
    ...fieldDrafts[profile.id]
  });
  const saveProfileField = async (profile, field, value) => {
    const current = actions.profiles().map((candidate) => candidate.id === profile.id ? { ...candidate, [field]: value } : candidate);
    const ok = await actions.saveProfiles(current);
    flash(ok);
    if (ok) {
      setFieldDrafts((previous) => {
        const next = { ...previous };
        const entry = next[profile.id];
        if (entry !== void 0) {
          delete entry[field];
          if (Object.keys(entry).length === 0) delete next[profile.id];
        }
        return next;
      });
    }
  };
  const refreshAdmin = () => {
    void actions.admin().then(setAdmin).catch(() => {
    });
  };
  const runTest = (profileId) => {
    setTests((previous) => ({ ...previous, [profileId]: "pending" }));
    void actions.test(profileId).then((result) => {
      setTests((previous) => ({ ...previous, [profileId]: result }));
    }).catch((failure) => {
      setTests((previous) => ({
        ...previous,
        [profileId]: {
          ok: false,
          latencyMs: 0,
          state: "network",
          message: failure instanceof Error ? failure.message : String(failure)
        }
      }));
    });
  };
  const saveKey = (profile) => {
    const value = (keyDrafts[profile.id] ?? "").trim();
    if (value === "") return;
    setBusy(true);
    void actions.saveKey(profile.apiKeyRef, value).then(() => {
      setKeyDrafts((previous) => ({ ...previous, [profile.id]: "" }));
      flash(true);
    }).catch(() => {
      flash(false);
    }).finally(() => {
      setBusy(false);
      refreshAdmin();
    });
  };
  const clearKey = (profile) => {
    setBusy(true);
    void actions.clearKey(profile.apiKeyRef).then(() => {
      flash(true);
    }).catch(() => {
      flash(false);
    }).finally(() => {
      setBusy(false);
      refreshAdmin();
    });
  };
  const warnings = [...admin?.warnings ?? [], ...view?.snapshot?.warnings ?? []];
  const keyStatus = admin?.key;
  const lastSuccess = admin?.fetchedAt ?? viewAt ?? null;
  return React5.createElement(
    "div",
    { className: "sq-settings" },
    React5.createElement(
      "div",
      null,
      React5.createElement(
        "h2",
        { className: "sq-settings-title" },
        React5.createElement(QuotaMark, { size: 15 }),
        ` ${t("settings.title")}`
      ),
      React5.createElement("p", { className: "sq-settings-intro" }, t("settings.intro", {
        endpoint: config.profiles[0]?.usageUrl ?? `${DEFAULT_BASE_URL}/v1/usage`
      }))
    ),
    writable ? null : React5.createElement("p", { className: "sq-note", "data-tone": "warn" }, t("settings.writeUnavailable")),
    saveState === "idle" ? null : React5.createElement("p", {
      className: "sq-note",
      "data-tone": saveState === "saved" ? void 0 : "bad",
      "aria-live": "polite"
    }, saveState === "saved" ? t("common.saved") : t("common.saveFailed")),
    error === null ? null : React5.createElement("p", { className: "sq-note", "data-tone": "bad" }, error),
    adminError === null ? null : React5.createElement("p", { className: "sq-note", "data-tone": "bad" }, adminError),
    // ── enable + behaviour ──────────────────────────────────────────────────
    React5.createElement(
      "section",
      { className: "sq-card" },
      React5.createElement("h3", { className: "sq-card-title" }, t("settings.enabled")),
      React5.createElement(
        Row,
        { label: t("settings.enabled"), description: t("settings.enabledHint") },
        React5.createElement(Switch, {
          label: t("settings.enabled"),
          checked: config.enabled,
          disabled: !writable,
          onChange: (next) => {
            saveField("enabled", next);
          }
        })
      ),
      React5.createElement(
        Row,
        { label: t("settings.animate"), description: t("settings.animateHint") },
        React5.createElement(Switch, {
          label: t("settings.animate"),
          checked: config.animateLiquid,
          disabled: !writable,
          onChange: (next) => {
            saveField("animateLiquid", next);
          }
        })
      ),
      React5.createElement(
        Row,
        { label: t("settings.showAmounts") },
        React5.createElement(Switch, {
          label: t("settings.showAmounts"),
          checked: config.showAmounts,
          disabled: !writable,
          onChange: (next) => {
            saveField("showAmounts", next);
          }
        })
      ),
      React5.createElement(
        Row,
        { label: t("settings.showReset") },
        React5.createElement(Switch, {
          label: t("settings.showReset"),
          checked: config.showResetTime,
          disabled: !writable,
          onChange: (next) => {
            saveField("showResetTime", next);
          }
        })
      ),
      React5.createElement(
        Row,
        { label: t("settings.interval"), description: t("settings.intervalHint") },
        React5.createElement("input", {
          className: "sq-input",
          type: "number",
          min: MIN_REFRESH_SEC,
          max: MAX_REFRESH_SEC,
          step: 5,
          style: { width: "96px" },
          value: intervalDraft ?? String(config.refreshIntervalSec),
          disabled: !writable,
          "aria-label": t("settings.interval"),
          onChange: (event) => {
            setIntervalDraft(event.currentTarget.value);
          },
          onBlur: () => {
            if (intervalDraft === null) return;
            const parsed = Number(intervalDraft);
            if (Number.isFinite(parsed)) {
              saveField("refreshIntervalSec", Math.min(MAX_REFRESH_SEC, Math.max(MIN_REFRESH_SEC, Math.round(parsed))));
            }
            setIntervalDraft(null);
          }
        })
      ),
      React5.createElement(Row, {
        label: t("settings.ballSize"),
        description: t("settings.ballSizeValue", { size: config.ballSize })
      }, React5.createElement("input", {
        className: "sq-range",
        type: "range",
        min: MIN_BALL_SIZE,
        max: MAX_BALL_SIZE,
        step: 2,
        style: { width: "160px" },
        value: config.ballSize,
        disabled: !writable,
        "aria-label": t("settings.ballSize"),
        onChange: (event) => {
          saveField("ballSize", Number(event.currentTarget.value));
        }
      })),
      React5.createElement(Row, {
        label: t("settings.resetPosition"),
        description: t("settings.resetPositionHint")
      }, React5.createElement("button", {
        type: "button",
        className: "sq-button",
        onClick: () => {
          actions.resetPosition();
        }
      }, t("settings.resetPosition")))
    ),
    // ── quota dimension preferences ─────────────────────────────────────────
    React5.createElement(
      "section",
      { className: "sq-card" },
      React5.createElement("h3", { className: "sq-card-title" }, t("settings.quotaSource")),
      React5.createElement(Row, {
        label: t("settings.quotaSource"),
        description: t("settings.quotaSourceHint")
      }, React5.createElement(
        "select",
        {
          className: "sq-select",
          style: { width: "220px" },
          value: config.quotaSource,
          disabled: !writable,
          "aria-label": t("settings.quotaSource"),
          onChange: (event) => {
            saveField("quotaSource", event.currentTarget.value);
          }
        },
        React5.createElement("option", { value: "auto" }, t("settings.quotaSourceAuto")),
        React5.createElement("option", { value: "api-key" }, t("settings.quotaSourceApiKey")),
        React5.createElement("option", { value: "subscription" }, t("settings.quotaSourceSubscription"))
      )),
      React5.createElement(Row, {
        label: t("settings.ballMetric"),
        description: t("settings.ballMetricHint")
      }, React5.createElement(
        "select",
        {
          className: "sq-select",
          style: { width: "248px" },
          value: config.ballMetric,
          disabled: !writable,
          "aria-label": t("settings.ballMetric"),
          onChange: (event) => {
            saveField("ballMetric", event.currentTarget.value);
          }
        },
        React5.createElement("option", { value: "5h" }, t("settings.ballMetric5h")),
        React5.createElement("option", { value: "auto" }, t("settings.ballMetricAuto"))
      )),
      React5.createElement(
        Row,
        { label: t("settings.language") },
        React5.createElement(
          "select",
          {
            className: "sq-select",
            style: { width: "160px" },
            value: config.language,
            disabled: !writable,
            "aria-label": t("settings.language"),
            onChange: (event) => {
              saveField("language", event.currentTarget.value);
            }
          },
          React5.createElement("option", { value: "auto" }, t("settings.languageAuto")),
          React5.createElement("option", { value: "en" }, t("settings.languageEn")),
          React5.createElement("option", { value: "zh" }, t("settings.languageZh"))
        )
      ),
      React5.createElement(
        Row,
        { label: t("settings.mock") },
        React5.createElement(
          "select",
          {
            className: "sq-select",
            style: { width: "160px" },
            value: config.mockScenario,
            disabled: !writable,
            "aria-label": t("settings.mock"),
            onChange: (event) => {
              saveField("mockScenario", event.currentTarget.value);
            }
          },
          React5.createElement("option", { value: "off" }, t("settings.mockOff")),
          ...["0", "25", "50", "75", "100"].map((value) => React5.createElement("option", { key: value, value }, `${value} %`))
        )
      ),
      config.mockScenario === "off" ? null : React5.createElement("p", { className: "sq-note", "data-tone": "warn" }, t("settings.mockWarn"))
    ),
    // ── profiles ────────────────────────────────────────────────────────────
    React5.createElement(
      "section",
      { className: "sq-card" },
      React5.createElement("h3", { className: "sq-card-title" }, t("settings.profiles")),
      React5.createElement("p", { className: "sq-hint" }, t("settings.profilesHint")),
      ...profiles.map((profile) => renderProfile({
        key: profile.id,
        profile: draftOf(profile),
        publicProfile: config.profiles.find((candidate) => candidate.id === profile.id),
        active: profile.id === activeProfileId,
        writable,
        busy,
        keyDraft: keyDrafts[profile.id] ?? "",
        test: tests[profile.id],
        t,
        onDraft: (field, value) => {
          setFieldDrafts((previous) => ({
            ...previous,
            [profile.id]: { ...previous[profile.id], [field]: value }
          }));
        },
        onCommit: (field, value) => {
          void saveProfileField(profile, field, value);
        },
        onKeyDraft: (value) => {
          setKeyDrafts((previous) => ({ ...previous, [profile.id]: value }));
        },
        onSaveKey: () => {
          saveKey(profile);
        },
        onClearKey: () => {
          clearKey(profile);
        },
        onTest: () => {
          runTest(profile.id);
        },
        onActivate: () => {
          commit(actions.setActiveProfile(profile.id));
        },
        onRemove: () => {
          commit(actions.removeProfile(profile.id));
        }
      })),
      React5.createElement(
        "div",
        null,
        React5.createElement("button", {
          type: "button",
          className: "sq-button",
          disabled: !writable,
          onClick: () => {
            void actions.addProfile().then((next) => {
              flash(next !== null);
            });
          }
        }, t("settings.addProfile"))
      )
    ),
    // ── diagnostics ─────────────────────────────────────────────────────────
    React5.createElement(
      "section",
      { className: "sq-card" },
      React5.createElement("h3", { className: "sq-card-title" }, t("settings.diagnostics")),
      React5.createElement(
        "p",
        { className: "sq-hint" },
        t("settings.lastRequest", {
          status: view === null ? t("common.loading") : statusLabel(view.status, t)
        })
      ),
      React5.createElement(
        "p",
        { className: "sq-hint" },
        t("settings.lastSuccess", { time: updatedText(lastSuccess, Date.now(), t) })
      ),
      keyStatus === void 0 ? null : React5.createElement(
        "p",
        { className: "sq-hint" },
        `${t("settings.credentialRef")}: ${keyStatus.ref} - ${keyStatus.configured ? t("settings.apiKeyStored", { masked: shortMask(keyStatus.masked ?? "***") }) : t("settings.apiKeyMissing")}`
      ),
      warnings.length === 0 ? null : React5.createElement(
        "div",
        null,
        React5.createElement("p", { className: "sq-hint" }, t("settings.warnings")),
        React5.createElement(
          "ul",
          { className: "sq-inline-list" },
          ...warnings.map((warning, index) => React5.createElement("li", { key: index }, warning))
        )
      ),
      React5.createElement(
        "p",
        { className: "sq-hint" },
        t("settings.version", { version: admin?.version ?? "-" })
      )
    )
  );
}
function renderProfile(props) {
  const { profile, publicProfile, active, writable, busy, keyDraft, test, t } = props;
  const keyConfigured = publicProfile?.credentialConfigured === true;
  return React5.createElement(
    "div",
    { className: "sq-profile", "data-active": active, key: profile.id },
    React5.createElement(
      "div",
      { className: "sq-profile-head" },
      React5.createElement("span", { className: "sq-profile-name" }, profile.name || profile.id),
      active ? React5.createElement("span", { className: "sq-badge" }, t("settings.active")) : React5.createElement("button", {
        type: "button",
        className: "sq-text-button",
        disabled: !writable,
        onClick: props.onActivate
      }, t("settings.makeActive")),
      React5.createElement("span", {
        className: "sq-badge",
        "data-tone": keyConfigured ? "muted" : "bad"
      }, keyConfigured ? t("settings.apiKeyBadgeOn") : t("settings.apiKeyBadgeOff")),
      React5.createElement("button", {
        type: "button",
        className: "sq-text-button",
        style: { marginLeft: "auto" },
        disabled: !writable,
        onClick: props.onRemove,
        "aria-label": `${t("common.remove")} ${profile.name}`
      }, t("common.remove"))
    ),
    React5.createElement(
      "div",
      { className: "sq-grid-2" },
      React5.createElement(
        "div",
        { className: "sq-field" },
        React5.createElement("label", { className: "sq-label", htmlFor: `sq-name-${profile.id}` }, t("settings.profileName")),
        React5.createElement("input", {
          id: `sq-name-${profile.id}`,
          className: "sq-input",
          value: profile.name,
          readOnly: !writable,
          onChange: (event) => {
            props.onDraft("name", event.currentTarget.value);
          },
          onBlur: (event) => {
            props.onCommit("name", event.currentTarget.value);
          }
        })
      ),
      React5.createElement(
        "div",
        { className: "sq-field" },
        React5.createElement("label", { className: "sq-label", htmlFor: `sq-ref-${profile.id}` }, t("settings.credentialRef")),
        React5.createElement("input", {
          id: `sq-ref-${profile.id}`,
          className: "sq-input",
          value: profile.apiKeyRef,
          readOnly: !writable,
          spellCheck: false,
          onChange: (event) => {
            props.onDraft("apiKeyRef", event.currentTarget.value);
          },
          onBlur: (event) => {
            props.onCommit("apiKeyRef", event.currentTarget.value);
          }
        })
      )
    ),
    React5.createElement(
      "div",
      { className: "sq-field" },
      React5.createElement("label", { className: "sq-label", htmlFor: `sq-url-${profile.id}` }, t("settings.baseUrl")),
      React5.createElement("input", {
        id: `sq-url-${profile.id}`,
        className: "sq-input",
        value: profile.baseUrl,
        readOnly: !writable,
        spellCheck: false,
        placeholder: DEFAULT_BASE_URL,
        onChange: (event) => {
          props.onDraft("baseUrl", event.currentTarget.value);
        },
        onBlur: (event) => {
          props.onCommit("baseUrl", event.currentTarget.value);
        }
      }),
      React5.createElement("span", { className: "sq-hint" }, t("settings.baseUrlHint")),
      publicProfile === void 0 ? null : React5.createElement(
        "span",
        { className: "sq-hint" },
        t("settings.resolvedEndpoint", { url: publicProfile.usageUrl })
      )
    ),
    React5.createElement(
      "div",
      { className: "sq-field" },
      React5.createElement("label", { className: "sq-label", htmlFor: `sq-key-${profile.id}` }, t("settings.apiKey")),
      React5.createElement(
        "div",
        { className: "sq-key-row" },
        React5.createElement("input", {
          id: `sq-key-${profile.id}`,
          className: "sq-input",
          type: "password",
          autoComplete: "off",
          spellCheck: false,
          placeholder: keyConfigured ? t("settings.apiKeyStored", { masked: shortMask(publicProfile?.masked ?? "****") }) : t("settings.apiKeyPlaceholder"),
          value: keyDraft,
          disabled: busy,
          "aria-label": t("settings.apiKey"),
          onChange: (event) => {
            props.onKeyDraft(event.currentTarget.value);
          },
          onKeyDown: (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              props.onSaveKey();
            }
          }
        }),
        React5.createElement("button", {
          type: "button",
          className: "sq-button",
          "data-variant": "primary",
          disabled: busy || keyDraft.trim() === "",
          onClick: props.onSaveKey
        }, t("common.save")),
        React5.createElement("button", {
          type: "button",
          className: "sq-button",
          "data-variant": "danger",
          disabled: busy || !keyConfigured,
          title: t("settings.apiKeyClear"),
          "aria-label": t("settings.apiKeyClear"),
          onClick: props.onClearKey
        }, t("settings.apiKeyClearShort"))
      ),
      React5.createElement("span", { className: "sq-hint" }, t("settings.apiKeyHint")),
      React5.createElement(
        "span",
        { className: "sq-hint" },
        keyConfigured ? t("settings.apiKeyFromEnv", { source: sourceText(publicProfile?.credentialSource, t) }) : t("settings.apiKeyMissing")
      )
    ),
    React5.createElement(
      "div",
      { className: "sq-key-row" },
      React5.createElement("button", {
        type: "button",
        className: "sq-button",
        disabled: test === "pending",
        onClick: props.onTest
      }, test === "pending" ? t("common.testing") : t("common.test")),
      test === void 0 || test === "pending" ? null : React5.createElement("span", { className: "sq-hint" }, test.ok ? t("settings.testOk", {
        ms: test.latencyMs,
        mode: test.mode === null || test.mode === void 0 ? "" : t("settings.testMode", { mode: test.mode })
      }) : t("settings.testFailed", {
        status: statusLabel({ state: test.state, failures: 0, at: 0 }, t),
        ms: test.latencyMs,
        message: test.message ?? ""
      }))
    )
  );
}

// src/client/index.tsx
var POLL_INTERVAL_MS = 1e4;
function injectStyles(css) {
  if (typeof document === "undefined") return () => {
  };
  const element = document.createElement("style");
  element.dataset.pluginCss = ENTRY_ID;
  element.textContent = css;
  document.head.appendChild(element);
  return () => {
    element.remove();
  };
}
function fieldOf(value, key) {
  if (typeof value !== "object" || value === null) return void 0;
  return value[key];
}
function apply(ctx) {
  const logger = ctx.logger ?? { warn: () => {
  } };
  const i18n = createI18n("en");
  let bound;
  ctx.inject(["locale"], (child) => {
    const locale = child.locale;
    if (locale === void 0) return;
    i18n.setLocale(locale.getSnapshot().active);
    bound = locale.bind(NS);
    child.effect(() => {
      const offRegister = locale.register(NS, { en: EN, zh: ZH });
      const offSubscribe = locale.subscribe(() => {
        i18n.setLocale(locale.getSnapshot().active);
      });
      return () => {
        offSubscribe();
        offRegister();
      };
    }, "sub2api-quota: locale dictionary");
  });
  ctx.effect(() => injectStyles(quota_default), "sub2api-quota: styles");
  const store = createStore();
  let surface;
  const rpc = createRpc(() => surface);
  let form;
  const actions = createActions({ store, rpc, getForm: () => form, logger });
  ctx.inject(["connection"], (child) => {
    const connection = child.connection;
    if (connection === void 0) return;
    surface = connection.rpc;
    actions.poll();
  });
  ctx.effect(() => {
    actions.poll();
    const timer = setInterval(() => {
      actions.poll();
    }, POLL_INTERVAL_MS);
    return () => {
      clearInterval(timer);
    };
  }, "sub2api-quota: poll timer");
  ctx.inject(["configForms"], (child) => {
    const forms = child.configForms;
    if (forms === void 0) return;
    child.effect(() => {
      let namespace;
      let offForm;
      const syncLanguage = () => {
        if (form === void 0) return;
        const language = fieldOf(form.getSnapshot().value, "language");
        if (language === "auto" || language === "en" || language === "zh") i18n.setPreference(language);
      };
      const adopt = (next) => {
        if (next === namespace) return;
        offForm?.();
        offForm = void 0;
        namespace = next;
        try {
          form = forms.get(next);
        } catch (error) {
          logger.warn("sub2api-quota: settings form unavailable", error);
          form = void 0;
          return;
        }
        offForm = form.subscribe(syncLanguage);
        syncLanguage();
      };
      const sync = () => {
        const mirror2 = forms.describe?.();
        const chosen = pickNamespace(mirror2?.getSnapshot().view);
        if (chosen !== void 0) adopt(chosen);
      };
      const mirror = forms.describe?.();
      const offMirror = mirror?.subscribe(sync);
      sync();
      return () => {
        offMirror?.();
        offForm?.();
        form = void 0;
      };
    }, "sub2api-quota: config form mirror");
  });
  const t = (key, params) => {
    const snapshot = i18n.getSnapshot();
    if (snapshot.preference === "auto" && bound !== void 0) return bound(key, params);
    return i18n.t(key, params);
  };
  const face = () => ({
    actions,
    t,
    hooks: { quota: store, i18n }
  });
  ctx.slots.inject("shell.overlay", () => ctx.slots.register({
    name: "shell.overlay",
    id: `${ENTRY_ID}.ball`,
    order: 80,
    inject: face
  }, Ball));
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: ENTRY_ID,
    order: 70,
    label: () => t("section.label"),
    inject: face
  }, SettingsPage));
  ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
    name: "settings.section.icon",
    id: ENTRY_ID,
    order: 70,
    inject: () => ({ t })
  }, (props) => React6.createElement(SectionIcon, {
    size: props.size,
    active: props.active
  })));
}
var name = "dsh-sub2api-quota";
var inject = ["slots"];

    return module.exports;
  },
});
