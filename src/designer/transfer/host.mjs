import {createTemplateStore} from '../foundation/index.mjs';
import {createCreator} from '../creator/index.mjs';
import {personalScope,sameScope} from '../creator/source.mjs';
import {createTransfer} from './index.mjs';

// One controller per open dialog. The caller routes only template-input picks.
export function templateDialog({root,card,context,t,language,online,loadDesigner,start,normalize,close,storage=localStorage}) {
  const scope = personalScope(card);
  const initial = {...context()};
  function valid() {
    const now = context();
    return active && sameScope(card,scope) && now?.userId === scope.user &&
      ['installation','dashboard','userId'].every(k=>initial[k] === now[k]);
  }
  let active = true;
  const store = createTemplateStore({storage,context:()=>valid() ? context() : null});
  const options = {root,card,store,t,close,valid};
  function dismiss() {
    if (!active) return;
    active = false;
    root.replaceChildren();
    close();
  }
  const back = loadDesigner && (()=>designer ? designer.open() : openLibrary());
  const transfer = createTransfer({...options,normalize,close:dismiss,back,
    // The finished page opens at once. Taking it back or changing its devices is one tap away.
    onApplied({target,visible,undo},name) {
      const from = {...card.ui};
      const usable = ()=>sameScope(card,scope) && card.canEditOwnTabs() && !card.sharedArea('customTabs') && !!card.ownTabs(true)[target];
      dismiss();
      card.navigate(target);
      card.toast(visible ? name+' · '+t('saved') : t('visibilityError'),[
        [t('undo'),()=>{
          try {
            if (!usable()) return;
            const done = undo();
            card.navigate(from.page,from.area);
            if (!done) card.toast(t('visibilityError'));
          } catch (e) { card.toast(t(e.code || 'error')); }
        }],
        [t('customise'),()=>{
          if (!usable()) return;
          card.tabEdit = target;
          card.openDraft?.(target);
          card.navigate(target);
        }]]);
    }});
  let designer;
  // The look of a template for every page. It stands at once and can be taken back.
  function applyStyle(style,scene) {
    if (!valid()) return dismiss();
    const undo = card.useStyle(style,scene);
    if (!undo) throw Error('style');
    dismiss();
    card.toast(style ? style.name+' · '+t('saved') : t('saved'),[[t('undo'),()=>{ if (sameScope(card,scope)) undo(); }]]);
  }
  async function openLibrary() {
    const launch = root.ownerDocument.createElement('p');
    launch.textContent = t('library');
    root.replaceChildren(launch);
    try {
      const {mountDesigner} = await loadDesigner();
      if (!valid() || !root.contains(launch)) return;
      const controller = await mountDesigner({...options,language,context,
        online,tabParts:creator.parts,openTab:transfer.openDocument,applyTab:transfer.apply,applyStyle,openText:transfer.openImport});
      if (!valid() || !root.contains(launch)) return controller.close();
      designer = controller;
      await (start === 'designer' ? designer.start() : designer.open());
    } catch {
      if (!valid() || !root.contains(launch)) return;
      launch.textContent = t('failure');
      root.append(...creator.tabItems());
    }
  }
  const creator = createCreator({...options,close:dismiss,useTemplate:transfer.openDocument,
    returnToLibrary:back,
    exportTemplate:transfer.download,openFile:transfer.openFile});
  return {
    open(){
      if (!valid()) return dismiss();
      if (loadDesigner) return openLibrary();
      creator.open();
    },
    capture(...args){ if (valid()) creator.capture(...args); else dismiss(); },
    openImport(text){
      if (!valid()) throw Object.assign(new Error('context'),{code:'context'});
      transfer.openImport(text);
    },
    pickerOptions:id=>valid() ? (designer?.pickerOptions(id) ?? transfer.pickerOptions(id)) : null,
    // The Designer asks first when closing would drop unsaved changes.
    holdClose:()=>valid() && !!designer?.hold(close),
    refreshContext(){
      if (active && !valid()) {
        if (card.picking?.kind === 'template-input') card.closePicker();
        designer?.close();
        transfer.cancel();
      }
    },
    dispose(){ active=false;designer?.close();transfer.cancel(); }
  };
}
