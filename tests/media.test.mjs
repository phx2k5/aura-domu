// 0.18.1: zakładka Multimedia (rodzaj, chowanie, przypinanie) i przyciski na Domu z okrągłym menu
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadCard} from './harness.mjs';
import {makeHass} from './fixtures.mjs';

const plain = x => JSON.parse(JSON.stringify(x));
const text = h => String(h || '').replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const FULL = 1 | 4 | 16 | 32 | 128 | 256 | 1024 | 4096 | 16384;
const OLD = '2026-11-20T10:00:00Z';
// jak w prawdziwym HA: typ urządzenia bywa błędny albo go nie ma
const devices = [
  {id:'firetv', area:'living', name:'Living room TV', manufacturer:'Amazon', model:'Smart TV - Amazon Fire TV Edition - 2K'},
  {id:'beam', area:'living', name:'Living room', manufacturer:'Sonos', model:'Beam'},
  {id:'dot', area:'kitchen', name:'Kitchen', manufacturer:'Amazon', model:'Echo Dot'},
  {id:'radio', area:'kitchen', name:'Kitchen radio', manufacturer:'Frontier Silicon', model:'Internet Radio'},
  {id:'avr', area:'living', name:'AVR', manufacturer:'Denon', model:'AVR-X2700H'},
  {id:'phone', name:'iPhone', manufacturer:'Amazon', model:'Alexa Mobile Voice iOS'},
  {id:'f1', name:'F1', manufacturer:'Nicxe', model:'F1 Sensor - System'},
  {id:'g6', area:'living', name:'G6 PTZ', manufacturer:'Ubiquiti'},
  {id:'old', area:'kitchen', name:'Old speaker', manufacturer:'Google Inc.', model:'Google Nest Mini'},
];
const mp = (id, device, state, extra = {}) => ({id, name:extra.name || id, state, device, attrs:{supported_features:FULL, ...(extra.attrs || {})}, platform:extra.platform});
const entities = [
  mp('media_player.fire_tv', 'firetv', 'playing', {attrs:{device_class:'speaker', volume_level:0.35, media_title:'News'}}),
  mp('media_player.beam', 'beam', 'idle', {attrs:{volume_level:0.2}}),
  mp('media_player.kitchen_echo', 'dot', 'paused', {attrs:{volume_level:0.15}}),
  mp('media_player.kitchen_radio', 'radio', 'off', {attrs:{supported_features:1 | 4 | 128 | 256 | 4096 | 16384}}),
  mp('media_player.denon', 'avr', 'on'),
  mp('media_player.this_device', 'phone', 'idle'),
  mp('media_player.f1_sensor_system', 'f1', 'idle', {platform:'f1_sensor'}),
  mp('media_player.g6_ptz_speaker', 'g6', 'idle'),
  {id:'camera.g6_ptz_high', name:'G6', state:'idle', device:'g6'},
  mp('media_player.old_nest', 'old', 'unavailable'),
  {id:'light.k', name:'Kitchen light', state:'off', area:'kitchen'},
];
function card({config = {}, own = {}, storage = {}} = {}) {
  const k = loadCard(), c = new k.AuraDomu(), sent = [];
  for (const [key, v] of Object.entries(storage)) k.storage.set(key, v);
  for (const m of ['queue', 'render', 'toast', 'stopSectionEnter', 'navigate']) c[m] = (...a) => { if (m === 'navigate') sent.push(['navigate', ...a]); };
  c.config = {language:'en', ...config};
  const hass = makeHass({language:'en', areas:[{id:'living', name:'Living room'}, {id:'kitchen', name:'Kitchen'}], devices, entities});
  hass.states['media_player.old_nest'].last_changed = OLD;
  hass.callService = async (...a) => { sent.push(a.slice(0, 2)); };
  c._hass = hass; c.applyLang();
  const empty = {v:1, entities:{}, rooms:{}, cameras:{}, energy:{}};
  c.store = {user:{...empty, entities:own}, system:{...empty}, status:'local'}; c.storeFor = c.localKey(); c.prefsCache = null; c.invalidate();
  c.editEntity = (id, change) => { const o = {...(c.store.user.entities[id] || {})}; change(o); if (Object.keys(o).length) c.store.user.entities[id] = o; else delete c.store.user.entities[id]; c.prefsCache = null; c.invalidate(); };
  return {c, sent, storage:k.storage};
}
const kinds = c => Object.fromEntries(c.mediaRows().map(m => [m.row.id, `${m.type}${m.hidden ? ' (hidden)' : ''}`]));

