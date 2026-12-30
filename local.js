'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const desktop=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.pathname.startsWith('/local/');
 const ios=window.webkit?.messageHandlers?.epStore;
 const android=location.hostname==='appassets.androidplatform.net';
 const offlineRuntime=!!ios||android||desktop||location.protocol==='file:';
 const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const get=(key,session=false)=>{try{return (session?sessionStorage:localStorage).getItem('ep.local.'+key)||''}catch{return ''}};
 const set=(key,v,session=false)=>{try{(session?sessionStorage:localStorage).setItem('ep.local.'+key,v);return true}catch{return false}};
 let en=(new URLSearchParams(location.search).get('lang')||get('lang')||'zh')==='en';
 const L=(zh,english)=>en?english:zh;
 const lang=()=>L('zh','en');
 const icons={settings:'<circle cx="12" cy="12" r="3"/><path d="M9 3 10 1h4l1 2 2 1 2.4-.2 2 3.5-1.2 2.1V14l1.2 2.3-2 3.5-2.4-.3-2 1L14 23h-4l-1-2.5-2-1-2.4.3-2-3.5L4 14V9.4L2.6 7.3l2-3.5L7 4z"/>',right:'<path d="m9 5 7 7-7 7"/>',arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',plus:'<path d="M5 12h14M12 5v14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',video:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',devices:'<rect x="2" y="4" width="15" height="12" rx="2"/><rect x="14" y="9" width="8" height="13" rx="2" fill="white"/><path d="M5 20h6m-3-4v4m9-1h2"/>',tools:'<path d="M4 20h4L20 8c1.5-1.5-2.5-5.5-4-4L4 16zm10-13 4 4M12 20h9"/>',log:'<rect x="4" y="4" width="16" height="18" rx="3"/><rect x="9" y="2" width="6" height="4" rx="1" fill="white"/><path d="M8 11h8m-8 5h6"/>',restore:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v5l3 2"/>',download:'<path d="M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5"/>',shield:'<path d="M12 2 3 6v5c0 6 6 10 9 11 3-1 9-5 9-11V6zM8 12l3 3 5-6"/>',folder:'<path d="M2 6a2 2 0 0 1 2-2h6l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/>',power:'<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>',globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>'};
 const icon=k=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg></i>';
 document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
 const panel=$('panel'),detail=$('detail');
 let key=get('session',true);
 if(desktop&&/^#[\w-]{48}$/.test(location.hash)){key=location.hash.slice(1);set('session',key,true);history.replaceState(null,'',location.pathname+location.search)}
 let authorized=false,notifyTimer,records=[],revision=0,failed=false;
 const notice=text=>{clearTimeout(notifyTimer);$('toast').hidden=false;$('toast').textContent=text;notifyTimer=setTimeout(()=>$('toast').hidden=true,3600)};
 const warn=text=>{if(!panel.open)return notice(text);$('error').textContent=text;$('error').hidden=false};
 const errorText=()=>L('保存未完成，请检查设备空间后重试。','Could not save. Check available storage and try again.');
 function show(title,body,mode=''){
  panel.className=mode;panel.querySelector('h2').textContent=title;detail.innerHTML=body;$('error').hidden=true;
  if(!panel.open)panel.showModal();panel.scrollTop=0;
 }
 const close=()=>panel.close();
 $('close').onclick=close;
 panel.onclose=()=>{detail.querySelector('video')?.pause();detail.replaceChildren()};
 const btn=(id,title,k='',cls='')=>'<button type="button" id="'+id+'" class="'+cls+'">'+(k?icon(k):'')+html(title)+'</button>';
 const click=(id,action)=>{if($(id))$(id).onclick=async e=>{const target=e.currentTarget;target.disabled=true;try{await action(e)}catch(ex){warn(ex.message||errorText())}finally{target.disabled=false}}};
 const pad=n=>String(n).padStart(2,'0');
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
 const dateLabel=s=>new Date(s+'T12:00:00').toLocaleDateString(L('zh-CN','en-US'),{year:'numeric',month:'short',day:'numeric'});
 async function service(cmd,body={}){
  const r=await fetch('/local/'+cmd,{method:'POST',credentials:'omit',redirect:'error',headers:{'content-type':'application/json','x-ep-launcher':key},body:JSON.stringify(body)});
  if(r.status===403)throw Error(L('请重新打开 EP 应用以管理本机服务。','Reopen the EP app to manage the local service.'));
  if(r.status===409)throw Error(L('内容已变更。请刷新后重试。','Data changed. Reload and retry.'));
  if(!r.ok)throw Error(L('操作未完成，请重新核对。','Request failed. Review and retry.'));
  return r.json()
 }
 const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 function parse(raw){
  const state=typeof raw==='string'?JSON.parse(raw):raw;
  if(!state||state.format!=='ep-field-1'||!Number.isSafeInteger(state.rev)||state.rev<0||!Array.isArray(state.records)||state.records.length>2000)throw Error('EP_FIELD_FORMAT');
  const ids=new Set();
  for(const r of state.records){
   const num=(n,lo,hi)=>typeof n==='number'&&isFinite(n)&&n>=lo&&n<=hi;
   const int=(n,lo=0,hi=9999)=>Number.isInteger(n)&&num(n,lo,hi);
   const text=(s,m)=>typeof s==='string'&&s.length<=m&&!s.includes('\0');
   const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&new Date(s+'T12:00:00Z').toISOString().startsWith(s);
   if(!r||typeof r.id!=='string'||!/^[a-f0-9]{32}$/.test(r.id)||ids.has(r.id)||!date(r.date)||!text(r.person,45)||!r.person.trim()||
     !['run','strength','duration'].includes(r.type)||!text(r.title,60)||!r.title.trim()||!int(r.sets,1,100)||!int(r.reps,1,500)||r.reps*r.sets>9999||
     !int(r.rest,0,86400)||!int(r.pause,0,86400)||!text(r.instructions,400)||
     (r.type==='run'&&(!num(r.distance,1,5000)||!num(r.percent,1,100)||
     (r.baseline!=null&&(!num(r.baseline,.01,3600)||!date(r.tested)||r.tested>r.date||!text(r.protocol,100)||!r.protocol.trim()||!window.EPSpeed.speedTimeBand(r.baseline,r.percent)))))||
     (r.type==='strength'&&!num(r.kg,0,2000))||(r.type==='duration'&&!num(r.seconds,1,86400))||
     !Array.isArray(r.history)||r.history.length>100)throw Error('EP_FIELD_FORMAT');
   for(const h of r.history){
    if(!h||!int(h.done)||!int(h.measured,0,h.done)||!text(h.feedback,600)||!['done','partial','stopped','skipped','extra'].includes(h.state)||
      !int(h.at,1,8640000000000000)||h.rpe!==null&&!num(h.rpe,0,10)||(h.actualKg!==null&&!num(h.actualKg,0,2000))||
      !Array.isArray(h.times)||h.times.some(n=>!num(n,.01,86400))||h.times.length!==h.measured||
      (r.type!=='run'&&h.times.length)||(h.state==='skipped'&&h.done!==0)||(h.state==='done'&&h.done!==r.sets*r.reps)||
      (h.state==='partial'&&(h.done>=r.sets*r.reps||h.done===0))||(h.state==='extra'&&h.done<=r.sets*r.reps))throw Error('EP_FIELD_RECEIPT');
   }
   ids.add(r.id)
  }
  return state;
 }
 async function read(){
  let raw;
  if(desktop)raw=await service('records');
  else if(ios)raw=await ios.postMessage({op:'read'});
  else raw=localStorage.getItem('ep.local.records');
  const value=raw?parse(raw):{records:[],rev:0};
  records=value.records;revision=value.rev;
 }
 async function save(next){
  if(failed)throw Error(errorText());
  const value={format:'ep-field-1',rev:revision+1,records:next};
  const raw=JSON.stringify(value);
  if(new Blob([raw]).size>1900000)throw Error(L('记录超过本地容量，请先导出。','Storage limit reached. Export your records first.'));
  parse(value);
  const write=async()=>{
   if(desktop)await service('records',{value});
   else if(ios){if(!await ios.postMessage({op:'save',value:raw,prior:revision}))throw Error(errorText())}
   else{
    const current=localStorage.getItem('ep.local.records');
    if((current?parse(current).rev:0)!==revision)throw Error(L('另一页面已修改记录，请刷新。','Records changed in another window. Reload first.'));
    localStorage.setItem('ep.local.records',raw);
   }
   records=next;revision=value.rev;renderList()
  };
  return navigator.locks? navigator.locks.request('ep-local-records-v1',write):write()
 }
 const name=t=>({run:L('跑步','Run'),strength:L('力量','Strength'),duration:L('计时','Timed')})[t];
 const count=r=>r.reps*r.sets;
 const unit=r=>r.type==='run'?L('趟','runs'):r.type==='strength'?L('次','reps'):L('轮','rounds');
 const stateName=v=>({done:L('已完成','Complete'),partial:L('部分完成','Partial'),stopped:L('中断','Stopped'),skipped:L('跳过','Skipped'),extra:L('超额完成','Extra'),planned:L('待记录','Planned')})[v];
 const target=r=>r.baseline&&r.type==='run'?window.EPSpeed.displayedSeconds(window.EPSpeed.speedTimeBand(r.baseline,r.percent).fastSeconds).toFixed(2)+' s':'';
 function dose(r){
  return [r.sets,r.reps,r.type==='run'?r.distance+' m':r.type==='strength'?r.kg+' kg':r.seconds+' s'].join(' × ')+(r.type==='run'?' · '+r.percent+'%'+(target(r)?' · '+target(r):''):'')
 }
 const field=(id,label,type='text',attr='',value='')=>'<label>'+html(label)+'<input name="'+id+'" type="'+type+'" '+attr+' value="'+html(value)+'"></label>';
 const number=(id,label,min,max,value='',step='1',need=true)=>field(id,label,'number','inputmode="'+(step==='1'?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'" '+(need?'required':''),value);
 const select=(id,label,values,current)=>'<label>'+html(label)+'<select name="'+id+'">'+values.map(([v,t])=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+html(t)+'</option>').join('')+'</select></label>';
 function bindForm(handler){
  const f=detail.querySelector('form');let busy=false;
  f.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const b=f.querySelector('[type=submit]');b.disabled=true;$('error').hidden=true;
   try{await handler(Object.fromEntries(new FormData(f)),f)}catch(err){warn(err.message?.startsWith('EP_FIELD_')?L('请核对输入的数值和日期。','Review entered values and dates.'):err.message||errorText())}finally{busy=false;b.disabled=false}};
  return f
 }
 function draft(src={}){
  show(L('新建场边训练','New field session'),'<form><div class="grid">'+field('person',L('运动员代号','Athlete ID'),'text','required maxlength="45" autocomplete="off"',src.person)+field('date',L('训练日','Date'),'date','required',today())+select('type',L('类型','Type'),['run','strength','duration'].map(k=>[k,name(k)]),src.type||'run')+field('title',L('训练内容','Exercise'),'text','required maxlength="60"',src.title)+number('sets',L('组数','Sets'),1,100,src.sets||1)+number('reps',L('每组趟 / 次 / 轮','Reps per set'),1,500,src.reps||1)+'</div><div id="specific" class="grid"></div><div class="grid">'+number('rest',L('组内间歇 (s)','Between reps (s)'),0,86400,src.rest??0)+number('pause',L('组间恢复 (s)','Between sets (s)'),0,86400,src.pause??0)+'</div><div id="calc" class="result" aria-live="polite"></div><label>'+L('技术要点与停止条件','Technique and stop criteria')+'<textarea maxlength="400" name="instructions">'+html(src.instructions)+'</textarea></label><p class="note">'+L('场边记录与队伍数据库分开保存，不会自动发布或上传。','Field notes are separate from the team database. Nothing is published or uploaded.')+'</p><button class="accent" type="submit">'+L('保存到本机','Save on device')+'</button></form>');
  const f=bindForm(async(v)=>{
   const data=make(v);
   if(!data.person||!data.title)throw Error(L('请填写运动员代号与训练内容。','Enter an athlete ID and exercise.'));
   if(data.type==='run'&&data.baseline&&(!data.tested||data.tested>today()||data.tested>data.date||!data.protocol))throw Error(L('填写同距离实测的日期与计时规程，实测不能晚于训练日或今天。','Provide the matching test date and protocol. The test cannot be after today or the session.'));
   await save([data,...records]);close();notice(L('已保存到场边记录','Saved to the field log'))
  });
  function make(v){
   const rec={id:uid(),date:v.date,person:v.person.trim(),type:v.type,title:v.title.trim(),sets:+v.sets,reps:+v.reps,rest:+v.rest,pause:+v.pause,instructions:v.instructions.trim(),history:[]};
   if(rec.type==='run')Object.assign(rec,{distance:+v.distance,percent:+v.percent,baseline:v.baseline?+v.baseline:null,tested:v.baseline?v.tested:'',protocol:v.baseline?v.protocol.trim():''});
   if(rec.type==='strength')rec.kg=+v.kg;
   if(rec.type==='duration')rec.seconds=+v.seconds;
   return rec
  }
  function update(){
   const r=make(Object.fromEntries(new FormData(f)));
   const rest=r.sets*Math.max(0,r.reps-1)*r.rest+Math.max(0,r.sets-1)*r.pause;
   const band=r.type==='run'&&r.baseline?window.EPSpeed.speedTimeBand(r.baseline,r.percent):null;
   $('calc').innerHTML='<strong>'+html(r.type==='run'?count(r)*r.distance+' m':r.type==='strength'?Number((r.kg*count(r)).toFixed(2))+' kg':count(r)*r.seconds+' s')+'</strong><span>'+L('计划总量','Planned volume')+' · '+L('规定恢复','Prescribed rest')+' '+rest+' s</span>'+(r.type==='run'?'<span>'+L('单趟目标','Target per run')+' · '+(band?target(r)+'  ('+r.baseline+' ÷ '+r.percent+'%)':L('缺少同规程基准，待核实','Matching benchmark needed'))+'</span>':'')
  }
  function setKind(){
   const k=f.elements.type.value;
   $('specific').innerHTML=k==='run'?number('distance',L('单趟距离 (m)','Distance per run (m)'),1,5000,src.distance??30)+number('percent',L('平均速度 (%)','Mean speed (%)'),1,100,src.percent??80,'0.1')+number('baseline',L('同程实测 (s) · 可空','Same-distance test (s)'),.01,3600,src.baseline??'','0.001',false)+field('tested',L('实测日期','Test date'),'date','max="'+today()+'"',src.tested)+field('protocol',L('起跑与计时规程','Start and timing protocol'),'text','maxlength="100"',src.protocol||''):k==='strength'?number('kg',L('单次负重 (kg)','Load per rep (kg)'),0,2000,src.kg??'','0.01'):number('seconds',L('单轮工作 (s)','Work per round (s)'),1,86400,src.seconds??'');
   if(k==='run')$('specific').lastElementChild.className='wide';update()
  }
  setKind();f.elements.type.onchange=setKind;
  f.oninput=e=>{if(e.target.name!=='type')update()};
 }
 function receiptText(r,h){
  return html([stateName(h.state),h.done+' / '+count(r)+' '+unit(r),r.type==='run'?L('有效计时 ','Timed ')+h.measured+' / '+h.done:h.actualKg!=null?h.actualKg+' kg':'',h.rpe!=null?'RPE '+h.rpe:''].filter(Boolean).join(' · '))
 }
 function logReceipt(id){
  const r=records.find(x=>x.id===id);if(!r)return;
  const last=r.history.at(-1);
  const intro='<div class="result"><span>'+html(r.person)+' · '+html(r.title)+' · '+html(r.date)+'</span><strong>'+html(dose(r))+'</strong><span>'+L('组内间歇 / 组间恢复','Rep / set rest')+' · '+r.rest+' / '+r.pause+' s</span>'+(r.baseline?'<span>'+html(r.protocol)+' · '+html(r.tested)+' · '+r.baseline+' s</span>':'')+(r.instructions?'<span>'+html(r.instructions)+'</span>':'')+'</div>';
  const hist=r.history.length?'<details><summary>'+L('查看历史回执','Receipt history')+' · '+r.history.length+' ↗</summary>'+[...r.history].reverse().map((h,i)=>'<p>v'+(r.history.length-i)+' · '+html(new Date(h.at).toLocaleString())+'<br>'+receiptText(r,h)+'<br>'+html(h.times.join(', '))+' '+html(h.feedback)+'</p>').join('')+'</details>':'';
  show(L('训练回执','Session receipt'),intro+hist+'<form><div class="grid">'+select('state',L('完成情况','Status'),['done','partial','stopped','skipped','extra'].map(k=>[k,stateName(k)]),last?.state)+number('done',L('确认实际','Actual')+' ('+unit(r)+')',0,9999,last?.done??'')+number('rpe',L('实际 RPE · 可空','Actual RPE · optional'),0,10,last?.rpe??'','0.1',false)+(r.type==='strength'?number('actualKg',L('实际负重 (kg) · 可空','Actual load (kg)'),0,2000,last?.actualKg??'','0.01',false):'')+'</div>'+(r.type==='run'?'<label>'+L('有效计时 (s) · 每个有效成绩一项','Valid run times (s) · one per measured run')+'<textarea name="times" maxlength="1500" inputmode="text" placeholder="'+L('以逗号或空格分隔，未计时留空','Separate with commas. Leave blank if untimed.')+'">'+html(last?.times.join(', '))+'</textarea></label><p class="note" id="coverage"></p>':'')+'<label>'+L('反馈 / 更正依据','Feedback / correction reason')+'<textarea maxlength="600" name="feedback" '+(last?'required':'')+'></textarea></label><button type="submit" class="accent">'+(last?L('另存更正版本','Save correction'):L('确认并保存实绩','Confirm actuals'))+'</button></form>'+btn('copy',L('复制计划到今天','Copy plan to today'),'tools'));
  const times=txt=>(txt||'').trim().split(/[\s,，;；]+/).filter(Boolean).map(Number);
  const f=bindForm(async v=>{
   const h={at:Date.now(),state:v.state,done:+v.done,rpe:v.rpe?+v.rpe:null,times:times(v.times),actualKg:v.actualKg?+v.actualKg:null,feedback:v.feedback.trim()};
   h.measured=h.times.length;
   if(h.measured>h.done||h.times.some(n=>!isFinite(n)||n<=0))throw Error(L('计时必须为正数，并且不能多于实际趟数。','Use positive times, at most one per completed run.'));
   if((last||h.state==='stopped')&&!h.feedback)throw Error(L('请说明中断或更正原因。','Explain the interruption or correction.'));
   if(h.state==='done'&&h.done!==count(r)||h.state==='skipped'&&h.done!==0||h.state==='partial'&&(h.done<1||h.done>=count(r))||h.state==='extra'&&h.done<=count(r))throw Error(L('实际数量与所选完成情况不一致。','The actual count does not match the selected status.'));
   await save(records.map(row=>row.id===id?{...row,history:[...row.history,h]}:row));close();notice(L('回执已保存在本机','Receipt saved on device'))
  });
  function preview(){if($('coverage'))$('coverage').textContent=L('有效计时 / 实际完成','Timed / completed')+' · '+times(f.elements.times.value).length+' / '+(f.elements.done.value||'—')}
  f.oninput=preview;preview();click('copy',()=>draft(r))
 }
 function renderList(){
  $('logs').innerHTML=failed?'<p class="notice">'+L('暂时无法读取本机记录。请从应用图标重新打开，原记录未被清空。','Storage unavailable. Reopen the app. Existing records have been left intact.')+'</p>':records.length?records.map(r=>{
   const h=r.history.at(-1);
   return '<button class="row" data-log="'+r.id+'"><time>'+html(r.date)+'</time><span><b>'+html(r.person)+' · '+html(r.title)+'</b><small>'+html(dose(r))+'</small>'+(h?'<small>'+receiptText(r,h)+'</small>':'')+'</span><em class="badge '+(h?'ok':'')+'">'+stateName(h?.state||'planned')+'</em>'+icon('right')+'</button>'
  }).join(''):'<div class="empty">'+icon('log')+L('还没有场边记录','No field notes yet')+'</div>';
  document.querySelectorAll('[data-log]').forEach(el=>el.onclick=()=>logReceipt(el.dataset.log));
  $('newRecord').disabled=failed;
 }
 async function exportRecords(){
  const raw=JSON.stringify({format:'ep-field-1',rev:revision,records},null,2);
  const name='EP-field-'+today()+'.json';
  if(ios){await ios.postMessage({op:'share',value:raw});return}
  if(window.EPAndroid){window.EPAndroid.exportRecords(raw);return}
  const blob=new Blob([raw],{type:'application/json'});
  const file=new File([blob],name,{type:blob.type});
  if(!offlineRuntime&&navigator.maxTouchPoints>0&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')throw e}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12000);
 }
 async function importFile(file){
  if(!file)return;
  if(file.size>3000000)return warn(L('文件过大。','File too large.'));
  let rows;try{rows=parse(await file.text()).records}catch{return warn(L('这不是完整的 EP 场边记录文件。','Choose a complete EP field log.'))}
  const existing=new Map(records.map(r=>[r.id,r]));
  const fresh=rows.filter(r=>!existing.has(r.id));
  const conflicts=rows.filter(r=>existing.has(r.id)&&JSON.stringify(existing.get(r.id))!==JSON.stringify(r)).length;
  show(L('核对导入','Check import'),'<div class="result"><strong>'+fresh.length+L(' 条新记录',' new entries')+'</strong><span>'+L('重复或已有 ','Already present ')+(rows.length-fresh.length-conflicts)+' · '+L('冲突 ','Conflicts ')+conflicts+'</span></div><p class="note">'+L('只添加新记录。重复和冲突记录保持本机版本。','Only new entries are added. Existing records stay intact.')+'</p>'+(fresh.length?btn('confirmImport',L('确认添加','Add new entries'),'plus','accent'):'')+btn('cancelImport',L('取消','Cancel')));
  click('cancelImport',close);click('confirmImport',async()=>{await save([...fresh,...records]);close();notice(L('已导入','Imported'))})
 }
 function team(){
  show(L('连接团队','Connect to a team'),'<form>'+field('site',L('团队的 EP 工作台网址','Your team’s EP web address'),'url','required placeholder="https://…" inputmode="url" autocomplete="off"',get('team'))+'<p class="note">'+L('仅使用管理员提供且已核对的 HTTPS 地址。在系统浏览器登录，沿用该站的队伍与权限。场边记录不会上传。','Use the verified HTTPS address provided by your administrator. Sign in through the system browser. Local logs stay on your device.')+'</p><button type="submit" class="accent">'+L('核对地址','Review address')+'</button></form>');
  bindForm(v=>{
   let site;
   try{site=new URL(v.site);if(site.protocol!=='https:'||site.username||site.password||site.search||site.hash||site.port||!site.hostname.includes('.')||site.hostname.endsWith('.')||!/^\/(?:ep\/?)?$/.test(site.pathname)||site.hostname==='appassets.androidplatform.net'||site.hostname.endsWith('.invalid'))throw Error()}catch{throw Error(L('请输入完整 HTTPS 首页地址，不能含账号、参数或密钥。','Use an HTTPS homepage without credentials, parameters or keys.'))}
   show(L('即将离开本地版','Open team site'),'<div class="result"><strong>'+html(site.host)+'</strong><span>'+html(site.pathname)+'</span></div><p class="note">'+L('请确认这是你的团队服务器。','Confirm this is your team server.')+'</p>'+btn('visit',L('在浏览器打开','Open in browser'),'globe','accent')+btn('revise',L('重新填写','Change address')));
   click('revise',team);
   click('visit',async()=>{
    set('team',site.href);
    if(ios)await ios.postMessage({op:'open',value:site.href});
    else if(window.EPAndroid)window.EPAndroid.openSite(site.href);
    else window.open(site.href,'_blank','noopener,noreferrer')
   })
  })
 }
 function play(){
  show(L('竞技版 · 英文实录','Competition edit'),'<video controls autoplay playsinline preload="metadata" poster="preview.jpg" src="EP-Training-EN-Competition.mp4"></video>','cinema');
  const v=detail.querySelector('video');v.muted=false;v.play().catch(()=>{});v.onerror=()=>warn(L('当前设备无法播放，请使用分步跟做。','Video unavailable. Try the step-by-step demo.'))
 }
 const goDemo=mode=>{location.href='demo.html?lang='+lang()+(mode?'&view='+mode:'')};
 function settings(){
  const admin=desktop&&authorized;
  const storage=failed?'':(records.length?btn('export',L('导出场边记录','Export field log'),'download'):'')+btn('import',L('导入场边记录','Import field log'),'restore')+'<input id="file" type="file" accept=".json,application/json" hidden>';
  show(L('本机设置','Device settings'),'<div class="actionlist">'+
   (desktop?btn('localAdmin',L('本机管理后台','Local administration'),'shield'):'')+
   btn('online',L('打开团队网站','Connect to a team site'),'globe')+
   (admin?btn('folder',L('显示数据目录','Show data folder'),'folder')+btn('backup',L('备份工作台并退出','Back up workspace and quit'),'restore'):'')+
   storage+btn('info',L('使用与数据说明','About this app'),'log')+
   (admin?btn('quit',L('关闭本机服务','Quit local service'),'power','danger'):'')+'</div><p class="note">'+L('导出的场边文件包含本人输入的原文，请妥善保存。','Field exports contain your entries. Keep them private.')+'</p>');
  click('localAdmin',adminSetup);click('online',team);click('folder',()=>service('folder'));click('backup',()=>stop(true));click('quit',()=>stop(false));click('info',about);
  click('export',exportRecords);click('import',()=>$('file').click());
  if($('file'))$('file').onchange=e=>importFile(e.target.files[0]);
 }
 function stop(backup){
  show(backup?L('备份并退出','Back up and quit'):L('退出工作台','Quit workspace'),'<p>'+L('请先保存所有打开页面的草稿。确认后，本机工作台将停止。','Save drafts in all open tabs before stopping the local service.')+'</p>'+(backup?'<p class="notice">'+L('备份包含本机数据库与签名配置。完成后会打开备份目录，请勿公开。','The backup includes databases and local signing settings. Keep the folder private. It will open on completion.')+'</p>':'')+btn('end',L('确认并退出','Confirm and quit'),'power','accent')+btn('cancel',L('取消','Cancel')));
  click('cancel',close);click('end',async()=>{
   await service(backup?'backup':'stop');
   show(L('已请求退出','Quit requested'),'<p>'+L(backup?'备份完成后将打开文件夹。请先核对 complete.json，再使用这份备份。':'可以关闭此页面。下次请从应用图标重新启动。',backup?'The backup folder will open when ready. Check complete.json before using it.':'Close this tab and use the application icon next time.')+'</p>');
  })
 }
 async function adminSetup(){
  if(!authorized|| (await service('status')).adminReady){location.href='/admin/';return}
  show(L('初始化本机管理员','Set up local administrator'),'<form>'+field('name',L('专用账号 · 6–40 位','Admin ID · 6–40 characters'),'text','required minlength="6" maxlength="40" autocomplete="off" pattern="[a-z][a-z0-9_.\\-]{5,39}" placeholder="ep-admin"')+'<p class="note">'+L('以小写英文字母开头，可使用小写字母、数字、点、下划线和连字符。只管理本机数据，首次登录须改密。','Start with a lowercase letter. Use lowercase letters, numbers, dots, underscores or hyphens. Local access only. Change the activation password on first login.')+'</p><button type="submit" class="accent">'+L('创建独立管理账号','Create administrator')+'</button></form>');
  bindForm(async v=>{
   const info=await service('admin',{name:v.name});
   show(L('请立即保存激活口令','Save your activation password'),'<b>'+html(info.name)+'</b><code>'+html(info.initial)+'</code><p class="notice">'+L('仅此处显示，48 小时内激活。请在首次登录时设置新密码。','Shown once. Activate within 48 hours and set a new password at first login.')+'</p><a class="accent" href="/admin/" target="_blank" rel="noopener">'+L('打开本机管理后台','Open local admin')+'</a>')
  })
 }
 function about(){
  const help=(h,t)=>'<div class="guide"><h3>'+html(h)+'</h3><p>'+html(t)+'</p></div>';
  show(L('关于本地版','EP Training Local'),
   (desktop?help(L('工作台','Workspace'),L('首次使用点击「注册教练账号」。本机工作台独立建队，运动员由教练创建账号。数据留在当前操作系统用户目录，关闭浏览器不代表退出服务。','Create a local coaching account first. Coaches can provision athletes. Data lives in this OS user account. Closing the browser does not stop the service.')):'')+
   help(L('场边记录','Field log'),L('单设备训练记录。记录运动员代号、剂量和实绩，保留更正历史。与团队工作台相互独立，卸载或清除应用数据前请先导出。','Single-device log for sessions, athlete aliases, results and corrections. Separate from the team site. Export records before deleting the app or its data.'))+
   help(L('离线演练','Practice'),L('双端演示和自定义练习使用合成数据。演练不会写入训练记录。竞技版影片为英文，分步跟做可切换中英文。','The demos and practice studio use sample data. Exercises are not added to your log. The competition film is in English, with guided steps in both languages.'))+
   help(L('网络服务','Online services'),L('本地版未接入付费模型、发信服务或线上账号。连接团队时需单独登录已获授权的 HTTPS 工作台。','Local mode has no paid AI, email service or cloud account. Sign in separately to an authorized HTTPS team site.'))+
   '<p class="note">EP Training 2.0.1 · '+L('内部使用','Internal build')+'</p>'+btn('backSettings',L('本机设置','Device settings'),'settings')
  );click('backSettings',settings)
 }
 function render(){
  document.documentElement.lang=L('zh-CN','en');document.title=L('EP 训练 · 本地版','EP Training · Local');
  $('language').textContent=L('EN','中文');
  $('settings').setAttribute('aria-label',L('设置','Settings'));$('close').setAttribute('aria-label',L('关闭','Close'));
  $('connection').textContent=offlineRuntime?L('本地版','Local'):L('网页版','Web');
  $('date').textContent=new Date().toLocaleDateString(L('zh-CN','en-US'),{weekday:'long',month:'long',day:'numeric'});
  $('title').textContent=desktop?L('训练工作台','Training workspace'):L('场边训练','Field training');
  $('primary').innerHTML=html(desktop?L('进入工作台','Open workspace'):L('新建训练','New session'))+icon('arrow');
  $('secondary').textContent=desktop?L('本机管理','Local admin'):L('连接团队','Team site');
  const tools=[['demo','devices',L('双端跟做','Guided demo'),L('教练与运动员 · 逐步操作','Coach & athlete · Step by step')],['play','video',L('竞技版影片','Competition film'),L('英文实录 · 05:18','English · 05:18')],['practice','tools',L('自由练习','Practice studio'),L('自定义课程与回执','Build a session and log results')]];
  $('quick').innerHTML=tools.map(([id,k,t,s])=>'<button id="'+id+'" class="launch">'+icon(k)+'<span><b>'+html(t)+'</b><small>'+html(s)+'</small></span>'+icon('right')+'</button>').join('');
  $('recent').textContent=L('场边记录','Field log');$('newRecord').innerHTML=icon('plus')+L('添加记录','Add entry');
  $('about').textContent=L('使用与数据说明','About your data');
  click('demo',()=>goDemo(''));click('practice',()=>goDemo('custom'));click('play',play);
  click('primary',()=>{if(desktop)location.href='/?lang='+lang();else if(!failed)draft();else about()});
  click('secondary',desktop?adminSetup:team);
  click('newRecord',()=>draft());click('about',about);click('settings',settings);
  renderList()
 }
 click('language',()=>{en=!en;set('lang',lang());render()});
 async function start(){
  render();
  try{if(desktop&&key){await service('status');authorized=true}await read()}
  catch{failed=true}
  renderList();
  if(!offlineRuntime&&'serviceWorker' in navigator&&location.protocol==='https:'){
   try{
    const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
    await navigator.serviceWorker.ready;
    $('connection').textContent=L('离线就绪','Offline ready');
   }catch{$('connection').textContent=L('需联网','Online only');$('connection').classList.add('pending')}
  }
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)start()});
 window.addEventListener('storage',async e=>{if(e.key==='ep.local.records'&&!panel.open){await read();renderList()}});
 start()
})();
