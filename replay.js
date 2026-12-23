'use strict';
const $ = id => document.getElementById(id);
const schedules = ['raster', 'fixed', 'defer'];
const names = {raster:'Raster',fixed:'Fixed',defer:'Defer'};
const descriptions = {
  raster:'Raster commits one token at a time, finishing each line before moving to the next.',
  fixed:'Fixed commits up to six eligible tokens per round. Each line can advance by at most one token.',
  defer:'Defer accepts candidates with entropy at or below 2 nats. If all exceed the threshold, it falls back to the lowest-entropy candidates, up to six. Waiting tokens can change before commitment.'
};

// An illustrative grid, independent of the recorded examples.
const tiles = [];
[9,7,6,5,3,1].forEach((limit,r)=>{
  for (let c=0;c<11;c++){
    const filled=c<limit, wait=c===limit && [1,3,4].includes(r);
    const top=filled?'url(#blue)':wait?'url(#gold)':'#f9fbff';
    const edge=filled?'#243fc2':wait?'#d59024':'#c4d0eb';
    const x=29+c*29+r*17, y=97+r*32-c*7;
    const lift=wait?11:filled?6:0;
    tiles.push(`<g transform="translate(${x} ${y})">
      <rect width="25" height="28" rx="5" transform="matrix(1 -.241 .531 1 0 3)" fill="#243687" opacity=".09"/>
      ${Array.from({length:lift+1},(_,k)=>`<rect transform="matrix(1 -.241 .531 1 0 ${-k})" width="25" height="28" rx="5" fill="${k===lift?top:edge}" stroke="${edge}" stroke-width=".85"/>`).join('')}
      ${wait?`<path transform="matrix(1 -.241 .531 1 0 -11)" d="M10 10v8m5-8v8" stroke="#995b0d" stroke-width="2.5"/>`:''}
    </g>`);
  }
});
$('tiles').innerHTML=tiles.join('');

let data, at=12, policy='defer', timer, fetchID=0;
const tabs=[...document.querySelectorAll('[data-policy]')];
function span(text,cls=''){
  const el=document.createElement('span');
  el.className=cls;
  el.textContent=text;
  return el;
}
function render(){
  if(!data) return;
  const steps=data[policy];
  at=Math.min(Math.max(at,0),steps.length);
  $('slider').max=steps.length;
  $('slider').value=at;
  $('round').textContent=`Round ${at} / ${steps.length}`;
  $('prev').disabled=at===0;
  $('next').disabled=at===steps.length;
  const rows=Array.from({length:6},()=>span('','words'));
  rows[0].append(span(data.prompt,'seed'));
  let count=0;
  for(let t=0;t<at;t++){
    for(const [r,token,entropy,committed] of steps[t]){
      const current=t===at-1;
      if(!current&&!committed)continue;
      const part=span(token==='<eol>'?' ↵':token,current?(committed?'commit':'wait'):'');
      if(current){
        part.title=`${committed?'Commit':'Wait'} · ${entropy} nats`;
        count+=committed;
      }
      rows[r].append(part);
    }
  }
  $('lines').replaceChildren(...rows.map((row,i)=>{
    const el=document.createElement('div');
    el.className='line';
    el.append(span('0'+(i+1),'num'),row);
    return el;
  }));
  $('count').textContent=count+' committed';
  if(at===steps.length) stop();
}
function choose(next){
  stop();
  policy=next;
  tabs.forEach(el=>el.setAttribute('aria-pressed',el.dataset.policy===policy));
  $('explain').textContent=descriptions[policy];
  const metrics=schedules.map(key=>{
    const rounds=data[key].length;
    const cells=data[key].flat().filter(c=>c[3]).length;
    const el=document.createElement('div');
    el.className='metric'+(key===policy?' active':'');
    el.innerHTML=`${names[key]}<strong>${rounds} rounds</strong><small>${cells} cells · ${(cells/rounds).toFixed(2)} per round</small>`;
    return el;
  });
  document.querySelector('.numbers').replaceChildren(...metrics);
  render();
}
function stop(){
  clearInterval(timer);
  timer=null;
  $('play').textContent=at===data?.[policy]?.length?'↻':'▶';
  $('play').setAttribute('aria-label',at===data?.[policy]?.length?'Replay':'Play');
}
function play(){
  if(!data)return;
  if(at===data[policy].length){at=0;render();}
  $('play').textContent='Ⅱ';
  $('play').setAttribute('aria-label','Pause');
  timer=setInterval(()=>{at++;render()},Number($('speed').value));
}
function seek(n){at=n;render();stop()}
async function load(){
  const id=++fetchID;
  stop();
  data=null;
  $('lines').textContent='Loading recorded rounds…';
  document.querySelector('.numbers').replaceChildren();
  try{
    const response=await fetch('traces/'+$('prompt').value+'.json');
    if(!response.ok)throw Error();
    const result=await response.json();
    if(id!==fetchID)return;
    data=result;
    at=12;
    choose(policy);
  }catch{
    if(id===fetchID)$('lines').textContent='The replay could not load. Refresh or select another prompt.';
  }
}
tabs.forEach(el=>el.onclick=()=>{if(data)choose(el.dataset.policy)});
$('prompt').onchange=load;
$('play').onclick=()=>timer?stop():play();
$('prev').onclick=()=>seek(at-1);
$('next').onclick=()=>seek(at+1);
$('slider').oninput=e=>seek(Number(e.target.value));
$('speed').onchange=()=>{if(timer){stop();play()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
$('copy').onclick=async()=>{
  const code=document.querySelector('code');
  try{
    await navigator.clipboard.writeText(code.textContent);
    $('copy').textContent='Copied';
  }catch{
    const range=document.createRange();
    range.selectNodeContents(code);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    $('copy').textContent='Selected';
  }
  setTimeout(()=>{$('copy').textContent='Copy'},1800);
};
load();
