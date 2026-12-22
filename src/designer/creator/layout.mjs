// Layout gestures for the Designer. The board only changes styles while a gesture runs.
// The host commits one validated change at the end, so history and validation stay in one place.
import {profiles} from '../foundation/design.mjs';

const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
const inside = (r,x,y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
export const maxSpan = 3, maxRows = 2;

// Match the native entity grid, but measure the board instead of the window.
export const columnsFor = width => width < 260 ? 1 : width < 650 ? 2 : 3;
export function profileFor(device, viewport) {
  if (profiles.includes(device)) return device;
  return viewport <= 480 ? 'phone' : viewport <= 950 ? 'tablet' : 'desktop';
}

// Return only the axes that changed. A width cut off by narrow columns keeps the stored wish.
export function resizeBy({desiredSpan,rows,type}, across, down, columns) {
  const visible = Math.min(columns,desiredSpan);
  const widest = Math.min(columns,maxSpan);
  const span = clamp(visible+across,Math.min(type === 'media' ? 2 : 1,widest),widest);
  const height = clamp(rows+down,1,maxRows);
  return {...(span !== visible && {span}),...(height !== rows && {rows:height})};
}

export function neighbour(groups, id, step) {
  const all = groups.flatMap(g=>g.placements.map(p=>({id:p.placementId,group:g.id})));
  const at = all.findIndex(p=>p.id === id), next = all[at+step];
  if (at < 0 || !next) return null;
  // Crossing a heading first joins the neighbouring group without skipping a tile.
  return {anchor:next.id,after:next.group === all[at].group ? step > 0 : step < 0};
}

// Items follow reading order. The result names a neighbour, never a list index.
export function dropTarget({board,groups,items}, id, x, y) {
  const own = items.find(i=>i.id === id);
  if (!own || !inside(board,x,y) || inside(own,x,y)) return null;
  const group = groups.find(g=>y <= g.bottom) || groups.at(-1);
  const rows = items.filter(i=>i.group === group.id);
  const distance = r => Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
  const near = rows.filter(i=>i.id !== id)
    .reduce((best,r)=>!best || distance(r) < distance(best) ? r : best,null);
  if (!near) return null;
  const stacked = near.right-near.left > (group.right-group.left)*.75;
  const after = y > near.bottom || (y >= near.top &&
    (stacked ? y > (near.top+near.bottom)/2 : x > (near.left+near.right)/2));
  const at = rows.indexOf(near);
  if (rows[after ? at+1 : at-1]?.id === id) return null;
  return {anchor:near.id,after,stacked};
}

function scrollParent(node) {
  for (let e = node; e; e = e.parentElement || e.getRootNode().host) {
    if (e.scrollHeight > e.clientHeight && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e;
  }
  return node.ownerDocument.scrollingElement;
}

export function bindGestures(board, {placement, columns, select, move, resize, restore}) {
  const view = board.ownerDocument.defaultView;
  const events = new AbortController();
  const options = {signal:events.signal};
  let active = null;

  function measure(g) {
    const box = node => {
      const {left,top,right,bottom} = node.getBoundingClientRect();
      return {left,top,right,bottom};
    };
    g.scroller = scrollParent(board);
    g.scroll = g.scroller.scrollTop;
    g.edges = g.scroller === board.ownerDocument.scrollingElement ?
      {top:0,bottom:view.innerHeight} : box(g.scroller);
    g.edges.top = Math.max(0,g.edges.top);
    g.edges.bottom = Math.min(view.innerHeight,g.edges.bottom);
    const own = box(g.node), grid = g.node.parentElement;
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    g.cell = (grid.clientWidth+gap)/g.columns;
    g.row = (own.bottom-own.top+gap)/g.item.rows;
    if (g.sizing) return;
    g.map = {board:box(board),
      groups:[...board.querySelectorAll('[data-group]')].map(n=>({id:n.dataset.group,...box(n)})),
      items:[...board.querySelectorAll('[data-placement]')].map(n=>({id:n.dataset.placement,
        group:n.closest('[data-group]').dataset.group,node:n,...box(n)}))};
  }
  function mark(g, target) {
    if (g.target?.anchor === target?.anchor && g.target?.after === target?.after) return;
    const node = t => g.map.items.find(i=>i.id === t.anchor).node;
    if (g.target) delete node(g.target).dataset.drop;
    if (target) node(target).dataset.drop = (target.stacked ? 'row-' : 'column-')+(target.after ? 'after' : 'before');
    g.target = target;
  }
  function draw(g) {
    const dx = g.x-g.startX, moved = g.scroller.scrollTop-g.scroll, dy = g.y-g.startY+moved;
    if (g.sizing) {
      const change = resizeBy(g.item,Math.round(dx/g.cell),Math.round(dy/g.row),g.columns);
      const span = change.span ?? Math.min(g.columns,g.item.desiredSpan), rows = change.rows ?? g.item.rows;
      if (g.span !== span || g.rows !== rows) setSize(g.node,span,rows);
      Object.assign(g,{change,span,rows});
      return;
    }
    g.node.style.transform = `translate(${dx}px,${dy}px)`;
    mark(g,dropTarget(g.map,g.id,g.x,g.y+moved));
  }
  function frame() {
    const g = active;
    if (!g) return;
    g.frame = null;
    const step = g.y < g.edges.top+48 ? -10 : g.y > g.edges.bottom-48 ? 10 : 0;
    const before = g.scroller.scrollTop;
    if (step) g.scroller.scrollTop += step;
    draw(g);
    if (g.scroller.scrollTop !== before) schedule(g);
  }
  function schedule(g) { g.frame ??= view.requestAnimationFrame(frame); }

  function end(apply) {
    const g = active;
    if (!g) return;
    active = null;
    if (g.frame) view.cancelAnimationFrame(g.frame);
    if (g.handle.hasPointerCapture(g.pointer)) g.handle.releasePointerCapture(g.pointer);
    if (!g.moved) return;
    const {target,change} = g;
    if (!g.sizing) mark(g,null);
    g.node.style.transform = '';
    delete g.node.dataset.gesture;
    if (apply && g.sizing && Object.keys(change).length) resize(g.id,change);
    else if (apply && target) move(g.id,{anchor:target.anchor,after:target.after});
    else restore(g.id,!apply);
  }
  const cancel = () => end(false);

  board.addEventListener('pointerdown',e=>{
    const handle = e.target.closest('[data-handle]');
    if (!handle || active || e.button !== 0 || !e.isPrimary) return;
    const node = handle.closest('[data-placement]'), id = node.dataset.placement;
    const item = placement(id);
    if (!item) return;
    handle.setPointerCapture(e.pointerId);
    select(id);
    active = {handle,node,id,item,pointer:e.pointerId,columns:columns(),
      sizing:handle.dataset.handle === 'resize',startX:e.clientX,startY:e.clientY,
      x:e.clientX,y:e.clientY,frame:null,moved:false,target:null,change:{}};
  },options);
  board.addEventListener('pointermove',e=>{
    const g = active;
    if (g?.pointer !== e.pointerId) return;
    Object.assign(g,{x:e.clientX,y:e.clientY});
    if (!g.moved) {
      if (Math.hypot(g.x-g.startX,g.y-g.startY) < 6) return;
      g.moved = true;
      measure(g);
      g.node.dataset.gesture = g.handle.dataset.handle;
    }
    schedule(g);
  },options);
  board.addEventListener('pointerup',e=>{
    const g = active;
    if (g?.pointer !== e.pointerId) return;
    Object.assign(g,{x:e.clientX,y:e.clientY});
    if (g.moved) draw(g);
    end(true);
  },options);
  for (const name of ['pointercancel','lostpointercapture'])
    board.addEventListener(name,e=>{ if (active?.pointer === e.pointerId) cancel(); },options);
  board.addEventListener('contextmenu',e=>{ if (active) e.preventDefault(); },options);
  for (const name of ['blur','resize','orientationchange']) view.addEventListener(name,cancel,options);
  board.ownerDocument.addEventListener('visibilitychange',cancel,options);
  // Capture Escape before the dialog closes. Other keys must not edit a draft in motion.
  view.addEventListener('keydown',e=>{
    if (!active) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') cancel();
  },{...options,capture:true});

  return {cancel,close(){ cancel(); events.abort(); }};
}

export function setSize(node, span, rows) {
  node.style.gridColumn = 'span '+span;
  node.style.gridRow = 'span '+rows;
}

export const layoutCSS = `
  .design-group+.design-group {margin-top:14px}
  .design-grid {display:grid;gap:8px;grid-template-columns:repeat(var(--design-columns),minmax(0,1fr));grid-auto-rows:minmax(84px,auto)}
  .design-tile {position:relative;display:flex;flex-direction:column;min-width:0;border-radius:18px}
  .design-tile>:first-child {flex:1 0 auto;box-sizing:border-box;max-width:100%}
  .design-bar {display:none;justify-content:space-between;align-items:center;font-size:13px}
  [data-arranging] .design-bar {display:flex}
  [data-arranging] .design-tile {outline:1px dashed color-mix(in srgb,currentColor 35%,transparent);cursor:pointer}
  [data-arranging] .design-tile[data-selected] {outline:2px solid var(--accent,currentColor)}
  .template-modal .design-bar button {width:44px;height:44px;margin:0;padding:0;border:0;background:transparent;box-shadow:none;color:inherit;font-size:20px;display:grid;place-items:center;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab}
  .template-modal .design-bar [data-handle=resize] {cursor:nwse-resize}
  .design-bar button:focus-visible {outline:3px solid currentColor;outline-offset:-3px}
  .design-tile[data-gesture=move] {opacity:.65;z-index:2;pointer-events:none;will-change:transform}
  .design-tile[data-drop]::after {content:'';position:absolute;border-radius:4px;background:var(--accent,currentColor);pointer-events:none}
  .design-tile[data-drop^=column]::after {top:0;bottom:0;width:4px}
  .design-tile[data-drop^=row]::after {left:0;right:0;height:4px}
  .design-tile[data-drop=column-before]::after {left:-6px}
  .design-tile[data-drop=column-after]::after {right:-6px}
  .design-tile[data-drop=row-before]::after {top:-6px}
  .design-tile[data-drop=row-after]::after {bottom:-6px}
`;
