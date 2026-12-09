const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('bootstrap.js','utf8');
function boot(opts={}){let store=Object.assign({},opts.store),scripts=[],reloads=0,urls=[],timers=[];let status={textContent:''};let ctx={window:{},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},document:{getElementById:()=>status,createElement:()=>({}),head:{appendChild:s=>scripts.push(s)},addEventListener:()=>{}},location:{reload:()=>reloads++},Date,encodeURIComponent,setTimeout:f=>{timers.push(f);return timers.length;},clearTimeout:()=>{},XMLHttpRequest:function(){this.open=(m,u)=>urls.push(u);this.send=()=>{this.status=200;this.responseText=JSON.stringify({schema:1,version:opts.version||'0.3.1'});if(opts.offline)this.onerror();else this.onload();};}};vm.runInNewContext(source,ctx);return {store,scripts,urls,api:ctx.window.LivingUpdate,reloads:()=>reloads,timers};}
let a=boot();assert.match(a.scripts[0].src,/v0.3.1/);a.api.ready();assert.equal(a.store['living.update.good'],'0.3.1');assert.equal(a.store['living.update.pending'],undefined);
let b=boot({version:'0.3.2',store:a.store});b.api.ready();assert.equal(b.store['living.update.previous'],'0.3.1');b.api.rollback();assert.equal(b.store['living.update.pin'],'0.3.1');assert.equal(b.reloads(),1);
let c=boot({store:b.store});assert.match(c.scripts[0].src,/v0.3.1/);assert.equal(c.urls.length,0);
let d=boot({store:{'living.update.good':'0.3.1'},version:'0.3.2'});d.scripts[0].onerror();assert.equal(d.store['living.update.pin'],'0.3.1');assert.equal(d.reloads(),1);
let e=boot({offline:true});assert.equal(e.scripts[0].src,'living.js');
let f=boot({store:{'living.update.pending':'0.3.2','living.update.good':'0.3.1'}});assert.match(f.scripts[0].src,/v0.3.1/);
console.log('PASS: update, previous release, rollback pin, script error, unavailable manifest, interrupted startup');
