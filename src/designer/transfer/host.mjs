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
    onApplied({target,visible,undo}) {
      const doc = root.ownerDocument;
      const title = doc.createElement('p');
      title.textContent = t(visible ? 'createdLocally' : 'visibilityError');
      const revert = doc.createElement('button');
      revert.textContent = t('undo');
      revert.onclick = () => {
        try {
          if (!valid()) return dismiss();
          if (undo()) dismiss();
          else { title.textContent=t('visibilityError'); revert.disabled=true; }
        } catch (e) { title.textContent=t(e.code || 'error'); }
      };
      const done = doc.createElement('button');
      done.textContent = t('customise');
      done.onclick = () => {
        if (!valid()) return dismiss();
        dismiss();
        if (!sameScope(card,scope) || !card.canEditOwnTabs() || card.sharedArea('customTabs') ||
          !card.ownTabs(true)[target]) return;
        card.tabEdit=target;
        card.openDraft?.(target);
        card.navigate(target);
      };
      root.append(title,revert,done);
      done.focus();
    }});
  let designer;
  async function openLibrary() {
    const launch = root.ownerDocument.createElement('p');
    launch.textContent = t('library');
    root.replaceChildren(launch);
    try {
      const {mountDesigner} = await loadDesigner();
      if (!valid() || !root.contains(launch)) return;
      const controller = await mountDesigner({...options,language,context,
        online,tabParts:creator.parts,openTab:transfer.openDocument,openText:transfer.openImport});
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
