import { randomInt, randomUUID } from 'node:crypto';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { WebSocketServer, WebSocket } from 'ws';
import { browserTools, validateRequest } from '../webmcp.js';

const host = '127.0.0.1';
const origins = new Set(['https://drlechk.github.io', 'smartrosary://desktop']);
const pairName = 'smartrosary_pair';
const pairTool = {
  name: pairName,
  description: 'Only when asked to pair or reconnect, create a single-use local code for Settings → WebMCP → Local MCP in the connected Smart Rosary Dashboard. The user enters it within two minutes. Never save the code.',
  inputSchema: {type:'object',properties:{},additionalProperties:false}
};
const server = new Server({name:'smartrosary',version:'1.1.2'}, {capabilities:{tools:{}}});
const result = (value, isError=false) => ({isError,content:[{type:'text',text:JSON.stringify(value)}]});
const failure = status => result({status},true);
let listener, peer, pending;
function shutdown() {
  const old = listener;
  listener = null;
  peer = null;
  if (old) {
    clearTimeout(old.expiry);
    for (const ws of old.clients) ws.terminate();
    old.close();
  }
  pending?.finish(failure('disconnected_or_unverified_do_not_retry_writes'));
}

async function pair() {
  if (peer) return result({status:'already_paired'});
  if (listener) shutdown();
  let pin = String(randomInt(10000000,100000000));
  let attempts = 0;
  const wss = new WebSocketServer({
    host, port:0, path:'/smartrosary', maxPayload:256*1024, perMessageDeflate:false,
    verifyClient: ({req}) => listener===wss && !peer && wss.clients.size < 5 &&
      origins.has(req.headers.origin) && req.headers.host===host+':'+wss.address().port
  });
  listener = wss;
  wss.on('connection', socket => {
    const timeout=setTimeout(()=>socket.terminate(),5000);
    socket.on('error',()=>socket.terminate());
    socket.on('close',()=>{
      clearTimeout(timeout);
      if (peer===socket) shutdown();
    });
    socket.on('message',(data,binary)=>{
      if (binary || listener!==wss) return socket.terminate();
      let message;
      try { message=JSON.parse(data.toString()); } catch { return socket.terminate(); }
      if (!peer) {
        if (message?.pin!==pin) {
          if (++attempts>=5) shutdown();
          else socket.terminate();
          return;
        }
        pin=null;
        peer=socket;
        clearTimeout(timeout);
        clearTimeout(wss.expiry);
        for (const other of wss.clients) if (other!==peer) other.terminate();
        peer.send(JSON.stringify({paired:true}));
        return;
      }
      if (peer!==socket || !pending || message?.id!==pending.id) return;
      pending.finish(message.ok && message.value!=null ? result(message.value) :
        failure('unavailable_or_unverified_do_not_retry_writes'));
    });
  });
  await new Promise((resolve,reject)=>{
    wss.once('listening',resolve);
    wss.on('error',error=>{ if(listener===wss)shutdown();reject(error); });
  });
  if (listener!==wss) return failure('pairing_cancelled');
  wss.expiry=setTimeout(()=>{if(listener===wss && !peer)shutdown();},120000);
  return result({status:'enter_code_in_dashboard',code:wss.address().port+'-'+pin,expiresInSeconds:120});
}

server.setRequestHandler(ListToolsRequestSchema,async()=>({tools:[pairTool,...browserTools.map(tool=>({
  ...tool,annotations:{readOnlyHint:tool.annotations.readOnlyHint,destructiveHint:!tool.annotations.readOnlyHint,
    idempotentHint:tool.annotations.readOnlyHint,openWorldHint:false}
}))]}));
server.setRequestHandler(CallToolRequestSchema,async({params},{signal})=>{
  const {name,arguments:args={}}=params;
  if (name===pairName) {
    if (Object.keys(args).length) return failure('invalid_arguments');
    try { return await pair(); } catch { return failure('pairing_unavailable'); }
  }
  try { validateRequest(name,args); } catch { return failure('invalid_request'); }
  if (peer?.readyState!==WebSocket.OPEN) return failure('not_paired');
  if (pending) return failure('busy');
  if (signal.aborted) return failure('cancelled');
  return new Promise(resolve=>{
    const id=randomUUID();
    const timer=setTimeout(shutdown,55000);
    signal.addEventListener('abort',shutdown,{once:true});
    pending={id,finish(reply){
      clearTimeout(timer);
      signal.removeEventListener('abort',shutdown);
      pending=null;
      resolve(reply);
    }};
    peer.send(JSON.stringify({id,name,args}),error=>{if(error && pending?.id===id)shutdown();});
  });
});
server.onclose=shutdown;
await server.connect(new StdioServerTransport());
