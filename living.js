(function(){
'use strict';
var grid=document.getElementById('grid'),status=document.getElementById('status'),index=0,apps=[],modules=[],tiles=[],ws=null,waitLaunch=null, settings=false;
var artwork={"YouTube":"<svg viewBox=\"0 0 120 76\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"12\" y=\"6\" width=\"96\" height=\"64\" rx=\"18\" fill=\"#ff0033\"/><path d=\"M50 22L79 38 50 54Z\" fill=\"white\"/></svg>","TizenTube":"<svg viewBox=\"0 0 120 76\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"10\" y=\"8\" width=\"86\" height=\"60\" rx=\"16\" fill=\"#ff3855\"/><path d=\"M42 23L69 38 42 53Z\" fill=\"white\"/><circle cx=\"94\" cy=\"58\" r=\"17\" fill=\"#13273c\" stroke=\"#b5d9f2\" stroke-width=\"2\"/><path d=\"M85 58L91 64 103 51\" fill=\"none\" stroke=\"#b5d9f2\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>","Netflix":"<svg viewBox=\"0 0 120 76\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M34 5H48V69L34 72ZM72 5H86V72L72 69Z\" fill=\"#b20710\"/><path d=\"M34 5H48L86 72 72 69Z\" fill=\"#e50914\"/></svg>","Spotify":"<svg viewBox=\"0 0 120 76\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"60\" cy=\"38\" r=\"35\" fill=\"#1ed760\"/><g fill=\"none\" stroke=\"#11251b\" stroke-linecap=\"round\"><path d=\"M37 30Q62 23 84 35\" stroke-width=\"6\"/><path d=\"M40 41Q61 35 80 45\" stroke-width=\"5\"/><path d=\"M43 51Q60 46 76 54\" stroke-width=\"4\"/></g></svg>","Prime Video":"<svg viewBox=\"0 0 160 76\" xmlns=\"http://www.w3.org/2000/svg\"><text x=\"80\" y=\"37\" fill=\"#fff\" font-family=\"Arial,sans-serif\" font-size=\"28\" font-weight=\"bold\" text-anchor=\"middle\">prime video</text><path d=\"M47 49Q79 69 116 47M105 47L119 44 115 57\" fill=\"none\" stroke=\"#42bfff\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>","Disney+":"<svg viewBox=\"0 0 160 76\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M27 25Q78 -8 132 25\" fill=\"none\" stroke=\"#64d7ff\" stroke-width=\"3\" stroke-linecap=\"round\"/><text x=\"80\" y=\"51\" fill=\"white\" font-family=\"Georgia,serif\" font-style=\"italic\" font-size=\"30\" font-weight=\"bold\" text-anchor=\"middle\">Disney+</text></svg>","Internet":"<svg viewBox=\"0 0 120 76\" xmlns=\"http://www.w3.org/2000/svg\"><g fill=\"none\" stroke=\"#a4d5ff\" stroke-width=\"3\"><circle cx=\"60\" cy=\"38\" r=\"30\"/><ellipse cx=\"60\" cy=\"38\" rx=\"14\" ry=\"30\"/><path d=\"M30 38H90M36 21Q60 32 84 21M36 55Q60 44 84 55\"/></g></svg>","Ajustes":"<svg viewBox=\"0 0 120 76\" xmlns=\"http://www.w3.org/2000/svg\"><g transform=\"translate(60 38)\" fill=\"none\" stroke=\"#e0edfb\" stroke-width=\"7\" stroke-linecap=\"square\"><circle r=\"22\"/><path d=\"M0 -33V-25M0 25V33M-33 0H-25M25 0H33M-23 -23L-18 -18M18 18L23 23M-23 23L-18 18M18 -18L23 -23\"/><circle r=\"7\" stroke-width=\"4\"/></g></svg>"};
var skin=document.createElement('style');skin.textContent="body{background:#090e18}.screen{background:radial-gradient(ellipse at 85% 0%,#203e56 0%,transparent 52%),radial-gradient(ellipse at 0% 100%,#1c2943 0%,transparent 52%),#0b1220;padding:5vh 6vw}.small{font-size:1.65vh;letter-spacing:.2em;color:#91b2c9}h1{font-size:6.5vh;letter-spacing:-.07em}#clock{font-size:5.1vh}#date{font-size:2vh}.intro{margin:5vh 0 2.5vh;font-size:2.8vh;color:#dce7f4}.tile{height:21vh;border-radius:1.3vw;border:2px solid rgba(255,255,255,.1);padding:2vh 1.35vw;background:#182536;box-shadow:0 7px 18px rgba(0,0,0,.18);transition:transform .12s,border-color .12s}.tile.selected{border-color:#eff8ff;box-shadow:0 0 0 3px rgba(152,207,255,.22),0 10px 24px rgba(0,0,0,.4);transform:scale(1.045);position:relative;z-index:2}.mark{height:9vh;display:flex;align-items:center;font-size:4.4vh}.mark svg{display:block;width:100%;height:8.5vh;max-width:12vw}.name{font-size:2.4vh;letter-spacing:-.02em}.sub{font-size:1.6vh;color:#b7c8d8;margin-top:.5vh}.tile.yt{background:#211a24}.tile.net{background:#17191f}.tile.prime{background:#12314a}.tile.music{background:#13372d}.tile.disney{background:#172750}.tile.tools{background:#253248}.tile.tube{background:#41212c}.tile.iptv{background:#263154}.living-home .tile{width:calc(20% - 1.4vw)}.footer{font-size:1.8vh;bottom:3.5vh}.footer span:first-child{color:#8ca6bd}#status{color:#bdcbdc}.tile.selected .sub{color:#e3edf7}";document.head.appendChild(skin);
function msg(s){status.textContent=s;}
function clock(){var d=new Date();document.getElementById('clock').textContent=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);document.getElementById('date').textContent=d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'});}
clock();setInterval(clock,15000);
function nativeApp(re){for(var i=0;i<apps.length;i++)if(re.test(apps[i].name))return apps[i];return null;}
function mod(re){for(var i=0;i<modules.length;i++)if(re.test(modules[i].fullName+' '+modules[i].appName)&&modules[i].appPath)return modules[i];return null;}
function launchNative(re){var a=nativeApp(re);if(!a){msg('Aplicación no encontrada');return;}try{tizen.application.launch(a.id,function(){msg('Abriendo '+a.name);},function(){try{tizen.application.launchAppControl(new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/default'),a.id,function(){},function(){msg('No se pudo abrir '+a.name);});}catch(e){msg('No se pudo abrir '+a.name);}});}catch(e){msg('No se pudo abrir '+a.name);}}
function send(type,payload){if(!ws||ws.readyState!==1){msg('TizenBrew no está conectado');return false;}ws.send(JSON.stringify({type:type,payload:payload}));return true;}
function launchTube(){var m=mod(/tizentube/i);if(!m){msg('TizenTube no encontrado entre los módulos. Abre TizenBrew.');return;}if(m.packageType==='mods'&&m.evaluateScriptOnDocumentStart){waitLaunch=m; if(send(5,m)){msg('Preparando TizenTube…');setTimeout(function(){if(waitLaunch){waitLaunch=null;msg('Sin confirmación de TizenBrew');}},15000);}}else if(send(5,m)){setTimeout(function(){location.href=m.appPath;},400);}}
// StremioK 2.4.x uses JSON localStorage on the same TizenBrew origin.
function seedIPTV(storage){
 var key='stremiok.iptv.playlists', marker='living.iptv.seed.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var raw=storage.getItem(key), list=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(list))return 'existing';
  if(list.length){storage.setItem(marker,'1');return 'existing';}
  storage.setItem(key,JSON.stringify([{id:'plivingcl',name:'Chile · M3U.CL',url:'https://www.m3u.cl/lista/CL.m3u'},{id:'plivingtdt',name:'TDTChannels · TV abierta',url:'https://www.tdtchannels.com/lists/tv.m3u8'}]));
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
// One-time opt-in via the Living IPTV tile; preserve prior and later user choices.
function seedEntertainment(storage){
 var key='stremiok.iptv.playlists', marker='living.iptv.entertainment.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var raw=storage.getItem(key), list=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(list))return 'existing';
  var url='https://raw.githubusercontent.com/derj90/living-tizen/main/entretenimiento.m3u';
  if(!list.some(function(p){return p&&p.url===url;})){
   list.unshift({id:'plivingfun',name:'Living · Entretenimiento',url:url});
   storage.setItem(key,JSON.stringify(list));
  }
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
// Install the full Spanish-language upstream playlist once; do not overwrite existing lists.
function seedFullSpanish(storage){
 var key='stremiok.iptv.playlists', marker='living.iptv.spanish.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var raw=storage.getItem(key), list=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(list))return 'existing';
  var url='https://iptv-org.github.io/iptv/languages/spa.m3u';
  if(!list.some(function(p){return p&&p.url===url;})){
   list.push({id:'plivingspa',name:'IPTV-org · Español (catálogo completo)',url:url});
   storage.setItem(key,JSON.stringify(list));
  }
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
// Add the series group to StremioK, not a separate browser launcher.
function seedSeries(storage){
 var key='stremiok.iptv.playlists', marker='living.iptv.series.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var raw=storage.getItem(key), list=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(list))return 'existing';
  var url='https://raw.githubusercontent.com/derj90/living-tizen/main/series-247.m3u';
  if(!list.some(function(p){return p&&p.url===url;})){
   list.unshift({id:'plivingseries',name:'Living · Series 24/7',url:url});
   storage.setItem(key,JSON.stringify(list));
  }
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
// Additional FAST catalogs, in the same StremioK Live TV browser.
function seedMoreCatalogs(storage){
 var key='stremiok.iptv.playlists', marker='living.iptv.more.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var raw=storage.getItem(key), list=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(list))return 'existing';
  var base='https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/';
  var additions=[{id:'plivingplexmx',name:'Plex · México',url:base+'plex_mx.m3u'},{id:'plivingsamsunges',name:'Samsung TV Plus · España',url:base+'samsungtvplus_es.m3u'}];
  var changed=false;
  additions.forEach(function(p){if(!list.some(function(old){return old&&old.url===p.url;})){list.push(p);changed=true;}});
  if(changed)storage.setItem(key,JSON.stringify(list));
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
// Add public-domain VOD sources to the existing StremioK addon list.
function seedVod(storage){
 var key='stremiok.addons', marker='living.vod.public.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var raw=storage.getItem(key);
  var list=raw===null?['https://v3-cinemeta.strem.io/manifest.json','https://opensubtitles-v3.strem.io/manifest.json']:JSON.parse(raw);
  if(!Array.isArray(list))return 'existing';
  var urls=['https://caching.stremio.net/publicdomainmovies.now.sh/manifest.json','https://archive-addon.onrender.com/manifest.json'];
  var changed=false;
  urls.forEach(function(url){if(list.indexOf(url)===-1){list.push(url);changed=true;}});
  if(changed)storage.setItem(key,JSON.stringify(list));
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
// Use StremioK's native channel browser and supported group-order preferences.
function seedIPTVOrder(storage){
 var marker='living.iptv.order.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var pk='stremiok.prefs',tk='stremiok.iptv.tidy';
  var prefs=JSON.parse(storage.getItem(pk)||'{}'),tidy=JSON.parse(storage.getItem(tk)||'{}');
  if(!prefs||typeof prefs!=='object'||Array.isArray(prefs)||!tidy||typeof tidy!=='object'||Array.isArray(tidy))return 'unavailable';
  prefs.iptvLayout='browser';
  prefs.radioLayout='browser';
  prefs.sportLayout='browser';
  prefs.liveTabs='iptv';
  tidy.countries=['SERIES','ANIMATION','KIDS','COMEDY','MOVIES','CINE','COMEDIA','HUMOR','MUSIC','SPORTS','NEWS','CLASSIC'];
  tidy.sort='az';
  storage.setItem(pk,JSON.stringify(prefs));
  storage.setItem(tk,JSON.stringify(tidy));
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
// Normalize only Living-managed playlist URLs; keep their ids and all other settings.
function seedNormalized(storage){
 var key='stremiok.iptv.playlists',marker='living.iptv.normalized.v1',backup='living.iptv.originals.v1';
 try{
  if(storage.getItem(marker))return 'existing';
  var profiles=JSON.parse(storage.getItem('stremiok.profiles')||'null');
  if(profiles&&(!Array.isArray(profiles.list)||profiles.list.length!==1||profiles.list[0].slot!==''||profiles.list[0].kids))return 'profiles';
  var list=JSON.parse(storage.getItem(key)||'[]');
  if(!Array.isArray(list))return 'unavailable';
  var base='https://raw.githubusercontent.com/derj90/living-tizen/main/';
  var map={
   plivingcl:['https://www.m3u.cl/lista/CL.m3u','cl'],
   plivingtdt:['https://www.tdtchannels.com/lists/tv.m3u8','tdt'],
   plivingspa:['https://iptv-org.github.io/iptv/languages/spa.m3u','spa'],
   plivingsamsunges:['https://raw.githubusercontent.com/BuddyChewChew/app-m3u-generator/main/playlists/samsungtvplus_es.m3u','samsung'],
   plivingseries:[base+'series-247.m3u','series'],
   plivingfun:[base+'entretenimiento.m3u','fun']
  };
  var saved=[];
  list.forEach(function(p){
   var m=p&&map[p.id];if(!m||p.url!==m[0]||p.genres)return;
   saved.push({id:p.id,url:p.url,normalized:base+'catalog/'+m[1]+'.m3u'});
   p.url=base+'catalog/'+m[1]+'.m3u';
  });
  var tk='stremiok.iptv.tidy',tidy=JSON.parse(storage.getItem(tk)||'{}');
  if(!tidy||typeof tidy!=='object'||Array.isArray(tidy))return 'unavailable';
  storage.setItem(backup,JSON.stringify({lists:saved,countries:tidy.countries||[]}));
  tidy.countries=['01','02','03','04','05','06','07','08','09','10','11','12'];
  storage.setItem(tk,JSON.stringify(tidy));
  storage.setItem(key,JSON.stringify(list));
  storage.setItem(marker,'1');return 'seeded';
 }catch(e){return 'unavailable';}
}
function restoreOriginals(storage){
 try{
  var key='stremiok.iptv.playlists',bk=JSON.parse(storage.getItem('living.iptv.originals.v1')||'null');
  if(!bk||!Array.isArray(bk.lists))return false;
  var list=JSON.parse(storage.getItem(key)||'[]');if(!Array.isArray(list))return false;
  list.forEach(function(p){bk.lists.some(function(b){if(p.id===b.id&&p.url===b.normalized){p.url=b.url;return true;}return false;});});
  var tk='stremiok.iptv.tidy',tidy=JSON.parse(storage.getItem(tk)||'{}');tidy.countries=bk.countries||[];
  storage.setItem(key,JSON.stringify(list));storage.setItem(tk,JSON.stringify(tidy));storage.setItem('living.iptv.normalized.v1','restored');return true;
 }catch(e){return false;}
}
function restoreIPTV(){if(confirm('¿Restaurar las listas IPTV originales?'))msg(restoreOriginals(localStorage)?'Listas originales restauradas. Abre IPTV.':'No hay copia de las listas originales');}
function launchPluto(){
 if(nativeApp(/pluto/i)){launchNative(/pluto/i);return;}
 msg('Pluto TV no está instalado. Los canales están en IPTV.');
}
function launchStremio(){
 if(!ws||ws.readyState!==1){msg('TizenBrew no está conectado');return;}
 var m=mod(/stremiok/i);
 if(!m){
  if(!send(10,{action:'add',module:'npm/stremiok'}))return;
  msg('Instalación de StremioK solicitada. Selecciona IPTV otra vez al cargar.');
  setTimeout(function(){send(4,true);},700);return;
 }
 if(m.packageType!=='app'){msg('StremioK no es un módulo de aplicación');return;}
 var result='unavailable';
 if(/^http:\/\/127\.0\.0\.1:8081\/module\/npm%2Fstremiok(?:%40[^/]+)?\//i.test(m.appPath)&&location.origin==='http://127.0.0.1:8081'&&/^2\.4\./.test(m.version||'')){
  result=seedIPTV(localStorage);
  seedEntertainment(localStorage);
  seedFullSpanish(localStorage);
  seedSeries(localStorage);
  seedMoreCatalogs(localStorage);
  seedVod(localStorage);
  seedIPTVOrder(localStorage);
  seedNormalized(localStorage);
 }
 try{(m.keys||[]).forEach(function(k){try{tizen.tvinputdevice.registerKey(k);}catch(e){}});}catch(e){}
 if(send(5,m)){
  msg(result==='seeded'?'Abriendo IPTV con lista inicial…':'Abriendo StremioK…');
  setTimeout(function(){location.href=m.appPath;},400);
 }
}
function exitTV(){try{tizen.application.getCurrentApplication().exit();}catch(e){msg('Usa el botón Home de Samsung para salir');}}
function livingModule(){var current='';try{current=decodeURIComponent(location.pathname.split('/')[2]||'');}catch(e){}for(var i=0;i<modules.length;i++){var m=modules[i];if(m.fullName===current&&/^gh\/derj90\/living-tizen(?:@[^/]+)?$/.test(current))return m;}return null;}
function setStart(enable){var m=enable?livingModule():null;if(enable&&!m){msg('No se encontró esta versión de Living en TizenBrew');return false;}if(!send(10,{action:'autolaunch',module:m?m.fullName:''}))return false;msg(enable?'Inicio de Living solicitado. Verificar al reabrir.':'Inicio automático desactivado: solicitud enviada.');return true;}
function backToBrew(){if(!setStart(false))return;msg('Volviendo a TizenBrew. Si se cierra, vuelve a abrirlo.');setTimeout(function(){if(history.length>1){history.back();}else{exitTV();}},700);}
function goBack(){settings=!settings;index=0;render();}
function updateCheck(){if(window.LivingUpdate)window.LivingUpdate.check();else msg('El canal estable no está activo');}
function updateRollback(){if(window.LivingUpdate&&confirm('¿Volver a la última versión de respaldo?'))window.LivingUpdate.rollback();}
function currentVersion(){return window.LivingUpdate?window.LivingUpdate.version():'0.4.13';}

function tile(label,mark,cls,desc,fn){return {label:label,mark:mark,cls:cls,desc:desc,run:fn};}
function render(){tiles=settings?[tile('Inicio Living','▶','music','Activar inicio en TizenBrew',function(){setStart(true);}),tile('Desactivar inicio','○','tools','Volver al menú al abrir TizenBrew',function(){setStart(false);}),tile('Menú TizenBrew','↩','tools','Desactivar inicio y regresar',backToBrew),tile('Salir a Samsung','⏻','tools','Cerrar Living',exitTV),tile('Volver a Living','⌂','tools','Menú de entretenimiento',goBack),tile('Actualizar','↻','tools','Buscar versión estable',updateCheck),tile('Versión anterior','↶','tools','Recuperar respaldo',updateRollback),tile('Pluto TV','▶','iptv','Abrir catálogo completo',launchPluto),tile('Restaurar IPTV','↶','tools','Volver a las listas originales',restoreIPTV)]:[tile('TizenTube','▶','tube',mod(/tizentube/i)?'Módulo disponible':'Requiere módulo instalado',launchTube),tile('IPTV','▣','iptv',mod(/stremiok/i)?'StremioK · Series 24/7 y TV en directo':'Instalar StremioK',launchStremio),tile('Netflix','N','net','Series y películas',function(){launchNative(/netflix/i);}),tile('Prime Video','prime','prime','Series y películas',function(){launchNative(/prime video/i);}),tile('Spotify','♫','music','Música y podcasts',function(){launchNative(/spotify/i);}),tile('Disney+','Disney+','disney','Películas y series',function(){launchNative(/disney/i);}),tile('YouTube','▶','yt','Aplicación oficial',function(){launchNative(/^youtube$/i);}),tile('Internet','◎','tools','Navegador de la TV',function(){launchNative(/internet|browser/i);}),tile('Ajustes','⚙','tools','Inicio y menú TizenBrew',goBack)];document.querySelector('.intro').textContent=settings?'Living '+currentVersion()+' · Configuración':'¿Qué quieres ver?';grid.innerHTML='';grid.className=settings?'grid':'grid living-home';tiles.forEach(function(t,i){var el=document.createElement('div');el.className='tile '+t.cls;el.setAttribute('tabindex','0');var a=document.createElement('div');a.className='mark';if(artwork[t.label]){a.innerHTML=artwork[t.label];}else{a.textContent=t.mark;}var b=document.createElement('div'),c=document.createElement('div'),d=document.createElement('div');c.className='name';c.textContent=t.label;d.className='sub';d.textContent=t.desc;b.appendChild(c);b.appendChild(d);el.appendChild(a);el.appendChild(b);el.onclick=function(){focus(i);t.run();};grid.appendChild(el);});focus(index);}
function focus(i){index=Math.max(0,Math.min(tiles.length-1,i));for(var j=0;j<grid.children.length;j++)grid.children[j].classList.toggle('selected',j===index);}
document.addEventListener('keydown',function(e){var k=e.keyCode;if(k===37){focus(index-1);}else if(k===39){focus(index+1);}else if(k===38){focus(index-(settings?4:5));}else if(k===40){focus(index+(settings?4:5));}else if(k===13){tiles[index].run();}else if(k===10009||k===27||k===403){goBack();}else{return;}e.preventDefault();});
render();
if(window.LivingUpdate)window.LivingUpdate.ready();
try{tizen.application.getAppsInfo(function(list){apps=list;msg('Aplicaciones detectadas: '+list.length);render();},function(){msg('No se pudieron consultar aplicaciones');});}catch(e){msg('Vista previa: sin acceso al televisor');}
try{ws=new WebSocket('ws://127.0.0.1:8081');ws.onopen=function(){send(4,true);};ws.onmessage=function(e){var m;try{m=JSON.parse(e.data);}catch(err){return;}if(m.type===4&&Array.isArray(m.payload)){modules=m.payload;render();msg('Living '+currentVersion()+' · '+(window.LivingUpdate&&window.LivingUpdate.mode()==='respaldo'?'respaldo':'listo'));}else if(m.type===5&&waitLaunch&&m.payload===waitLaunch.fullName){var target=waitLaunch;waitLaunch=null;location.href=target.appPath;}else if(m.type===8){waitLaunch=null;msg('TizenBrew informó un error');}};ws.onerror=function(){msg('Abre Living desde TizenBrew');};}catch(e){}
}());
