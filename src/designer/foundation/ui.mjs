// The common base of every template and Designer screen. Colours, sizes and controls are set
// here once. Template previews keep their own colours and never read these values.
export const panel = 'dialog[data-designer]';

export const tokens = {
  '--card-background-color':'#181d26', '--primary-text-color':'#eef3fa', '--secondary-text-color':'#9aa6b8',
  '--paper':'#202734', '--line':'#2a3140', '--soft':'#222a37', '--convex':'#1d2533', '--preview-base':'#111825',
  '--ink':'#73ead1', '--brand':'#73ead1', '--on':'#0b2b28',
  '--ui-back':'#0e1219', '--ui-raised':'#2b3344', '--ui-pressed':'#183735', '--ui-focus':'#73ead166',
  '--ui-main':'#77e6ce', '--ui-on-main':'#0a302c', '--ui-radius':'11px', '--ui-touch':'44px'
};

export const uiCSS = `
  ${panel} {${Object.entries(tokens).map(([key,value])=>key+':'+value).join(';')};
    width:100vw!important;max-width:100vw!important;height:100vh;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:0!important;border-radius:0!important;overflow:hidden!important;
    color-scheme:dark;background:var(--ui-back);color:var(--primary-text-color);font:14px/1.45 system-ui,sans-serif}
  ${panel}>button {position:fixed;top:12px;right:12px;float:none;margin:0;z-index:3}
  ${panel}>div {height:100%}
  ${panel} button {min-height:40px;margin:0;padding:8px 13px;border:1px solid var(--line);border-radius:var(--ui-radius);background:var(--soft);box-shadow:none;color:inherit;font:600 13px system-ui,sans-serif}
  ${panel} button:disabled {opacity:.4}
  ${panel} button[aria-pressed=true] {background-color:var(--ui-pressed);color:var(--ink);border-color:var(--ui-focus)}
  ${panel} :is(button,summary,input,select,textarea):focus-visible {outline:2px solid var(--ink);outline-offset:2px}
  ${panel} :is(select,textarea,input:not([type=range],[type=checkbox],[type=color])) {width:100%;min-height:42px;margin-top:4px;padding:8px 11px;border:1px solid var(--line);border-radius:var(--ui-radius);background:var(--soft);color:inherit;font-size:15px}
  ${panel} input[type=color] {width:100%;height:42px}
  ${panel} input[type=range] {width:100%;accent-color:var(--ink)}
  ${panel} input[type=checkbox] {width:22px;height:22px;accent-color:var(--ink);vertical-align:middle}
  ${panel} h2:focus {outline:none}
  ${panel} [role=alert]:empty {display:none}
  ${panel} .device-row small {width:100%;color:var(--secondary-text-color);overflow-wrap:anywhere}
  .ad-page {box-sizing:border-box;overflow:auto;padding:16px max(16px,calc(50% - 360px)) 32px}
  .ad-page>h2 {margin:0 0 12px;padding-inline-end:110px;min-height:44px}
  .ad-page>button {min-height:var(--ui-touch)!important;margin:4px 6px 4px 0!important}
  .ad-page>.device-actions {margin:10px 0;padding:12px;border:1px solid var(--line);border-radius:16px;background:var(--card-background-color)}
  .ad-page fieldset {border-color:var(--line)!important}
  @media(max-width:800px){
    ${panel}>button {top:8px;right:8px;width:44px;height:44px;display:grid;place-items:center;font-size:0!important;padding:0!important}
    ${panel}>button::before {content:'×' / "";font:24px/1 system-ui}
  }
`;