test('odtwarzacz: postęp, pauza, granice i brak czasu dla radia', () => {
  const {run} = loadCard();
  const pos = run('(state,attrs)=>mediaPosition({state,attrs},10000,8000)');
  const attrs = {media_duration:100,media_position:6,media_position_updated_at:new Date(5000).toISOString()};
  assert.equal(pos('playing',attrs),11);
  assert.equal(pos('paused',attrs),6);
  assert.equal(pos('playing',{...attrs,media_position:99}),100);
  assert.equal(pos('playing',{...attrs,media_position_updated_at:null}),8);
  assert.equal(pos('playing',{...attrs,media_position_updated_at:new Date(12000).toISOString()}),6);
  for (const media_duration of [0,null,undefined,Infinity,-5]) assert.equal(pos('playing',{...attrs,media_duration}),null);
  for (const media_position of [null,undefined,NaN,-1]) assert.equal(pos('playing',{...attrs,media_position}),null);
});

test('odtwarzacz: tylko obsługiwane akcje, niezależne play/pause, radio i tryb podglądu', () => {
  const {c} = card(), id = 'media_player.beam';
  const actions = (state,supported_features,attrs={})=>Object.keys(c.playerActions({id,state,attrs:{supported_features,...attrs}}));
  assert.deepEqual(actions('playing',16384),[]);
  assert.deepEqual(actions('paused',1),[]);
  assert.deepEqual(actions('paused',16384),['media_play']);
  assert.deepEqual(actions('playing',1),['media_pause']);
  assert.deepEqual(actions('playing',2|4|1024),['volume_down','volume_up']);
  assert.deepEqual(actions('playing',32768),['shuffle_set']);
  assert.deepEqual(actions('playing',262144),['repeat_set']);
  assert.deepEqual(actions('unavailable',FULL),[]);
  assert.deepEqual(actions('off',FULL),['turn_on']);
  c.editEntity(id,o=>{ o.readonly = true; });
  assert.deepEqual(actions('playing',FULL),[]);
});

test('odtwarzacz: parametry HA, sprawdzenie uprawnień przy wysłaniu, w tym telewizor', async () => {
  const {c} = card(), id = 'media_player.beam', sent = [];
  c.ui.page = 'media';
  const row = c.playerRow(id);
  assert.equal(c.playerRow('media_player.fire_tv').id,'media_player.fire_tv');
  assert.equal(c.playerRow('media_player.this_device'),undefined);
  c._hass.callService = async (domain,service,data)=>sent.push([domain,service,data]);
  Object.assign(row.attrs,{supported_features:2|4|8|32768|262144,media_duration:190,media_position:0,shuffle:true,is_volume_muted:false});
  await c.playerCommand(id,'volume_set',36);
  await c.playerCommand(id,'media_seek',250);
  await c.playerCommand(id,'volume_mute');
  await c.playerCommand(id,'shuffle_set');
  for (const mode of ['off','all','one']) {
    row.attrs.repeat = mode;
    await c.playerCommand(id,'repeat_set');
  }
  await c.playerCommand(id,'media_seek',NaN);
  row.attrs.supported_features = 0;
  await c.playerCommand(id,'volume_set',80);
  assert.deepEqual(plain(sent),[
    ['volume_set',{volume_level:.36}],['media_seek',{seek_position:190}],['volume_mute',{is_volume_muted:true}],
    ['shuffle_set',{shuffle:false}],['repeat_set',{repeat:'all'}],['repeat_set',{repeat:'one'}],['repeat_set',{repeat:'off'}]
  ].map(([cmd,data])=>['media_player',cmd,{entity_id:id,...data}]));
});

test('rodzaj z modelu i nazwy, a nie tylko z typu HA; głośnik kamery nie jest multimediami', () => {
  assert.deepEqual(kinds(card().c), {
    'media_player.fire_tv':'tv', 'media_player.beam':'soundbar', 'media_player.kitchen_echo':'speaker', 'media_player.kitchen_radio':'radio',
    'media_player.denon':'receiver', 'media_player.this_device':'other (hidden)', 'media_player.f1_sensor_system':'other (hidden)', 'media_player.old_nest':'speaker (hidden)',
  });
});

