(function(){
  function init(){
    // Add a consistent, accessible breadcrumb to every internal DOF page.
    const internalHeader=document.querySelector('.p-header');
    const pageMain=document.querySelector('main');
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
  @media(max-width:560px){.dof-float{bottom:10px;padding:11px 13px;font-size:12px}.dof-chat-launch{right:10px}.dof-access-launch{left:10px}.dof-panel{bottom:62px;max-height:72vh}}
  `;
  document.head.appendChild(style);
  const saved=(()=>{try{return JSON.parse(localStorage.getItem('dof-accessibility')||'{}')}catch(e){return {}}})();
  const state={size:saved.size||'normal',dark:!!saved.dark,contrast:!!saved.contrast,spacing:!!saved.spacing,language:saved.language||'en'};
  const apply=()=>{document.body.classList.toggle('dof-large',state.size==='large');document.body.classList.toggle('dof-larger',state.size==='larger');document.body.classList.toggle('dof-dark',state.dark);document.body.classList.toggle('dof-contrast',state.contrast);document.body.classList.toggle('dof-spaced',state.spacing);try{localStorage.setItem('dof-accessibility',JSON.stringify(state))}catch(e){}};
  apply();
  const make=(tag,attrs,parent,html)=>{const el=document.createElement(tag);Object.entries(attrs||{}).forEach(([k,v])=>{if(k==='class')el.className=v;else if(k==='text')el.textContent=v;else el.setAttribute(k,v)});if(html!==undefined)el.innerHTML=html;if(parent)parent.appendChild(el);return el};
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
  const lang=make('label',{},controls);make('span',{text:'Panel and chat language / Idioma del panel y chat: '},lang);const select=make('select',{},lang);[['en','English'],['es','Español']].forEach(([v,t])=>make('option',{value:v,text:t},select));select.value=state.language;select.addEventListener('change',()=>{state.language=select.value;apply();renderWelcome()});
  const reset=make('button',{class:'dof-control',type:'button',text:'Reset preferences / Restablecer preferencias'},controls);reset.addEventListener('click',()=>{Object.assign(state,{size:'normal',dark:false,contrast:false,spacing:false,language:'en'});select.value='en';controls.querySelectorAll('input[type=checkbox]').forEach(x=>x.checked=false);apply()});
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
  accessBtn.addEventListener('click',()=>{const open=access.hidden;access.hidden=!open;accessBtn.setAttribute('aria-expanded',String(open));if(open)accessClose.focus()});accessClose.addEventListener('click',()=>{access.hidden=true;accessBtn.setAttribute('aria-expanded','false');accessBtn.focus()});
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
  chatBtn.addEventListener('click',()=>{const open=chat.hidden;chat.hidden=!open;chatBtn.setAttribute('aria-expanded',String(open));if(open){input.focus()}else chatBtn.focus()});chatClose.addEventListener('click',()=>{chat.hidden=true;chatBtn.setAttribute('aria-expanded','false');chatBtn.focus()});
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
