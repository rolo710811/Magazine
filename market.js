(function(){
  const grid=document.getElementById('market-grid');
  const status=document.getElementById('market-status');
  const typeFilter=document.getElementById('market-type');
  const categoryFilter=document.getElementById('market-category');
  const searchInput=document.getElementById('market-search');
  const money=(value,currency)=>new Intl.NumberFormat('en-CA',{style:'currency',currency:currency||'CAD'}).format(Number(value));
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if(!window.supabase||!window.DOF_SUPABASE_URL||!window.DOF_SUPABASE_PUBLISHABLE_KEY){
    status.textContent='The Market catalogue is temporarily unavailable. Please refresh the page.';return;
  }
  const client=window.supabase.createClient(window.DOF_SUPABASE_URL,window.DOF_SUPABASE_PUBLISHABLE_KEY);
  let products=[];
  function render(){
    const type=typeFilter.value, category=categoryFilter.value, term=searchInput.value.trim().toLowerCase();
    const visible=products.filter(p=>(type==='all'||p.product_type===type)&&(category==='all'||p.category===category)&&(!term||(p.title+' '+p.description+' '+p.category).toLowerCase().includes(term)));
    if(!visible.length){grid.innerHTML='<div class="market-empty">No works match those filters yet. Try another search or check back soon.</div>';return;}
    grid.innerHTML=visible.map(p=>{
      const image=p.image_path?client.storage.from('market-product-images').getPublicUrl(p.image_path).data.publicUrl:'';
      const label=p.product_type==='physical'?'PHYSICAL WORK':'DIGITAL WORK';
      const details=p.product_type==='physical'?[p.dimensions,p.edition_details,p.delivery_details].filter(Boolean).join(' · '):[p.digital_format,p.licence_terms].filter(Boolean).join(' · ');
      return '<article class="market-product">'+(image?'<img src="'+esc(image)+'" alt="'+esc(p.title)+'" loading="lazy">':'<div class="market-image-placeholder">DOF MARKET</div>')+
        '<div class="market-product-body"><span class="p-kicker">'+label+' / '+esc(p.category)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.description)+'</p>'+(details?'<p class="market-details">'+esc(details)+'</p>':'')+
        '<div class="market-product-bottom"><strong>'+money(p.price,p.currency)+'</strong><span class="market-status">Available from artist</span></div><p class="market-note">Sales and checkout are not active yet.</p></div></article>';
    }).join('');
  }
  async function load(){
    status.textContent='Loading available works…';
    const {data,error}=await client.from('market_products').select('id,seller_id,title,description,product_type,category,price,currency,image_path,dimensions,edition_details,delivery_details,digital_format,licence_terms,status,created_at').eq('status','published').order('created_at',{ascending:false});
    if(error){
      status.textContent='The catalogue database is not connected yet. The Market preview is visible, but listings will appear after the Supabase setup is completed.';
      grid.innerHTML='<div class="market-empty">DOF Market is preparing its first collection.</div>';return;
    }
    products=data||[];
    const categories=[...new Set(products.map(p=>p.category).filter(Boolean))].sort();
    categoryFilter.innerHTML='<option value="all">All categories</option>'+categories.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
    status.textContent=products.length?products.length+' works available':'The marketplace is ready for its first VIP artist listings.';
    render();
  }
  [typeFilter,categoryFilter].forEach(el=>el.addEventListener('change',render));
  searchInput.addEventListener('input',render);
  load();
})();