test('ręczny wybór rodzaju i schowanie z okienka; „Automatycznie” przywraca wykryty rodzaj', () => {
  const {c} = card(), dlg = {open:false, innerHTML:'', dataset:{}, showModal() { this.open = true; }, close() { this.open = false; }, querySelector:() => null};
  c.$ = sel => sel === '.pick-dialog' ? dlg : null;
  c.openPicker('media', 'media_player.beam');
  assert.match(text(dlg.innerHTML), /Device type .*Automatic \(Soundbar\).*TV.*Speaker.*Hide in Aura domu/);
  c.choosePicked('speaker');
  assert.equal(kinds(c)['media_player.beam'], 'speaker');
  assert.equal(c.mediaRows().find(m => m.row.id === 'media_player.beam').manual, true);
  c.openPicker('media', 'media_player.beam'); c.choosePicked('');
  assert.equal(kinds(c)['media_player.beam'], 'soundbar');
  c.openPicker('media', 'media_player.beam'); c.choosePicked('hide');
  assert.equal(kinds(c)['media_player.beam'], 'soundbar (hidden)');
});

test('schowane automatycznie można pokazać, a ręcznie schowane wrócić', () => {
  const {c} = card();
  c.mediaShow('media_player.this_device');
  assert.equal(kinds(c)['media_player.this_device'], 'other');
  c.openPicker = () => {};
  c.editEntity('media_player.denon', o => { o.hidden = true; });
  assert.equal(kinds(c)['media_player.denon'], 'receiver (hidden)');
  c.mediaShow('media_player.denon');
  assert.equal(kinds(c)['media_player.denon'], 'receiver');
});

test('przypinanie: najwyżej 3, tylko widoczne odtwarzacze, domyślnie z `media_pins`; reset ekranu je czyści', () => {
  const {c, storage} = card({config:{media_pins:['media_player.fire_tv', 'media_player.this_device', 'media_player.nope']}});
  assert.deepEqual(plain(c.mediaPins()), ['media_player.fire_tv']);
  for (const id of ['media_player.beam', 'media_player.kitchen_radio', 'media_player.denon', 'media_player.this_device']) c.toggleMediaPin(id);
  assert.deepEqual(plain(c.mediaPins()), ['media_player.fire_tv', 'media_player.beam', 'media_player.kitchen_radio']);
  c.toggleMediaPin('media_player.fire_tv');
  assert.deepEqual(plain(c.mediaPins()), ['media_player.beam', 'media_player.kitchen_radio']);
  c.wake = () => {}; c.resetScreen();
  assert.equal(storage.has('aura-domu:mediapins'), false);
  clearTimeout(c.lockArmTimer); clearTimeout(c.idleTimer);
});

test('stuknięcie przycisku: gra → pauza, wyłączony → włącz, niedostępny → nic', () => {
  const {c, sent} = card();
  c.mediaQuick('media_player.fire_tv'); c.mediaQuick('media_player.kitchen_radio'); c.mediaQuick('media_player.old_nest');
  assert.deepEqual(plain(sent), [['media_player', 'media_play_pause'], ['media_player', 'turn_on']]);
});

test('okrągłe menu: przyciski zależne od urządzenia, zawsze „Multimedia”, bez włączonego szybkiego menu pokoi', () => {
  const {c, sent} = card(), keys = id => c.ringOptions('media', c.row(id)).map(o => o.key);
  assert.equal(c.roomMenu(), false);
  assert.deepEqual(plain(keys('media_player.fire_tv')), ['pp', 'vd', 'vu', 'nx', 'pv', 'open']);
  assert.deepEqual(plain(keys('media_player.kitchen_radio')), ['on', 'open']);
  c._hass.states['media_player.kitchen_radio'].state = 'playing'; c.invalidate();
  assert.deepEqual(plain(keys('media_player.kitchen_radio')), ['pp', 'st', 'off', 'open']);
  c._hass.states['media_player.kitchen_radio'].attributes.volume_level = 0.1; c.invalidate();
  assert.deepEqual(plain(keys('media_player.kitchen_radio')), ['pp', 'vd', 'vu', 'st', 'off', 'open']);
  assert.deepEqual(plain(keys('media_player.old_nest')), []);
  c.ring = {kind:'media', id:'media_player.fire_tv', ready:true};
  c.ringRun('vu');
  assert.deepEqual(plain(sent.at(-1)), ['media_player', 'volume_up']);
  assert.deepEqual(plain(c.ringState('media', c.row('media_player.fire_tv'))), {title:'media_player.fire_tv', text:'Playing · 20%'});
  // pokoje dalej mają tylko swoje rodzaje menu
  c.config.room_menu = true;
  assert.doesNotMatch(c.roomTiles(c.getModel().rooms), /data-ring="media"/);
});

