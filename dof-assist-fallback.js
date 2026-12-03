(function(){
  function start(){
    if(document.querySelector('.dof-float')) return;
    const style=document.createElement('style');
    style.textContent='.dof-fb-btn{position:fixed!important;z-index:2147483000!important;bottom:18px!important;border:2px solid #fff!important;border-radius:30px!important;padding:14px 18px!important;background:#102f3a!important;color:#fff!important;font:700 14px Arial,sans-serif!important;box-shadow:0 3px 16px #0007!important;cursor:pointer!important;display:block!important;visibility:visible!important;opacity:1!important}.dof-fb-chat{right:16px!important}.dof-fb-access{left:16px!important;background:#477b64!important}.dof-fb-panel{position:fixed!important;z-index:2147483001!important;bottom:76px!important;width:min(360px,calc(100vw - 32px))!important;max-height:65vh!important;overflow:auto!important;padding:18px!important;background:#fff!important;color:#102f3a!important;border:2px solid #102f3a!important;border-radius:14px!important;box-shadow:0 5px 25px #0006!important;font:14px/1.5 Arial,sans-serif!important}.dof-fb-panel[hidden]{display:none!important}.dof-fb-chat-panel{right:12px!important}.dof-fb-access-panel{left:12px!important}.dof-fb-panel button,.dof-fb-panel input{font:inherit!important;padding:9px!important;margin:4px!important}.dof-fb-panel input{max-width:100%;border:1px solid #888}.dof-fb-panel h2{font-size:20px!important;margin:0 0 10px!important}.dof-fb-close{float:right}.dof-fb-log{height:180px;overflow:auto;background:#f2f5f2;padding:8px;margin:10px 0}.dof-fb-msg{padding:8px;margin:6px 0;background:#e5eee8;border-radius:8px}.dof-fb-row{display:flex;gap:6px}.dof-fb-row input{flex:1;min-width:0}@media(max-width:560px){.dof-fb-btn{bottom:10px!important;padding:12px!important;font-size:12px!important}.dof-fb-chat{right:8px!important}.dof-fb-access{left:8px!important}}';
    document.head.appendChild(style);
    function el(tag,cls,text,parent){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;if(parent)parent.appendChild(n);return n}
    const accessBtn=el('button','dof-fb-btn dof-fb-access','Accessibility / Inclusión',document.body);
    const chatBtn=el('button','dof-fb-btn dof-fb-chat','Ask DOF / Pregunta a DOF',document.body);
    const access=el('section','dof-fb-panel dof-fb-access-panel',null,document.body);access.hidden=true;
    const ac=el('button','dof-fb-close','×',access);ac.addEventListener('click',()=>access.hidden=true);
    el('h2','','Accessibility / Inclusión',access);
    el('p','','Adjust the display of this page / Ajusta la visualización de esta página.',access);
    const larger=el('button','','Larger text / Texto grande',access);larger.addEventListener('click',()=>{document.body.style.fontSize=document.body.style.fontSize==='120%'?'':'120%'});
    const dark=el('button','','Dark mode / Modo oscuro',access);dark.addEventListener('click',()=>{document.body.classList.toggle('dof-fb-dark');document.body.style.background=document.body.classList.contains('dof-fb-dark')?'#172326':'';document.body.style.color=document.body.classList.contains('dof-fb-dark')?'#fff':''});
    const contrast=el('button','','High contrast / Alto contraste',access);contrast.addEventListener('click',()=>{document.documentElement.style.filter=document.documentElement.style.filter?'':'contrast(1.5)'});
    accessBtn.addEventListener('click',()=>access.hidden=!access.hidden);
    const chat=el('section','dof-fb-panel dof-fb-chat-panel',null,document.body);chat.hidden=true;
    const cc=el('button','dof-fb-close','×',chat);cc.addEventListener('click',()=>chat.hidden=true);
    el('h2','','Ask DOF / Pregunta a DOF',chat);
    el('p','','Choose a topic or type a question. This assistant uses prepared answers. / Elige un tema o escribe tu pregunta.',chat);
    const log=el('div','dof-fb-log',null,chat);el('div','dof-fb-msg','Hello! How can we help? / ¡Hola! ¿En qué podemos ayudarte?',log);
    const form=el('form','dof-fb-row',null,chat),input=el('input','','',form);input.placeholder='Type your question / Escribe tu pregunta';input.setAttribute('aria-label','Question');input.required=true;
    const send=el('button','','Send / Enviar',form);send.type='submit';
    form.addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(!q)return;el('div','dof-fb-msg','You asked / Preguntaste: '+q,log);const s=q.toLowerCase();let a='Please visit Community for help and editorial submissions. / Visita Community para recibir ayuda y enviar propuestas.';if(/vip|membership|membres/.test(s))a='Visit Artist VIP to learn about membership and Market privileges. / Visita Artist VIP para conocer la membresía y las funciones de Market.';else if(/upload|subir|foto|photo/.test(s))a='Sign in and open your artist dashboard to upload photographs. / Inicia sesión y abre tu panel de artista para subir fotografías.';else if(/article|journal|artículo|articulo|historia/.test(s))a='Visit DOF Journal to read published stories, or Community to send a pitch. / Visita DOF Journal para leer artículos o Community para enviar una propuesta.';else if(/account|register|cuenta|registro/.test(s))a='Choose Join DOF to create an account. / Selecciona Join DOF para crear una cuenta.';el('div','dof-fb-msg',a,log);input.value='';log.scrollTop=log.scrollHeight});
    chatBtn.addEventListener('click',()=>chat.hidden=!chat.hidden);
    window.addEventListener('error',()=>{});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();