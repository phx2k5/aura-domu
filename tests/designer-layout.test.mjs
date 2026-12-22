import test from 'node:test';
import assert from 'node:assert/strict';
import {columnsFor, dropTarget, neighbour, profileFor, resizeBy} from '../src/designer/creator/layout.mjs';

test('columns follow the board and profiles follow the chosen device or the window',()=>{
  assert.deepEqual([237,302,649,696,1800].map(columnsFor),[1,2,2,3,3]);
  assert.deepEqual([320,480,768,950,1440].map(w=>profileFor('auto',w)),['phone','phone','tablet','tablet','desktop']);
  assert.equal(profileFor('wall',390),'wall');
});

test('snapped sizes stay in the supported range and keep a wish hidden by narrow columns',()=>{
  const light = {type:'entity',desiredSpan:3,rows:1};
  assert.deepEqual(resizeBy(light,1,0,2),{});
  assert.deepEqual(resizeBy(light,1,1,2),{rows:2});
  assert.deepEqual(resizeBy(light,-1,0,2),{span:1});
  assert.deepEqual(resizeBy({...light,desiredSpan:1,rows:2},9,9,3),{span:3});
  assert.deepEqual(resizeBy({...light,desiredSpan:1},9,-9,12),{span:3});
  const media = {type:'media',desiredSpan:2,rows:2};
  assert.deepEqual(resizeBy(media,-5,-5,3),{rows:1});
  assert.deepEqual(resizeBy(media,-5,0,1),{});
  assert.deepEqual(resizeBy(media,5,0,1),{});
});

const box = (left,top,right,bottom,extra) => ({left,top,right,bottom,...extra});
const map = {
  board:box(0,0,300,300),
  groups:[box(0,0,300,100,{id:'g1'}),box(0,120,300,300,{id:'g2'})],
  items:[
    box(0,20,95,100,{id:'a',group:'g1'}),box(100,20,195,100,{id:'b',group:'g1'}),
    box(200,20,300,100,{id:'c',group:'g1'}),box(0,140,300,300,{id:'d',group:'g2'})
  ]
};
test('drop targets match reading order across groups and ignore the current place',()=>{
  const at = (id,x,y) => { const t = dropTarget(map,id,x,y); return t && [t.anchor,t.after]; };
  assert.deepEqual(at('a',110,50),null);
  assert.deepEqual(at('a',180,50),['b',true]);
  assert.deepEqual(at('c',10,50),['a',false]);
  assert.deepEqual(at('c',50,50),['a',true]);
  assert.deepEqual(at('a',50,150),['d',false]);
  assert.deepEqual(at('a',50,290),['d',true]);
  assert.deepEqual(at('d',290,60),['c',true]);
  assert.equal(at('d',150,200),null);
  assert.equal(at('a',150,400),null);
  assert.equal(at('gone',150,50),null);
});

test('arrow steps cross a heading once and stop at both ends',()=>{
  const groups = [{id:'g1',placements:[{placementId:'a'},{placementId:'b'}]},{id:'g2',placements:[{placementId:'d'}]}];
  assert.deepEqual(neighbour(groups,'a',1),{anchor:'b',after:true});
  assert.deepEqual(neighbour(groups,'b',1),{anchor:'d',after:false});
  assert.deepEqual(neighbour(groups,'d',-1),{anchor:'b',after:true});
  assert.equal(neighbour(groups,'a',-1),null);
  assert.equal(neighbour(groups,'d',1),null);
  assert.equal(neighbour(groups,'gone',1),null);
});
