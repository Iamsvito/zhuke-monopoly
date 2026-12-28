/* 極簡 WebSocket 伺服端（RFC 6455），只用 Node 內建模組。
   支援：文字訊息、分段、ping/pong、關閉；拒絕：未遮罩、過大、非 UTF-8、二進位。 */
'use strict';
const crypto=require('crypto'),GUID='258EAFA5-E914-47DA-95CA-C5AB0DC85B11',MAX=16*1024;
class Conn{
 constructor(sock){this.s=sock;this.buf=Buffer.alloc(0);this.parts=[];this.size=0;this.open=true;this.alive=Date.now();this.onmessage=this.onclose=()=>{};
  sock.setNoDelay(true);sock.setTimeout(0);sock.on('data',d=>{this.alive=Date.now();this.buf=this.buf.length?Buffer.concat([this.buf,d]):d;try{this.read()}catch(e){this.close(1002)}});
  sock.on('error',()=>this.end());sock.on('close',()=>this.end());sock.on('end',()=>this.end())}
 end(){if(this.dead)return;this.dead=true;this.open=false;this.s.destroy();this.onclose()}
 frame(op,data){const n=data.length,h=n<126?Buffer.from([0x80|op,n]):n<65536?Buffer.from([0x80|op,126,n>>8,n&255]):(()=>{const b=Buffer.alloc(10);b[0]=0x80|op;b[1]=127;b.writeBigUInt64BE(BigInt(n),2);return b})();if(this.s.writable)this.s.write(Buffer.concat([h,data]))}
 send(o){if(!this.open)return;if(this.s.writableLength>1<<20)return this.end();this.frame(1,Buffer.from(typeof o==='string'?o:JSON.stringify(o)))}
 ping(){if(this.open)this.frame(9,Buffer.alloc(0))}
 close(code=1000){if(!this.open)return;this.open=false;const b=Buffer.alloc(2);b.writeUInt16BE(code);this.frame(8,b);this.s.end();setTimeout(()=>this.end(),1500).unref()}
 read(){while(this.open){const b=this.buf;if(b.length<2)return;const fin=b[0]&128,op=b[0]&15,mask=b[1]&128;let n=b[1]&127,o=2;
  if(b[0]&112||!mask)return this.close(1002);
  if(n===126){if(b.length<4)return;n=b.readUInt16BE(2);o=4}else if(n===127){if(b.length<10)return;const big=b.readBigUInt64BE(2);if(big>BigInt(MAX))return this.close(1009);n=Number(big);o=10}
  if(op>=8&&(n>125||!fin))return this.close(1002);if(n+this.size>MAX)return this.close(1009);if(b.length<o+4+n)return;
  const k=b.subarray(o,o+4),d=Buffer.from(b.subarray(o+4,o+4+n));for(let i=0;i<n;i++)d[i]^=k[i&3];this.buf=b.subarray(o+4+n);
  if(op===8){this.close(1000);return this.end()}if(op===9){this.frame(10,d);continue}if(op===10)continue;
  if(op===2)return this.close(1003);if(op===1&&this.parts.length||op===0&&!this.parts.length||op>2)return this.close(1002);
  this.parts.push(d);this.size+=n;if(!fin){if(this.parts.length>64)return this.close(1009);continue}
  const all=Buffer.concat(this.parts);this.parts=[];this.size=0;let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(all)}catch(e){return this.close(1007)}this.onmessage(t)}}
}
/* 回傳 Conn；握手不合法就回 null 並關掉連線 */
exports.accept=(req,sock,head,okOrigin)=>{const h=req.headers,key=h['sec-websocket-key'],bad=c=>{sock.end(`HTTP/1.1 ${c}\r\nConnection: close\r\n\r\n`);return null};
 if((h.upgrade||'').toLowerCase()!=='websocket'||h['sec-websocket-version']!=='13'||!/^[A-Za-z0-9+/]{22}==$/.test(key||''))return bad('400 Bad Request');if(!okOrigin(req))return bad('403 Forbidden');
 sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${crypto.createHash('sha1').update(key+GUID).digest('base64')}\r\n\r\n`);
 const c=new Conn(sock);if(head&&head.length)sock.unshift(head);return c};
