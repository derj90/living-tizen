(function(){
'use strict';
var BASE='gh/derj90/living-tizen', FALLBACK='0.3.0', PREFIX='living.update.', state={version:null,ready:false}, watchdog=null, injected=null, requested=false;
function read(k){try{return localStorage.getItem(PREFIX+k)||'';}catch(e){return '';}}
function write(k,v){try{if(v)localStorage.setItem(PREFIX+k,v);else localStorage.removeItem(PREFIX+k);}catch(e){}}
function valid(v){return typeof v==='string'&&/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v);}
function status(t){var el=document.getElementById('status');if(el)el.textContent=t;}
function proxy(ref,file){return '/module/'+encodeURIComponent(BASE+'@'+ref)+'/'+file;}
function compare(a,b){var x=a.split('.'),y=b.split('.');for(var i=0;i<3;i++){var d=Number(x[i])-Number(y[i]);if(d)return d;}return 0;}
function reboot(){location.reload();}
function rollback(){var previous=read('previous');write('pin',valid(previous)&&previous!==state.version?previous:FALLBACK);write('pending','');reboot();}
function markReady(){if(state.ready)return;state.ready=true;clearTimeout(watchdog);var good=read('good');if(valid(good)&&good!==state.version)write('previous',good);write('good',state.version);write('pending','');status('Living '+state.version+(read('pin')?' · respaldo':' · canal estable'));}
window.LivingUpdate={version:function(){return state.version||FALLBACK;},ready:markReady,check:function(){write('pin','');write('pending','');reboot();},rollback:rollback,mode:function(){return read('pin')?'respaldo':'estable';}};
function recover(){if(state.ready)return;clearTimeout(watchdog);write('pending','');if(state.version===FALLBACK){status('No se pudo cargar Living. Atrás para salir; rojo para reintentar.');return;}var good=read('good');write('pin',valid(good)&&good!==state.version?good:FALLBACK);reboot();}
function load(v){if(requested)return;requested=true;state.version=v;write('pending',v);status('Cargando Living '+v+'…');injected=document.createElement('script');injected.src=v===FALLBACK?'living.js':proxy('v'+v,'living.js');injected.onerror=recover;watchdog=setTimeout(recover,12000);document.head.appendChild(injected);}
function manifest(url,done){var x=new XMLHttpRequest(),finished=false;function finish(v){if(finished)return;finished=true;done(v);}try{x.open('GET',url,true);x.timeout=3500;x.onload=function(){try{var p=JSON.parse(x.responseText);finish(x.status>=200&&x.status<300&&p.schema===1&&valid(p.version)&&compare(p.version,FALLBACK)>=0?p.version:null);}catch(e){finish(null);}};x.onerror=x.ontimeout=function(){finish(null);};x.send();}catch(e){finish(null);}}
document.addEventListener('keydown',function(e){if(state.ready)return;var k=e.keyCode;if(k===403){e.preventDefault();write('pin',FALLBACK);write('pending','');reboot();}else if(k===10009||k===27){e.preventDefault();try{tizen.application.getCurrentApplication().exit();}catch(err){status('Usa Home para salir');}}});
var pending=read('pending'),pin=read('pin'),good=read('good');if(valid(pending)){write('pending','');pin=valid(good)&&good!==pending?good:FALLBACK;write('pin',pin);}
if(valid(pin)){load(pin);return;}
status('Buscando actualizaciones…');
manifest('https://raw.githubusercontent.com/derj90/living-tizen/main/channel.json?t='+Date.now(),function(v){if(v){load(v);return;}manifest(proxy('main','channel.json'),function(w){load(w||(valid(good)?good:FALLBACK));});});
}());
