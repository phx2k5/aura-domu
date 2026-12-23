import {openDesignStore} from '../foundation/design-store.mjs';
import {serializeDesign} from '../foundation/design.mjs';
import {fail} from '../transfer/mapping.mjs';
import {personalScope, sameScope, canUsePersonalTabs} from './source.mjs';
import {designSession} from './design-session.mjs';

// Import on explicit Designer entry. Keep the host context live across every await.
export async function openLocalDesigns(card, context) {
  const scope = personalScope(card);
  let closed = false, current, entry, url, displayed;
  let generation = 0;
  const valid = () => !closed && sameScope(card,scope) && canUsePersonalTabs(card);
  const store = await openDesignStore(()=>valid() ? context() : null);

  function release() {
    if (url) URL.revokeObjectURL(url);
    url = displayed = null;
  }
  function clear() {
    generation++;
    release();
    current?.close();
    current = entry = null;
  }
  function close() {
    closed = true;
    clear();
    store.close();
  }
  function check(expected) {
    if (!valid()) { close(); fail('context'); }
    if (expected !== undefined && generation !== expected) fail('context');
  }
  function replace(text, row, image) {
    check();
    const next = designSession(card,text,image);
    clear();
    current = next;
    entry = row;
    return current;
  }
  return {
    list:store.list, remove:store.remove,
    importText:text=>replace(text,null,null),
    async open(id) {
      check();
      const request = ++generation;
      const row = (await store.list()).find(item=>item.id === id);
      check(request);
      if (!row) fail('changed');
      const image = row.image ? await store.loadImage(id,row.revision) : null;
      check(request);
      return replace(serializeDesign(row.document),row,image);
    },
    async save(name, asCopy = false) {
      check();
      if (!current || current.comparing) fail('locked');
      const request = generation;
      const target = asCopy ? null : entry;
      const saved = await store.save({id:target?.id,revision:target?.revision,name:name.trim(),
        document:JSON.parse(current.serialize()),image:current.image});
      check(request);
      entry = saved;
      return saved.id;
    },
    async prepareImage(file) {
      check();
      const request = generation;
      const image = await store.prepareImage(file);
      check(request);
      return image;
    },
    async setImage(file) {
      check();
      if (!current || current.comparing) fail('locked');
      const request = generation;
      const image = file ? await store.prepareImage(file) : null;
      check(request);
      current.setImage(image);
    },
    imageURL() {
      check();
      const image = current?.image;
      if (displayed !== image) {
        release();
        if (image) {
          url = URL.createObjectURL(store.imageBlob(image));
          displayed = image;
        }
      }
      return url || null;
    },
    release, clear, close
  };
}
