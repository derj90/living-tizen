const assert=require('node:assert/strict');const create=require('./receiver.js');
let sock, sent=[],calls=0;class WS{constructor(){sock=this;this.readyState=1}send(s){sent.push(JSON.parse(s))}close(){this.onclose?.()}}
const receiver=create({WebSocket:WS,url:'wss://example.invalid/tv',deviceToken:'x'.repeat(48),actions:{status:(a,done)=>{calls++;done({ok:true,version:'test'})}}});
receiver.start();sock.onopen();assert.equal(sent[0].type,'authenticate');
const msg=(m)=>sock.onmessage({data:JSON.stringify(m)});
msg({type:'command',id:'pre',action:'status'});assert.equal(calls,0);
msg({type:'authenticated'});msg({type:'command',id:'a',action:'status'});assert.equal(calls,1);assert.equal(sent.at(-1).result.ok,true);
msg({type:'command',id:'a',action:'status'});assert.equal(calls,1);
msg({type:'command',id:'b',action:'eval'});assert.equal(sent.at(-1).result.error,'unsupported_action');
msg({type:'command',id:'c',action:'launch_app',args:{app:'https://evil.invalid'}});assert.equal(sent.at(-1).result.error,'unsupported_app');
receiver.stop();console.log('PASS: authentication gate, status, duplicate suppression, action allowlist, app allowlist, disconnect');
