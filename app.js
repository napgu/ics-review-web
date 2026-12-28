'use strict';
const $=s=>document.querySelector(s), main=$('#app'), root=document.documentElement;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groupIco=['cpu','binary','code','bolt','layers','nodes'];
const navs=[['home','知识点','map'],['bank','练习题库','edit'],['wrong','错题本','error'],['materials','复习资料','folder']];
const dbKey='ustc-ics-review.v1';
let db={stars:[],learned:[],answers:{},last:'',theme:'light'},session=null,localOK=true;
try{Object.assign(db,JSON.parse(localStorage.getItem(dbKey)||'{}'));session=JSON.parse(sessionStorage.getItem(dbKey)||'null')}catch{localOK=false}
function save(){try{localStorage.setItem(dbKey,JSON.stringify(db))}catch{localOK=false}}
function saveSession(){try{sessionStorage.setItem(dbKey,JSON.stringify(session))}catch{}}
let timer;
function notify(s){const o=$('#toast');o.textContent=s;o.className='on';clearTimeout(timer);timer=setTimeout(()=>o.className='',2300)}
function caseCards(only){
 return '<div class="casecards">'+cases.map((c,j)=>only&&!c.qs.some(q=>q.tid===only)?'':'<button class="casecard panel" data-case="'+j+'">'+tile(c.ic,j)+'<span><small>综合题组 · 4 小题</small><b>'+c.title+'</b></span></button>').join('')+'</div>'
}
function caseBlock(q){
 let c=cases[q.caseId];if(!c)return '';
 return '<details class="caseblock" open><summary>'+c.title+' · 第 '+q.part+' 小题</summary><p>'+c.intro+'</p>'+(c.table?table(c.table):'<pre>'+esc(c.code)+'</pre>')+'</details>'
}
const fresh=()=>({group:'',rank:'',diff:'',status:'',search:'',kind:''});
const filters={home:fresh(),bank:fresh(),wrong:fresh(),saved:fresh()};
let page='home',id='',savedMode='topics',yBefore={},from='home';
const mastered=t=>db.learned.includes(t.id);
const failed=q=>db.answers[q.id]?.correct===false;
const badges=t=>'<span class="badge '+t.rank+'">'+t.rank+' '+ranks[t.rank]+'</span><span class="diff d'+t.diff+'"><span aria-hidden="true" class="bars">'+[1,2,3].map(i=>'<i class="'+(i<=t.diff?'lit':'')+'"></i>').join('')+'</span>'+levels[t.diff]+'</span>';
const tile=(name,c=0)=>'<span class="tile c'+c+'">'+ico(name,23)+'</span>';
function star(k){
 const has=db.stars.includes(k),label=(has?'取消收藏':'收藏')+(T[k]?.title||'本题');
 return '<button type="button" data-star="'+k+'" class="star '+(has?'on':'')+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+has+'">'+ico('bookmark',20,has)+'</button>'
}
function toggleStar(k){
 const has=db.stars.includes(k);
 db.stars=has?db.stars.filter(x=>x!==k):[...db.stars,k];save();
 document.querySelectorAll('[data-star="'+k+'"]').forEach(b=>b.outerHTML=star(k));notify(has?'已取消收藏':'已加入我的收藏');
 if(page==='saved')library();
}
function header(){
 root.dataset.theme=db.theme;
 const active=page==='quiz'?(session?.origin?.startsWith('read/')?'home':session?.origin):page==='read'?'home':page;
 $('#top').innerHTML='<div class="wrap head"><a class="brand" href="#home">'+logo+'ICS 复习站</a><nav aria-label="主导航">'+navs.map(([k,title,ic])=>'<a '+(active===k?'class="active" aria-current="page"':'')+' href="#'+k+'">'+ico(ic,19)+title+'</a>').join('')+'</nav><div class="topacts"><a class="row '+(active==='saved'?'active':'')+'" href="#saved" aria-label="我的收藏">'+ico('bookmark',20)+'<span>我的收藏</span></a><div class="divider"></div><button class="iconbtn" id="theme" title="切换明暗模式" aria-label="切换明暗模式">'+ico(db.theme==='light'?'moon':'sun',21)+'</button></div></div>'
}
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
function hero(){
 let learned=db.learned.length,action=learned>=24?'回顾知识点':db.last?'继续学习':'开始学习';
 return '<section class="hero">'+chipArt()+'<div class="eyebrow">USTC &nbsp;·&nbsp; 期末复习</div><h1>计算机系统概论 H</h1><div class="heroMeta">'+[['layers','6 个模块'],['map','24 个知识点'],['pen','84 道习题']].map(([i,t])=>'<span class="row">'+ico(i,17)+t+'</span>').join('<i></i>')+'</div><div class="actions"><button class="btn primary" data-act="learn">'+ico('map',18)+action+'</button><button class="btn" data-act="mix">'+ico('shuffle',18)+'随机练习</button></div></section>'
}
function progress(){
 const n=db.learned.length,r=Math.round(n/24*100),ans=Object.values(db.answers),good=ans.filter(a=>a.correct).length;
 return '<div class="panel progress"><div class="between"><h3>学习进度</h3><b>'+r+'%</b></div><div class="track"><i style="width:'+r+'%"></i></div><div class="sm muted">已掌握 '+n+' / 24 个知识点</div><div class="sm muted">已答对 '+good+' / 84 道习题</div><button class="link help" data-act="guide">'+ico('info',16)+'分级与进度说明</button>'+(localOK?'':'<p class="sm">此环境未启用存储，进度仅本次有效。</p>')+'</div>'
}
function isTopic(){return page==='home'||(page==='saved'&&savedMode==='topics')}
function pool(){
 if(page==='wrong')return allQs.filter(failed).sort((a,b)=>db.answers[b.id].at-db.answers[a.id].at);
 let a=isTopic()?topics:allQs;
 return page==='saved'?a.filter(x=>db.stars.includes(x.id)):a;
}
function results(){
 const f=filters[page],s=f.search.toLowerCase().trim().split(/\s+/);
 return pool().filter(x=>{
 if(f.group!==''&&x.group!==+f.group||f.rank&&x.rank!==f.rank||f.diff&&x.diff!==+f.diff||f.kind&&f.kind!==x.type)return false;
 if(f.status){
 let a=db.answers[x.id];
 if(f.status==='new'&&(x.qs?mastered(x):a)||f.status==='done'&&!(x.qs?mastered(x):a?.correct)||f.status==='wrong'&&!failed(x))return false;
 }
 const hay=[groups[x.group],x.title,x.desc,x.prompt,...(x.choices||[]),cases[x.caseId]?.title,cases[x.caseId]?.intro,cases[x.caseId]?.code,x.p1,x.p2,x.ref,x.example,x.table?.flat().join(' '),x.tip,T[x.tid]?.title].filter(Boolean).join(' ').toLowerCase();
 return s.every(w=>hay.includes(w))
 })
}
function side(){
 let a=pool(),f=filters[page];
 return '<aside><div class="panel side"><h3>模块导航</h3><div class="side-list">'+[isTopic()?'全部知识点':'全部习题',...groups].map((s,i)=>{
 let v=i?String(i-1):'';
 return '<button data-group="'+v+'" class="'+(f.group===v?'active':'')+'" aria-pressed="'+(f.group===v)+'">'+ico(i?groupIco[i-1]:'grid',18)+'<span>'+s+'</span><span>'+(i?a.filter(t=>t.group===i-1).length:a.length)+'</span></button>'
 }).join('')+'</div></div>'+progress()+'</aside>'
}
function select(key,label,values){
 const v=filters[page][key];
 return '<label class="sel '+(v!==''?'changed':'')+'"><select aria-label="'+label+'" data-filter="'+key+'"><option value="">'+label+'</option>'+Object.entries(values).map(([k,t])=>'<option value="'+k+'" '+(v===k?'selected':'')+'>'+t+'</option>').join('')+'</select>'+ico('down',16)+'</label>'
}
function toolbar(){
 return '<div class="tools"><div class="search">'+ico('search',19)+'<input id="search" type="search" autocomplete="off" aria-label="搜索" placeholder="'+(isTopic()?'搜索知识点、指令、关键词…':'搜索题目、指令、知识点…')+'" value="'+esc(filters[page].search)+'"><kbd>/</kbd></div>'+
 select('rank','全部重要性',{S:'S 核心',A:'A 重点',B:'B 基础'})+select('diff','全部难度',{1:'基础',2:'进阶',3:'挑战'})+(page==='wrong'?select('kind','全部题型',{'单选题':'单选题','多选题':'多选题','填空题':'填空题'}):select('status','全部状态',isTopic()?{new:'未掌握',done:'已掌握'}:{new:'未作答',done:'已答对',wrong:'待订正'}))+'</div>'
}
function topicCard(t){
 let count=t.qs.filter(q=>db.answers[q.id]?.correct).length;
 return '<article class="panel topic"><div class="topicHeading">'+tile(t.icon,topics.indexOf(t)%6)+'<h3><a class="stretch" href="#read/'+t.id+'">'+t.title+'</a></h3></div><p class="desc">'+t.desc+'</p><div class="cardfoot">'+badges(t)+'<span class="row count '+(mastered(t)?'done':'')+'">'+(mastered(t)?ico('check',16)+'已掌握':ico('pen',16)+(count?count+' / 3 已答对':'3 道习题'))+'</span></div>'+star(t.id)+'</article>'
}
function qcard(q){
 let a=db.answers[q.id];
 return '<article class="panel qrow"><div class="rowwrap">'+badges(q)+'<span class="sm muted">'+q.type+'</span><span class="mini">'+(cases[q.caseId]?cases[q.caseId].title+' · 第 '+q.part+' 小题':T[q.tid].title)+'</span></div><h3><button class="stretch" data-q="'+q.id+'">'+q.prompt.split('~')[0]+'</button></h3><span class="sm '+(!a?'muted':a.correct?'done':'bad')+'">'+(!a?'未作答':a.correct?'已答对':'待订正 · 错过 '+a.misses+' 次')+'</span>'+star(q.id)+'</article>'
}
function empty(title,detail,cta,act,ic){
 return '<div class="panel empty">'+tile(ic||'map')+'<h3>'+title+'</h3><p>'+detail+'</p><button class="btn primary" data-act="'+act+'">'+cta+'</button></div>'
}
function resultArea(){
 let a=results(),h=isTopic(),isFiltered=Object.values(filters[page]).some(Boolean),bar=isFiltered||!h;
 let info=bar?'<div class="resultbar between"><div class="rowwrap"><span class="sm muted">共 '+a.length+(h?' 个知识点':' 道习题')+'</span>'+(isFiltered?'<button class="link" data-act="clear">清空筛选</button>':'')+'</div><div class="actions">'+(!h&&page!=='wrong'?select('kind','全部题型',{'单选题':'单选题','多选题':'多选题','填空题':'填空题'}):'')+(a.length?'<button data-act="filtered" class="btn small primary">'+(h?'配套练习':page==='wrong'?'重做错题':'开始练习')+'</button>':'')+'</div></div>':'';
 let body=(!pool().length&&page==='wrong')?empty('暂无待订正的题','答错的题会留在这里，重新答对后自动移出。','去练习','bank','check'):(!pool().length&&page==='saved')?empty('暂无收藏的'+(h?'知识点':'习题'),'点击卡片右上角的书签，即可在这里回顾。',h?'浏览知识点':'浏览习题',h?'home':'bank','bookmark'):!a.length?empty('没有匹配的内容','试试其他关键词，或清空当前筛选。','清空筛选','clear','search'):a.map(h?topicCard:qcard).join('');
 $('#results').innerHTML=info+'<div class="'+(h?'grid':'qgrid')+'">'+body+'</div>';
}
function library(){
 const n=pool().length;
 let top=page==='home'?hero():page==='bank'?'<div class="pagehead between"><div><h1>练习题库</h1><p>72 道知识点练习与 3 组综合题，共 84 题。随机练习从当前范围抽取至多 10 题。</p></div><div class="actions">'+(session&&!session.ended?'<button class="btn" data-act="resume">继续上次练习</button>':'')+'<button class="btn primary" data-act="mix">'+ico('shuffle',18)+'随机练习</button></div></div>':page==='wrong'?'<div class="pagehead"><h1>错题本</h1><p>还有 '+n+' 道待订正。重新答对后自动移出，收藏的题会继续保留。</p></div>':'<div class="pagehead between"><h1>我的收藏</h1><div class="tabs">'+['topics','exercises'].map((k,i)=>'<button data-mode="'+k+'" class="'+(savedMode===k?'selected':'')+'">'+(i?'习题':'知识点')+' '+(i?allQs:topics).filter(t=>db.stars.includes(t.id)).length+'</button>').join('')+'</div></div>';
 main.innerHTML=top+(page==='bank'?caseCards():'')+'<div class="layout">'+side()+'<section class="content">'+toolbar()+'<div id="results"></div></section></div>';resultArea()
}
const prose=t=>{const [s,...code]=t.split('~');return '<p>'+esc(s)+'</p>'+(code.length?'<pre>'+esc(code.join('\n'))+'</pre>':'')};
function table(rows){return '<div class="table"><table>'+rows.map((r,i)=>'<tr>'+r.map(c=>i?'<td>'+esc(c)+'</td>':'<th>'+esc(c)+'</th>').join('')+'</tr>').join('')+'</table></div>'}
const bread=(url,text,s)=>'<div class="crumb"><a href="#'+url+'">'+text+'</a>'+ico('right',16)+esc(s)+'</div>';
function reading(){
 const t=T[id];db.last=id;save();
 let i=topics.indexOf(t),others=topics.filter(k=>k.group===t.group);
 const lab=labFor(id),isDone=mastered(t);
 main.innerHTML=bread(from,from==='saved'?'我的收藏':'知识点',groups[t.group])+
 '<div class="readgrid"><article class="panel lesson"><div class="rowwrap">'+badges(t)+'<span class="sm muted">'+t.ref+'</span>'+star(id)+'</div><h1>'+t.title+'</h1><p class="intro">'+t.desc+'</p><h2>原理与方法</h2>'+prose(t.p1)+prose(t.p2)+table(t.table)+'<div class="example"><h3>'+ico('pen',18)+'例题推演</h3>'+prose(t.example)+'</div><div class="tip">'+ico('info',19)+'<div><strong>易错点</strong>'+prose(t.tip)+'</div></div>'+lab+
 '<div id="tasklist"><h2>配套练习</h2><div class="qgrid">'+t.qs.map(qcard).join('')+'</div>'+caseCards(id)+'</div><div class="between footnav">'+(i?'<a class="link" href="#read/'+topics[i-1].id+'">上一节 · '+topics[i-1].title+'</a>':'<a class="link" href="#home">知识点目录</a>')+(i<23?'<a class="link" href="#read/'+topics[i+1].id+'">下一节 · '+topics[i+1].title+'</a>':'<a class="link" href="#home">返回目录</a>')+'</div></article>'+
 '<aside><div class="panel lessonbar"><button class="btn primary" data-act="trio">'+ico('edit',18)+'开始配套练习</button><button class="btn '+(isDone?'done':'')+'" data-act="master">'+ico('check',17)+(isDone?'已掌握 · 点击撤销':'标为已掌握')+'</button><a class="link row" href="reference.pdf#page='+t.page+'" target="_blank" rel="noopener">'+ico('doc',16)+'查看速查册第 '+t.page+' 页</a></div><div class="panel side"><h3>'+groups[t.group]+'</h3><div class="side-list">'+others.map(a=>'<button data-read="'+a.id+'" class="'+(a===t?'active':'')+'">'+ico(mastered(a)?'check':a.icon,17)+a.title+'</button>').join('')+'</div></div></aside></div>';
 mountLab(id);
}

