{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const app=$('#app'),isHan=c=>/[\u4e00-\u9fff]/.test(c);
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);
const SP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M19 6q4 6 0 12"/></svg>';
// add: số từ chuẩn HSK 3.0 (11/2025) tăng thêm ở mỗi cấp
const LV=[
 {n:'HSK 1',add:300,t:'Chào hỏi, gia đình, số đếm, thời gian, mua bán, ăn uống.',g:'Giới thiệu bản thân, hỏi và trả lời câu đơn giản.'},
 {n:'HSK 2',add:200,t:'So sánh, hỏi đường, trạng thái, dự định.',g:'Nói về sinh hoạt hằng ngày bằng câu ngắn liền nhau.'},
 {n:'HSK 3',add:500,t:'Câu 把, câu 被, bổ ngữ, câu ghép.',g:'Kể lại sự việc, xử lý phần lớn tình huống khi đi du lịch.'},
 {n:'HSK 4',add:1000,t:'Công việc, tình bạn, sức khoẻ, môi trường, công nghệ.',g:'Trao đổi trôi chảy về nhiều chủ đề, đọc bài ngắn.'},
 {n:'HSK 5',add:1600,t:'Thương mại, truyền thông, tâm lý, kinh tế, giáo dục.',g:'Đọc báo, xem phim, trình bày quan điểm hoàn chỉnh.'},
 {n:'HSK 6',add:1800,t:'Đổi mới, pháp luật, sinh thái, thành ngữ, văn học.',g:'Hiểu dễ dàng bài nghe, bài đọc dài; viết mạch lạc.'},
 {n:'HSK 7–9',add:5600,t:'Học thuật, dịch thuật, triết học, tranh biện.',g:'Nghiên cứu, biên phiên dịch, dùng tiếng Trung chuyên nghiệp.'}];
let L=[],BY={};
/* ---------- tiến độ ---------- */
const KEY='khoa-hoc-tieng-trung-1';
const blank=()=>({done:{},srs:{},my:{},days:{},pace:3,paceT:0});
let S=blank();
const merge=(a,b)=>{const o=blank();for(const x of[a,b]){if(!x)continue;
 for(const k in x.done||{})o.done[k]=Math.max(o.done[k]||0,x.done[k]);
 for(const k in x.srs||{})if(!o.srs[k]||x.srs[k][2]>o.srs[k][2])o.srs[k]=x.srs[k];
 for(const k in x.my||{})if(!o.my[k]||x.my[k].t>o.my[k].t)o.my[k]=x.my[k];
 Object.assign(o.days,x.days);if((x.paceT||0)>=o.paceT){o.pace=x.pace||3;o.paceT=x.paceT||0}}return o};
try{S=merge(S,JSON.parse(localStorage.getItem(KEY)))}catch{}
let doc=null,busy=false,dirty=false;
const note=t=>$('#sv').textContent=t;
note('Tiến độ đang lưu trên trình duyệt này.');
async function push(){if(!doc)return;if(busy){dirty=true;return}busy=true;
 try{await doc.set(JSON.parse(JSON.stringify(S)));note('Tiến độ đã lưu vào tài khoản Claude của bạn, dùng được trên thiết bị khác.')}catch{note('Chưa lưu được vào tài khoản. Tiến độ vẫn còn trên trình duyệt này.')}
 busy=false;if(dirty){dirty=false;push()}}
