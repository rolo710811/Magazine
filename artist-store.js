(function(){
 const params=new URLSearchParams(location.search),artistId=params.get('id');
 const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safeURL=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch(_){return '';}};
 const initials=n=>String(n||'DOF').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
 const money=(v,c)=>new Intl.NumberFormat('en-CA',{style:'currency',currency:c||'CAD'}).format(Number(v));
 if(!window.supabase||!window.DOF_SUPABASE_URL||!window.DOF_SUPABASE_PUBLISHABLE_KEY){$('store-status').textContent='The artist profile service is temporarily unavailable.';return;}
 const client=window.supabase.createClient(window.DOF_SUPABASE_URL,window.DOF_SUPABASE_PUBLISHABLE_KEY);
 function productCard(p){const image=p.image_path?client.storage.from('market-product-images').getPublicUrl(p.image_path).data.publicUrl:'images/market-demo-coast.svg';return '<article class="market-product"><div class="market-product-image"><img src="'+esc(image)+'" alt="'+esc(p.title)+'" loading="lazy"><span class="market-image-tag">'+(p.product_type==='physical'?'PHYSICAL WORK':'DIGITAL WORK')+'</span></div><div class="market-product-body"><span class="market-product-category">'+esc(p.category)+'</span><h3>'+esc(p.title)+'</h3><p class="market-product-description">'+esc(p.description)+'</p><div class="market-product-bottom"><strong>'+money(p.price,p.currency)+'</strong><span>LISTED BY ARTIST</span></div></div></article>';}
 async function load(){
  if(!artistId){$('store-name').textContent='Maya Bennett';$('store-membership').textContent='DOF VIP ARTIST · DEMO PROFILE';$('store-location').textContent='Niagara, Ontario, Canada';$('store-avatar').innerHTML='<img src="images/market-demo-avatar.svg" alt="Illustrative sample artist portrait">';$('store-bio').textContent='I am a photographer drawn to quiet landscapes, changing light and the small details that make familiar places feel new. This sample profile shows how a DOF artist page can bring a creator, their portfolio and their Market listings together.';$('store-status').textContent='DEMO TEMPLATE · Sample content and images are illustrative only.';$('store-gallery').innerHTML=['A Place Between Tides','Winter Botanicals','Lines of Light'].map((t,i)=>'<article class="artist-store-work"><img src="'+['images/market-demo-coast.svg','images/market-demo-botanical.svg','images/market-demo-architecture.svg'][i]+'" alt="Illustrative sample artwork"><h3>'+t+'</h3><p>Photography / Sample work</p></article>').join('');$('store-work-count').textContent='3 SAMPLE WORKS';$('store-products').innerHTML='<div class="market-empty">Sample Market listings will appear here when this artist publishes products.</div>';return;}
  const {data:profile,error}=await client.from('artist_profiles').select('user_id,artist_name,bio,location,website,profile_image,membership_type').eq('user_id',artistId).maybeSingle();
  if(error||!profile){$('store-name').textContent='Artist profile not found';$('store-status').textContent='This artist profile may be unavailable or the link may be incorrect.';return;}
  const name=profile.artist_name||'DOF Artist',avatar=safeURL(profile.profile_image),website=safeURL(profile.website);
  $('store-name').textContent=name;$('store-membership').textContent=String(profile.membership_type).toLowerCase()==='vip'?'DOF VIP ARTIST':'DOF COMMUNITY ARTIST';$('store-location').textContent=profile.location||'DOF Community Artist';
  $('store-avatar').innerHTML=avatar?'<img src="'+esc(avatar)+'" alt="Portrait of '+esc(name)+'">':esc(initials(name));
  $('store-bio').textContent=profile.bio||'This artist has not added a biography yet.';
  $('store-links').innerHTML=website?'<a href="'+esc(website)+'" target="_blank" rel="noopener noreferrer">ARTIST WEBSITE ↗</a>':'';
  const [{data:works,error:worksError},{data:products,error:productsError}]=await Promise.all([
   client.from('artist_works').select('title,description,category,image_path,created_at').eq('user_id',artistId).eq('visibility','public').order('created_at',{ascending:false}),
   client.from('market_products').select('id,title,description,product_type,category,price,currency,image_path,status,created_at').eq('seller_id',artistId).eq('status','published').order('created_at',{ascending:false})
  ]);
  if(worksError||productsError){$('store-status').textContent='Some parts of this artist page could not be loaded. Please try again.';return;}
  const gallery=works||[];$('store-work-count').textContent=gallery.length+' '+(gallery.length===1?'WORK':'WORKS');
  $('store-gallery').innerHTML=gallery.length?gallery.map(w=>'<article class="artist-store-work"><img src="'+esc(client.storage.from('artist-works').getPublicUrl(w.image_path).data.publicUrl)+'" alt="'+esc(w.title)+'" loading="lazy"><h3>'+esc(w.title)+'</h3><p>'+esc(w.category)+(w.description?' / '+esc(w.description):'')+'</p></article>').join(''):'<div class="market-empty">This artist has not published portfolio work yet.</div>';
  const listings=products||[];$('store-products').innerHTML=listings.length?listings.map(productCard).join(''):'<div class="market-empty">This artist has no active Market listings at the moment.</div>';
  $('store-status').textContent='Explore this artist’s public portfolio and published Market works.';
 }
 load();
})();