function start(arr,origin=page){
 if(!arr.length){notify('当前筛选范围内没有可练习的题');return}
 session={keys:arr.map(q=>q.id),i:0,data:{},origin:origin==='read'?'read/'+id:origin,ended:false};saveSession();go('quiz')
}
const rand=a=>{let b=a.slice();for(let i=b.length-1;i>0;--i){const k=Math.floor(Math.random()*(i+1));[b[i],b[k]]=[b[k],b[i]]}return b};
const letter=i=>'ABCD'[i],curQ=()=>Q[session.keys[session.i]];
function check(q,v){
 if(q.choices.length)return v===q.key;
 let answer=v.trim().normalize('NFKC').replace(/−/g,'-');
 if(q.key[0]==='x')return /^(?:0?x)?[\da-f]{1,4}$/i.test(answer)&&parseInt(answer.replace(/^0?x/i,''),16)===parseInt(q.key.slice(1),16);
 return /^[+-]?\d+$/.test(answer)&&Number(answer)===Number(q.key)
}
function quiz(){
 const s=session, q=curQ(), {i,keys,data}=s,n=keys.length,t=T[q.tid];
 if(s.ended)return summary();
 const result=data[q.id]||{v:''},value=result.v,done=result.done,ok=result.ok;
 const rn=s.origin,back=rn.startsWith('read/')?'返回知识点':rn==='wrong'?'错题本':rn==='saved'?'我的收藏':rn==='home'?'知识点':rn==='materials'?'复习资料':'练习题库';
 const doneCount=Object.values(data).filter(a=>a.done).length,hex=q.key.startsWith('x');
 const opts=q.choices.length?'<div class="options">'+q.choices.map((c,j)=>{
 const k=letter(j),has=value.includes(k),right=q.key.includes(k);
 return '<button type="button" data-option="'+k+'" class="option '+(has?'picked ':'')+(done?(right?'correct':has?'incorrect':''):'')+'" aria-pressed="'+has+'" '+(done?'disabled':'')+'><b>'+k+'</b><span>'+esc(c)+'</span>'+(done&&right?ico('check',20):done&&has?ico('x',20):'')+'</button>'}).join('')+'</div>':
 '<label class="fill"><span>'+(hex?'填写十六进制值，可省略 x 前缀':'填写十进制整数')+'</span><input class="num" id="answer" autocomplete="off" placeholder="'+(hex?'例如 x3000':'输入答案')+'" value="'+esc(value)+'" maxlength="28" '+(done?'readonly':'')+'></label>';
 const feedback=done?'<div role="status" class="feedback '+(ok?'ok':'no')+'"><h3>'+ico(ok?'check':'x',19)+(ok?'回答正确':'回答有误')+'</h3><div class="rowwrap"><span>正确答案 <b>'+q.key+'</b></span>'+(!ok?'<span>你的答案 <b>'+esc(value)+'</b></span>':'')+'</div><p>'+esc(q.explain)+'</p></div>':'';
 main.innerHTML='<div class="quizwrap">'+bread(rn,back,t.title)+'<div class="quizgrid"><section class="panel quiz"><div class="between"><div class="rowwrap">'+badges(q)+'<span class="sm muted">'+q.type+'</span></div>'+star(q.id)+'</div>'+caseBlock(q)+'<div class="question"><small>第 '+(i+1)+' / '+n+' 题</small>'+prose(q.prompt)+'</div>'+opts+feedback+
 '<div class="between quizfoot"><button class="btn" data-act="prev" '+(i?'':'disabled')+'>上一题</button><div class="actions">'+(done?'<button class="link" data-act="redo">再做一次</button><button class="btn primary" data-act="next">'+(doneCount===n&&i===n-1?'查看结果':i===n-1?'下一道未答题':'下一题')+'</button>':'<button class="link" data-act="skip" '+(n===1?'disabled':'')+'>跳过</button><button class="btn primary" id="submit" data-act="submit" '+(value.trim()?'':'disabled')+'>提交答案</button>')+'</div></div></section><aside><section class="panel quizside"><div class="between"><h3>答题卡</h3><small>已答 '+doneCount+' / '+n+'</small></div><div class="track"><i style="width:'+100*doneCount/n+'%"></i></div><div class="nums">'+keys.map((k,j)=>'<button aria-label="第 '+(j+1)+' 题" data-jump="'+j+'" class="'+(i===j?'current ':'')+(data[k]?.done?data[k].ok?'right':'miss':'')+'">'+(j+1)+'</button>').join('')+'</div><button class="btn" data-act="end">'+(doneCount===n?'查看结果':'结束本轮')+'</button></section><section class="panel related"><small>关联知识点</small><h3>'+t.title+'</h3><button class="link" data-act="review">'+ico('map',16)+'查看讲解</button></section></aside></div></div>'
}
function summary(){
 const s=session,a=s.keys.filter(k=>s.data[k]?.done),w=a.filter(k=>!s.data[k].ok),todo=s.keys.filter(k=>!s.data[k]?.done),n=a.length-w.length;
 main.innerHTML='<div class="summary panel"><div class="eyebrow">本轮练习</div><h1>已答对 '+n+' / '+s.keys.length+' 题</h1><p>答错 '+w.length+' 题，未作答 '+todo.length+' 题。'+(w.length?'错题已加入错题本。':'')+'</p><div class="actions">'+(todo.length?'<button class="btn primary" data-act="unfinished">继续未答题</button>':'')+(w.length?'<button class="btn primary" data-act="retry">重练本轮错题</button>':'')+'<button class="btn" data-act="again">重练本组</button><a class="btn" href="#'+s.origin+'">返回</a></div><h2>逐题回顾</h2>'+s.keys.map((k,i)=>'<button class="recap between" data-jump="'+i+'"><span>'+(i+1)+'. '+Q[k].prompt.split('~')[0]+'</span><b class="'+(!s.data[k]?.done?'muted':s.data[k].ok?'done':'bad')+'">'+(!s.data[k]?.done?'未答':s.data[k].ok?'正确':'错误')+'</b></button>').join('')+'</div>'
}
function gotoQ(i){session.i=i;session.ended=false;saveSession();quiz();window.scrollTo(0,0)}
function submit(){
 const q=curQ(),d=session.data[q.id];
 if(!d?.v.trim()||d.done)return;
 if(!q.choices.length){
 const ans=d.v.trim().normalize('NFKC').replace(/−/g,'-');
 if(q.key[0]==='x'?!/^(?:0?x)?[0-9a-f]{1,4}$/i.test(ans):!(/^[+-]?[0-9]+$/).test(ans)){notify(q.key[0]==='x'?'请填写 1 到 4 位十六进制数':'请填写十进制整数');return}
 }
 d.done=true;d.ok=check(q,d.v);
 const last=db.answers[q.id];
 db.answers[q.id]={correct:d.ok,at:Date.now(),misses:(last?.misses||0)+(d.ok?0:1),tries:(last?.tries||0)+1};
 save();saveSession();quiz();
 $('.feedback').scrollIntoView({block:'nearest'})
}
function modal(title,content){
 const d=$('#dialog');d.innerHTML='<div class="between"><h2>'+esc(title)+'</h2><button aria-label="关闭" data-act="close" class="iconbtn">'+ico('x')+'</button></div>'+content;d.showModal()
}
function studyGuide(){
 modal('分级与进度说明','<p>重要性表示考前的建议复习顺序，依据 2023–2025 秋考后反馈与上一届复习课件。不是官方分值或命题概率。</p>'+table([['重要性','建议'],['S 核心','优先独立完成，能反向推导'],['A 重点','熟悉常见变式与边界条件'],['B 基础','快速查漏，确保概念准确']])+ '<p>难度由所需的推理步骤单独评定。基础题练一条规则，进阶题需要两三步推导，挑战题综合多个条件或处理特殊情形。</p><p>完成讲解后可自行标记掌握。习题以最近一次提交为准，错题答对后移出。进度与收藏仅存于当前浏览器。</p><a class="link" href="#materials" data-act="close">查看资料与分级依据</a>')
}
function resources(){
 const section=(h,arr)=>'<section class="resource"><h2>'+h+'</h2><div class="grid">'+arr.map(([key,title,data,type='PDF',answer])=>'<div class="panel resourceitem">'+tile(type==='PDF'?'doc':type==='PPTX'?'layers':'folder',type==='PDF'?0:1)+'<div><h3>'+title+'</h3><p class="sm muted">'+data+'</p><div class="actions"><a class="link" href="'+(sources[key]||key)+'" rel="noopener" target="_blank">'+(type==='网站'?'打开网站':'打开 '+type)+'</a>'+(answer?'<a class="link" href="'+sources[answer]+'" target="_blank" rel="noopener">参考答案</a>':'')+(key==='guide.pdf'||key==='reference.pdf'?'<a class="link" download="'+(key==='guide.pdf'?'中科大ICS-H-真题索引与期末复习指南.pdf':'LC3-开卷速查与教材图表.pdf')+'" href="'+key+'">下载</a>':'')+'</div></div></div>').join('')+'</div></section>';
 main.innerHTML='<div class="pagehead"><h1>复习资料</h1><p>上一届 H 班与普通班的复习框架一致。今年是否同卷、考试范围和可携带的材料，请以课程通知为准。</p></div>'+
 section('开卷速查与整理',[['reference.pdf','LC-3 开卷速查与教材图表','16 页 · 前 6 页公式速查，后 10 页为第三版教材图表。'],['guide.pdf','中科大 ICS-H 真题索引与期末复习指南','6 页 · 历年反馈、题号推荐、两道例题和 30 分钟自测。']])+
 '<section class="panel materialsNote"><h3>按考试题型选练习</h3><p class="sm muted">依据 2025 秋两份期末讲义。站内 84 题均为原创训练，尚未找到可核验的近年科大完整期末卷。</p><div class="rowwrap">'+['A　不定项选择','B　知识问答','C　LC-3 架构','D　数据结构','E　综合程序'].map((s,i)=>'<button data-path="'+i+'" class="btn small">'+s+'</button>').join('')+'</div><div class="sm muted">A 练多选，B 练概念辨析，C 至 E 练对应模块。另可用复习指南第 5 页练习书面作答。</div></section>'+
 section('校内课件与作业',[['course','2026 秋 · 课程官网','课件与配套材料。','网站'],['exam','2026 秋 · 考试通知','查看本学期最新安排。','网站'],['zh','2025 秋 · 张毅期末复习讲义','64 页 · 推荐第 32–60 页。第 24、44 页勘误见速查册和指南。'],['gao','2025 秋 · 高浚潇期末考试复习概要','13 页 · 参考上一届普通班的题型与范围。','PPTX'],['26HW3.pdf','2026 秋 · HW3','练 T2、3、7–9，留意题目指定的访存模型。'],['hw5.pdf','2025 秋 H · HW5','T6 由总线反推指令，详解见本页指南第 4 页。'],['hw6.pdf','2025 秋 H · HW6','T7 循环计时，另做 T2、5、6 练栈与返回。'],['hw7.pdf','2025 秋 H · HW7','T1–4 练 C 转汇编、表达式、运行栈和数组。']])+
 section('中科大期中题 · 补基础',[['m25','2025 秋 · 期中回忆版','学生回忆，部分数据缺失。第 8–10 页练程序分析。'],['m23','2023 秋 · 期中试卷','封面日期为 2023-11-19，重点看 C、D 部分。'],['m21','2021 秋 · 期中批注版','练十六进制和程序阅读，旧版细节需复核。'],['习题课2.pdf','2024 · 习题课 2','栈、键盘、字符串、C 语言。']])+
 section('Patt · UT Austin EE 306 外校期末卷',[['p25','2025 Final','第 3、4、6、7 题 · 数据通路、数组、中断和新指令。','PDF','p25s'],['p23','2023 Final','优先做第 6 题，再做第 7、9 题。','PDF','p23s'],['p21','2021 Final','第 6、8、9 题 · 控制存储器、乘法与周期快照。','PDF','p21s'],['ee','历年试题档案','外校命题范围与科大有差异，适合专项训练。','网站']])+
 '<section class="resource"><h2>考后反馈与分级依据</h2><p class="muted sm">考生回忆仅用于判断复习顺序。部分评课社区内容需登录。</p><div class="rowwrap">'+[['H25','2025 秋 H 班'],['A25','2025 秋陈俊仕班'],['A24','2024 秋张辉班'],['H23','2023 秋 H 班'],['A23','2023 秋苗付友班']].map(([k,n])=>'<a class="btn small" target="_blank" rel="noopener" href="'+sources[k]+'">'+n+'</a>').join('')+'</div></section>'
}
function render(){
 $('#dialog').close();
 const old=page,[p,k]=location.hash.slice(1).split('/');
 if(filters[old]&&p!==old)yBefore[old]=scrollY;
 page=p||'home';id=k||'';
 if(page==='read'&&old!=='read'&&old!=='quiz')from=old==='saved'?'saved':'home';
 if(!['home','bank','wrong','saved','materials','read','quiz'].includes(page)||page==='read'&&!Object.hasOwn(T,id)||page==='quiz'&&(!session||!curQ()))page='home';
 header();
 if(page==='read')reading();else if(page==='quiz')quiz();else if(page==='materials')resources();else library();
 document.title=((page==='read'&&T[id]?.title)||navs.find(n=>n[0]===page)?.[1]||(page==='quiz'?'练习':'我的收藏'))+' · ICS 复习站';
 scrollTo(0,['quiz','read'].includes(old)&&filters[page]?yBefore[page]||0:0)
}
function act(a){
 switch(a){
 case 'home':case 'bank':go(a);break;
 case 'close':$('#dialog').close();break;
 case 'guide':studyGuide();break;
 case 'clear':filters[page]=fresh();library();break;
 case 'learn':go('read/'+(db.last&&!db.learned.includes(db.last)?db.last:topics.find(x=>!mastered(x))?.id||topics[0].id));break;
 case 'mix':start(rand(page==='home'?allQs:results()).slice(0,10));break;
 case 'trio':start(T[id].qs);break;
 case 'master':db.learned=db.learned.includes(id)?db.learned.filter(x=>x!==id):[...db.learned,id];save();const masterBtn=document.querySelector('[data-act=master]');masterBtn.classList.toggle('done',db.learned.includes(id));masterBtn.innerHTML=ico('check',17)+(db.learned.includes(id)?'已掌握 · 点击撤销':'标为已掌握');document.querySelector('[data-read="'+id+'"]').innerHTML=ico(db.learned.includes(id)?'check':T[id].icon,17)+T[id].title;notify(db.learned.includes(id)?'已标记为掌握':'已撤销掌握标记');break;
 case 'filtered':start(results().flatMap(x=>x.qs||x));break;
 case 'resume':go('quiz');break;
 case 'submit':submit();break;
 case 'prev':gotoQ(session.i-1);break;
 case 'next':case 'skip':{
 let s=session,i=s.i+1;
 if(i===s.keys.length)i=s.keys.findIndex((k,j)=>!s.data[k]?.done&&j!==s.i);
 if(i<0&&a==='skip')i=0;
 if(i<0)act('finish');else gotoQ(i);break}
 case 'redo':delete session.data[curQ().id];gotoQ(session.i);break;
 case 'finish':session.ended=true;saveSession();summary();scrollTo(0,0);break;
 case 'end':{
 let n=session.keys.filter(k=>!session.data[k]?.done).length;
 if(n)modal('结束本轮练习？','<p>还有 '+n+' 题未提交。你可以从结果页继续，未答题不会计入错题。</p><div class="actions"><button class="btn primary" data-act="confirmEnd">结束并查看结果</button><button class="btn" data-act="close">继续作答</button></div>');
 else act('finish');break}
 case 'confirmEnd':act('close');act('finish');break;
 case 'review':{let t=T[curQ().tid];modal(t.title,prose(t.p1)+prose(t.p2)+table(t.table)+prose(t.example)+'<div class="tip">'+prose(t.tip)+'</div>');break}
 case 'retry':case 'again':start(session.keys.filter(k=>a==='again'||(session.data[k]?.done&&!session.data[k]?.ok)).map(k=>Q[k]),session.origin);break;
 case 'unfinished':gotoQ(session.keys.findIndex(k=>!session.data[k]?.done));break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b||b.disabled)return;
 const d=b.dataset;
 if(b.id==='theme'){db.theme=db.theme==='dark'?'light':'dark';save();header()}
 else if('star'in d)toggleStar(d.star);
 else if('act'in d)act(d.act);
 else if('case'in d)start(cases[+d.case].qs);
 else if('group'in d){filters[page].group=d.group;library();if(innerWidth<=930)$('.layout .side-list .active').scrollIntoView({inline:'center',block:'nearest'});if(scrollY>$('.layout').offsetTop)scrollTo(0,$('.layout').offsetTop-14)}
 else if('mode'in d){savedMode=d.mode;filters.saved=fresh();library()}
 else if('read'in d)go('read/'+d.read);
 else if('q'in d){const a=page==='read'?T[id].qs:results(),j=a.findIndex(x=>x.id===d.q);start([...a.slice(j),...a.slice(0,j)])}
 else if('option'in d){
 const q=curQ(),v=session.data[q.id]?.v||'',k=d.option;
 session.data[q.id]={v:q.key.length===1?k:v.includes(k)?v.replace(k,''):[...v,k].sort().join('')};saveSession();
 document.querySelectorAll('[data-option]').forEach(el=>{const state=session.data[q.id].v.includes(el.dataset.option);el.classList.toggle('picked',state);el.setAttribute('aria-pressed',String(state))});
 $('#submit').disabled=!session.data[q.id].v
 }else if('jump'in d)gotoQ(+d.jump);
 else if('path'in d){const tests=[q=>q.type==='多选题',q=>q.type==='单选题'&&q.diff<3,q=>q.group===0||q.group===3,q=>q.group===4,q=>q.caseId===2||q.group===2];start(allQs.filter(tests[+d.path]))}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){filters[page].search=e.target.value;resultArea()}
 if(e.target.id==='answer'){session.data[curQ().id]={v:e.target.value};$('#submit').disabled=!e.target.value.trim();saveSession()}
});
document.addEventListener('change',e=>{
 if(e.target.dataset.filter){filters[page][e.target.dataset.filter]=e.target.value;e.target.parentElement.classList.toggle('changed',!!e.target.value);resultArea()}
});
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&$('#search')&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&!$('#dialog').open){e.preventDefault();$('#search').focus()}
 if(e.key==='Enter'&&e.target.id==='answer')submit();
});
history.scrollRestoration='manual';window.addEventListener('hashchange',render);render();

