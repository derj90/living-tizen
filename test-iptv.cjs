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
c.launchStremio();assert.equal(events[2][0],5);assert.equal(events[2][1],installed);assert.equal(keys[0],'Guide');assert.equal(JSON.parse(c.localStorage.getItem(k)).length,7);timers.shift()();assert.equal(c.location.href,installed.appPath);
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
assert.equal(c.seedFullSpanish(b),'seeded');
assert.equal(JSON.parse(b.getItem(k))[0].id,'mine');
assert.equal(JSON.parse(b.getItem(k))[1].url,'https://iptv-org.github.io/iptv/languages/spa.m3u');
assert.equal(c.seedFullSpanish(b),'existing');
assert.equal(JSON.parse(b.getItem(k)).length,2);
b.setItem(k,existing);assert.equal(c.seedFullSpanish(b),'existing');assert.equal(b.getItem(k),existing);
assert.equal(c.seedFullSpanish(p),'profiles');assert.equal(c.seedFullSpanish(multi),'profiles');
console.log('PASS: full Spanish playlist migration, idempotence, deletion and profile preservation');

const series=fs.readFileSync('series-247.m3u','utf8').trim().split(/\r?\n/);
assert.equal(series.length,37);
assert.equal(new Set(series.filter(x=>x.startsWith('https://'))).size,18);
for(let i=1;i<series.length;i+=2){assert.ok(series[i].includes('group-title="Series 24/7"'));assert.ok(series[i+1].startsWith('https://'));}
assert.equal(c.seedSeries(b),'seeded');
assert.equal(JSON.parse(b.getItem(k))[0].id,'plivingseries');
assert.equal(JSON.parse(b.getItem(k))[1].id,'mine');
assert.equal(c.seedSeries(b),'existing');
b.setItem(k,existing);assert.equal(c.seedSeries(b),'existing');assert.equal(b.getItem(k),existing);
assert.equal(c.seedSeries(p),'profiles');assert.equal(c.seedSeries(multi),'profiles');
console.log('PASS: 18 IPTV series in one group, migration and existing settings preserved');

const extra=storage({[k]:existing});
assert.equal(c.seedMoreCatalogs(extra),'seeded');
assert.equal(JSON.parse(extra.getItem(k)).length,3);
assert.equal(JSON.parse(extra.getItem(k))[0].id,'mine');
assert.equal(c.seedMoreCatalogs(extra),'existing');
assert.equal(JSON.parse(extra.getItem(k)).length,3);
extra.setItem(k,existing);assert.equal(c.seedMoreCatalogs(extra),'existing');assert.equal(extra.getItem(k),existing);
assert.equal(c.seedMoreCatalogs(p),'profiles');assert.equal(c.seedMoreCatalogs(multi),'profiles');
console.log('PASS: two additional FAST catalogs, no duplicates, user choices preserved');

const ak='stremiok.addons',vod=storage();
assert.equal(c.seedVod(vod),'seeded');
assert.equal(JSON.parse(vod.getItem(ak)).length,4);
assert.equal(JSON.parse(vod.getItem(ak))[0],'https://v3-cinemeta.strem.io/manifest.json');
assert.equal(c.seedVod(vod),'existing');
const custom=storage({[ak]:'["https://example.org/manifest.json"]'});
assert.equal(c.seedVod(custom),'seeded');
assert.equal(JSON.parse(custom.getItem(ak))[0],'https://example.org/manifest.json');
assert.equal(JSON.parse(custom.getItem(ak)).length,3);
custom.setItem(ak,'[]');assert.equal(c.seedVod(custom),'existing');assert.equal(custom.getItem(ak),'[]');
assert.equal(c.seedVod(p),'profiles');assert.equal(c.seedVod(multi),'profiles');
assert.equal(JSON.parse(c.localStorage.getItem(ak)).length,4);
console.log('PASS: VOD addon defaults, existing choices and profile preservation');

const pk='stremiok.prefs',tk='stremiok.iptv.tidy';
const ordered=storage({[pk]:'{"language":"es","iptvLayout":"rows"}',[tk]:'{"merge":"off","hide":["test"]}'});
assert.equal(c.seedIPTVOrder(ordered),'seeded');
let prefs=JSON.parse(ordered.getItem(pk)),tidy=JSON.parse(ordered.getItem(tk));
assert.equal(prefs.iptvLayout,'browser');assert.equal(prefs.liveTabs,'iptv');
assert.equal(prefs.language,'es');assert.equal(tidy.sort,'az');assert.deepEqual(tidy.hide,['test']);
assert.equal(tidy.countries.length,12);assert.equal(tidy.countries[0],'SERIES');
ordered.setItem(pk,'{"iptvLayout":"rows"}');assert.equal(c.seedIPTVOrder(ordered),'existing');assert.equal(JSON.parse(ordered.getItem(pk)).iptvLayout,'rows');
assert.equal(c.seedIPTVOrder(p),'profiles');assert.equal(c.seedIPTVOrder(multi),'profiles');
assert.equal(JSON.parse(c.localStorage.getItem(pk)).iptvLayout,'browser');
console.log('PASS: native channel browser layout, group ordering, alphabetical channels, preserves other preferences');

const nk='stremiok.iptv.playlists',nlist=JSON.parse(c.localStorage.getItem(nk));
assert.equal(nlist.length,7);
assert.equal(nlist.filter(x=>x.url.includes('/catalog/')).length,6);
assert.ok(nlist.find(x=>x.id==='plivingplexmx').url.includes('plex_mx.m3u'));
assert.equal(c.seedNormalized(c.localStorage),'existing');
const customNorm=storage({[nk]:JSON.stringify([{id:'mine',url:'https://example.org/a.m3u'},{id:'plivingspa',url:'https://iptv-org.github.io/iptv/languages/spa.m3u',off:true},{id:'plivingtdt',url:'https://www.tdtchannels.com/lists/tv.m3u8',genres:['x']}])});
assert.equal(c.seedNormalized(customNorm),'seeded');
let norm=JSON.parse(customNorm.getItem(nk));assert.equal(norm[0].url,'https://example.org/a.m3u');assert.equal(norm[1].off,true);assert.ok(norm[1].url.endsWith('/catalog/spa.m3u'));assert.ok(norm[2].url.endsWith('/tv.m3u8'));
assert.equal(c.restoreOriginals(customNorm),true);assert.equal(JSON.parse(customNorm.getItem(nk))[1].url,'https://iptv-org.github.io/iptv/languages/spa.m3u');
assert.equal(c.seedNormalized(customNorm),'existing');
assert.equal(c.seedNormalized(p),'profiles');assert.equal(c.seedNormalized(multi),'profiles');
console.log('PASS: normalize six managed lists, preserve ids/custom choices, rollback original URLs');
