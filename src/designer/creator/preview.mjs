import {canUsePersonalTabs} from './source.mjs';

// Keep the Creator's translated list as the accessible alternative. Render only
// resolved, readable entities. Rich cards may load assets or expose actions.
export function previewTile(card, mapping, item) {
  if (item.type !== 'entity' || !canUsePersonalTabs(card)) return null;
  const input = mapping.document.inputs.find(row => row.id === item.input);
  const selected = mapping.selected(item.input);
  if (!input || !selected) return null;
  const row = mapping.candidates(input).find(row => row.id === selected);
  if (!row) return null;

  return inertEntity(card,row);
}

export function inertEntity(card,row,kit,pair) {
  if (!canUsePersonalTabs(card) || !card.ownTileReadable(row.id)) return null;
  const template = card.ownerDocument.createElement('template');
  template.innerHTML = kit ? card.kitEntityTile(row.id,kit,pair) : card.entityTile(row, {toggle:false});
  const tile = template.content.firstElementChild;
  if (!tile?.matches('article.entity')) return null;
  tile.inert = true;
  tile.setAttribute('aria-hidden', 'true');
  for (const node of tile.querySelectorAll('[data-act],[data-id],button,input')) {
    node.removeAttribute('data-act');
    node.removeAttribute('data-id');
    if (node.matches('button,input')) node.disabled = true;
  }
  tile.style.transition = 'none';
  if (kit) return tile;
  // Host dialogs style their own buttons. Keep the native main area unfilled.
  const main = tile.querySelector('button.entity-main');
  if (main) main.style.cssText += ';margin:0;padding:9px 11px;border:0;border-radius:inherit;background:none;box-shadow:none;color:inherit;opacity:1';
  tile.style.background = 'var(--preview-fill, var(--convex))';
  tile.style.color = 'var(--preview-text, inherit)';
  return tile;
}

// The caller owns history and resolved values. Null restores CSS inheritance.
export function previewColors(root) {
  const view = root.ownerDocument.defaultView;
  const pending = new Map();
  let frame = null;
  let closed = false;

  function flush() {
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
    for (const [node, changes] of pending) {
      if (!root.contains(node)) continue;
      for (const [key, value] of changes) {
        if (value === null) node.style.removeProperty(key);
        else node.style.setProperty(key, value);
      }
    }
    pending.clear();
  }

  function queue(node, key, value) {
    if (closed || !root.contains(node)) return;
    const pattern = key === '--preview-fill' ? /^#[0-9a-f]{6}([0-9a-f]{2})?$/i : /^#[0-9a-f]{6}$/i;
    if (value !== null && (typeof value !== 'string' || !pattern.test(value))) {
      throw new TypeError('Invalid preview color');
    }
    if (!pending.has(node)) pending.set(node, new Map());
    pending.get(node).set(key, value);
    if (frame === null) frame = view.requestAnimationFrame(flush);
  }

  return {
    accent: (node, value) => queue(node, '--accent', value),
    text: (node, value) => queue(node, '--preview-text', value),
    fill: (node, value) => queue(node, '--preview-fill', value),
    flush,
    close() {
      closed = true;
      if (frame !== null) view.cancelAnimationFrame(frame);
      frame = null;
      pending.clear();
    }
  };
}

// Both modes use the same draft. The host supplies translated controls and
// owns the original, edit history and selection. No second document is stored.
export function bindPreview({simple, advanced, details, compare, editor, undo, redo, reset, stage},
                            {showOriginal, step, resetSelection}) {
  const events = new AbortController();
  const options = {signal:events.signal};
  let comparing = false;

  function mode(expanded) {
    details.hidden = !expanded;
    simple?.setAttribute('aria-pressed', String(!expanded));
    advanced.setAttribute(simple ? 'aria-pressed' : 'aria-expanded', String(expanded));
  }
  mode(false);
  simple?.addEventListener('click', () => mode(false), options);
  advanced.addEventListener('click', () => mode(!!simple || details.hidden), options);

  // The comparison toggle stays outside the inert editor.
  compare.setAttribute('aria-pressed', 'false');
  compare.addEventListener('click', () => {
    showOriginal(!comparing);
    comparing = !comparing;
    editor.inert = comparing;
    compare.setAttribute('aria-pressed', String(comparing));
    compare.focus();
  }, options);

  function move(back) {
    const source = back ? undo : redo;
    const other = back ? redo : undo;
    if (comparing || source.disabled) return;
    const focused = source.matches(':focus');
    step(back);
    if (focused && source.disabled) (other.disabled ? compare : other).focus();
  }
  undo.addEventListener('click', () => move(true), options);
  redo.addEventListener('click', () => move(false), options);
  reset.addEventListener('click', () => {
    if (!comparing) resetSelection();
  }, options);
  for (const area of stage ? [editor, stage] : [editor]) area.addEventListener('keydown', event => {
    if (comparing || event.defaultPrevented || event.isComposing || event.altKey ||
        !(event.ctrlKey || event.metaKey) || event.target.isContentEditable ||
        event.target.closest('input,textarea,select')) return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    event.preventDefault();
    move(key === 'z' && !event.shiftKey);
  }, options);

  return () => {
    events.abort();
    editor.inert = false;
  };
}
