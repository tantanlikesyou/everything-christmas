// Local demos drawn from the skill's worked examples. All values are sample data.
(() => {
  const seq = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const svg = (body, box='0 0 100 100', cls='') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
  const art = (x,y,w,h,body,cls='') => `<div class="ec-art ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${body}</div>`;
  const hd = text => `<div class="hd">${text}</div>`;
  const value = (text='',unit='') => `<div class="ec-value"><span data-number>${text}</span><small>${unit}</small></div>`;
  const note = text => `<span class="ec-note" data-note>${text}</span>`;
  const label = () => `<div class="ec-center"><b class="ec-title" data-label></b>${note('')}</div>`;

  const pop = (el, frames, ms=540) => {
    if (el && !reduceMotion.matches) el.animate(frames, {duration:ms,easing:'cubic-bezier(.2,.75,.3,1)'});
  };
  function demo(id,name,theme,wrap,count,markup,paint,recipe) {
    return {name, cls:`ec-card ec-${id} ${theme}`,wrap,recipe,
      minimal:markup(),
      build(card,{state,changed}){
        state.index ??= 0;
        card.tabIndex=0;
        card.setAttribute('role','button');
        const tap=()=>{state.index=(state.index+1)%count;changed()};
        card.addEventListener('click',tap);
        card.addEventListener('keydown',e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat) tap();}
        });
        const find=s=>card.querySelector(s);
        const set=(s,text)=>{const el=find(s);if(el)el.textContent=text;};
        return touched=>{
          paint({card,touched,i:state.index,find,set,
            number:n=>set('[data-number]',n),note:n=>set('[data-note]',n),title:n=>set('[data-label]',n)});
          card.setAttribute('aria-label',card.textContent.replace(/\s+/g,' ').trim() || name);
        };
      }
    };
  }
  const weatherIcon = i=>svg((i%3===0 ?
    '<circle cx="64" cy="19" r="17" fill="#fff6c5"/><circle cx="73" cy="13" r="15" fill="#477cb7"/>' :
    '<circle cx="60" cy="24" r="20" fill="#ffcf43"/>')+
    (i%3===2?'':'<path d="M20 62a14 14 0 1 1 3-28 21 21 0 0 1 41 3 13 13 0 1 1 3 25Z" fill="white"/>')+
    (i%3===0?'<path stroke="#fff" stroke-linecap="round" stroke-width="6" d="M29 74h.1M45 78h.1M61 74h.1"/>':''),'0 0 88 82');

  const weather = demo('weather','Weather','dk','midnight',3,()=>
    `<div class="ec-city"></div>${value('','')}${note('')}<div class="ec-cloud"></div>`+
    ('<div class="ec-forecast"></div>'),
    ({i,card,find,set,number,note,touched})=>{
      set('.ec-city',['Oslo','Québec','Sapporo'][i]);number(['−3°','−6°','1°'][i]);note(['Light snow','Snow showers','Flurries'][i]);
      find('.ec-cloud').innerHTML=weatherIcon(0);
       find('.ec-forecast').innerHTML=seq(5,j=>`<span>${j+5}pm${weatherIcon(j<2?1:0)}<b>${[-3,-6,1][i]-Math.floor(j/2)}°</b></span>`);

    });

  const colors=['#ff395a','#a9ef3c','#40dcef'];
  const activity=demo('activity','Activity','dk','velvet',4,()=>
    `<div class="ec-title">Activity</div>${art(9,36,109,117,svg(seq(3,j=>{
      const r=43-j*13;
      const circle=(c,extra)=>`<circle cx="50" cy="50" r="${r}" pathLength="100" stroke="${c}" stroke-width="10" fill="none" ${extra}/>`;
      return circle(colors[j],'opacity=".21"')+circle(colors[j],`class="ec-progress" stroke-linecap="round" transform="rotate(-90 50 50)"`);
    })))}<div class="ec-metrics">${['Move','Exercise','Stand'].map((v,j)=>`<div>${v}<br><b style="color:${colors[j]}"></b></div>`).join('')}</div>`,
    ({i,card,touched})=>{
      const vals=[368+i*44,18+i*4,9+i];
      card.querySelectorAll('.ec-progress').forEach((el,j)=>{
        el.style.strokeDasharray=`${100*vals[j]/[500,30,12][j]} 100`;
        el.style.transition='stroke-dasharray .7s';
      });
      card.querySelectorAll('.ec-metrics b').forEach((el,j)=>el.textContent=vals[j]);

    });

  const cups=demo('cups','Cups today','lt','linen',9,()=>
    hd('Cups today')+value('',' of 8')+`<div class="ec-steps dots">${seq(8,()=>'<i></i>')}</div><span class="ec-plus">+</span>`+
    (art(92,70,62,85,svg('<path d="M16 6H84L75 94H25Z" fill="#ddf2ff" stroke="#82b8ec" stroke-width="4"/><path class="ec-water" fill="#48a9f8"/>'))),
    ({card,i,number,find,touched})=>{
      const n=(5+i)%9;number(n);card.classList.toggle('warm',n>0);card.classList.toggle('full',n===8);
      card.querySelectorAll('.dots i').forEach((el,j)=>el.classList.toggle('on',j<n));
      const y=89-9*n;
      find('.ec-water').setAttribute('d',`M${28-n} ${y}q15 -5 25 0t${19+2*n} 0L71 89H29Z`);
      if(touched)pop(find('.ec-plus'),[{scale:.8},{scale:1.1},{scale:1}]);
    },'coc');

  const clock=demo('clock','World clock','lt','tartan',4,()=>
    svg(seq(60,j=>`<g transform="rotate(${j*6} 75 75)">${`<path d="M75 5v${j%5?4:10}" stroke="currentColor" opacity="${j%5?.3:1}" stroke-width="${j%5?1:3}" stroke-linecap="round"/>`}</g>`)+
      '<g stroke="currentColor" stroke-linecap="round"><path class="ec-hand" d="M75 75V34" stroke-width="6"/><path class="ec-hand" d="M75 75V20" stroke-width="4"/></g><path d="M75 83V14" transform="rotate(171 75 75)" stroke="#ed4b28" stroke-width="1.6"/><circle cx="75" cy="75" r="4" fill="#ed4b28"/>','0 0 150 150','ec-dial')+'<span class="ec-zone"></span>',
    ({card,i,set,touched})=>{
      set('.ec-zone',['London','New York','Paris','Tokyo'][i]);
      card.querySelectorAll('.ec-hand').forEach((el,j)=>el.style.transform=`rotate(${j?54:[304.5,154.5,334.5,214.5][i]}deg)`);

    });

  const air=demo('air','Air quality','lt','gilt',3,()=>hd('Air quality')+value()+note('')+
    (
    art(15,106,140,45,svg(seq(6,j=>`<rect x="${j*23}" y="17" width="21" height="9" rx="3" fill="${['#35b47a','#eac840','#f4923b','#e03e49','#854d9c','#702735'][j]}"/>`)+'<circle class="ec-pointer" cy="21" r="6" fill="#111" stroke="#fff" stroke-width="2"/>','0 0 140 45'))),
    ({i,card,number,note,find})=>{
      number([42,78,21][i]);note(['Good','Moderate','Good'][i]);card.style.setProperty('--fog',[.1,.4,.03][i]);
      find('.ec-pointer').setAttribute('cx',[19,36,9][i]);
    },'aq');

  const budget=demo('budget','Budget','lt','gingham',3,()=>hd('Budget')+
    art(41,27,88,81,svg(seq(3,j=>`<circle class="bud-w" cx="50" cy="50" r="32" fill="none" stroke="${(['#ffa85c','#7264d7','#5eb7ac'])[j]}" stroke-width="${21}" pathLength="100" stroke-dasharray="${[44,29,24][j]} 100" stroke-dashoffset="-${[0,45,75][j]}" transform="rotate(-90 50 50)"/>`)),'bud-p')+label(),
    ({i,card,title,note})=>{
      title(['Gifts 45%','Food 30%','Travel 25%'][i]);note(['$270 of $600','$180 of $600','$150 of $600'][i]);
      card.querySelectorAll('.bud-w').forEach((el,j)=>{el.classList.toggle('on',i===j);el.style.opacity=i===j?1:.72});
    },'bud');

  const screen=demo('screen','Screen time','lt','pines',7,()=>hd('Screen time')+value()+
    '<div class="ec-bars"></div>',({i,find,set,touched})=>{
      const data=[52,95,73,125,64,108,81], selected=(i+3)%7;
      find('.ec-value').innerHTML=`${Math.floor(data[selected]/60)}<small>h</small> ${data[selected]%60}<small>m</small>`;
      find('.ec-bars').innerHTML=seq(7,j=>{
        const h=Math.round(data[j]*.43);
        let block=`<i style="height:${h}px"></i>`;
        return `<div class="ec-column ${j===selected?'on':''}">${block}${'MTWTFSS'[j]}</div>`;
      });
      if(touched)pop(find('.ec-column.on'),[{translate:'0 0'},{translate:'0 -5px'},{translate:'0 0'}]);
    });
  const sleep=demo('sleep','Sleep','dk','midnight',3,()=>
    '<div class="ec-title">Sleep</div>'+value()+note('')+'<div class="ec-waves"></div>',
    ({i,set,note,find,touched})=>{
      find('.ec-value').innerHTML=['7<small>h</small> 46<small>m</small>','8<small>h</small> 12<small>m</small>','6<small>h</small> 55<small>m</small>'][i];
      note(['Last night','Sunday','Saturday'][i]);
      const heights=[16,21,39,37,30,18,11,31,33,22,12,26,34,22,17,27,15,7];
      find('.ec-waves').innerHTML=svg(seq(18,j=>{
        const h=heights[(j+i*5)%18],x=8*j;
        return `<g class="ec-house"><rect x="${x}" y="${52-h}" width="6" height="${h}" rx="3" fill="${h>30?'#99abff':h>20?'#c285f7':'#6cc5f9'}"/></g>`;
      }),'0 0 142 54');
      if(touched&&!reduceMotion.matches)find('.ec-waves').querySelectorAll('g').forEach((el,j)=>el.animate([{scale:'1 0'},{scale:'1 1'}],{duration:390,delay:j*25,fill:'backwards'}));
    });
  const door=demo('door','Front door','dk','marble',2,()=>
    hd('Front door')+'<div class="ec-value" style="font-size:25px"></div>'+note('')+
    (
      art(16,94,53,55,svg('<rect x="14" y="41" width="72" height="54" rx="14" fill="#80d9b4"/><path class="ec-shackle" d="M28 44V28a22 22 0 0 1 44 0V44" fill="none" stroke="#80d9b4" stroke-width="10"/><circle cx="50" cy="66" r="7" fill="#133b36"/>'))),
    ({i,note,card,find,set})=>{
      card.classList.toggle('open',!!i);set('.ec-value',i?'Unlocked':'Locked');note(i?'Just now':'Since 6:40 pm');
      find('.ec-shackle').style.transform=i?'translateY(-9px) rotate(-17deg)':'none';
    },'dor');

  const snow=demo('depth','Fresh snow','dk','velvet',4,()=>hd('Fresh snow')+
    `<div class="ec-front">${value('',' cm')}${note('')}</div>`+
    (
    '<div class="ec-depthmeter"></div>'),
    ({i,number,note,find,card})=>{
      const n=[12,18,25,6][i];number(n);note(n>20?'Deep snow':n>10?'Good covering':'Light dusting');
      card.style.setProperty('--k',n/38);
      find('.ec-depthmeter').innerHTML=seq(12,j=>`<i style="height:${(j%5)*5+n/2+4}px"></i>`);
    },'snw');

  const kettle=demo('kettle','Kettle','lt','snow',4,()=>hd('Kettle')+
    art(42,28,86,79,
    svg('<circle cx="50" cy="50" r="42" stroke="#efeff1" fill="none" stroke-width="7"/><circle class="ec-heat" cx="50" cy="50" r="42" stroke="#e56032" stroke-linecap="round" fill="none" stroke-width="7" pathLength="100" transform="rotate(-90 50 50)"/><text x="50" y="60" text-anchor="middle" fill="#232323" font-size="29" font-weight="600"></text>'),'ktl-p')+label(),
    ({i,card,find,set,note,title})=>{
      const n=[25,60,85,100][i];card.style.setProperty('--k',n/100);card.classList.toggle('heat',i>0);
      title(['Tap to boil','Heating · 60°','Heating · 85°','Ready'][i]);note('1.2 litres');
      {set('text',n+'°');find('.ec-heat').style.strokeDasharray=n+' 100';}
    },'ktl');

  const sun=demo('sun','Sunset','lt','pines',2,()=>'<div class="ec-title"></div>'+value()+
    art(0,62,170,100,svg('<path d="M8 76Q83 -32 163 76" stroke="currentColor" opacity=".7" fill="none" stroke-dasharray="3 4"/><circle class="ec-sundot" fill="#ffb41e" stroke="#ffedab" stroke-width="3" r="11"/>','0 0 170 100'))+
    (art(0,98,170,72,svg('<path fill="#e99062" d="M0 32 53 8 125 60H0Z"/><path fill="#bc5d53" d="M10 72 120 12 170 45V72Z"/><path fill="#823c44" d="M0 45Q74 80 170 18V72H0Z"/>','0 0 170 72'))),
    ({i,number,find,title})=>{
      title(i?'Sunrise':'Sunset');number(i?'7:09':'4:32');
      const el=find('.ec-sundot');el.setAttribute('cx',i?60:111);el.setAttribute('cy',28);

    });

  const calendar=demo('calendar','Calendar','lt','felt',31,()=>
    '<div class="ec-title ec-spread">December <span class="ec-note">2026</span></div><div class="ec-grid"></div>',
    ({i,find,card,touched})=>{
      const n=(18+i)%31+1;
      find('.ec-grid').innerHTML=seq(7,j=>`<b>${'MTWTFSS'[j]}</b>`)+'<i></i>'+seq(31,j=>`<span class="${j+1===n?'on':''}">${j+1}</span>`);
      if(touched)pop(find('.ec-grid .on'),[{scale:.4},{scale:1.12},{scale:1}]);
      card.dataset.day=n;
    });
  const tasks=demo('tasks','Tasks','lt','linen',4,()=>
    '<div class="ec-title ec-spread">Today <span data-count></span></div><div class="ec-tasks"></div>',
    ({i,set,find,touched})=>{
      const n=(i+1)%4;set('[data-count]',n+'/3');
      find('.ec-tasks').innerHTML=seq(3,j=>`<div class="ec-task ${j<n?'on':''}"><span class="ec-check">${j<n?'✓':''}</span><span class="ec-task-name">${['Buy gifts','Wrap parcels','Mail cards'][j]}</span></div>`);
      const check=find('.ec-tasks').children[n-1]?.firstElementChild;
      if(touched&&check){pop(check,[{scale:.8},{scale:1.12},{scale:1}]);}
    });

  const [reading]=WIDGETS;
  WIDGETS.splice(0,WIDGETS.length,weather,budget,activity,clock,cups,screen,air,sleep,door,
    calendar,kettle,snow,tasks,sun,reading);
})();