test('media shortcuts route volume to the selected audio device and honor current permissions', async () => {
  const tv = 'media_player.fire_tv', soundbar = 'media_player.beam';
  const {c} = card({own:{[tv]:{media_audio:soundbar}}, config:{media_pins:[tv]}});
  const calls = [];
  c._hass.callService = async (...args) => { calls.push(plain(args)); };
  const row = () => c.row(tv);
  const controls = () => c.mediaCard(c.mediaInfo(row()),[]);
  assert.match(controls(), /class="media-vol">20%/);
  assert.match(c.ringState('media',row()).text, /20%$/);

  const up = c.mediaOptions(row()).find(option=>option.key === 'vu');
  await up.run();
  await c.mediaCmd(tv,'volume_down');
  assert.deepEqual(calls, [
    ['media_player','volume_up',{entity_id:soundbar}],
    ['media_player','volume_down',{entity_id:soundbar}],
  ]);

  c.editEntity(soundbar, options=>{ options.readonly = true; });
  assert.doesNotMatch(controls(), /data-cmd="volume_(up|down)"/);
  assert.equal(c.mediaOptions(row()).some(option=>option.key === 'vu'),false);
  await up.run();

  c.editEntity(tv, options=>{ options.media_audio = 'media_player.missing'; });
  assert.doesNotMatch(controls(), /data-cmd="volume_(up|down)"/);
  await c.mediaCmd(tv,'volume_up');

  c.editEntity(tv, options=>{ options.media_audio = tv; options.readonly = true; });
  assert.match(c.mediaChips(), /data-act="media-open"/);
  assert.doesNotMatch(c.mediaChips(), /data-act="media-quick"/);
  assert.deepEqual(plain(c.mediaOptions(row()).map(option=>option.key)),['open']);
  c.mediaQuick(tv);

  c.editEntity(tv, options=>{ delete options.readonly; });
  c._hass.connected = false;
  c.mediaQuick(tv);
  await c.mediaCmd(tv,'volume_up');
  assert.equal(calls.length,2);
});

test('przyciski na Domu: stan, ikona rodzaju i otwieranie menu przytrzymaniem', () => {
  const {c} = card({storage:{'aura-domu:mediapins':JSON.stringify(['media_player.fire_tv', 'media_player.kitchen_radio'])}});
  const html = c.mediaChips();
  assert.equal((html.match(/class="state-chip media-chip"/g) || []).length, 2);
  assert.match(html, /data-act="media-quick" data-ring="media" data-id="media_player.fire_tv" data-playing="true"/);
  assert.match(html, /M3 6h18v12H3z/);
  assert.match(html, /aria-label="[^"]*Tap: Pause\. Hold: menu"/);
});

test('zakładka: pokoje, przypinanie, rodzaj, schowane i zakładka tylko z widocznymi odtwarzaczami', () => {
  const {c} = card(), html = {};
  c.setHTML = (sel, v) => { html[sel] = v; }; c.$ = () => ({});
  assert.equal(c.tabAvailable('media'), true);
  c.renderMedia();
  const out = text(html['#media-body']);
  assert.match(out, /Kitchen .*Living room/);
  assert.match(out, /Detected: TV/);
  // #26: schowane są domyślnie zwinięte (sama liczba), lista po rozwinięciu
  assert.match(out, /Hidden: 3. They are not shown/);
  assert.doesNotMatch(out, /this_device · a phone app/);
  c.mediaHidOpen = true; c.renderMedia();
  const open = text(html['#media-body']);
  for (const re of [/this_device · a phone app, not a device/, /f1_sensor_system · an integration, not a device/, /old_nest · unavailable for more than a day/]) assert.match(open.slice(open.indexOf('Hidden')), re);
  assert.doesNotMatch(out, /g6_ptz/);
  const none = card({own:Object.fromEntries(entities.filter(e => e.id.startsWith('media_player.')).map(e => [e.id, {hidden:true}]))}).c;
  assert.equal(none.tabAvailable('media'), false);
});