let tm;const save=()=>{S.days[day()]=1;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}clearTimeout(tm);tm=setTimeout(push,800);badge()};
async function cloud(){if(!window.claude?.use)return;try{
 const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
 const id=await user.id();if(!id)return;const d=db.doc(`data/users/${id}/course`);
 let first=true;d.onSnapshot(s=>{if(s.metadata?.fromCache)return;
  if(s.exists){const m=merge(S,JSON.parse(JSON.stringify(s.data()))),ch=JSON.stringify(m)!==JSON.stringify(S);S=m;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}
   if(ch){badge();if(first&&L.length&&/^#?(lo-trinh)?$/.test(location.hash))route()}}
  if(first){first=false;doc=d;push()}},()=>{})}catch{}}
/* ---------- âm thanh ---------- */
let tts=null,vs=[];const syn=window.speechSynthesis;
const gv=()=>{vs=(syn?.getVoices()||[]).filter(v=>/^(zh|cmn)/i.test(v.lang)&&!/HK|TW|yue/i.test(v.lang))};gv();syn?.addEventListener?.('voiceschanged',gv);
window.claude?.use?.('tts').then(t=>tts=t).catch(()=>{});
const canSay=()=>!!(vs.length||tts);
function say(t,rate=.85){t=t.replace(/……/g,'，');if(!vs.length)gv();
 if(vs.length){syn.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.voice=vs[0];u.rate=rate;syn.speak(u)}
 else if(tts)tts.speak(t,{language:'zh',rate}).catch(()=>{});
 else toast('Thiết bị này chưa có giọng đọc tiếng Trung.')}
let tt;function toast(m){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');e.style.cssText='position:fixed;left:16px;right:16px;bottom:20px;margin:auto;max-width:420px;background:#1b1615;color:#fff;padding:12px 18px;border-radius:8px;text-align:center;z-index:9';document.body.append(e)}e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)});
const sp=t=>`<button class="sp" data-say="${esc(t)}" aria-label="Nghe ${esc(t)}">${SP}</button>`;
const ruby=(z,p)=>[...z].map((c,i)=>p[i]?`<ruby lang="zh-CN">${c}<rt>${p[i]}</rt></ruby>`:`<span class="zh" style="font-size:21px">${c}</span>`).join('');
/* ---------- từ và lịch ôn ---------- */
const GAP=[0,1,2,4,8,16,35,70,140];
const wk=(x,w)=>x.id+'|'+w[0];
const card=k=>{if(k.startsWith('my|')){const m=S.my[k];return m&&!m.x?[m.z,m.p,m.v]:null}const[i,z]=k.split('|');return BY[i]?.w.find(w=>w[0]===z)||null};
const due=()=>Object.keys(S.srs).filter(k=>S.srs[k][1]<=day()&&card(k));
const badge=()=>{const n=L.length?due().length:0;$('#nvR').textContent=n?`Ôn tập (${n})`:'Ôn tập'};
const grade=(k,ok)=>{const b=S.srs[k]?.[0]||0,n=ok?Math.min(b+1,GAP.length-1):1;S.srs[k]=[n,day()+(ok?GAP[n]:0),Date.now()];save()};
const next=()=>L.find(x=>!S.done[x.id])||null;
const streak=()=>{let d=day(),n=0;if(!S.days[d])d--;while(S.days[d]){n++;d--}return n};
/* ---------- nét chữ ---------- */
const NET={};const net=id=>NET[id]??=fetch(`data/net/${id}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>Object.fromEntries(a.map(x=>[x.c,x]))).catch(e=>{delete NET[id];throw e});
const mk=(el,c,data,o={})=>{el.replaceChildren();const s=el.clientWidth||300;return HanziWriter.create(el,c,{width:s,height:s,padding:s*.07,strokeColor:'#1b1615',radicalColor:'#c81e1a',outlineColor:'#e4dcda',drawingColor:'#c81e1a',drawingWidth:s*.09,strokeAnimationSpeed:1.2,delayBetweenStrokes:180,charDataLoader:()=>data,...o})};
/* ---------- lộ trình ---------- */
function home(){
 const n=next(),dn=Object.keys(S.done).filter(k=>BY[k]).length,x=n||L.at(-1);
 const known=Object.values(S.srs).filter(v=>v[0]>=4).length;
 app.innerHTML=`<div class="hero"><div class="in"><div><h1>Khoá học tiếng Trung từ HSK 1 đến HSK 7–9</h1>
 <p>${dn?(n?`Bài tiếp theo: ${LV[n.lv-1].n}, bài ${n.n}: ${esc(n.vi)}`:'Bạn đã học hết các bài. Hãy ôn tập và thêm từ mới của riêng bạn.'):'Dành cho người mới, bắt đầu từ con số không. Học phát âm trước, sau đó đi từng bài một.'}</p>
 <div class="row">${dn?(n?`<a class="btn yel" href="#${n.id}">Học tiếp</a>`:'<a class="btn yel" href="#on-tap">Ôn tập</a>'):`<a class="btn yel" href="#phat-am">Bắt đầu với phát âm</a><a class="btn" href="#hsk1-1">Vào bài 1</a>`}</div>
 <div class="stat"><span><b>${dn}/${L.length}</b>bài đã xong</span><span><b>${known}</b>từ nhớ chắc</span><span><b>${due().length}</b>từ cần ôn</span><span><b>${streak()}</b>ngày liên tục</span></div></div>
 <div><div class="tian" id="hz" role="img" aria-label="Chữ Hán viết theo nét"></div><span class="cap" id="hc"></span></div></div></div>
 <div class="in"><div class="row" style="justify-content:space-between;margin-bottom:26px"><div><h2>Kế hoạch học</h2><p id="plan" style="margin-top:8px"></p></div><label for="pace">Số bài mỗi tuần<select id="pace">${[1,2,3,4,5,7].map(i=>`<option${i==S.pace?' selected':''}>${i}</option>`).join('')}</select></label></div>
 ${LV.map((v,i)=>{const a=L.filter(y=>y.lv===i+1),d=a.filter(y=>S.done[y.id]).length,w=new Set(a.flatMap(y=>y.w.map(z=>z[0]))).size,tot=LV.slice(0,i+1).reduce((s,y)=>s+y.add,0);
 return `<div class="lv" id="cap${i+1}"><div><div class="big">${v.n}</div><p>${v.t}</p><p><b>Học xong:</b> ${v.g}</p><p class="mut">Khoá dạy ${w} từ. Chuẩn cấp này thêm ${v.add.toLocaleString('vi')} từ, tổng ${tot.toLocaleString('vi')} từ.</p><div class="bar" role="img" aria-label="Xong ${d} trên ${a.length} bài"><i style="width:${d/a.length*100}%"></i></div></div>
 <ul class="ls">${a.map(y=>`<li><a href="#${y.id}"><span class="n">${y.n}</span><span><span class="zh" lang="zh-CN">${y.zh}</span><small>${esc(y.vi)}</small></span>${S.done[y.id]?`<span class="ck">Xong ${S.done[y.id]}%</span>`:y===n?'<span class="nx">Tiếp theo</span>':''}</a></li>`).join('')}</ul></div>`}).join('')}
 <section><h2>Mỗi buổi học 30 đến 45 phút</h2><table><tbody>
 <tr><th>5–10 phút</th><td>Ôn các từ đến hạn ở mục Ôn tập.</td></tr><tr><th>10 phút</th><td>Nghe và đọc to từ mới, mỗi từ ba lần.</td></tr><tr><th>10 phút</th><td>Đọc ngữ pháp, tự đặt hai câu cho mỗi mẫu.</td></tr><tr><th>5–10 phút</th><td>Đọc hội thoại có pinyin, sau đó ẩn pinyin và đọc lại.</td></tr><tr><th>5 phút</th><td>Viết chữ và làm bài kiểm tra. Đạt 80% là xong bài.</td></tr></tbody></table>
 <p style="margin-top:16px">Từ HSK 3 trở lên, bài học là khung chính, chưa đủ số từ của chuẩn. Hãy đọc thêm và nhập từ mới vào mục <a href="#tra-tu">Tra từ</a>, từ đó sẽ vào cùng lịch ôn.</p></section></div>`;
 const plan=()=>{const r=L.length-dn,w=Math.ceil(r/S.pace),e=new Date();e.setDate(e.getDate()+w*7);$('#plan').textContent=r?`Còn ${r} bài. Với ${S.pace} bài mỗi tuần, bạn học hết các bài sau ${w} tuần, khoảng tháng ${e.getMonth()+1} năm ${e.getFullYear()}.`:'Đã học hết các bài.'};plan();
 $('#pace').onchange=e=>{S.pace=+e.target.value;S.paceT=Date.now();save();plan()};
 const el=$('#hz'),c=(dn?[...x.w[0][0]].find(isHan):'你'),wx=dn?x:BY['hsk1-1'],w=wx.w.find(z=>z[0].includes(c));
 $('#hc').textContent=`${w[0]} · ${w[1]} · ${w[2]}`;
 net(wx.id).then(d=>{if(!el.isConnected)return;const h=mk(el,c,d[c]);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)h.animateCharacter()}).catch(()=>{});
}
/* ---------- bài học ---------- */
function lesson(x){
 const i=L.indexOf(x),pv=L[i-1],nx=L[i+1],cs=[...new Set(x.w.flatMap(w=>[...w[0]].filter(isHan)))];
 app.innerHTML=`<div class="hero"><div class="in" style="display:block;padding-block:28px"><p style="margin:0">${LV[x.lv-1].n}, bài ${x.n}</p><h1 class="zh" lang="zh-CN" style="margin-block:6px">${x.zh}</h1><p class="py" style="margin:0">${x.py.filter(Boolean).join(' ')}</p><p style="margin-top:4px">${esc(x.vi)}</p></div></div>
 <div class="in" style="padding-top:0"><div class="jump">${[['tu','Từ mới'],['np','Ngữ pháp'],['ht','Hội thoại'],['vc','Viết chữ'],['kt','Kiểm tra']].map(a=>`<button data-go="${a[0]}">${a[1]}</button>`).join('')}</div>
 <section id="tu" style="margin-top:20px"><h2>${x.w.length} từ mới</h2><div class="wd">${x.w.map(w=>`<div class="w">${sp(w[0])}<div><div class="zh" lang="zh-CN">${w[0]}</div><div class="py">${w[1]}</div></div><div class="m">${esc(w[2])}</div></div>`).join('')}</div></section>
 <section id="np"><h2>Ngữ pháp</h2><div class="gr">${x.g.map(g=>`<div><h3>${esc(g.t)}</h3><p>${esc(g.e)}</p>${g.x.map(e=>`<div class="s">${sp(e[0])}<div class="t">${ruby(e[0],e[1])}<div class="v">${esc(e[2])}</div></div></div>`).join('')}</div>`).join('')}</div></section>
 <section id="ht"><h2>Hội thoại</h2><div class="row"><button id="all">Nghe cả bài</button><button id="tp" aria-pressed="false">Ẩn pinyin</button><button id="tv" aria-pressed="false">Ẩn nghĩa</button></div><div class="dl" id="dl">${x.d.map(d=>`<div class="s ${d[0]}"><b>${d[0]}</b><div class="t">${ruby(d[1],d[2])}<div class="v">${esc(d[3])}</div></div>${sp(d[1])}</div>`).join('')}</div></section>
 <section id="vc"><h2>Viết chữ</h2><div class="wr"><div class="tian" id="pad"></div><div><div class="chs">${cs.map((c,j)=>`<button class="zh${j?'':' on'}" data-c="${c}" lang="zh-CN">${c}</button>`).join('')}</div><div class="row"><button id="an">Xem thứ tự nét</button><button class="pri" id="qw">Tự viết</button></div><p id="wm" role="status" style="margin-top:12px">Xem thứ tự nét, sau đó bấm Tự viết và viết bằng ngón tay hoặc chuột.</p></div></div></section>
 <section id="kt"><h2>Kiểm tra</h2><div class="qz" id="qz"></div></section>
 <section class="row" style="justify-content:space-between">${pv?`<a class="btn" href="#${pv.id}">Bài trước</a>`:'<span></span>'}${nx?`<a class="btn" href="#${nx.id}">Bài sau</a>`:''}</section></div>`;
 $$('[data-go]').forEach(b=>b.onclick=()=>$('#'+b.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
 $('#all').onclick=()=>say(x.d.map(d=>d[1]).join(' '));
 const tg=(b,c,a,h)=>$(b).onclick=e=>{const o=$('#dl').classList.toggle(c);e.target.textContent=o?h:a;e.target.setAttribute('aria-pressed',o)};tg('#tp','nopy','Ẩn pinyin','Hiện pinyin');tg('#tv','novi','Ẩn nghĩa','Hiện nghĩa');
 let cur=cs[0],hw=null;const pad=$('#pad'),show=c=>{cur=c;$$('.chs button').forEach(b=>b.classList.toggle('on',b.dataset.c===c));return net(x.id).then(d=>{if(pad.isConnected&&cur===c)hw=mk(pad,c,d[c])}).catch(()=>{$('#wm').textContent='Không tải được nét chữ. Hãy tải lại trang.'})};show(cur);
 $('.chs').onclick=e=>{const c=e.target.dataset.c;if(c){show(c);say(c)}};
 $('#an').onclick=()=>{hw?.cancelQuiz();hw?.animateCharacter()};
 $('#qw').onclick=()=>{$('#wm').textContent=`Viết chữ ${cur} theo đúng thứ tự nét.`;hw?.quiz({showHintAfterMisses:2,onComplete:r=>{$('#wm').textContent=r.totalMistakes?`Viết xong, sai ${r.totalMistakes} nét. Viết lại một lần nữa nhé.`:'Viết đúng tất cả các nét.'}})};
 quiz(x,$('#qz'));
}
const pick=(a,right,pool)=>shuf([right,...shuf([...new Set(pool)].filter(p=>p!==right)).slice(0,3)]);
function quiz(x,el){
 const start=()=>{
  const ws=shuf(x.w),near=L.filter(y=>y.lv===x.lv).flatMap(y=>y.w),qs=[];
  // chỉ lấy đáp án sai không trùng nghĩa hay cách đọc với đáp án đúng
  shuf(x.d).some(d=>{const w=x.w.filter(w=>w[0].length>1&&d[1].includes(w[0])).sort((a,b)=>b[0].length-a[0].length)[0];if(w&&!qs.some(q=>q.w===w))qs.push({k:'f',w,d,a:w[0],o:pick(0,w[0],x.w.filter(v=>v[0].length>1&&!d[1].includes(v[0])).map(v=>v[0]))});return qs.length>1});
  const rest=ws.filter(w=>!qs.some(q=>q.w===w));
  rest.slice(0,10-qs.length).forEach((w,i)=>{const k='mlpv'[i%4];const j=k==='m'?2:k==='p'?1:0,pool=near.filter(v=>v[0]!==w[0]&&v[1]!==w[1]&&v[2]!==w[2]).map(v=>v[j]);qs.push({k,w,a:w[j],o:pick(0,w[j],pool)})});
  run(shuf(qs));
 };
 const run=qs=>{let i=0,ok=0;const bad=[];
  const step=()=>{if(i===qs.length)return end();const q=qs[i],aud=q.k==='l'&&canSay();
   const T={m:'Nghĩa của từ này là gì?',p:'Từ này đọc như thế nào?',v:'Từ nào có nghĩa này?',l:aud?'Nghe và chọn từ đúng.':'Chọn chữ của cách đọc này.',f:'Chọn từ đúng cho chỗ trống.'}[q.k];
   const Q=q.k==='v'?`<div class="q vi">${esc(q.w[2])}</div>`:q.k==='l'?`<div class="q">${aud?`<button class="sp" id="ls" style="width:64px;height:64px" aria-label="Nghe lại">${SP}</button>`:`<span class="py">${q.w[1]}</span>`}</div>`:q.k==='f'?`<div class="q zh" lang="zh-CN" style="font-size:26px">${q.d[1].replace(q.a,'＿＿')}</div><p style="margin-bottom:14px">${esc(q.d[3])}</p>`:`<div class="q zh" lang="zh-CN">${q.w[0]}</div>`;
   el.innerHTML=`<p class="mut">Câu ${i+1} trên ${qs.length}</p><h3 style="margin-top:6px">${T}</h3>${Q}<div class="op">${q.o.map(o=>`<button class="${'lvf'.includes(q.k)?'zh':q.k==='p'?'py':''}">${esc(o)}</button>`).join('')}</div><div class="row" id="af" role="status" style="margin-top:16px;min-height:48px"></div>`;
   if(aud){$('#ls',el).onclick=()=>say(q.w[0]);if(i)say(q.w[0])}
   $$('.op button',el).forEach((b,j)=>b.onclick=()=>{const good=q.o[j]===q.a;if(good)ok++;else bad.push(q.w);$$('.op button',el).forEach((c,m)=>{c.disabled=true;if(q.o[m]===q.a)c.classList.add('r')});if(!good)b.classList.add('x');
    $('#af',el).innerHTML=`<span style="flex:1"><b>${good?'Đúng.':'Sai.'}</b> <span class="zh">${q.w[0]}</span> <span class="py">${q.w[1]}</span>: ${esc(q.w[2])}</span><button class="pri" id="nq">${i+1<qs.length?'Câu tiếp':'Xem kết quả'}</button>`;$('#nq',el).onclick=()=>{i++;step()};$('#nq',el).focus({preventScroll:true})})};
  const end=()=>{const p=Math.round(ok/qs.length*100),pass=p>=80;
   if(pass){S.done[x.id]=Math.max(S.done[x.id]||0,p);x.w.forEach(w=>{const k=wk(x,w);S.srs[k]??=[1,day()+1,Date.now()]})}
   bad.forEach(w=>S.srs[wk(x,w)]=[1,day(),Date.now()]);save();const nx=L[L.indexOf(x)+1];
   el.innerHTML=`<h3>${pass?'Đạt. Bài này đã xong.':'Chưa đạt. Cần đúng 80%.'}</h3><p style="font-size:42px;font-weight:800;margin-block:8px">${ok}/${qs.length}</p>${bad.length?`<p>Cần xem lại: ${bad.map(w=>`<span class="zh">${w[0]}</span> (${esc(w[2])})`).join(', ')}.</p>`:''}<p style="margin-block:10px 18px">${pass?`${x.w.length} từ của bài đã vào lịch ôn, bắt đầu từ ngày mai.`:'Xem lại từ mới rồi làm lại bài kiểm tra.'}</p><div class="row"><button id="ag">Làm lại</button>${pass&&nx?`<a class="btn pri" href="#${nx.id}">Bài sau</a>`:''}</div>`;$('#ag',el).onclick=start};
  step()};
 el.innerHTML=`<p>10 câu về nghĩa, cách đọc, nghe và điền từ. Đúng từ 80% là xong bài.${S.done[x.id]?` Điểm cao nhất: ${S.done[x.id]}%.`:''}</p><button class="pri" id="go" style="margin-top:16px">Bắt đầu kiểm tra</button>`;$('#go',el).onclick=start;
}
/* ---------- ôn tập ---------- */
function review(){
 const learned=Object.keys(S.srs).filter(card),q0=due();
 const box=[['Mới học',1,1],['Đang nhớ',2,3],['Nhớ chắc',4,5],['Nhớ lâu',6,8]].map(([t,a,b])=>[t,learned.filter(k=>S.srs[k][0]>=a&&S.srs[k][0]<=b).length]);
 app.innerHTML=`<div class="in"><h1>Ôn tập</h1><p style="margin-top:10px">Nhớ thì từ quay lại thưa dần, sau 2, 4, 8, 16, 35, 70 rồi 140 ngày. Quên thì từ quay lại ngay.</p><div id="rv"></div>
 <section><h2>${learned.length} từ trong lịch ôn</h2>${box.map(([t,n])=>`<div style="display:grid;grid-template-columns:90px minmax(0,1fr) 44px;gap:12px;align-items:center;margin-top:8px"><span>${t}</span><div class="bar" style="margin:0;height:18px"><i style="width:${learned.length?n/learned.length*100:0}%"></i></div><b>${n}</b></div>`).join('')}</section></div>`;
 const el=$('#rv');
 const go=(q,free)=>{q=[...q];const tot=q.length;let n=0;const step=()=>{if(!q.length){toast('Đã ôn xong.');return review()}
   const k=q[0],w=card(k);el.innerHTML=`<div class="fc"><p class="mut" style="margin-top:20px">Còn ${q.length} từ</p><div class="f"><div class="zh" lang="zh-CN">${esc(w[0])}</div><div id="bk" hidden><div class="py">${esc(w[1])}</div><div style="font-size:20px;margin-top:6px">${esc(w[2])}</div></div></div><div class="row" id="bt"><button class="pri" id="fl">Xem nghĩa</button></div></div>`;
   $('#fl').onclick=()=>{$('#bk').hidden=false;say(w[0]);$('#bt').innerHTML='<button id="no">Quên</button><button class="pri" id="ye">Nhớ</button>';
    const a=ok=>{q.shift();if(!free||!ok)grade(k,ok);if(!ok)q.splice(Math.min(4,q.length),0,k);n++;step()};$('#no').onclick=()=>a(false);$('#ye').onclick=()=>a(true);$('#ye').focus()};$('#fl').focus({preventScroll:true})};step()};
 if(q0.length)go(shuf(q0));
 else el.innerHTML=`<section class="qz" style="margin-top:24px"><h3>${learned.length?'Hôm nay không còn từ nào đến hạn.':'Chưa có từ nào để ôn.'}</h3><p style="margin-block:10px 16px">${learned.length?'Bạn có thể ôn thêm 20 từ bất kỳ, việc này không làm thay đổi lịch của từ bạn nhớ.':'Học xong một bài, từ của bài đó sẽ vào đây.'}</p>${learned.length?'<button class="pri" id="fr">Ôn thêm 20 từ</button>':`<a class="btn pri" href="#${(next()||L[0]).id}">Vào bài học</a>`}</section>`;
 const fr=$('#fr');if(fr)fr.onclick=()=>go(shuf(learned).slice(0,20),true);
}
/* ---------- phát âm ---------- */
const INI=[['b','爸','như p của tiếng Việt, không bật hơi'],['p','怕','như b trên nhưng bật hơi mạnh'],['m','妈','như m'],['f','飞','như ph'],['d','大','như t, không bật hơi'],['t','他','như th, bật hơi'],['n','你','như n'],['l','来','như l'],['g','个','như c, k, không bật hơi'],['k','看','như g trên nhưng bật hơi mạnh'],['h','好','gần kh, nhẹ hơn'],['j','家','gần ch, lưỡi bẹt, không bật hơi'],['q','七','như j nhưng bật hơi mạnh'],['x','小','gần x, lưỡi bẹt, môi dẹt'],['zh','中','gần tr, cong lưỡi, không bật hơi'],['ch','吃','như zh nhưng bật hơi mạnh'],['sh','是','gần s nặng, cong lưỡi'],['r','人','gần r, cong lưỡi, không rung'],['z','在','đầu lưỡi thẳng sát răng, không bật hơi'],['c','菜','như z nhưng bật hơi mạnh'],['s','三','gần x, đầu lưỡi sát răng']];
const FIN=[['a','他','như a'],['o','我','gần ô, ua'],['e','喝','gần ưa, ơ'],['i','你','như i; sau z c s zh ch sh r đọc gần ư'],['u','五','như u'],['ü','女','như uy, môi tròn giữ nguyên'],['ai','爱','như ai'],['ei','北','như ây'],['ao','好','như ao'],['ou','走','như âu'],['ia','家','như i-a'],['ie','谢','như i-ê'],['iao','小','như i-eo'],['ian','天','như i-en'],['iang','想','như i-ang'],['uai','快','như oai'],['uan','万','như oan'],['uang','黄','như oang'],['iu','六','như i-âu'],['ua','花','như oa'],['uo','国','như ua'],['ui','水','như uây'],['üe','月','như uy-ê'],['er','二','gần ơ, cong lưỡi'],['an','三','như an'],['en','人','như ân'],['in','您','như in'],['un','春','như u-ân'],['ün','云','như uyn'],['ang','忙','như ang'],['eng','冷','như âng'],['ing','名','như inh, ing'],['ong','中','như ung']];
function sound(){
 const T=[['Thanh 1','妈','mā','Cao và bằng, giữ đều.','M8 14H192'],['Thanh 2','麻','má','Đi lên, gần thanh sắc.','M8 50L192 12'],['Thanh 3','马','mǎ','Xuống thấp rồi lên, gần thanh hỏi.','M8 56Q70 104 100 78T192 34'],['Thanh 4','骂','mà','Rơi nhanh, dứt khoát từ cao xuống thấp.','M8 12L192 80']];
 const btn=a=>`<button data-say="${a[1]}"><span class="py">${a[0]}</span><span><span class="zh">${a[1]}</span> ${a[2]}</span></button>`;
 app.innerHTML=`<div class="in"><h1>Phát âm</h1><p style="margin-top:10px">Bấm vào từng ô để nghe. Phần so sánh với tiếng Việt chỉ gần đúng, hãy lấy âm nghe được làm chuẩn.</p>
 <section><h2>Bốn thanh điệu</h2><div class="tones">${T.map(t=>`<button data-say="${t[1]}"><b>${t[0]}</b> <span><span class="zh" style="display:inline">${t[1]}</span> <span class="py" style="display:inline">${t[2]}</span></span><svg viewBox="0 0 200 96" preserveAspectRatio="none" aria-hidden="true"><path d="${t[4]}"/></svg><span>${t[3]}</span></button>`).join('')}</div><p style="margin-top:14px">Ngoài ra có thanh nhẹ: đọc ngắn, nhẹ, không viết dấu, như <span class="zh">吗</span> <span class="py">ma</span>.</p></section>
 <section><h2>21 phụ âm đầu</h2><div class="snd">${INI.map(btn).join('')}</div></section>
 <section><h2>Các vần thường gặp</h2><div class="snd">${FIN.map(btn).join('')}</div></section>
 <section><h2>Quy tắc biến thanh</h2><div class="gr">
 <div><h3>Hai thanh 3 liền nhau</h3><p>Chữ đầu đọc thành thanh 2.</p><div class="s">${sp('你好')}<span><span class="zh">你好</span> viết <span class="py">nǐ hǎo</span>, đọc <span class="py">ní hǎo</span></span></div></div>
 <div><h3>Chữ <span class="zh">不</span></h3><p>Đứng trước thanh 4 đọc thành <span class="py">bú</span>.</p><div class="s">${sp('不是')}<span><span class="zh">不是</span> viết <span class="py">bù shì</span>, đọc <span class="py">bú shì</span></span></div></div>
 <div><h3>Chữ <span class="zh">一</span></h3><p>Trước thanh 4 đọc <span class="py">yí</span>. Trước thanh 1, 2, 3 đọc <span class="py">yì</span>. Đứng một mình, cuối từ hoặc là số thứ tự đọc <span class="py">yī</span>.</p><div class="s">${sp('一样')}<span><span class="zh">一样</span> đọc <span class="py">yí yàng</span></span></div><div class="s">${sp('一杯')}<span><span class="zh">一杯</span> đọc <span class="py">yì bēi</span></span></div></div>
 <div><h3>Cách ghi trong khoá này</h3><p>Pinyin của <span class="zh">不</span>, <span class="zh">一</span> và thanh 3 luôn ghi thanh gốc. Khi đọc, bạn tự áp dụng ba quy tắc trên.</p></div></div></section>
 <section><h2>Thứ tự viết nét</h2><table><tbody>${[['Ngang trước, sổ sau','十'],['Phẩy trước, mác sau','人'],['Trên trước, dưới sau','三'],['Trái trước, phải sau','你'],['Ngoài trước, trong sau','月'],['Vào trước, đóng cửa sau','国'],['Giữa trước, hai bên sau','小']].map(r=>`<tr><th>${r[0]}</th><td class="zh" style="font-size:24px">${r[1]}</td></tr>`).join('')}</tbody></table></section>
 <section><a class="btn pri" href="#hsk1-1">Vào bài 1</a></section></div>`;
}
/* ---------- tra từ, từ của tôi ---------- */
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[\s'’]/g,'');
function dict(){
 app.innerHTML=`<div class="in"><h1>Tra từ</h1><p style="margin:10px 0 14px">Tìm theo chữ Hán, pinyin hoặc nghĩa tiếng Việt, có dấu hoặc không dấu.</p><label for="fq">Từ cần tìm</label><input id="fq" type="search" autocomplete="off"><div id="fr" style="margin-top:14px"></div>
 <section><h2>Từ của tôi</h2><p>Thêm từ gặp khi đọc, nghe hoặc làm việc. Từ sẽ vào lịch ôn ngay hôm nay.</p><form class="form" id="fm"><label>Chữ Hán<input id="mz" required maxlength="60" lang="zh-CN"></label><label>Pinyin<input id="mp" maxlength="120"></label><label>Nghĩa<input id="mv" required maxlength="200"></label><button class="pri" style="align-self:end">Thêm từ</button></form>
 <details><summary style="cursor:pointer;padding-block:10px">Thêm nhiều từ một lần</summary><label for="mb">Mỗi dòng một từ: chữ Hán = nghĩa, hoặc chữ Hán = pinyin = nghĩa</label><textarea id="mb" rows="5" lang="zh-CN"></textarea><button id="ba" style="margin-top:10px">Thêm tất cả</button></details><div id="ml"></div></section></div>`;
 const all=L.flatMap(x=>x.w.map(w=>({w,x})));
 const find=()=>{const q=$('#fq').value.trim(),p=plain(q);const r=q?all.filter(({w})=>w[0].includes(q)||(p&&(plain(w[1]).startsWith(p)||plain(w[2]).includes(p)))).sort((a,b)=>a.w[0].length-b.w[0].length):all.slice(0,6);
  $('#fr').innerHTML=(q?`<p class="mut">${r.length?`Tìm thấy ${r.length} từ${r.length>60?', hiện 60 từ đầu':''}.`:'Không có từ này trong khoá. Bạn có thể thêm vào Từ của tôi ở dưới.'}</p>`:'')+`<div class="wd">${r.slice(0,60).map(({w,x})=>`<div class="w">${sp(w[0])}<div><div class="zh" lang="zh-CN">${w[0]}</div><div class="py">${w[1]}</div></div><div class="m">${esc(w[2])}<br><a href="#${x.id}" style="font-size:14px;color:var(--rt)">${LV[x.lv-1].n}, bài ${x.n}</a></div></div>`).join('')}</div>`};
 $('#fq').oninput=find;find();
 const add=(z,p,v)=>{const k='my|'+z.replace(/\|/g,'');S.my[k]={z,p,v,t:Date.now()};S.srs[k]=[S.srs[k]?.[0]||1,day(),Date.now()]};
 const mine=()=>{const a=Object.entries(S.my).filter(e=>!e[1].x).sort((a,b)=>b[1].t-a[1].t);$('#ml').innerHTML=a.length?`<p class="mut" style="margin-top:16px">${a.length} từ</p><div class="wd">${a.map(([k,m])=>`<div class="w">${sp(m.z)}<div><div class="zh" lang="zh-CN">${esc(m.z)}</div><div class="py">${esc(m.p)}</div></div><div class="m">${esc(m.v)}<br><button data-del="${esc(k)}" style="font-size:14px">Xoá</button></div></div>`).join('')}</div>`:'<p class="mut" style="margin-top:16px">Chưa có từ nào.</p>'};mine();
 $('#fm').onsubmit=e=>{e.preventDefault();const z=$('#mz').value.trim(),v=$('#mv').value.trim();if(!z||!v)return;add(z,$('#mp').value.trim(),v);save();e.target.reset();mine();$('#mz').focus()};
 $('#ba').onclick=()=>{let n=0;const left=[];for(const l of $('#mb').value.split('\n')){if(!l.trim())continue;const a=l.split(/[=\t]/).map(s=>s.trim()).filter(Boolean);if(a.length<2){left.push(l);continue}add(a[0],a.length>2?a[1]:'',a.length>2?a.slice(2).join(' = '):a[1]);n++}if(n)save();$('#mb').value=left.join('\n');mine();toast(`Đã thêm ${n} từ.${left.length?` ${left.length} dòng chưa đúng mẫu.`:''}`)};
 $('#ml').onclick=e=>{const k=e.target.dataset.del;if(k){S.my[k]={...S.my[k],x:1,t:Date.now()};save();mine()}};
}
/* ---------- điều hướng ---------- */
let was=null;
function route(){const h=location.hash.slice(1)||'lo-trinh';syn?.cancel();
 $$('nav a').forEach(a=>{const o=a.hash==='#'+h||(!!BY[h]&&a.hash==='#lo-trinh');a.classList.toggle('on',o);o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 BY[h]?lesson(BY[h]):h==='phat-am'?sound():h==='on-tap'?review():h==='tra-tu'?dict():home();
 if(was!==h){if(was!==null)scrollTo(0,0);was=h}badge()}
addEventListener('hashchange',()=>L.length&&route());
fetch('data/bai-hoc.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{L=d;BY=Object.fromEntries(d.map(x=>[x.id,x]));route();cloud()}).catch(e=>{console.error(e);app.innerHTML='<div class="in"><h1>Không tải được bài học</h1><p style="margin-top:12px">Hãy tải lại trang.</p></div>'});
}
