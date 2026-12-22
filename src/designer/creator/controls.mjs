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
    const heading = root.querySelector('h2');
    if (heading) { heading.tabIndex = -1; heading.focus(); }
  }
  return {element, button, field, select, show};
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