test('the shared TV dialog exposes only advertised sources and sound modes', async () => {
  const {c} = card(), id = 'media_player.fire_tv', sent = [];
  c.ui.page = 'home';
  const row = c.playerRow(id);
  Object.assign(row.attrs,{supported_features:2048 | 65536,source_list:['HDMI & TV','Netflix'],source:'Netflix',
    sound_mode_list:['Cinema'],sound_mode:'Cinema',app_name:'Netflix'});
  c.call = async (key,domain,service,data) => { sent.push([domain,service,data]); return true; };
  await c.playerCommand(id,'select_source','HDMI & TV');
  await c.playerCommand(id,'select_sound_mode','Cinema');
  await c.playerCommand(id,'select_source','not supplied by HA');
  assert.deepEqual(plain(sent),[
    ['media_player','select_source',{entity_id:id,source:'HDMI & TV'}],
    ['media_player','select_sound_mode',{entity_id:id,sound_mode:'Cinema'}]
  ]);
  const dlg = {toggleAttribute(){},querySelector(){return null;}};
  c.player = {id,dlg};
  c.renderPlayer();
  assert.ok(c.playerChoices(row).find(choice=>choice.cmd === 'select_source').options.some(([value])=>value === 'HDMI & TV'));
  assert.match(dlg.innerHTML,/Netflix/);
  assert.match(dlg.innerHTML,/data-val="switch_player"/);
  c.tabEdit = 'home';
  assert.equal(c.playerRow(id),undefined);
});

test('TV commands follow the uniquely paired remote and the selected audio device', async () => {
  const {c} = card(), id = 'media_player.fire_tv', remote = 'remote.fire_tv', sent = [];
  c.ui.page = 'media';
  c._hass.services = {remote:{send_command:{}},webostv:{button:{}}};
  c._hass.entities[remote] = {entity_id:remote,device_id:'firetv',platform:'androidtv_remote'};
  c._hass.states[remote] = {entity_id:remote,state:'on',attributes:{}};
  c.call = async (key,domain,service,data) => { sent.push([domain,service,data]); return true; };
  await c.playerCommand(id,'tv_remote','up');
  await c.playerCommand(id,'tv_remote','input');
  await c.playerCommand(id,'volume_set',36);
  c._hass.entities['remote.another'] = {entity_id:'remote.another',device_id:'firetv',platform:'roku'};
  await c.playerCommand(id,'tv_remote','up');
  c._hass.entities[id].platform = 'webostv';
  await c.playerCommand(id,'tv_remote','up');
  c.editEntity(id,o=>{ o.media_audio = 'media_player.removed_soundbar'; });
  assert.equal(c.playerActions(c.playerRow(id)).volume_set,undefined);
  await c.playerCommand(id,'volume_set',65);
  c.editEntity(id,o=>{ o.media_audio = id; });
  await c.playerCommand(id,'volume_set',45);
  assert.deepEqual(plain(sent),[
    ['remote','send_command',{entity_id:remote,command:'DPAD_UP'}],
    ['media_player','volume_set',{entity_id:'media_player.beam',volume_level:.36}],
    ['webostv','button',{entity_id:id,button:'UP'}],
    ['media_player','volume_set',{entity_id:id,volume_level:.45}]
  ]);
});

test('the media library uses HA actions and drops replies for a closed dialog', async () => {
  const {c} = card(), id = 'media_player.beam', sent = [];
  c.ui.page = 'media';
  c.player = {id,dlg:{}};
  c.renderPlayer = () => {};
  c.row(id).attrs.supported_features |= 131072 | 4194304 | 512 | 2097152;
  c._hass.services = {media_player:{browse_media:{},search_media:{}}};
  c._hass.callWS = async msg => {
    sent.push(msg);
    return {response:{[id]:{title:'Radio',children:[{title:'Jazz',media_content_type:'radio',media_content_id:'jazz',can_play:true}]}}};
  };
  await c.playerLibraryCommand('library_open');
  assert.equal(c.player.library.items[0].title,'Jazz');
  assert.equal(sent[0].service,'browse_media');
  assert.equal(sent[0].target.entity_id,id);
  c.call = async (key,domain,service,data) => { sent.push({domain,service,data}); return true; };
  await c.playerLibraryCommand('library_enqueue','0');
  assert.equal(sent.at(-1).data.enqueue,'add');
  c.player.library.query = 'Jazz';
  const browse = c._hass.callWS;
  c._hass.callWS = async msg => {
    sent.push(msg);
    return {response:{[id]:{result:[{title:'Jazz station',media_content_type:'radio',media_content_id:'jazz',can_play:true}]}}};
  };
  await c.playerLibraryCommand('library_search');
  assert.equal(c.player.library.items[0].title,'Jazz station');
  assert.equal(sent.at(-1).service,'search_media');
  c._hass.callWS = browse;
  await c.playerLibraryCommand('library_open');
  let finish;
  c._hass.callWS = msg => { sent.push(msg); return new Promise(resolve=>{ finish = resolve; }); };
  const old = c.player.library;
  const search = c.playerLibraryCommand('library_search');
  assert.equal(sent.at(-1).service_data.search_query,'Jazz');
  c.player = null;
  finish({response:{title:'Late',children:[]}});
  await search;
  assert.equal(old.title,'Radio');
});

