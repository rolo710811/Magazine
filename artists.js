(function () {
  const status = document.getElementById("directory-status");
  const directory = document.getElementById("artist-directory");

  function escapeHTML(value) {
    return String(value || "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }
  function safeURL(value) {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  }
  function initials(name) {
    return String(name || "DOF").trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
  }

  if (!window.supabase || !window.DOF_SUPABASE_URL || !window.DOF_SUPABASE_PUBLISHABLE_KEY) {
    status.textContent = "The artist directory is temporarily unavailable. Please refresh the page.";
    return;
  }

  const client = window.supabase.createClient(window.DOF_SUPABASE_URL, window.DOF_SUPABASE_PUBLISHABLE_KEY);

  async function loadDirectory() {
    try {
      const [{ data: profiles, error: profileError }, { data: works, error: worksError }] = await Promise.all([
        client.from("artist_profiles")
          .select("user_id,artist_name,bio,location,website,profile_image,membership_type")
          .order("artist_name", { ascending: true }),
        client.from("artist_works")
          .select("user_id,title,description,category,image_path,created_at")
          .eq("visibility", "public")
          .order("created_at", { ascending: false })
      ]);
      if (profileError) throw profileError;
      if (worksError) throw worksError;

      const activeProfiles = profiles || [];
      if (!activeProfiles.length) {
        status.textContent = "";
        directory.innerHTML = '<div class="artist-directory-empty">The directory is getting ready. Be among the first artists to create a DOF profile.</div>';
        return;
      }

      const worksByArtist = new Map();
      (works || []).forEach(work => {
        if (!worksByArtist.has(work.user_id)) worksByArtist.set(work.user_id, []);
        worksByArtist.get(work.user_id).push(work);
      });

      directory.innerHTML = activeProfiles.map(profile => {
        const artistName = profile.artist_name || "DOF Artist";
        const avatarURL = safeURL(profile.profile_image);
        const website = safeURL(profile.website);
        const artistWorks = worksByArtist.get(profile.user_id) || [];
        const avatar = avatarURL
          ? '<img class="artist-avatar" src="' + escapeHTML(avatarURL) + '" alt="Portrait of ' + escapeHTML(artistName) + '" loading="lazy">'
          : '<div class="artist-avatar artist-avatar-placeholder" aria-hidden="true">' + escapeHTML(initials(artistName)) + '</div>';
        const workMarkup = artistWorks.length
          ? '<div class="artist-work-grid">' + artistWorks.map(work => {
              const image = client.storage.from("artist-works").getPublicUrl(work.image_path).data.publicUrl;
              return '<article class="artist-work-item"><img src="' + escapeHTML(image) + '" alt="' + escapeHTML(work.title) + '" loading="lazy"><h4>' + escapeHTML(work.title) + '</h4><p>' + escapeHTML(work.category) + (work.description ? ' · ' + escapeHTML(work.description) : '') + '</p></article>';
            }).join("") + '</div>'
          : '<p class="artist-no-works">This artist has not published any work yet.</p>';
        return '<article class="artist-profile-card"><div class="artist-profile-head">' + avatar +
          '<div class="artist-profile-meta"><span class="p-kicker">' + (profile.membership_type === "vip" ? "DOF VIP ARTIST" : "DOF COMMUNITY ARTIST") + '</span><h3>' + escapeHTML(artistName) + '</h3>' +
          (profile.location ? '<p class="artist-location">' + escapeHTML(profile.location) + '</p>' : '') +
          (website ? '<div class="artist-profile-links"><a href="' + escapeHTML(website) + '" target="_blank" rel="noopener noreferrer">ARTIST WEBSITE ↗</a></div>' : '') + '<div class="artist-profile-links"><a href="artist-store.html?id=' + encodeURIComponent(profile.user_id) + '">VIEW ARTIST STUDIO ↗</a></div>' +
          '</div></div>' + (profile.bio ? '<p class="artist-bio">' + escapeHTML(profile.bio) + '</p>' : '') + workMarkup + '</article>';
      }).join("");
      status.textContent = activeProfiles.length + (activeProfiles.length === 1 ? " artist in the DOF community" : " artists in the DOF community");
    } catch (error) {
      status.textContent = "We could not load the public artist directory: " + (error.message || "Please try again later.");
      directory.innerHTML = '<div class="artist-directory-empty">Please try refreshing this page. If the problem continues, the public database permissions need to be checked.</div>';
    }
  }

  loadDirectory();
})();