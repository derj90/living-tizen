const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('living.js','utf8').split('// StremioK 2.4.x')[1].split('function exitTV()')[0];
function storage(initial={}){const m=new Map(Object.entries(initial));return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}}
let events=[],timers=[],messages=[],installed=null,keys=[];
const c={ws:{readyState:1},mod:()=>installed,send:(...x)=>{events.push(x);return true},msg:x=>messages.push(x),setTimeout:f=>timers.push(f),location:{origin:'http://127.0.0.1:8081'},tizen:{tvinputdevice:{registerKey:k=>keys.push(k)}},localStorage:storage()};
vm.createContext(c);vm.runInContext('// StremioK 2.4.x'+src,c);
const k='stremiok.iptv.playlists',a=storage();
assert.equal(c.seedIPTV(a),'seeded');assert.equal(JSON.parse(a.getItem(k)).length,2);
a.removeItem(k);assert.equal(c.seedIPTV(a),'existing');assert.equal(a.getItem(k),null);
const existing='[{"id":"mine","url":"https://example.org/list.m3u"}]';
const b=storage({[k]:existing});assert.equal(c.seedIPTV(b),'existing');assert.equal(b.getItem(k),existing);
const p=storage({'stremiok.profiles':JSON.stringify({list:[{slot:'',kids:true}]})});assert.equal(c.seedIPTV(p),'profiles');assert.equal(p.getItem(k),null);
const multi=storage({'stremiok.profiles':JSON.stringify({list:[{slot:''},{slot:'p2'}]})});assert.equal(c.seedIPTV(multi),'profiles');
c.launchStremio();assert.equal(events[0][0],10);assert.equal(events[0][1].module,'npm/stremiok');timers.shift()();assert.equal(events[1][0],4);
installed={fullName:'npm/stremiok',version:'2.4.23',packageType:'app',appPath:'http://127.0.0.1:8081/module/npm%2Fstremiok/tizenbrew.html',keys:['Guide'],serviceFile:'service/index.js'};
c.launchStremio();assert.equal(events[2][0],5);assert.equal(events[2][1],installed);assert.equal(keys[0],'Guide');assert.equal(JSON.parse(c.localStorage.getItem(k)).length,4);timers.shift()();assert.equal(c.location.href,installed.appPath);
console.log('PASS: seed 2 playlists, preserve existing/deleted lists, protect profile boundaries, install, launch and keys');

assert.equal(c.seedEntertainment(b),'seeded');
assert.equal(JSON.parse(b.getItem(k))[1].id,'mine');
assert.equal(c.seedEntertainment(b),'existing');
assert.equal(JSON.parse(b.getItem(k)).length,2);
b.setItem(k,existing);assert.equal(c.seedEntertainment(b),'existing');assert.equal(b.getItem(k),existing);
assert.equal(c.seedEntertainment(p),'profiles');assert.equal(c.seedEntertainment(multi),'profiles');
const lines=fs.readFileSync('entretenimiento.m3u','utf8').trim().split(/\r?\n/);
assert.equal(lines[0],'#EXTM3U');assert.equal(lines.length,45);
for(let i=1;i<lines.length;i+=2){assert.ok(lines[i].startsWith('#EXTINF'));assert.ok(lines[i+1].startsWith('https://'));}
console.log('PASS: entertainment migration, dedupe, deletion preservation, profile isolation, curated M3U');
assert.equal(c.seriesChannels.length,18);
assert.equal(new Set(c.seriesChannels.map(x=>x[1])).size,18);
let launched=[];
c.tizen.ApplicationControl=function(op,url){this.url=url;};
c.tizen.application={launchAppControl:control=>launched.push(control.url)};
c.launchPlutoPage('30117');
assert.equal(launched[0],'https://pluto.tv/latam/watch/live-tv/30117/');
c.launchPlutoPage('bad');assert.equal(launched.length,1);
console.log('PASS: official series URLs and allowed channel IDs');

c.seriesPage=0;c.tile=(label,mark,cls,desc,run)=>({label,run});c.render=()=>{};c.index=0;
assert.equal(c.seriesTiles().length,10);c.seriesTiles()[9].run();assert.equal(c.seriesPage,1);
assert.equal(c.seriesTiles().length,10);c.seriesTiles()[9].run();assert.equal(c.seriesPage,0);
console.log('PASS: two navigable pages of nine series plus navigation');

assert.equal(c.seedFullSpanish(b),'seeded');
assert.equal(JSON.parse(b.getItem(k))[0].id,'mine');
assert.equal(JSON.parse(b.getItem(k))[1].url,'https://iptv-org.github.io/iptv/languages/spa.m3u');
assert.equal(c.seedFullSpanish(b),'existing');
assert.equal(JSON.parse(b.getItem(k)).length,2);
b.setItem(k,existing);assert.equal(c.seedFullSpanish(b),'existing');assert.equal(b.getItem(k),existing);
assert.equal(c.seedFullSpanish(p),'profiles');assert.equal(c.seedFullSpanish(multi),'profiles');
console.log('PASS: full Spanish playlist migration, idempotence, deletion and profile preservation');
