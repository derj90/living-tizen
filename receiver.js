(function(root){
'use strict';
/* TV-side receiver. Transport and device credential are provided by the
 * pairing flow; neither is hardcoded. No arbitrary URL, shell or code actions. */
function createReceiver(options){
 var socket=null, timer=null, retry=1000, active=false, authenticated=false;
 var seen=[], allowed={status:1,launch_app:1,update:1,exit:1};
 function notify(s){if(options.onState)options.onState(s);}
 function send(o){if(socket&&socket.readyState===1)socket.send(JSON.stringify(o));}
 function finish(id,result){send({type:'result',id:id,result:result});}
 function connect(){
  if(!active)return;
  socket=new options.WebSocket(options.url);
  authenticated=false;
  socket.onopen=function(){send({type:'authenticate',deviceToken:options.deviceToken});};
  socket.onmessage=function(event){
   var m;try{m=JSON.parse(event.data);}catch(e){return;}
   if(m.type==='authenticated'){authenticated=true;retry=1000;notify('connected');return;}
   if(!authenticated||m.type!=='command'||typeof m.id!=='string'||m.id.length>100)return;
   if(seen.indexOf(m.id)!==-1)return;
   seen.push(m.id);if(seen.length>128)seen.shift();
   if(typeof m.action!=='string'||!Object.prototype.hasOwnProperty.call(allowed,m.action)){
    finish(m.id,{ok:false,error:'unsupported_action'});return;
   }
   var a=m.args||{};
   if(m.action==='launch_app'&&['youtube','tizentube','netflix','prime','spotify','disney','internet'].indexOf(a.app)===-1){finish(m.id,{ok:false,error:'unsupported_app'});return;}
   try{
    if(typeof options.actions[m.action]!=='function'){finish(m.id,{ok:false,error:'unavailable'});return;}
    options.actions[m.action](a,function(result){finish(m.id,result);});
   }catch(e){finish(m.id,{ok:false,error:'execution_failed'});}
  };
  socket.onclose=function(event){
   authenticated=false;if(event&&event.code===1008){active=false;notify('authorization_failed');return;}notify('disconnected');
   if(active){timer=setTimeout(connect,retry);retry=Math.min(retry*2,30000);}
  };
  socket.onerror=function(){try{socket.close();}catch(e){}};
 }
 return {start:function(){
  if(active)return;
  if(!/^wss:\/\//i.test(options.url)||typeof options.deviceToken!=='string'||options.deviceToken.length<32)throw new Error('secure pairing required');
  active=true;connect();
 },stop:function(){active=false;clearTimeout(timer);if(socket)socket.close();}};
}
if(typeof module!=='undefined'&&module.exports)module.exports=createReceiver;else root.createLivingReceiver=createReceiver;
}(this));
