// The common base of every template and Designer screen. Colours, sizes and controls are set
// here once. Template previews keep their own colours and never read these values.
export const panel = 'dialog[data-designer]';

// Light and dark follow the theme Aura shows, with Aura's own colours.
export const themes = {
  light:{
    '--card-background-color':'#f6f8fa', '--primary-text-color':'#20252a', '--secondary-text-color':'#59636b',
    '--paper':'#ffffff', '--line':'#cdd4dc', '--soft':'#f3f5f8', '--convex':'#f6f8fa', '--preview-base':'#dfe4ea',
    '--ink':'#9d4935', '--brand':'#9d4935', '--on':'#ffffff',
    '--ui-back':'#e8ebef', '--ui-raised':'#ffffff', '--ui-pressed':'#fbe6dc', '--ui-focus':'#9d493566',
    '--ui-main':'#9d4935', '--ui-on-main':'#ffffff'
  },
  dark:{
    '--card-background-color':'#1d222a', '--primary-text-color':'#eef0f2', '--secondary-text-color':'#a8b1b5',
    '--paper':'#242932', '--line':'#343b46', '--soft':'#242932', '--convex':'#242932', '--preview-base':'#191d24',
    '--ink':'#f6ab8e', '--brand':'#f6ab8e', '--on':'#2a140c',
    '--ui-back':'#15181e', '--ui-raised':'#313844', '--ui-pressed':'#412e2c', '--ui-focus':'#f6ab8e66',
    '--ui-main':'#f6ab8e', '--ui-on-main':'#2a140c'
  }
};
const sizes = {'--ui-radius':'11px', '--ui-touch':'44px'};
export const tokens = {...themes.light,...sizes};

const values = set => Object.entries(set).map(([key,value])=>key+':'+value).join(';');
export const themeCSS = selector => `
  ${selector} {${values(tokens)};color-scheme:light}
  ${selector}[data-theme=dark] {${values(themes.dark)};color-scheme:dark}`;

export const uiCSS = `${themeCSS(panel)}
  ${panel} {width:100vw!important;max-width:100vw!important;height:100vh;height:100dvh!important;max-height:100dvh!important;margin:0!important;padding:0!important;border-radius:0!important;overflow:hidden!important;
    background:var(--ui-back)!important;color:var(--primary-text-color);font-size:14px;line-height:1.45}
  ${panel}>button {position:fixed;top:12px;right:12px;float:none;margin:0;z-index:3}
  ${panel}>div {height:100%}
  ${panel} button {min-height:40px;margin:0;padding:8px 13px;border:1px solid var(--line);border-radius:var(--ui-radius);background:var(--soft);box-shadow:none;color:inherit;font-weight:600;font-size:13px}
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
