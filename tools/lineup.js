// 이름표 붙은 친구 상반신 한 장: node tools/lineup.js out.png [id,id]
const {chromium}=require('playwright'),fs=require('fs'),{execFileSync}=require('child_process');
const root=require('path').resolve(__dirname,'..'),out=process.argv[2]||'lineup.png',only=process.argv[3]?process.argv[3].split(','):null;
const html=`<!doctype html><meta charset=utf-8><style>body{margin:0;background:#fffaf0;font:700 15px 'Noto Sans CJK KR',sans-serif;color:#231c17}#g{display:grid;grid-template-columns:repeat(${only?Math.min(only.length,10):10},130px);gap:4px;padding:10px;width:max-content}figure{margin:0;text-align:center}img{width:130px;height:143px}</style><div id=g></div>
<script src="/avatar.js"></script><script src="/avatar2.js"></script><script src="/avatar3.js"></script><script src="/scene.js"></script><script src="/fullbody.js"></script><script src="/kingdom/roster.js"></script><script src="/kingdom/kits.js"></script>
<script type=importmap>{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
<script type=module>import {shot} from '/kingdom/chibishot.js';
const only=new URLSearchParams(location.search).get('only');for(const f of ROSTER.filter(f=>!only||only.split(',').includes(f.id))){const x=document.createElement('figure');x.innerHTML='<img src="'+shot(f.id,{w:260,h:286})+'"><figcaption>'+f.name+'</figcaption>';g.appendChild(x);}
window.done=1;</script>`;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1360,height:900}});
p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1);});
await p.route('**/*',r=>{const u=new URL(r.request().url());
 if(u.host==='yangil.local'){if(u.pathname==='/l.html')return r.fulfill({contentType:'text/html',body:html});const f=root+u.pathname;return fs.existsSync(f)?r.fulfill({contentType:'application/javascript',body:fs.readFileSync(f)}):r.fulfill({status:404});}
 if(u.host==='cdn.jsdelivr.net'){return r.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:execFileSync('curl',['-sfL',u.href],{maxBuffer:5e7})});}
 return r.abort();});
await p.goto('http://yangil.local/l.html'+(only?'?only='+only.join():''));await p.waitForFunction('window.done',null,{timeout:300000});
await p.screenshot({path:out,fullPage:true});await b.close();})();
