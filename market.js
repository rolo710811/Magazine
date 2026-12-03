(function(){
  const grid=document.getElementById('market-grid'),status=document.getElementById('market-status');
  const typeFilter=document.getElementById('market-type'),categoryFilter=document.getElementById('market-category'),searchInput=document.getElementById('market-search');
  const demoNote=document.getElementById('market-demo-note');
  const money=(value,currency)=>new Intl.NumberFormat('en-CA',{style:'currency',currency:currency||'CAD'}).format(Number(value));
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const demo=[
    {id:'demo-01',title:'A Place Between Tides',description:'A quiet study of the shoreline, changing light and the spaces in between.',product_type:'physical',category:'Photography',price:145,currency:'CAD',image:'images/market-demo-coast.svg',artist:'Maya Bennett',artist_id:'',location:'Niagara, Ontario',details:'40 × 60 cm · Limited edition of 20'},
    {id:'demo-02',title:'Still Life in Green',description:'An abstract botanical composition inspired by collected forms and natural textures.',product_type:'digital',category:'Digital Art',price:38,currency:'CAD',image:'images/market-demo-botanical.svg',artist:'Noah Ellis',artist_id:'',location:'Toronto, Ontario',details:'High-resolution JPG · Personal-use licence'},
    {id:'demo-03',title:'The Quiet Geometry',description:'Architectural lines and afternoon shadows captured in a minimal photographic study.',product_type:'physical',category:'Fine Art',price:210,currency:'CAD',image:'images/market-demo-architecture.svg',artist:'Sofia Laurent',artist_id:'',location:'Hamilton, Ontario',details:'30 × 45 cm · Signed archival print'}
  ];
  if(!window.supabase||!window.DOF_SUPABASE_URL||!window.DOF_SUPABASE_PUBLISHABLE_KEY){status.textContent='The Market catalogue is temporarily unavailable. Please refresh the page.';return;}
  const client=window.supabase.createClient(window.DOF_SUPABASE_URL,window.DOF_SUPABASE_PUBLISHABLE_KEY);
  let products=[],artists=new Map(),usingDemo=false;
  function card(p){
    const image=p.image||(p.image_path?client.storage.from('market-product-images').getPublicUrl(p.image_path).data.publicUrl:'');
    const artist=artists.get(p.seller_id)||{};
    const artistName=p.artist||artist.artist_name||'DOF Artist';
    const artistHref=p.seller_id?'artist-store.html?id='+encodeURIComponent(p.seller_id):(usingDemo?'artist-store.html':'artists.html');
    const label=p.product_type==='physical'?'PHYSICAL WORK':'DIGITAL WORK';
    const details=p.details|| (p.product_type==='physical'?[p.dimensions,p.edition_details].filter(Boolean).join(' · '):[p.digital_format,p.licence_terms].filter(Boolean).join(' · '));
    return '<article class="market-product '+(usingDemo?'is-demo':'')+'"><a class="market-product-image" href="'+artistHref+'"><img src="'+esc(image||'images/market-demo-coast.svg')+'" alt="'+esc(p.title)+'" loading="lazy"><span class="market-image-tag">'+(usingDemo?'DEMO PREVIEW':label)+'</span></a><div class="market-product-body"><span class="market-product-category">'+label+' <i> / </i> '+esc(p.category)+'</span><h3>'+esc(p.title)+'</h3><p class="market-product-description">'+esc(p.description)+'</p><p class="market-product-details">'+esc(details||'Artwork details supplied by the artist')+'</p><div class="market-artist-line"><span class="market-artist-monogram">'+esc(artistName.split(/\\s+/).map(x=>x[0]||'').slice(0,2).join('').toUpperCase())+'</span><span>CREATED BY <a href="'+artistHref+'">'+esc(artistName)+'</a>'+(p.location?'<small>'+esc(p.location)+'</small>':artist.location?'<small>'+esc(artist.location)+'</small>':'')+'</span></div><div class="market-product-bottom"><strong>'+money(p.price,p.currency)+'</strong><span>'+(usingDemo?'SAMPLE PRICE':'LISTED BY ARTIST')+'</span></div></div></article>';
  }
  function render(){
    const type=typeFilter.value,category=categoryFilter.value,term=searchInput.value.trim().toLowerCase();
    const visible=products.filter(p=>(type==='all'||p.product_type===type)&&(category==='all'||p.category===category)&&(!term||[p.title,p.description,p.category,p.artist,artists.get(p.seller_id)?.artist_name].join(' ').toLowerCase().includes(term)));
    if(!visible.length){grid.innerHTML='<div class="market-empty">No works match those filters yet. Try another search or check back soon.</div>';return;}
    grid.innerHTML=visible.map(card).join('');
  }
  async function load(){
    status.textContent='Loading available works…';
    const {data,error}=await client.from('market_products').select('id,seller_id,title,description,product_type,category,price,currency,image_path,dimensions,edition_details,delivery_details,digital_format,licence_terms,status,created_at').eq('status','published').order('created_at',{ascending:false});
    if(error){status.textContent='The Market catalogue could not be loaded. Please refresh the page.';grid.innerHTML='<div class="market-empty">The collection is temporarily unavailable.</div>';return;}
    products=data||[];
    if(products.length){
      const ids=[...new Set(products.map(p=>p.seller_id).filter(Boolean))];
      if(ids.length){const {data:profiles}=await client.from('artist_profiles').select('user_id,artist_name,location').in('user_id',ids);(profiles||[]).forEach(a=>artists.set(a.user_id,a));}
      usingDemo=false;demoNote.hidden=true;status.textContent=products.length+' '+(products.length===1?'work':'works')+' available from DOF artists.';
    }else{
      products=demo;usingDemo=true;demoNote.hidden=false;status.textContent='The Market is ready for its first VIP artist listings. Explore this visual sample of the future collection.';
    }
    const cats=[...new Set(products.map(p=>p.category).filter(Boolean))].sort();
    categoryFilter.innerHTML='<option value="all">All categories</option>'+cats.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
    render();
  }
  [typeFilter,categoryFilter].forEach(el=>el.addEventListener('change',render));searchInput.addEventListener('input',render);load();
})();