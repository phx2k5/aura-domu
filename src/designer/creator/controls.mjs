// Keep dynamic text out of markup. The host supplies translated labels.
export function controls(root, t) {
  const doc = root.ownerDocument;
  function element(tag, text, props = {}) {
    const node = Object.assign(doc.createElement(tag), props);
    if (text != null) node.textContent = text;
    return node;
  }
  function button(key, action, disabled = false) {
    const node = element('button', t(key), {type:'button', className:'mini', disabled});
    node.addEventListener('click', action);
    return node;
  }
  function field(key, input) {
    const label = element('label', t(key) + ' ');
    input.setAttribute('aria-label',t(key));
    label.append(input);
    return label;
  }
  function select(key, options, value, change) {
    const node = element('select', null, {className:'ed-input'});
    for (const id of options) node.append(element('option', t(id), {value:id}));
    node.value = value;
    node.onchange = () => change(node.value);
    return field(key, node);
  }
  function show(...nodes) {
    root.replaceChildren(...nodes);
    // Library and editor bring their own layout. Every other step is a plain scrolling page.
    root.classList?.toggle('ad-page',!nodes[0]?.classList?.contains('ad'));
    const heading = root.querySelector('h2');
    if (heading) { heading.tabIndex = -1; heading.focus(); }
  }
  // Every template file leaves the browser this way.
  function saveFile(text, name) {
    const url = URL.createObjectURL(new Blob([text],{type:'application/json'}));
    const link = element('a',null,{href:url,download:name});
    try { root.append(link); link.click(); }
    finally { link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000); }
  }
  // The question replaces the row, so the user still sees which entry is meant.
  function removeButton(row, name, remove, action = button) {
    return button('remove',()=>{
      const children = [...row.childNodes];
      const cancel = button('cancel',()=>{ row.replaceChildren(...children); children.at(-1).focus?.(); });
      row.replaceChildren(element('strong',name+' · '+t('confirmDelete')),action('confirm',remove),cancel);
      cancel.focus();
    });
  }
  // One placeholder of a template and the device that fills it.
  function deviceRow(card, picker, input, {skip, action = button}) {
    const id = picker.selected(input.id);
    const match = picker.candidates(input).find(r=>r.id === id);
    const role = t(input.role)+' · '+t(input.required ? 'required' : 'optional');
    const device = match ? card.labelFor(match) : t(id === null ? 'skipped' : 'unassigned');
    const offline = !!match && ['unknown','unavailable'].includes(card._hass.states[id]?.state);
    const node = element('div',null,{className:'device-actions device-row'});
    const pick = action('select',()=>card.openPicker('template-input',String(input.id)));
    pick.dataset.templateInput = String(input.id);
    pick.setAttribute('aria-label',t('select')+' · '+role);
    node.append(element('strong',role),element('span',device));
    if (match) node.append(element('small',id));
    if (offline) node.append(element('small',t('offline')));
    node.append(pick);
    if (!input.required && id !== null) node.append(action('skip',skip));
    return {node, device, text:[role,device,match && id,offline && t('offline')].filter(Boolean).join(' · '),
      missing:!match && id !== null};
  }
  return {element, button, field, select, show, saveFile, removeButton, deviceRow};
}

export function preview(doc, model, t, labels = new Map()) {
  const list = doc.createElement('ol');
  for (const item of model.layout.items) {
    const li = doc.createElement('li');
    const input = model.inputs.find(x => x.id === item.input);
    if (item.type === 'section') {
      const strong = doc.createElement('strong');
      strong.textContent = t(item.role);
      li.append(strong);
    } else {
      li.textContent = [t(item.type), t(input.role), '#' + input.id, typeof input.required === 'boolean' && t(input.required?'required':'optional'), labels.get(input.id)]
        .filter(Boolean).join(' · ');
    }
    list.append(li);
  }
  return list;
}
