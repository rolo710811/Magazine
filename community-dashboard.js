(function () {
  const status = document.getElementById("dashboard-status");
  const name = document.getElementById("member-name");
  const email = document.getElementById("member-email");
  const logout = document.getElementById("community-logout");
  const form = document.getElementById("password-form");
  const password = document.getElementById("new-password");
  const confirmPassword = document.getElementById("confirm-password");
  const submit = document.getElementById("password-submit");
  const passwordStatus = document.getElementById("password-status");
  function setMessage(element, text, kind) {
    element.textContent = text;
    element.className = "status" + (kind ? " " + kind : "");
  }
  function libraryMessage(id, text, error) {
    const el = document.getElementById(id);
    el.textContent = text || "";
    el.className = "library-message" + (error ? " error" : "");
  }
  if (!window.supabase || !window.DOF_SUPABASE_URL || !window.DOF_SUPABASE_PUBLISHABLE_KEY) {
    setMessage(status, "The secure account service could not load. Please refresh and try again.", "error");
    form.querySelectorAll("input,button").forEach(el => el.disabled = true);
    return;
  }
  const client = window.supabase.createClient(window.DOF_SUPABASE_URL, window.DOF_SUPABASE_PUBLISHABLE_KEY);
  let memberId = null;
  let artists = [];
  let lists = [];

  function safeLink(url) {
    try { const parsed = new URL(url); return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : ""; }
    catch (_) { return ""; }
  }
  function renderSaved(rows) {
    const root = document.getElementById("saved-stories");
    root.innerHTML = rows.length ? rows.map(row => '<div class="library-entry"><a href="' + encodeURIComponent(row.url).replace(/%3A/g,":").replace(/%2F/g,"/") + '" target="_blank" rel="noopener noreferrer">' + escapeText(row.title) + '</a><small>' + escapeText(row.category || "Saved story") + ' · ' + new Date(row.created_at).toLocaleDateString() + '</small><button class="item-action" data-delete-story="' + row.id + '" type="button">Remove</button></div>').join("") : '<p class="library-empty">Your saved stories will appear here.</p>';
  }
  function escapeText(value) {
    return String(value || "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  }
  async function loadSaved() {
    const {data,error}=await client.from("community_saved_stories").select("*").eq("user_id",memberId).order("created_at",{ascending:false});
    if(error) throw error; renderSaved(data || []);
  }
  async function loadArtists() {
    const [{data:profiles,error:pErr},{data:follows,error:fErr}]=await Promise.all([
      client.from("artist_profiles").select("user_id,artist_name,location").order("artist_name"),
      client.from("community_followed_artists").select("artist_user_id").eq("user_id",memberId)
    ]);
    if(pErr) throw pErr; if(fErr) throw fErr;
    artists=profiles || [];
    const followed=new Set((follows || []).map(x=>x.artist_user_id));
    const select=document.getElementById("artist-choice");
    const available=artists.filter(a=>!followed.has(a.user_id));
    select.innerHTML='<option value="">Choose an artist…</option>'+available.map(a=>'<option value="'+a.user_id+'">'+escapeText(a.artist_name || "DOF Artist")+'</option>').join("");
    const root=document.getElementById("followed-artists");
    const chosen=artists.filter(a=>followed.has(a.user_id));
    root.innerHTML=chosen.length?chosen.map(a=>'<div class="library-entry"><strong>'+escapeText(a.artist_name || "DOF Artist")+'</strong><small>'+escapeText(a.location || "DOF Artist Directory")+'</small><a href="artist-store.html?id='+encodeURIComponent(a.user_id)+'">View artist studio ↗</a><br><button class="item-action" type="button" data-unfollow="'+a.user_id+'">Unfollow</button></div>').join(""):'<p class="library-empty">Artists you follow will appear here.</p>';
  }
  async function loadLists() {
    const {data,error}=await client.from("community_reading_lists").select("id,name,description,created_at").eq("user_id",memberId).order("created_at",{ascending:false});
    if(error) throw error; lists=data || [];
    const root=document.getElementById("reading-lists");
    root.innerHTML=lists.length?lists.map(list=>'<div class="library-entry"><strong>'+escapeText(list.name)+'</strong><small>'+escapeText(list.description || "Personal reading list")+'</small><form class="library-form add-list-item" data-list-id="'+list.id+'"><input name="title" maxlength="180" placeholder="Story title" required><input name="url" type="url" placeholder="https://..." required><button type="submit">Add to this list</button></form><div id="list-items-'+list.id+'"></div><button class="item-action" type="button" data-delete-list="'+list.id+'">Delete list</button></div>').join(""):'<p class="library-empty">Create your first reading list above.</p>';
    for(const list of lists) {
      const {data:items,error:itemError}=await client.from("community_reading_list_items").select("id,title,url,created_at").eq("list_id",list.id).eq("user_id",memberId).order("created_at",{ascending:false});
      if(itemError) throw itemError;
      const box=document.getElementById("list-items-"+list.id);
      if(box) box.innerHTML=(items || []).map(item=>'<div class="library-entry"><a href="'+escapeText(safeLink(item.url))+'" target="_blank" rel="noopener noreferrer">'+escapeText(item.title)+'</a><br><button class="item-action" type="button" data-delete-item="'+item.id+'">Remove item</button></div>').join("") || '<p class="library-empty">No stories in this list yet.</p>';
    }
  }
  async function refreshLibrary() {
    try { await Promise.all([loadSaved(),loadArtists(),loadLists()]); }
    catch(error) { setMessage(status,"Your account is active, but the library could not load: "+(error.message || "Please refresh."),"error"); }
  }
  async function loadAccount() {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) { window.location.replace("community-account.html"); return; }
    const user = data.user;
    if (!user.user_metadata || user.user_metadata.account_type !== "community") {
      await client.auth.signOut(); window.location.replace("community-account.html"); return;
    }
    memberId=user.id;
    name.textContent = user.user_metadata.community_name || "reader";
    email.textContent = user.email || "Community member";
    setMessage(status, "Your Community Account is active.", "success");
    await refreshLibrary();
  }
  document.getElementById("save-story-form").addEventListener("submit",async event=>{
    event.preventDefault();
    const title=document.getElementById("saved-title").value.trim(), url=safeLink(document.getElementById("saved-url").value), category=document.getElementById("saved-category").value.trim();
    if(!url){libraryMessage("saved-message","Please enter a valid http or https link.",true);return;}
    const {error}=await client.from("community_saved_stories").insert({user_id:memberId,title,url,category:category || null});
    if(error){libraryMessage("saved-message",error.code==="23505"?"This story is already saved.":error.message,true);return;}
    event.target.reset();libraryMessage("saved-message","Story saved.");await loadSaved();
  });
  document.getElementById("follow-artist-form").addEventListener("submit",async event=>{
    event.preventDefault();const artistId=document.getElementById("artist-choice").value;
    if(!artistId)return;
    const {error}=await client.from("community_followed_artists").insert({user_id:memberId,artist_user_id:artistId});
    if(error){libraryMessage("follow-message",error.message,true);return;}
    libraryMessage("follow-message","You are now following this artist.");await loadArtists();
  });
  document.getElementById("create-list-form").addEventListener("submit",async event=>{
    event.preventDefault();const listName=document.getElementById("list-name").value.trim(),description=document.getElementById("list-description").value.trim();
    const {error}=await client.from("community_reading_lists").insert({user_id:memberId,name:listName,description:description || null});
    if(error){libraryMessage("list-message",error.code==="23505"?"A list with that name already exists.":error.message,true);return;}
    event.target.reset();libraryMessage("list-message","Reading list created.");await loadLists();
  });
  document.addEventListener("click",async event=>{
    const story=event.target.closest("[data-delete-story]");
    const unfollow=event.target.closest("[data-unfollow]");
    const delList=event.target.closest("[data-delete-list]");
    const delItem=event.target.closest("[data-delete-item]");
    let result;
    if(story) result=await client.from("community_saved_stories").delete().eq("id",story.dataset.deleteStory).eq("user_id",memberId);
    else if(unfollow) result=await client.from("community_followed_artists").delete().eq("artist_user_id",unfollow.dataset.unfollow).eq("user_id",memberId);
    else if(delList) result=await client.from("community_reading_lists").delete().eq("id",delList.dataset.deleteList).eq("user_id",memberId);
    else if(delItem) result=await client.from("community_reading_list_items").delete().eq("id",delItem.dataset.deleteItem).eq("user_id",memberId);
    else return;
    if(result.error){setMessage(status,result.error.message,"error");return;}
    await refreshLibrary();
  });
  document.addEventListener("submit",async event=>{
    const itemForm=event.target.closest(".add-list-item");if(!itemForm)return;
    event.preventDefault();const title=itemForm.elements.title.value.trim(),url=safeLink(itemForm.elements.url.value),listId=itemForm.dataset.listId;
    if(!url){setMessage(status,"Please enter a valid http or https link.","error");return;}
    const {error}=await client.from("community_reading_list_items").insert({list_id:listId,user_id:memberId,title,url});
    if(error){setMessage(status,error.message,"error");return;}
    await loadLists();
  });
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (password.value !== confirmPassword.value) { setMessage(passwordStatus, "The passwords do not match.", "error"); return; }
    if (password.value.length < 8) { setMessage(passwordStatus, "Use at least 8 characters for your new password.", "error"); return; }
    submit.disabled = true; setMessage(passwordStatus, "Updating your password…", "");
    try { const { error } = await client.auth.updateUser({ password: password.value }); if (error) throw error; form.reset(); setMessage(passwordStatus, "Your password has been updated.", "success"); }
    catch (error) { setMessage(passwordStatus, error.message || "We could not update your password. Please try again.", "error"); }
    finally { submit.disabled = false; }
  });
  logout.addEventListener("click", async function () {
    logout.disabled = true; const { error } = await client.auth.signOut();
    if (error) { setMessage(status, "Sign out failed: " + error.message, "error"); logout.disabled = false; return; }
    window.location.replace("community-account.html");
  });
  loadAccount();
})();