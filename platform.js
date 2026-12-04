(function(){
  function init(){
    // Add a consistent, accessible breadcrumb to every internal DOF page.
    const internalHeader=document.querySelector('.p-header');
    const pageMain=document.querySelector('main');
    // Add the magazine descriptor beside the DOF mark on every page.
    document.querySelectorAll('.brand,.p-brand').forEach(brand=>{
      if(!brand.querySelector('.brand-magazine')){
        const descriptor=document.createElement('span');
        descriptor.className='brand-magazine';
        descriptor.textContent='MAGAZINE';
        const mark=brand.querySelector('.brand-mark');
        if(mark) mark.insertAdjacentElement('afterend',descriptor);
        else brand.appendChild(descriptor);
      }
    });
    if(internalHeader && pageMain && !document.querySelector('.dof-breadcrumb')){
      const file=(location.pathname.split('/').pop()||'index.html').toLowerCase();
      const routes={
        'learn.html':[['Home','index.html'],['Learn',null]],
        'magazine.html':[['Home','index.html'],['Magazine',null]],
        'tutorials.html':[['Home','index.html'],['Explore','magazine.html'],['Tutorials & Tech Tips',null]],
        'reviews.html':[['Home','index.html'],['Explore','magazine.html'],['Equipment & Software Reviews',null]],
        'photo-stories.html':[['Home','index.html'],['Explore','magazine.html'],['Photo Stories & Galleries',null]],
        'interviews.html':[['Home','index.html'],['Explore','magazine.html'],['Photographer Interviews',null]],
        'behind-the-image.html':[['Home','index.html'],['Explore','magazine.html'],['Stories Behind the Images',null]],
        'photo-essays.html':[['Home','index.html'],['Explore','magazine.html'],['Reports & Photo Essays',null]],
        'opinion.html':[['Home','index.html'],['Explore','magazine.html'],['Opinion & Debate',null]],
        'resources.html':[['Home','index.html'],['Community','community.html'],['Resources & Events',null]],
        'community.html':[['Home','index.html'],['Community',null]],
        'artists.html':[['Home','index.html'],['Community','community.html'],['Artists',null]],
        'vip.html':[['Home','index.html'],['Community','community.html'],['Artist VIP',null]],
        'market.html':[['Home','index.html'],['Market',null]],
        'artist-store.html':[['Home','index.html'],['Market','market.html'],['Artist Store',null]],
        'auth.html':[['Home','index.html'],['Join DOF',null]],
        'dashboard.html':[['Home','index.html'],['Account','dashboard.html'],['Dashboard',null]],
        'blog.html':[['Home','index.html'],['Journal',null]],
        'article.html':[['Home','index.html'],['Journal','blog.html'],['Article',null]],
        'editor.html':[['Home','index.html'],['Editorial Desk',null]]
      };
      const crumbs=routes[file];
      if(crumbs){
        const nav=document.createElement('nav');
        nav.className='dof-breadcrumb';
        nav.setAttribute('aria-label','Breadcrumb');
        const list=document.createElement('ol');
        crumbs.forEach((item,index)=>{
          const li=document.createElement('li');
          if(index===crumbs.length-1){
            const current=document.createElement('span');
            current.setAttribute('aria-current','page');
            current.textContent=item[0];
            li.appendChild(current);
          }else{
            const link=document.createElement('a');
            link.href=item[1];
            link.textContent=item[0];
            li.appendChild(link);
          }
          list.appendChild(li);
        });
        nav.appendChild(list);
        internalHeader.insertAdjacentElement('afterend',nav);
      }
    }
// Keep internal-page navigation visible while scrolling, matching the homepage header.
  const stickyStyle=make('style',{},document.head);
  stickyStyle.textContent='.p-header{position:sticky;top:0;z-index:1000;background:var(--paper,#f3f4ed)}.p-header .p-submenu{z-index:1002}.p-footer,.site-footer{flex-wrap:wrap}.dof-secondary-footer{background:#102f3a;color:#d6e1dc;padding:19px 8vw;display:flex;justify-content:center;gap:clamp(15px,3vw,34px);flex-wrap:wrap;border-top:1px solid #ffffff20}.dof-secondary-footer a{font:700 9px var(--sans,Arial);letter-spacing:1px;color:#d6e1dc;text-transform:uppercase}.dof-secondary-footer a:hover{color:#b7d0b8}.dof-legal-line{flex:0 0 100%;width:100%;padding:16px 8vw;background:#081e25;color:#aebfba;text-align:center;font:9px/1.7 var(--sans,Arial);letter-spacing:.45px}@media(max-width:700px){.dof-secondary-footer{padding:18px 6vw;gap:14px 20px}.dof-legal-line{padding:14px 6vw}}';
  // A consistent secondary navigation and shared copyright on every DOF page.
  const footer=document.querySelector('.site-footer,.p-footer');
  if(footer&&!document.querySelector('.dof-secondary-footer')){
    const secondary=make('nav',{class:'dof-secondary-footer','aria-label':'Secondary navigation'},null);
    [['Home','index.html'],['Magazine','magazine.html'],['Learn','learn.html'],['Community','community.html'],['Artists','artists.html'],['Resources','resources.html'],['Market','market.html'],['Contact','community.html#submissions']].forEach(([label,href])=>make('a',{href,text:label},secondary));
    footer.parentNode.insertBefore(secondary,footer);
  }
  if(footer&&!footer.querySelector('.dof-legal-line')){
    make('div',{class:'dof-legal-line',text:'© '+new Date().getFullYear()+' Julieth Elizabet Barreto & Rolando Camelo. All rights reserved.'},footer);
  }
  const installBtn=document.querySelector('[data-install]');
  let deferred=null;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(installBtn)installBtn.hidden=false});
  if(installBtn)installBtn.addEventListener('click',async()=>{if(!deferred){alert('To install DOF, use your browser menu and choose “Install app” or “Add to Home Screen”.');return}deferred.prompt();await deferred.userChoice;deferred=null;installBtn.hidden=true});
  const style=document.createElement('style');
  style.textContent=`
  .dof-skip-link{position:fixed;z-index:10001;top:8px;left:8px;transform:translateY(-160%);background:#fff;color:#102f3a;padding:12px 16px;border:3px solid #102f3a;border-radius:6px;font-weight:700}.dof-skip-link:focus{transform:translateY(0)}\n    .dof-float{position:fixed;z-index:9998;bottom:18px;border:0;border-radius:999px;padding:13px 17px;background:#102f3a;color:#fff;font:700 13px Arial,sans-serif;box-shadow:0 4px 18px #0003;cursor:pointer}
  .dof-chat-launch{right:18px}.dof-access-launch{left:18px;background:#477b64}
  .dof-float:focus-visible,.dof-panel button:focus-visible,.dof-panel a:focus-visible,.dof-panel input:focus-visible{outline:3px solid #e0a800;outline-offset:3px}
  .dof-panel{position:fixed;z-index:9999;bottom:76px;width:min(370px,calc(100vw - 28px));max-height:min(70vh,620px);overflow:auto;background:#fff;color:#102f3a;border:2px solid #102f3a;border-radius:14px;box-shadow:0 8px 32px #0004;padding:16px;font:14px/1.5 Arial,sans-serif}
  .dof-chat-panel{right:14px}.dof-access-panel{left:14px}
  .dof-panel[hidden]{display:none}.dof-panel h2{font:700 19px Arial,sans-serif;margin:0 0 10px}.dof-panel button,.dof-panel select,.dof-panel input{font:inherit}.dof-panel button{cursor:pointer}.dof-panel .dof-close{float:right;border:0;background:transparent;font-size:22px;padding:0 6px}
  .dof-chat-log{height:240px;overflow:auto;border:1px solid #ccd5d2;padding:10px;margin:12px 0;border-radius:8px;background:#f7f9f7}
  .dof-chat-msg{padding:9px 11px;border-radius:9px;margin:7px 0;white-space:pre-wrap}.dof-chat-bot{background:#e7eee8}.dof-chat-user{background:#dcebf0;margin-left:22px}
  .dof-chat-form{display:flex;gap:7px}.dof-chat-form input{min-width:0;flex:1;padding:10px;border:1px solid #788b88;border-radius:7px}.dof-chat-form button,.dof-chip,.dof-control{padding:9px 11px;border:1px solid #607773;border-radius:7px;background:#f4f7f3;color:#102f3a}
  .dof-chat-quick{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.dof-chip{font-size:12px}
  .dof-access-controls{display:grid;gap:10px}.dof-access-controls fieldset{border:1px solid #ccd5d2;border-radius:8px;padding:9px}.dof-access-controls legend{font-weight:700}.dof-access-controls .dof-row{display:flex;gap:7px;flex-wrap:wrap}
  body.dof-large{font-size:112%}body.dof-larger{font-size:125%}
  body.dof-large p,body.dof-large li,body.dof-large label,body.dof-large a,body.dof-large button{font-size:1.08em}
  body.dof-larger p,body.dof-larger li,body.dof-larger label,body.dof-larger a,body.dof-larger button{font-size:1.16em}
  body.dof-spaced p,body.dof-spaced li,body.dof-spaced label{line-height:2!important;letter-spacing:.035em}
  body.dof-dark{background:#121a1d!important;color:#f3f5f4!important}body.dof-dark main,body.dof-dark section,body.dof-dark article,body.dof-dark header,body.dof-dark footer{background-color:#182326!important;color:#f3f5f4!important}body.dof-dark p,body.dof-dark li,body.dof-dark h1,body.dof-dark h2,body.dof-dark h3,body.dof-dark a{color:#f3f5f4!important}
  body.dof-contrast{filter:contrast(1.45)}body.dof-contrast .dof-panel{filter:none}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;transition-duration:.01ms!important}}
  /* DOF identity, refined assistant panels and responsive floating controls */
  .brand-magazine{display:inline-block;font:700 9px/1 var(--sans,Arial,sans-serif);letter-spacing:2.5px;color:#477b64;margin-left:10px;padding-left:11px;border-left:1px solid rgba(16,47,58,.22);vertical-align:middle}
  .p-brand .brand-magazine{font-size:8px;letter-spacing:2px}
  .dof-float{min-height:46px;padding:13px 19px;border:1px solid rgba(255,255,255,.72);box-shadow:0 8px 24px rgba(9,35,42,.22);letter-spacing:.15px;transition:transform .2s,box-shadow .2s}
  .dof-float:hover{transform:translateY(-2px);box-shadow:0 11px 28px rgba(9,35,42,.28)}
  .dof-chat-launch{right:22px;background:#102f3a}
  .dof-access-launch{left:22px;background:#477b64}
  .dof-panel{width:min(410px,calc(100vw - 36px));max-height:min(76vh,680px);padding:22px;border:1px solid #d8e2dc;border-radius:18px;box-shadow:0 18px 55px rgba(8,32,39,.24);font:14px/1.6 var(--sans,Arial,sans-serif)}
  .dof-chat-panel{right:18px;display:flex;flex-direction:column;gap:10px}
  .dof-access-panel{left:18px}
  .dof-panel h2{font:600 23px/1.2 var(--serif,Georgia,serif);letter-spacing:-.3px;color:#102f3a;margin:2px 35px 7px 0}
  .dof-panel>p{font-size:12px;line-height:1.7;color:#627675;margin:0 0 5px}
  .dof-panel .dof-close{position:absolute;right:13px;top:12px;width:36px;height:36px;border-radius:50%;background:#edf2ed;color:#102f3a;font-size:23px;line-height:1}
  .dof-chat-log{height:clamp(170px,32vh,270px);flex:1 1 auto;min-height:130px;border:1px solid #e0e8e2;border-radius:13px;background:#f7f9f5;padding:12px;margin:2px 0;overscroll-behavior:contain}
  .dof-chat-msg{max-width:92%;padding:11px 13px;border-radius:13px;font-size:12px;line-height:1.65;overflow-wrap:anywhere}
  .dof-chat-bot{background:#e8efe8;color:#24433f;border-bottom-left-radius:4px}
  .dof-chat-user{background:#102f3a;color:#fff;margin-left:auto;border-bottom-right-radius:4px}
  .dof-chat-quick{gap:7px;margin:0 0 2px}
  .dof-chip,.dof-control{border:1px solid #cbd9cf;border-radius:999px;background:#f4f7f2;color:#244b45;padding:9px 13px;font-size:11px;font-weight:600;line-height:1.35}
  .dof-chip:hover,.dof-control:hover{background:#e5eee5;border-color:#7d9c87}
  .dof-chat-form{display:flex;gap:8px;align-items:stretch;padding-top:10px;border-top:1px solid #e4ebe5}
  .dof-chat-form input{width:100%;min-height:46px;padding:11px 13px;border:1px solid #c8d5ce;border-radius:11px;background:#fff;color:#102f3a;font:13px var(--sans,Arial,sans-serif)}
  .dof-chat-form button{flex:0 0 auto;min-width:76px;border:0;border-radius:11px;background:#102f3a;color:#fff;padding:10px 15px;font-size:12px;font-weight:700}
  .dof-access-controls{gap:13px}
  .dof-access-controls fieldset{min-width:0;border:1px solid #dce5dd;border-radius:13px;padding:13px;background:#fafbf8}
  .dof-access-controls legend{padding:0 5px;color:#315d52;font-size:11px;font-weight:700}
  .dof-access-controls .dof-row{gap:7px}
  .dof-access-controls label{display:flex;align-items:center;gap:9px;font-size:12px;color:#344f4b}
  .dof-access-controls select{max-width:100%;min-height:42px;border:1px solid #cbd9cf;border-radius:9px;background:#fff;padding:8px;color:#102f3a}
  .dof-access-controls input[type=checkbox]{width:18px;height:18px;accent-color:#477b64}
  .dof-access-controls .dof-control{white-space:normal}
  .dof-access-controls p{font-size:11px;line-height:1.6;color:#687b76}
  @media(max-width:700px){
    .brand-magazine{font-size:8px;letter-spacing:1.7px;margin-left:7px;padding-left:8px}
    .dof-float{position:fixed;bottom:10px;width:calc(50% - 16px);min-height:48px;padding:11px 8px;border-radius:13px;font-size:11px;line-height:1.2;white-space:normal;text-align:center}
    .dof-chat-launch{right:10px;left:auto}
    .dof-access-launch{left:10px;right:auto}
    .dof-panel{position:fixed;left:10px!important;right:10px!important;bottom:70px!important;width:auto;max-width:none;max-height:calc(100dvh - 88px);padding:18px 15px;border-radius:17px;overflow-y:auto;overscroll-behavior:contain}
    .dof-chat-log{height:clamp(120px,27vh,220px);min-height:105px}
    .dof-panel h2{font-size:21px}
    .dof-chat-form input{min-width:0;font-size:16px}
    .dof-chat-form button{min-width:68px}
    .dof-access-controls .dof-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
    .dof-access-controls .dof-control{min-width:0}
  }
  @media(max-width:380px){
    .brand-magazine{font-size:7px;letter-spacing:1.2px;margin-left:5px;padding-left:6px}
    .dof-float{font-size:10px}
    .dof-panel{padding:16px 12px}
  }
  `;
  document.head.appendChild(style);
  const saved=(()=>{try{return JSON.parse(localStorage.getItem('dof-accessibility')||'{}')}catch(e){return {}}})();
  const state={size:saved.size||'normal',dark:!!saved.dark,contrast:!!saved.contrast,spacing:!!saved.spacing,language:saved.language||'en'};
  const apply=()=>{document.body.classList.toggle('dof-large',state.size==='large');document.body.classList.toggle('dof-larger',state.size==='larger');document.body.classList.toggle('dof-dark',state.dark);document.body.classList.toggle('dof-contrast',state.contrast);document.body.classList.toggle('dof-spaced',state.spacing);try{localStorage.setItem('dof-accessibility',JSON.stringify(state))}catch(e){}};
  apply();
  function make(tag,attrs,parent,html){const el=document.createElement(tag);Object.entries(attrs||{}).forEach(([k,v])=>{if(k==='class')el.className=v;else if(k==='text')el.textContent=v;else el.setAttribute(k,v)});if(html!==undefined)el.innerHTML=html;if(parent)parent.appendChild(el);return el}
  const accessBtn=make('button',{class:'dof-float dof-access-launch',type:'button','aria-expanded':'false','aria-controls':'dof-access-panel',text:'Accessibility / Inclusión'},document.body);
  const access=make('section',{class:'dof-panel dof-access-panel',id:'dof-access-panel',hidden:'', 'aria-label':'Accessibility preferences'},document.body);
  const accessClose=make('button',{class:'dof-close',type:'button','aria-label':'Close accessibility panel',text:'×'},access);
  make('h2',{text:'Personaliza tu experiencia / Customize your experience'},access);
  const controls=make('div',{class:'dof-access-controls'},access);
  const sizeSet=make('fieldset',{},controls);make('legend',{text:'Text size / Tamaño del texto'},sizeSet);
  const sizeRow=make('div',{class:'dof-row'},sizeSet);
  [['normal','Normal'],['large','Large / Grande'],['larger','Very large / Muy grande']].forEach(([v,t])=>{const b=make('button',{class:'dof-control',type:'button',text:t},sizeRow);b.addEventListener('click',()=>{state.size=v;apply()})});
  const options=make('fieldset',{},controls);make('legend',{text:'Display / Pantalla'},options);
  [['dark','Dark mode / Modo oscuro'],['contrast','High contrast / Alto contraste'],['spacing','More spacing / Mayor espaciado']].forEach(([k,t])=>{const lab=make('label',{},options);const cb=make('input',{type:'checkbox'},lab);cb.checked=state[k];make('span',{text:t},lab);cb.addEventListener('change',()=>{state[k]=cb.checked;apply()})});
  const themeSaved=(()=>{try{return localStorage.getItem('dof-visual-theme')||'original'}catch(e){return 'original'}})();
  const themes={
    original:{ink:'#102f3a',blue:'#1b5361',green:'#477b64',sage:'#a8bda9',paper:'#f3f4ed',line:'rgba(16,47,58,.17)'},
    antique:{ink:'#49382d',blue:'#725b45',green:'#8a7650',sage:'#c6b58c',paper:'#f1e8d7',line:'rgba(73,56,45,.2)'},
    surrealist:{ink:'#241b3b',blue:'#315b72',green:'#a05b76',sage:'#d5b66d',paper:'#eee9f3',line:'rgba(36,27,59,.18)'},
    impressionist:{ink:'#344b55',blue:'#6e9b9a',green:'#789b83',sage:'#e1b99e',paper:'#f3eee5',line:'rgba(52,75,85,.17)'}
  };
  function applyTheme(value){
    const palette=themes[value]||themes.original;
    const root=document.documentElement;
    Object.entries(palette).forEach(([key,color])=>root.style.setProperty('--'+key,color));
    try{localStorage.setItem('dof-visual-theme',value)}catch(e){}
  }
  const themeSet=make('fieldset',{},controls);make('legend',{text:'Visual mood / Estilo visual'},themeSet);
  make('p',{text:'Choose a colour atmosphere inspired by art movements. Your selection stays on this device.'},themeSet);
  const themeSelect=make('select',{'aria-label':'Choose visual theme'},themeSet);
  [['original','DOF original / Modern'],['antique','Antique / Clásico'],['surrealist','Surrealist / Surrealista'],['impressionist','Impressionist / Impresionista']].forEach(([value,label])=>make('option',{value,text:label},themeSelect));
  themeSelect.value=themes[themeSaved]?themeSaved:'original';
  applyTheme(themeSelect.value);
  themeSelect.addEventListener('change',()=>applyTheme(themeSelect.value));
  // DOF Experience: one floating home for ambient music and visual themes.
  const experienceBtn=make('button',{class:'dof-float dof-experience-launch',type:'button','aria-expanded':'false','aria-controls':'dof-experience-panel',text:'Your DOF Experience'},document.body);
  const experience=make('section',{class:'dof-panel dof-experience-panel',id:'dof-experience-panel',hidden:'','aria-label':'Your DOF Experience'},document.body);
  const experienceClose=make('button',{class:'dof-close',type:'button','aria-label':'Close experience menu',text:'×'},experience);
  make('h2',{text:'Your DOF Experience'},experience);
  make('p',{text:'Set the atmosphere for your visit. Music is always optional and starts only when you press play.'},experience);
  const experienceControls=make('div',{class:'dof-experience-controls'},experience);
  // Keep the existing palette selector, but place it inside this combined experience menu.
  experienceControls.appendChild(themeSet);
  const musicSet=make('fieldset',{},experienceControls);
  make('legend',{text:'Ambient music / Música ambiental'},musicSet);
  make('p',{text:'Choose a mood. The track will not start until you press Play.'},musicSet);
  const moodSelect=make('select',{'aria-label':'Choose ambient music mood'},musicSet);
  [['','Select a mood / Elige un ambiente'],['forest','Calm · Forest atmosphere / Calma · Bosque'],['jazz','Creative · Smooth jazz / Creatividad · Jazz'],['latin','Vibrant · Latin rhythm / Energía · Ritmo latino'],['vastness','Dreamy · Open spaces / Inspiración · Espacios abiertos']].forEach(([value,label])=>make('option',{value,text:label},moodSelect));
  const audio=make('audio',{preload:'none'},experience);
  audio.loop=true;
  const musicActions=make('div',{class:'dof-row'},musicSet);
  const playBtn=make('button',{class:'dof-control',type:'button',text:'Play / Reproducir'},musicActions);
  const pauseBtn=make('button',{class:'dof-control',type:'button',text:'Pause / Pausar'},musicActions);
  const volumeLabel=make('label',{},musicSet);
  make('span',{text:'Volume / Volumen'},volumeLabel);
  const volume=make('input',{type:'range',min:'0',max:'1',step:'0.05','aria-label':'Music volume'},volumeLabel);
  const savedExperience=(()=>{try{return JSON.parse(localStorage.getItem('dof-experience')||'{}')}catch(e){return {}}})();
  moodSelect.value=['forest','jazz','latin','vastness'].includes(savedExperience.mood)?savedExperience.mood:'';
  volume.value=Number.isFinite(savedExperience.volume)?String(savedExperience.volume):'0.25';
  audio.volume=Number(volume.value);
  const tracks={
    forest:'./public/music/mixkit-forest-mist-whispers-148.mp3',
    latin:'./public/music/mixkit-latin-lovers-39.mp3',
    jazz:'./public/music/mixkit-smooth-like-jazz-24.mp3',
    vastness:'./public/music/mixkit-vastness-184.mp3'
  };
  const musicStatus=make('p',{class:'dof-music-status','aria-live':'polite',text:'Music is off / Música apagada'},musicSet);
  function saveExperience(){try{localStorage.setItem('dof-experience',JSON.stringify({mood:moodSelect.value,volume:Number(volume.value)}))}catch(e){}}
  function chooseTrack(){const key=moodSelect.value;if(!key){audio.pause();audio.removeAttribute('src');musicStatus.textContent='Choose a mood first / Elige primero un ambiente';return}audio.src=tracks[key];audio.load();musicStatus.textContent='Ready to play / Lista para reproducir';saveExperience()}
  if(moodSelect.value)chooseTrack();
  moodSelect.addEventListener('change',()=>{audio.pause();chooseTrack()});
  volume.addEventListener('input',()=>{audio.volume=Number(volume.value);saveExperience()});
  playBtn.addEventListener('click',async()=>{if(!moodSelect.value){musicStatus.textContent='Choose a mood first / Elige primero un ambiente';return}if(!audio.src)chooseTrack();try{await audio.play();musicStatus.textContent='Playing / Reproduciendo'}catch(e){musicStatus.textContent='Playback could not start. Press Play again / No se pudo iniciar. Presiona Reproducir otra vez'}});
  pauseBtn.addEventListener('click',()=>{audio.pause();musicStatus.textContent='Paused / En pausa'});
  audio.addEventListener('error',()=>{musicStatus.textContent='This track could not be loaded / No se pudo cargar esta pista'});
  experienceBtn.addEventListener('click',()=>{const open=experience.hidden;experience.hidden=!open;experienceBtn.setAttribute('aria-expanded',String(open));if(open){access.hidden=true;accessBtn.setAttribute('aria-expanded','false');chat.hidden=true;chatBtn?.setAttribute('aria-expanded','false');experienceClose.focus()}});
  experienceClose.addEventListener('click',()=>{experience.hidden=true;experienceBtn.setAttribute('aria-expanded','false');experienceBtn.focus()});
  const experienceStyle=document.createElement('style');
  experienceStyle.textContent='.dof-experience-launch{right:24px;left:auto;bottom:78px;transform:none;background:#8a7650;white-space:nowrap}.dof-experience-launch:hover{transform:translateY(-2px)}.dof-experience-panel{right:24px;left:auto;bottom:136px;transform:none;width:min(440px,calc(100vw - 36px))}.dof-experience-controls{display:grid;gap:13px}.dof-experience-controls fieldset{min-width:0;border:1px solid #dce5dd;border-radius:13px;padding:13px;background:#fafbf8}.dof-experience-controls legend{padding:0 5px;color:#315d52;font-size:11px;font-weight:700}.dof-experience-controls p{font-size:11px;line-height:1.6;color:#687b76}.dof-experience-controls select{width:100%;min-height:42px;border:1px solid #cbd9cf;border-radius:9px;background:#fff;padding:8px;color:#102f3a}.dof-experience-controls label{display:grid;gap:7px;font-size:12px;color:#344f4b}.dof-experience-controls input[type=range]{width:100%;accent-color:#477b64}.dof-experience-controls .dof-row{display:flex;gap:8px;flex-wrap:wrap}.dof-music-status{margin:8px 0 0!important;font-weight:600}@media(max-width:700px){.dof-experience-launch{bottom:68px;right:12px;left:auto;width:auto;max-width:calc(100vw - 24px);min-height:42px;padding:10px 15px;border-radius:999px;font-size:11px;transform:none}.dof-experience-launch:hover{transform:translateY(-2px)}.dof-experience-panel{left:auto!important;right:10px!important;bottom:122px!important;transform:none;width:min(440px,calc(100vw - 20px));max-width:none;max-height:calc(100dvh - 145px)}.dof-experience-controls .dof-row{display:flex;grid-template-columns:none}}';
  document.head.appendChild(experienceStyle);

  const lang=make('label',{},controls);make('span',{text:'Panel and chat language / Idioma del panel y chat: '},lang);const select=make('select',{},lang);[['en','English'],['es','Español']].forEach(([v,t])=>make('option',{value:v,text:t},select));select.value=state.language;select.addEventListener('change',()=>{state.language=select.value;apply();renderWelcome()});
  const reset=make('button',{class:'dof-control',type:'button',text:'Reset preferences / Restablecer preferencias'},controls);reset.addEventListener('click',()=>{Object.assign(state,{size:'normal',dark:false,contrast:false,spacing:false,language:'en'});select.value='en';themeSelect.value='original';applyTheme('original');controls.querySelectorAll('input[type=checkbox]').forEach(x=>x.checked=false);apply()});
  // Blind and low-vision support: browser text-to-speech controls and a skip link.
  const skip=make('a',{class:'dof-skip-link',href:'#main',text:state.language==='es'?'Saltar al contenido principal':'Skip to main content'},document.body);
  const mainTarget=document.querySelector('main, [role="main"], article');
  if(mainTarget){if(!mainTarget.id)mainTarget.id='main';skip.href='#'+mainTarget.id;if(!mainTarget.hasAttribute('tabindex'))mainTarget.setAttribute('tabindex','-1')}
  const speechSet=make('fieldset',{},controls);
  make('legend',{text:'Blind and low-vision access / Acceso para personas ciegas y con baja visión'},speechSet);
  const speechNote=make('p',{text:'Read the main page content aloud using your browser voice. / Escucha en voz alta el contenido principal con la voz del navegador.'},speechSet);
  const speechRow=make('div',{class:'dof-row'},speechSet);
  const speak=make('button',{class:'dof-control',type:'button',text:'Read page / Leer página'},speechRow);
  const pause=make('button',{class:'dof-control',type:'button',text:'Pause / Pausar'},speechRow);
  const resume=make('button',{class:'dof-control',type:'button',text:'Resume / Continuar'},speechRow);
  const stop=make('button',{class:'dof-control',type:'button',text:'Stop / Detener'},speechRow);
  const speechStatus=make('p',{role:'status','aria-live':'polite',text:''},speechSet);
  const speechSupported=('speechSynthesis' in window)&&('SpeechSynthesisUtterance' in window);
  if(!speechSupported){speak.disabled=true;pause.disabled=true;resume.disabled=true;stop.disabled=true;speechStatus.textContent='Text-to-speech is not available in this browser. Use a screen reader such as NVDA or VoiceOver. / La lectura en voz alta no está disponible en este navegador. Usa un lector de pantalla como NVDA o VoiceOver.'}
  let speechParts=[],speechIndex=0;
  function speakNext(){
    if(!speechSupported||speechIndex>=speechParts.length){speechStatus.textContent=state.language==='es'?'Lectura finalizada.':'Reading finished.';return}
    const part=new SpeechSynthesisUtterance(speechParts[speechIndex++]);
    const lang=(document.documentElement.lang||state.language||'en').toLowerCase();
    part.lang=lang.startsWith('es')?'es-ES':'en-CA';
    part.onend=()=>speakNext();
    part.onerror=()=>{speechStatus.textContent=state.language==='es'?'No se pudo continuar la lectura.':'Could not continue reading.'};
    window.speechSynthesis.speak(part);
  }
  speak.addEventListener('click',()=>{
    if(!speechSupported)return;
    window.speechSynthesis.cancel();speechIndex=0;
    const area=document.querySelector('main, [role="main"], article')||document.body;
    const copy=area.cloneNode(true);
    copy.querySelectorAll('script,style,nav,footer,header,button,input,select,textarea,[aria-hidden="true"],.dof-panel,.dof-float').forEach(n=>n.remove());
    const raw=(copy.innerText||copy.textContent||'').replace(/\s+/g,' ').trim();
    speechParts=raw.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[];
    speechParts=speechParts.map(x=>x.trim()).filter(Boolean);
    if(!speechParts.length){speechStatus.textContent=state.language==='es'?'No se encontró texto para leer.':'No readable page text was found.';return}
    speechStatus.textContent=state.language==='es'?'Iniciando lectura.':'Starting reading.';
    speakNext();
  });
  pause.addEventListener('click',()=>{if(speechSupported&&window.speechSynthesis.speaking)window.speechSynthesis.pause()});
  resume.addEventListener('click',()=>{if(speechSupported&&window.speechSynthesis.paused)window.speechSynthesis.resume()});
  stop.addEventListener('click',()=>{if(speechSupported)window.speechSynthesis.cancel();speechParts=[];speechIndex=0;speechStatus.textContent=state.language==='es'?'Lectura detenida.':'Reading stopped.'});
  accessBtn.addEventListener('click',()=>{const open=access.hidden;access.hidden=!open;accessBtn.setAttribute('aria-expanded',String(open));if(open){experience.hidden=true;experienceBtn.setAttribute('aria-expanded','false');accessClose.focus()}});accessClose.addEventListener('click',()=>{access.hidden=true;accessBtn.setAttribute('aria-expanded','false');accessBtn.focus()});
  const chatBtn=make('button',{class:'dof-float dof-chat-launch',type:'button','aria-expanded':'false','aria-controls':'dof-chat-panel',text:'Ask DOF / Pregunta a DOF'},document.body);
  const chat=make('section',{class:'dof-panel dof-chat-panel',id:'dof-chat-panel',hidden:'','aria-label':'DOF help chat'},document.body);
  const chatClose=make('button',{class:'dof-close',type:'button','aria-label':'Close chat',text:'×'},chat);make('h2',{text:'Ask DOF'},chat);
  make('p',{text:'Choose a topic or type a question. This assistant uses prepared answers; it does not yet connect to a live person.'},chat);
  const log=make('div',{class:'dof-chat-log',role:'log','aria-live':'polite','aria-relevant':'additions'},chat);
  const quick=make('div',{class:'dof-chat-quick'},chat);
  const form=make('form',{class:'dof-chat-form'},chat);const input=make('input',{type:'text',maxlength:'300',placeholder:'Type your question…','aria-label':'Type your question'},form);const send=make('button',{type:'submit',text:'Send'},form);
  const answers={
   en:[
    {keys:['register','sign up','account','profile','artist'],a:'To join DOF, choose “Join DOF” and create an account. After signing in, complete your artist profile. The public artist directory displays published profiles.'},
    {keys:['upload','photo','photograph','gallery','image'],a:'Sign in to your DOF account and open your artist dashboard/profile area. Use the artwork upload form to add JPG, PNG or WebP images. Keep each file within the upload limit shown on the page.'},
    {keys:['vip','membership','paid','free','upgrade'],a:'DOF offers free artist participation and a VIP membership option. VIP access is intended for additional artist and Market features. Visit the Artist VIP page for the current details.'},
    {keys:['market','sell','shop','product','print'],a:'DOF Market is the space for physical and digital photographic works. Artist product publishing is reserved for approved VIP artists. Browse the Market or visit Artist VIP for details.'},
    {keys:['article','journal','story','publish','write'],a:'DOF Journal publishes photography stories, interviews, tutorials, reviews and photo essays. You can send an editorial proposal from Community → Send an editorial pitch. Submissions are reviewed and are not automatically published.'},
    {keys:['pitch','submit','contribute','proposal'],a:'To propose a story, visit Community and use “Send your editorial pitch”. Include your contact details, idea and portfolio link. The editorial team reviews each proposal.'},
    {keys:['event','workshop','exhibition','competition'],a:'DOF shares confirmed photography exhibitions, workshops, conferences and open calls in Resources & Events. We only announce dates and opportunities once they are confirmed.'},
    {keys:['contact','email','human','person','team','help'],a:'For a question that needs the DOF team, use the editorial pitch/contact area on the Community page: https://rolo710811.github.io/Magazine/community.html#submissions'},
    {keys:['accessibility','inclusive','contrast','dark','text size','language'],a:'Open “Accessibility / Inclusión” to adjust text size, dark mode, high contrast, spacing and the panel/chat language. Preferences are saved on this device.'}
   ],
   es:[
    {keys:['registr','cuenta','perfil','artista','unir'],a:'Para unirte a DOF, selecciona “Join DOF” y crea una cuenta. Después de iniciar sesión, completa tu perfil artístico. Los perfiles publicados aparecen en el directorio de artistas.'},
    {keys:['subir','foto','fotografía','galería','imagen'],a:'Inicia sesión en tu cuenta DOF y abre el área de perfil o panel del artista. Usa el formulario de carga para añadir imágenes JPG, PNG o WebP. Respeta el límite de tamaño que muestra la página.'},
    {keys:['vip','membresía','membresia','gratis','pago'],a:'DOF ofrece participación gratuita y una membresía VIP. El acceso VIP está pensado para funciones adicionales de artistas y DOF Market. Consulta la página Artist VIP para ver los detalles vigentes.'},
    {keys:['market','vender','venta','producto','impresión','impresion'],a:'DOF Market es el espacio para obras fotográficas físicas y digitales. La publicación de productos está reservada a artistas VIP autorizados. Visita Market o Artist VIP para más información.'},
    {keys:['artículo','articulo','journal','historia','publicar','escribir'],a:'DOF Journal publica historias de fotografía, entrevistas, tutoriales, reseñas y ensayos fotográficos. Puedes enviar una propuesta desde Community → Send an editorial pitch. Las propuestas son revisadas y no se publican automáticamente.'},
    {keys:['propuesta','enviar','colaborar','contribuir'],a:'Para proponer una historia, visita Community y usa “Send your editorial pitch”. Incluye tus datos de contacto, la idea y un enlace a tu portafolio. El equipo editorial revisará la propuesta.'},
    {keys:['evento','taller','exposición','exposicion','concurso'],a:'DOF comparte exposiciones, talleres, conferencias y convocatorias confirmadas en Resources & Events. Solo anunciamos fechas y oportunidades cuando están confirmadas.'},
    {keys:['contacto','correo','persona','equipo','ayuda'],a:'Para una consulta que requiera al equipo DOF, utiliza el área de propuestas y contacto en Community: https://rolo710811.github.io/Magazine/community.html#submissions'},
    {keys:['accesibilidad','inclusión','inclusion','contraste','oscuro','texto','idioma'],a:'Abre “Accessibility / Inclusión” para ajustar el tamaño del texto, modo oscuro, alto contraste, espaciado y el idioma del panel/chat. Las preferencias se guardan en este dispositivo.'}
   ]
  };
  const addMsg=(txt,who)=>{const m=make('div',{class:'dof-chat-msg '+(who==='user'?'dof-chat-user':'dof-chat-bot'),text:txt},log);log.scrollTop=log.scrollHeight;return m};
  function renderWelcome(){log.innerHTML='';addMsg(state.language==='es'?'¡Hola! Soy el asistente de DOF. ¿En qué puedo ayudarte?':'Hello! I’m the DOF assistant. How can I help you?','bot');quick.innerHTML='';const labels=state.language==='es'?['Crear una cuenta','Subir fotografías','Membresía VIP','Enviar una propuesta','Accesibilidad']:['Create an account','Upload photographs','VIP membership','Submit a story','Accessibility'];labels.forEach((t,i)=>{const b=make('button',{class:'dof-chip',type:'button',text:t},quick);b.addEventListener('click',()=>answer(t))})}
  function answer(q){addMsg(q,'user');const list=answers[state.language];const lower=q.toLowerCase();const hit=list.find(item=>item.keys.some(k=>lower.includes(k)));addMsg(hit?hit.a:(state.language==='es'?'No tengo una respuesta preparada para esa pregunta. Puedes contactar al equipo DOF desde Community → Send an editorial pitch: https://rolo710811.github.io/Magazine/community.html#submissions':'I don’t have a prepared answer for that question. You can contact the DOF team through Community → Send an editorial pitch: https://rolo710811.github.io/Magazine/community.html#submissions'),'bot')}
  renderWelcome();form.addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(q){answer(q);input.value='';input.focus()}});
  chatBtn.addEventListener('click',()=>{const open=chat.hidden;chat.hidden=!open;chatBtn.setAttribute('aria-expanded',String(open));if(open){experience.hidden=true;experienceBtn.setAttribute('aria-expanded','false');input.focus()}else chatBtn.focus()});chatClose.addEventListener('click',()=>{chat.hidden=true;chatBtn.setAttribute('aria-expanded','false');chatBtn.focus()});
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
