const css=selector=>document.querySelector(selector);
const label=(id,name)=>$(id).setAttribute('aria-label',name);
const set=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v};
const read=(k,f)=>{try{return JSON.parse(localStorage['xmas.illustrations.'+k])??f}catch{return f}};
function save(k,v){try{localStorage['xmas.illustrations.'+k]=JSON.stringify(v);return true}catch{return false}}
const zones=[['Rovaniemi','Europe/Helsinki'],['Sapporo','Asia/Tokyo'],['Québec','America/Toronto'],['Zürich','Europe/Zurich']];
let zone=0,hours=false;
function clock(){
 const now=new Date(),[name,timeZone]=zones[zone];
 set('zone',name);set('clock',now.toLocaleTimeString('en-GB',{timeZone,hour:'2-digit',minute:'2-digit'}));
 set('date',now.toLocaleDateString('en-US',{timeZone,weekday:'short',month:'short',day:'numeric'}));
 const m=now.getMonth(),d=now.getDate(),y=now.getFullYear();
 const target=new Date(y+(m===11&&d>25?1:0),11,25);
 const count=hours?Math.max(0,Math.ceil((target-now)/3600000)):Math.round((Date.UTC(target.getFullYear(),11,25)-Date.UTC(y,m,d))/86400000);
 const unit=(hours?'hour':'day')+(count===1?'':'s');
 document.getElementById('days').classList.toggle('long',hours||count>99);const str=count?count+' <small>'+unit+'</small>':'Today';
 if($('days').innerHTML!==str)$('days').innerHTML=str;
 const line=css('#sleigh .copy span');if(line.textContent!==(count?'Christmas in':'Christmas'))line.textContent=count?'Christmas in':'Christmas';
}
clock();setInterval(clock,1000);
$('train').onclick=()=>{zone=(zone+1)%zones.length;clock();burst('train',.24,.3)};
$('sleigh').onclick=()=>{hours=!hours;clock();burst('sleigh',.84,.45)};
const forecasts=[['North Pole','−12°','Light snow',60],['Lapland','−8°','Heavy snow',155],['Zermatt','−2°','Clear skies',0]];
let scene=0;
$('alps').onclick=()=>{scene=(scene+1)%3;const [city,temp,weather]=forecasts[scene];set('place',city);set('temp',temp);set('condition',weather)};
let lit=true;
$('lights').onclick=()=>{lit=!lit;$('lights').setAttribute('aria-checked',lit);if(lit)burst('lights',.66,.34)};
let cookies=read('cookies',3);
let bites=0;function add(n){if(n>0)bites=0;else if(n<0)bites=bites%3+1;cookies=Math.max(0,Math.min(cookies+n,99));set('total',cookies);$('less').disabled=!cookies;$('more').disabled=cookies>=99;if(n){save('cookies',cookies);burst('cookies',.58,.53,n<0?'#ffd883':'#fff6de')}}
add(0);$('more').onclick=()=>add(1);$('less').onclick=()=>add(-1);
const form=css('form'),dialog=css('dialog'),letters=read('letters',[]);
let at=-1,draft='';
function openLetter(index){
 at=index;$('letter').readOnly=at>=0;$('letter').value=at<0?draft:letters[at];
 set('previous',at<0?'Saved letters':(at+1)+' / '+letters.length+'  →');$('previous').hidden=!letters.length;
 set('save',at<0?'Save letter':'New letter');$('save').disabled=at<0&&!$('letter').value.trim();
 if(at<0)$('letter').focus();
}
$('letter').oninput=()=>{draft=$('letter').value;$('save').disabled=!draft.trim()};
$('previous').onclick=()=>openLetter(at<0?letters.length-1:(at+1)%letters.length);
set('count',letters.length);
$('bird').onclick=()=>{dialog.showModal();openLetter(-1)};
css('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{const b=dialog.getBoundingClientRect();if(e.clientX<b.x||e.clientY<b.y||e.clientX>b.right||e.clientY>b.bottom)dialog.close()};
form.onsubmit=e=>{e.preventDefault();if(at>=0){openLetter(-1);return}
 if(!draft.trim())return;letters.push(draft.trim());draft='';save('letters',letters);set('count',letters.length);dialog.close();burst('bird',.16,.51)};
// A music-box arrangement of the traditional carol, synthesized on demand.
let notes=[],songOrigin=0,jump=-10;
let audio,bus,musicTimer,playing=false;
function soundContext(){if(!audio)audio=new AudioContext();audio.resume();return audio}
function chime(midi,t,destination,gain){
 for(const [mult,weight,decay] of [[1,1,1.55],[2,.34,.76],[3.01,.14,.45],[5.06,.07,.23]]){
 const o=audio.createOscillator(),a=audio.createGain();
 o.frequency.value=440*Math.pow(2,(midi-69)/12)*mult;
 a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(gain*weight,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+decay);
 o.connect(a).connect(destination);o.start(t);o.stop(t+decay+.02);
 }}
function play(){
 const ac=soundContext();playing=!playing;
 if(playing){
 bus=ac.createGain();bus.connect(ac.destination);
 const verse='79:3 77 76:2 74:2 72:2 74:2 76:2 72:2 74 76 77 74 76:3 74 72:2 71:2 72:4';
 const bridge='74:3 76 77:2 74:2 76:3 77 79:2 74:2 76 78 79:2 81 83 84:2 83:2 81:2 79:4';
 const ending='79:3 77 76:2 74:2 72:2 74:2 76:2 72:2 81 81 81 81 79:3 77 76:2 74:2 72:4';
 notes=[];songOrigin=ac.currentTime+.045;let step=0;for(const phrase of [verse,verse,bridge,ending]){
  for(const note of phrase.split(' ')){
    const [pitch,duration=1]=note.split(':').map(Number),t=songOrigin+step*.154;notes.push({at:step*.154,duration:duration*.154,pitch});
    chime(pitch,t,bus,.092);if(step%4===0)chime(pitch-12,t,bus,.026);
    step+=duration;
  }}
 musicTimer=setTimeout(play,step*154+950);
 }else{
 clearTimeout(musicTimer);const old=bus;old.gain.setTargetAtTime(0,ac.currentTime,.04);setTimeout(()=>old.disconnect(),260)
 }
 $('music').setAttribute('aria-pressed',playing);
 css('#music .play').classList.toggle('playing',playing);label('music',(playing?'Stop':'Play')+' Deck the Halls')
}
$('music').onclick=play;
let end=0,remaining=1200000;
function timer(){
 if(end){remaining=Math.max(0,end-Date.now());if(!remaining){end=0;
 if(audio)[72,76,79,84].forEach((n,i)=>chime(n,audio.currentTime+.23*i,audio.destination,.07))}}
 const seconds=Math.ceil(remaining/1000),num=n=>String(n).padStart(2,'0');
 set('time',num(Math.floor(seconds/60))+':'+num(seconds%60));
 $('reset').hidden=remaining===1200000&&!end;
 $('start').classList.toggle('playing',!!end);
 label('start',end?'Pause timer':remaining&&remaining<1200000?'Resume timer':'Start timer');
}
$('start').onclick=()=>{if(!end){try{soundContext()}catch{}end=Date.now()+(remaining||1200000)}else{remaining=Math.max(0,end-Date.now());end=0}timer()};
$('reset').onclick=()=>{end=0;remaining=1200000;timer()};
setInterval(()=>{if(end)timer()},250);
