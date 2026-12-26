import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { validateRequest, deviceStatus, prayerCounts, scheduleInput } from '../webmcp.js';

test('WebMCP schedules one intention with strict inclusive UTC dates and firmware mystery IDs', () => {
  const request = { title:'Grudzień 2026', slot:2, startDate:'2026-12-01', endDate:'2026-12-31', mystery:'luminous', part:2 };
  assert.deepEqual(scheduleInput(request), { title:request.title, slot:2, start:Date.UTC(2026,11,1)/1000,
    end:Date.UTC(2027,0,1)/1000-1, set:2, part:2 });
  for (const [i,mystery] of ['joyful','luminous','sorrowful','glorious'].entries()) {
    const one = scheduleInput({ ...request, mystery, startDate:'2028-02-29', endDate:'2028-02-29' });
    assert.equal(one.set,i+1);
    assert.equal(one.end-one.start,86399);
  }
  for (const invalid of [{slot:0},{slot:33},{part:'2'},{part:0},{part:6},{title:' '},{title:'a\nb'},
    {force:true},{auto:true},{mystery:'none'},{startDate:'2026-02-29'},{endDate:'2026-11-30'},
    {endDate:'2026-12-31T12:00Z'},{endDate:'2100-01-01'}]) {
    assert.throws(()=>scheduleInput({...request,...invalid}),/Invalid schedule/);
  }
});

test('WebMCP uses explicit projections and distinguishes missing data from zero', () => {
  const settings = {hardwareId:'esp32-01', fwVersion:'2.17', appPairing:{secret:'private'}, wifi:'private'};
  assert.deepEqual(deviceStatus(settings, 'usb', 0, false), {
    hardware:'esp32-01', firmware:'2.17', connection:'usb', batteryPercent:0, sdReady:false
  });
  assert.deepEqual(deviceStatus({hardwareId:'user name', fwVersion:'<script>'}, undefined, -1), {
    hardware:null, firmware:null, connection:'bluetooth', batteryPercent:null, sdReady:null
  });
  assert.deepEqual(prayerCounts({beads:0, decades:-1, rosaries:7, chaplets:'private', history:[]}), {
    beads:0, decades:null, rosaries:7, chaplets:null, peaceRosaries:null
  });
});

test('skill advertises all registered tools and ships local icons', () => {
  const skill = 'skills/smartrosary-webmcp/';
  const read = name => readFileSync(skill+name,'utf8');
  const tools = text => [...new Set(text.match(/smartrosary_[a-z_]+/g))].sort();
  const names = tools(readFileSync('webmcp.js','utf8'));
  assert.equal(names.length,14);
  assert.deepEqual(tools(read('SKILL.md')), [...names,'smartrosary_pair'].sort());
  const meta = read('agents/openai.yaml');
  assert.match(meta,/display_name: "Smart Rosary"/);
  assert.ok(meta.includes('icon_small: "./assets/smart-rosary.png"'));
  assert.ok(meta.includes('icon_large: "./assets/smart-rosary.svg"'));
  const png = readFileSync(skill+'assets/smart-rosary.png');
  assert.equal(png.readUInt32BE(0),0x89504e47);
  assert.equal(png.readUInt32BE(16),400);
  assert.equal(png.readUInt32BE(20),400);
  const svg = read('assets/smart-rosary.svg');
  assert.match(svg,/<svg .*viewBox="0 0 480 480"/);
  assert.doesNotMatch(svg,/<script|href=|<foreignObject/i);
});

test('extended requests accept only typed bounded values, no selectors or arbitrary commands',()=>{
  const send=(name,args)=>validateRequest('smartrosary_'+name,args);
  for(const [name,args] of [
    ['remote_touch',{x:0,y:319,endX:1,endY:2}],['remote_key',{key:'center'}],
    ['dashboard_view',{section:'files',page:0}],['dashboard_action',{ref:'a'.repeat(36),value:'false'}],
    ['list_intentions',{includeText:true}],['history',{page:1}],['statistics',{}],['capabilities',{}],['live_view',{}]
  ]) {
    assert.deepEqual(send(name,args),args);
    assert.throws(()=>send(name,{...args,force:true}));
  }
  for(const [name,args] of [
    ['remote_key',{key:'delete'}],['remote_touch',{x:320,y:100}],['remote_touch',{x:0,y:0,endY:2}],
    ['dashboard_view',{section:'debug'}],['dashboard_action',{ref:'#webmcpAccess'}],
    ['history',{page:-1}],['list_intentions',{includeText:'true'}]
  ]) assert.throws(()=>send(name,args));
  assert.equal(deviceStatus({},'wifi').connection,'wifi');
});