test('group volume preserves speaker balance at limits and excludes inaccessible groups', async () => {
  const {c} = card(), id = 'media_player.beam', other = 'media_player.kitchen_echo', sent = [];
  c.ui.page = 'media';
  c._hass.services = {media_player:{join:{},unjoin:{}}};
  c._hass.entities[id].platform = c._hass.entities[other].platform = 'sonos';
  c._hass.entities[id].config_entry_id = c._hass.entities[other].config_entry_id = 'sonos-entry';
  for (const entity of [id,other]) Object.assign(c.playerRow(entity).attrs,{supported_features:524288|4,group_members:[]});
  c.call = async (key,domain,service,data) => { sent.push({service,data}); return true; };
  await c.playerGroupCommand(id,'group_join',other);
  assert.deepEqual(plain(sent[0]),{service:'join',data:{entity_id:id,group_members:[other]}});
  const group = [id,other];
  Object.assign(c.playerRow(id).attrs,{group_members:group,volume_level:.2});
  Object.assign(c.playerRow(other).attrs,{group_members:group,volume_level:.8});
  await c.playerGroupCommand(id,'group_volume',95,'all');
  assert.deepEqual(sent.slice(1).map(x=>[x.data.entity_id,Math.round(100*x.data.volume_level)]),[[id,40],[other,100]]);
  c.editEntity(other,o=>{ o.readonly = true; });
  await c.playerGroupCommand(id,'group_volume',20,'all');
  assert.equal(sent.length,3);
  assert.equal(c.playerGroup(c.playerRow(id)).leave,true);
});

test('Music Assistant favourites use the known server and play its returned URI', async () => {
  const {c} = card(), id = 'media_player.beam', sent = [];
  c.ui.page = 'media';
  c.player = {id,dlg:{}};
  c.renderPlayer = () => {};
  Object.assign(c.row(id).attrs,{device_class:'speaker',supported_features:512});
  Object.assign(c._hass.entities[id],{platform:'music_assistant',config_entry_id:'ma-entry'});
  c._hass.services = {music_assistant:{get_library:{}}};
  c._hass.callWS = async msg => {
    sent.push(msg);
    return {response:{items:[{name:'Jazz',uri:'library://radio/3'}]}};
  };
  c.call = async (key,domain,service,data) => { sent.push({domain,service,data}); return true; };
  await c.playerLibraryCommand('library_favourites','radio');
  assert.equal(sent[0].service,'get_library');
  assert.deepEqual(plain(sent[0].service_data),{config_entry_id:'ma-entry',media_type:'radio',favorite:true,limit:50,offset:0});
  assert.equal(sent[0].target,undefined);
  await c.playerLibraryCommand('library_play','0');
  assert.equal(sent[1].data.media_content_id,'library://radio/3');
});

