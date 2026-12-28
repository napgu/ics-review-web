const sequences={
 'ADD':[1],'AND':[5],'NOT':[9],'LEA':[14],'BR 不跳':[0],'BR 跳转':[0,22],'JMP / RET':[12],'JSR':[4,21],'JSRR':[4,20],
 'LD':[2,35,25,27],'LDR':[6,35,25,27],'ST':[3,23,16],'STR':[7,23,16],'LDI':[10,17,24,26,35,25,27],'STI':[11,19,29,31,23,16],
 'TRAP 用户态':[15,47,45,37,41,43,46,52,54,53,55],'TRAP 特权态':[15,47,37,41,43,46,52,54,53,55],
 'RTI 回用户态':[8,36,38,39,40,42,34,59],'RTI 回特权态':[8,36,38,39,40,42,34,51]};
const memStates=[28,25,16,24,29,36,40,41,52,53];
const notes={18:'PC 驱动总线，MAR 接收旧 PC，PC 自增。',33:'检查取指地址的权限。',28:'读指令到 MDR，等待 Ready。',30:'GateMDR、LD.IR 置位，指令进入 IR。',32:'计算 BEN，根据操作码确定后继。',0:'检查 BEN。不跳则下一条取指，跳转则进入 22。',1:'ALU 做加法，结果送 DR 并设置 NZP。',2:'MAR 接收 PC + off9。',3:'MAR 接收 PC + off9。',4:'检查 IR[11]，选择 JSR 或 JSRR。',5:'ALU 做按位与，结果送 DR 并设置 NZP。',6:'基址加 off6，写 MAR。',7:'基址加 off6，写 MAR。',8:'MAR 接收栈顶指针并检查特权。',9:'ALU 做按位非，结果送 DR 并设置 NZP。',10:'计算指针所在地址并写入 MAR。',11:'计算指针所在地址并写入 MAR。',12:'PC 接收 BaseR。',14:'将 PC + off9 写入 DR，第三版不更新 CC。',15:'选择 TRAP 表，PC 再加一，旧 PSR 送 MDR。',16:'将 MDR 中的源数据写入 M[MAR]。',17:'检查指针地址的访问权限。',19:'检查指针地址的访问权限。',20:'保存链接到 R7，PC 接收旧 BaseR。',21:'R7 接收 PC，PC 接收 PC + off11。',22:'地址加法器结果送 PC。',23:'源寄存器经 ALU 直通至 MDR。',24:'从内存读指针到 MDR。',25:'读最终数据到 MDR。',26:'将 MDR 的指针写入 MAR。',27:'MDR 送目的寄存器，并按结果设置 NZP。',29:'从内存读指针到 MDR。',31:'将 MDR 的指针写入 MAR。',35:'检查最终数据地址的权限。',36:'读出栈顶保存的 PC。',37:'栈指针减一并送 MAR。',38:'恢复 PC。',39:'栈指针加一并送 MAR。',40:'读出旧 PSR。',41:'将旧 PSR 压栈。',42:'恢复旧 PSR。',43:'MDR 接收 PC − 1，作为返回地址。',45:'保存用户栈指针，载入系统栈指针。',46:'栈指针减一并送 MAR。',47:'取向量，进入特权态，检查旧模式。',51:'保持系统栈，准备取指。',52:'将返回 PC 压栈。',53:'读取向量表中的入口地址。',54:'向量表项地址送 MAR。',55:'MDR 中的入口地址写 PC。',34:'栈指针加一，检查已恢复的模式。',59:'保存系统栈指针，恢复用户栈指针。'};
function calcSeq(inst,m){
 let t=0;
 return [18,33,28,30,32,...sequences[inst]].map(k=>{const ticks=memStates.includes(k)?m:1,start=t+1;t+=ticks;return {k,start,end:t,ticks}})
}
const toHex=v=>'x'+(v&65535).toString(16).toUpperCase().padStart(4,'0');
function decode(v,addr){
 const op=v>>>12,code=['BR','ADD','LD','ST','JSR','AND','LDR','STR','RTI','NOT','LDI','STI','JMP','保留操作码','LEA','TRAP'][op];
 const dr='R'+(v>>9&7),base='R'+(v>>6&7),sx=n=>(v&((1<<n)-1))-(v&(1<<n-1)?1<<n:0),pc=(addr+1)&65535;
 let fields=[4,12],name=code,info='',invalid=false;
 if([1,5].includes(op)){
 const imm=v&32;
 fields=imm?[4,3,3,1,5]:[4,3,3,1,2,3];name+=' '+dr+','+base+','+(imm?'#'+sx(5):'R'+(v&7));invalid=!imm&&!!(v&24);
 info='结果写入 '+dr+'，按结果设置条件码。'
 }else if([0,2,3,10,11,14].includes(op)){
 fields=[4,3,9];const a=toHex(pc+sx(9));
 if(op===0){
 const cond=[['n',2048],['z',1024],['p',512]].filter(x=>v&x[1]).map(x=>x[0]).join('');
 name=cond?'BR'+cond+' #'+sx(9):'NOP';info=cond?'若条件满足，跳到 '+a+'，否则顺序到 '+toHex(pc)+'。':'掩码为 000，顺序执行。'
 }else{
 name+=' '+dr+',#'+sx(9);
 info=({2:dr+' ← M['+a+']',3:'M['+a+'] ← '+dr,10:dr+' ← M[M['+a+']]',11:'M[M['+a+']] ← '+dr,14:dr+' ← '+a})[op]
 }
 }else if(op===4){
 if(v&2048){fields=[4,1,11];name='JSR #'+sx(11);info='R7 ← '+toHex(pc)+'，PC ← '+toHex(pc+sx(11))}
 else{fields=[4,1,2,3,6];name='JSRR '+base;info='R7 ← '+toHex(pc)+'，PC ← 旧 '+base;invalid=!!(v&0x63f)}
 }else if(op===6||op===7){
 fields=[4,3,3,6];name+=' '+dr+','+base+',#'+sx(6);
 const ea='M['+base+(sx(6)<0?' − ':' + ')+Math.abs(sx(6))+']';
 info=op===6?dr+' ← '+ea:ea+' ← '+dr
 }else if(op===8){invalid=!!(v&4095);info='特权态从系统栈恢复 PC 和 PSR。'}
 else if(op===9){fields=[4,3,3,6];invalid=(v&63)!==63;name+=' '+dr+','+base;info=dr+' ← NOT '+base+'，设置条件码。'}
 else if(op===12){fields=[4,3,3,6];invalid=!!(v&0xe3f);name=base==='R7'?'RET':'JMP '+base;info='PC ← '+base}
 else if(op===15){fields=[4,4,8];invalid=!!(v&0xf00);name+=' x'+toHex(v&255).slice(-2);info='向量表入口为 M['+toHex(v&255)+']。'}
 else info='标准 LC-3 对此触发非法操作码异常。';
 let bits=v.toString(2).padStart(16,'0'),idx=0;
 return {name,info:invalid?'固定字段与标准编码不符。上方仅按有效字段解读。':info,bits:fields.map(n=>bits.slice(idx,idx+=n))};
}
function labFor(k){
 const time=['fsm','timing','bus','trap','micro'].includes(k),dec=['binary','address','branch','ops','asm','call'].includes(k);
 if(!time&&!dec&&k!=='queue')return '';
 return '<section class="lab" id="lab"><h2>'+ico('cpu',22)+(time?'指令周期推演':dec?'机器码解码器':'循环队列演示')+'</h2>'+(time?'<div class="rowwrap"><label class="labfield">指令<div class="sel"><select id="instr">'+Object.keys(sequences).map(s=>'<option '+(s===(k==='trap'?'TRAP 用户态':'LDI')?'selected':'')+'>'+s+'</option>').join('')+'</select>'+ico('down',16)+'</div></label><label class="labfield">一次访存的总拍数 m<input class="num" id="cost" type="number" min="1" max="100" step="1" value="5"></label></div>':dec?'<div class="rowwrap"><label class="labfield">16 位机器码<input id="word" class="num" maxlength="6" value="xA202"></label><label class="labfield">指令所在地址<input id="addr" class="num" maxlength="6" value="x3010"></label></div>':'<p>长度 6，保留一格。F 为队首前一格，R 为队尾。</p>')+'<div id="labout"></div></section>'
}
function mountLab(k){
 const out=$('#labout');if(!out)return;
 function timeline(){
 const m=Number($('#cost').value),inst=$('#instr').value;
 if(!Number.isInteger(m)||m<1||m>100){out.innerHTML='<p>请填写 1 至 100 的整数。</p>';return}
 const seq=calcSeq(inst,m),n=seq.filter(s=>memStates.includes(s.k)).length;
 out.innerHTML='<p><b>共 '+seq.at(-1).end+' 拍</b>　'+n+' 次访存 × '+m+' 拍 + '+(seq.length-n)+' 个普通状态</p><div class="steps">'+seq.map(({k,ticks},i)=>'<button data-state="'+i+'" class="'+(memStates.includes(k)?'mem':'')+'">'+k+(memStates.includes(k)?' × '+m:'')+'</button>').join('')+'</div><div class="detail" aria-live="polite"></div><small>点击状态查看对应拍数与动作。含取指，不含服务程序和额外异常。</small>';
 let buttons=out.querySelectorAll('button');buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(u=>u.classList.toggle('active',u===b));const {start,end,k}=seq[i];out.querySelector('.detail').innerHTML='<b>状态 '+k+' · 第 '+start+(start===end?'':'–'+end)+' 拍</b><p>'+notes[k]+'</p>'});buttons[0].click()
 }
 function word(){
 const vals=[$('#word').value.trim(),$('#addr').value.trim()];
 if(!vals.every(s=>/^(?:0?x)?[0-9a-f]{4}$/i.test(s))){out.innerHTML='<p>请输入 4 位十六进制数，可带 x 或 0x 前缀。</p>';return}
 const [v,a]=vals.map(s=>parseInt(s.slice(-4),16)),res=decode(v,a);
 out.innerHTML='<div class="bits">'+res.bits.map(b=>'<b>'+b+'</b>').join('')+'</div><div class="detail"><strong>'+res.name+'</strong><p>自增 PC = '+toHex(a+1)+'。'+res.info+'</p></div>'
 }
 if($('#instr')){$('#instr').onchange=timeline;$('#cost').oninput=timeline;timeline()}
 else if($('#word')){$('#word').oninput=word;$('#addr').oninput=word;word()}
 else{
 let f=4,r=1,data=[2,3,null,null,null,1],next=4;
 function update(){
 let len=(r-f+6)%6;
 out.innerHTML='<div class="qboxes">'+data.map((d,i)=>'<div class="'+(d?'filled':'')+'"><small>'+i+'</small><b>'+(d||'·')+'</b><small>'+(f===i?'F':'')+(r===i?'R':'')+'</small></div>').join('')+'</div><div class="actions"><button id="push" class="btn small primary" '+(len===5?'disabled':'')+'>入队</button><button id="pop" class="btn small" '+(!len?'disabled':'')+'>出队</button><button id="reset" class="btn small">重置</button><span class="sm">长度 '+len+(len===0?' · 已空':len===5?' · 已满':'')+'</span></div>';
 $('#push').onclick=()=>{r=(r+1)%6;data[r]=next++;update()};$('#pop').onclick=()=>{f=(f+1)%6;data[f]=null;update()};$('#reset').onclick=()=>mountLab('queue')
 }update()
 }
}
