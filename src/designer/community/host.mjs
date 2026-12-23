import {templateDialog} from '../transfer/host.mjs'
import {uiCSS} from '../foundation/ui.mjs'
import {mountLibrary} from './ui.mjs'
import {translations} from './words.mjs'
export function openCommunity(card,language,options) {
  if(card.communityClose) return
  const doc = card.ownerDocument
  const dialog = doc.createElement('dialog')
  const root = doc.createElement('div')
  const closeButton = doc.createElement('button')
  closeButton.className = 'mini'
  closeButton.textContent = translations(language,options.translate)('close')
  dialog.setAttribute('aria-label',translations(language,options.translate)('community'))
  dialog.style.cssText = 'box-sizing:border-box;width:min(760px,94vw);max-height:88dvh;overflow:auto;border:none;border-radius:22px;padding:20px;background:var(--card-background-color,Canvas);color:var(--primary-text-color,CanvasText);box-shadow:0 12px 64px #0004'
  const style = doc.createElement('style')
  dialog.className='template-modal'
  dialog.dataset.theme = card.resolveTheme()
  style.textContent=`
    .template-modal {scroll-padding-block:10px;overflow-wrap:anywhere;text-align:start}
    .template-modal :is(fieldset,input,textarea,select,button,legend) {box-sizing:border-box;min-width:0;max-width:100%}
    .template-modal fieldset {border:1px solid currentColor;border-radius:12px;margin:12px 0;padding:12px}
    .template-modal label {display:block;margin:10px 0}
    .template-modal :is(input:not([type=checkbox]),textarea,select){width:100%;display:block;min-height:44px}
    .template-modal button {white-space:normal;min-height:44px;margin:3px}
    .template-modal .device-actions {display:flex;flex-wrap:wrap;gap:6px;align-items:center}
    .template-modal [role=alert] {font-weight:600}
  `
  dialog.append(style,closeButton,root)
  const context = () => card.isConnected && card._hass?.user?.id ? {
    installation:location.origin,userId:card._hass.user.id,dashboard:location.pathname.split('/')[1]||'lovelace'
  } : null
  let view, transfer
  const close = card.communityClose = () => {
    if (card.communityClose !== close) return
    delete card.communityClose
    if(card.picking?.kind === 'template-input') card.closePicker()
    delete card.communityTransfer
    transfer?.dispose()
    view?.close()
    dialog.close()
    dialog.remove()
    window.removeEventListener('location-changed',close)
    window.removeEventListener('popstate',close)
  }
  const dismiss = event => {
    if (transfer?.holdClose()) event.preventDefault()
    else close()
  }
  closeButton.onclick = dismiss
  dialog.oncancel = dismiss
  dialog.onclose = close
  // Browsers may skip the cancel event on a repeated Escape.
  dialog.addEventListener('keydown',event=>{
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
    event.preventDefault()
    dismiss(event)
  })
  for(const name of ['click','keydown','input','change']) dialog.addEventListener(name,e=>e.stopPropagation())
  window.addEventListener('location-changed',close)
  window.addEventListener('popstate',close)
  card.shadowRoot.append(dialog)
  try {
    if (options.personal) {
      dialog.dataset.designer=''
      style.textContent+=uiCSS
      dialog.setAttribute('aria-label',options.labels('library'))
      transfer=templateDialog({root,card,context,t:options.labels,language,
        catalog:options.base ? ()=>{close();openCommunity(card,language,{...options,personal:false})} : null,
        loadDesigner:options.loadDesigner,start:options.start,normalize:options.normalize,close})
      card.communityTransfer=transfer
      dialog.showModal()
      transfer.open()
      return
    }
    view = mountLibrary({...options,language,root,storage:localStorage,context,
      canApply:()=>card.canEditOwnTabs() && !card.sharedArea('customTabs') &&
        !card.activeSharedDraft() && card._hass.connected !== false,
      openImport:text=>{
        const target = doc.createElement('div')
        dialog.append(target)
        const t = translations(language,options.mappingTranslate)
        transfer = templateDialog({root:target,card,context,t:options.labels || (key=>t('map_'+key) || t(key) || t('failure')),
          normalize:options.normalize,close})
        try { transfer.openImport(text) }
        catch(e) { transfer.dispose();target.remove();throw e }
        card.communityTransfer = transfer
        view.close()
        root.remove()
        target.querySelector('h2')?.focus()
      }})
    dialog.showModal()
  } catch(e) {
    close()
    card.toast(translations(language)('failure'))
  }
}
