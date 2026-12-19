// Draggable motif repeat, with the same pattern on either side of the seam.
const $=id=>document.getElementById(id);
const alt=document.body.classList.contains("alt"), reduced=matchMedia("(prefers-reduced-motion:reduce)");
function knitting(){
 const box=$('knit'); box.querySelector('canvas').remove();
 const alt=document.documentElement.classList.contains('cut');
 let colors=alt?1:0,shift=0,last=-1,hold=0,start=null,didDrag=false;
 let c={width:576};
 function weave(){
 const block=Ink.tiles(colors);
 box.innerHTML=Ink.svg(block+Ink.group(block,'translate(400 0)'),800);
 last=-1;draw(0)
 }
 function draw(dt){
  if(!start&&performance.now()>hold&&!reduced.matches)shift+=dt*20;
  const p=(shift%1152+1152)%1152;if(p===last)return;last=p;
  box.firstChild.style.transform='translateX('+(-p/2304*100)+'%)';
 }
 function move(px){shift+=px*c.width/box.offsetWidth;hold=performance.now()+2600;draw(0)}
 box.onpointerdown=e=>{start=[e.clientX,shift];didDrag=false;box.setPointerCapture(e.pointerId)};
 box.onpointermove=e=>{if(start){const d=start[0]-e.clientX;if(Math.abs(d)>4)didDrag=true;if(didDrag){shift=start[1];move(d)}}};
 box.onpointerup=box.onpointercancel=()=>start=null;
 box.onwheel=e=>{if(e.deltaX||e.shiftKey){e.preventDefault();move(e.deltaX||e.deltaY)}};
 box.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-55:55)}};
 box.onclick=e=>{if(didDrag&&e.detail)return;colors=(colors+1)%4;shift+=reduced.matches?576:0;weave()};
 weave();return draw;
}
const drawKnit=knitting();