test('quick playback and cards use the capability for the current state', () => {
  const id = 'media_player.fire_tv';
  const {c,sent} = card({config:{media_pins:[id]}});
  const change = (state,features) => {
    const entity = c._hass.states[id];
    entity.state = state;
    entity.attributes.supported_features = features;
    c.invalidate();
  };
  const render = () => c.mediaCard(c.mediaRows().find(media=>media.row.id === id),[]);
  const commands = () => c.mediaOptions(c.row(id)).map(option=>option.key);

  change('playing',16384);
  c.mediaQuick(id);
  assert.deepEqual(sent,[]);
  assert.doesNotMatch(render(),/data-cmd="media_(play|pause)/);
  assert.doesNotMatch(c.mediaChips(),/data-act="media-quick"/);
  assert.ok(!commands().includes('pp'));

  change('paused',1);
  c.mediaQuick(id);
  assert.deepEqual(sent,[]);
  assert.doesNotMatch(render(),/data-cmd="media_(play|pause)/);

  change('playing',1);
  c.mediaQuick(id);
  assert.match(render(),/data-cmd="media_pause"/);

  change('paused',16384);
  c.mediaQuick(id);
  assert.match(render(),/data-cmd="media_play"/);
  assert.deepEqual(plain(sent),[['media_player','media_pause'],['media_player','media_play']]);
});

test('media library stays scoped to the current HA session and permissions', async t => {
  for (const change of ['user', 'connection', 'reconnect', 'readonly', 'capability', 'unavailable']) {
    await t.test(change, async () => {
      const {c} = card(), id = 'media_player.beam';
      c.ui.page = 'media';
      c.startPrefs = c.loadEnergyPrefs = () => {};
      c._hass.user = {id:'a'};
      c._hass.connection = {};
      c._hass.states[id].attributes.supported_features |= 131072 | 4194304 | 512 | 2097152;
      c._hass.services = {media_player:{browse_media:{},search_media:{}}};
      const items = [{title:'Station',media_content_type:'radio',media_content_id:'station',can_play:true}];
      const response = {response:{children:items,result:items}};
      c._hass.callWS = async () => response;
      c.renderPlayer = () => {};
      c.closePlayer = () => { c.player = null; };
      c.player = {id};
      await c.playerLibraryCommand('library_open');
      c.player.library.query = 'Station';
      await c.playerLibraryCommand('library_search');
      assert.equal(c.player.library.items[0].title,'Station');
      const hass = c._hass;
      if (change === 'user') c.hass = {...hass,user:{id:'b'}};
      if (change === 'connection') c.hass = {...hass,connection:{}};
      if (change === 'reconnect') {
        c.hass = {...hass,connected:false};
        c.hass = {...hass,connected:true};
      }
      if (change === 'readonly') c.readOnly = entity => entity === id;
      if (change === 'capability') c.hass = {...hass,services:{media_player:{browse_media:{}}}};
      if (change === 'unavailable') c.hass = {...hass,states:{...hass.states,[id]:{...hass.states[id],state:'unavailable'}}};
      c.call = async () => { assert.fail('A discarded library item cannot play or enqueue'); };
      for (const action of ['library_play','library_enqueue']) await c.playerLibraryCommand(action,'0');
      assert.equal(c.player,null);
    });
  }
});

test('media library ignores late success and failure after an HA session changes', async t => {
  for (const reject of [false,true]) await t.test(reject ? 'failure' : 'success',async () => {
    const {c} = card(), id = 'media_player.beam';
    c.ui.page = 'media';
    c.startPrefs = c.loadEnergyPrefs = () => {};
    c._hass.user = {id:'a'};
    c._hass.connection = {};
    c._hass.states[id].attributes.supported_features |= 131072;
    c._hass.services = {media_player:{browse_media:{}}};
    let settle;
    c._hass.callWS = () => new Promise((resolve,fail)=>{ settle = reject ? fail : resolve; });
    c.renderPlayer = () => {};
    c.closePlayer = () => { c.player = null; };
    c.player = {id};
    const request = c.playerLibraryCommand('library_open');
    const old = c.player.library;
    const result = {response:{children:[{title:'Current station'}]}};
    c.hass = {...c._hass,user:{id:'b'},connection:{},callWS:async()=>result};
    c.player = {id};
    await c.playerLibraryCommand('library_open');
    settle(reject ? new Error('Request expired') : {response:{children:[{title:'Old station'}]}});
    await request;
    assert.equal(old.items.length,0);
    assert.equal(old.error,false);
    assert.equal(c.player.library.items[0].title,'Current station');
    await c.playerLibraryCommand('library_close');
    assert.equal(c.player.library,null);
  });
});

test('media library closes when Home Assistant denies a request', async () => {
  const {c} = card(), id = 'media_player.beam';
  c.ui.page = 'media';
  c.row(id).attrs.supported_features |= 131072;
  c._hass.services = {media_player:{browse_media:{}}};
  c.renderPlayer = () => {};
  c.closePlayer = () => { c.player = null; };
  c.player = {id};
  c._hass.callWS = async () => ({response:{children:[{title:'Station'}]}});
  await c.playerLibraryCommand('library_open');
  c._hass.callWS = async () => { throw {code:'unauthorized'}; };
  await c.playerLibraryCommand('library_browse');
  assert.equal(c.player,null);
});
