(function () {
  const status = document.getElementById("dashboard-status");
  const galleryStatus = document.getElementById("gallery-status");
  const form = document.getElementById("profile-form");
  const workForm = document.getElementById("work-form");
  const saveButton = document.getElementById("save-profile");
  const uploadButton = document.getElementById("upload-work");
  const signOutButton = document.getElementById("sign-out");
  const galleryGrid = document.getElementById("gallery-grid");
  const fields = {
    name: document.getElementById("profile-name"),
    bio: document.getElementById("profile-bio"),
    location: document.getElementById("profile-location"),
    website: document.getElementById("profile-website"),
    image: document.getElementById("profile-image")
  };
  const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  function message(element, text, kind) {
    element.textContent = text;
    element.className = "auth-status" + (kind ? " " + kind : "");
  }
  function safeText(value) {
    return String(value || "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  if (!window.supabase || !window.DOF_SUPABASE_URL || !window.DOF_SUPABASE_PUBLISHABLE_KEY) {
    message(status, "The secure artist service could not load. Please refresh the page.", "error");
    form.querySelectorAll("input, textarea, button").forEach(el => el.disabled = true);
    workForm.querySelectorAll("input, textarea, select, button").forEach(el => el.disabled = true);
    return;
  }

  const client = window.supabase.createClient(window.DOF_SUPABASE_URL, window.DOF_SUPABASE_PUBLISHABLE_KEY);
  let currentUser = null;

  async function loadProfile() {
    const { data: authData, error: authError } = await client.auth.getUser();
    if (authError || !authData.user) {
      window.location.replace("auth.html");
      return;
    }
    currentUser = authData.user;
    document.getElementById("account-email").textContent = currentUser.email || "Signed-in DOF artist";
    const { data: profile, error } = await client.from("artist_profiles")
      .select("artist_name,bio,location,website,profile_image,membership_type")
      .eq("user_id", currentUser.id).maybeSingle();
    if (error) {
      message(status, "We could not load your artist profile: " + error.message, "error");
      return;
    }
    if (!profile) {
      const fallbackName = (currentUser.user_metadata && currentUser.user_metadata.artist_name) ||
        (currentUser.email ? currentUser.email.split("@")[0] : "DOF Artist");
      const { data: created, error: createError } = await client.from("artist_profiles")
        .insert({ user_id: currentUser.id, artist_name: fallbackName })
        .select("artist_name,bio,location,website,profile_image,membership_type").single();
      if (createError) {
        message(status, "Your account is active, but your artist profile could not be created: " + createError.message, "error");
        return;
      }
      fillProfile(created);
    } else {
      fillProfile(profile);
    }
    await loadWorks();
  }

  function fillProfile(profile) {
    fields.name.value = profile.artist_name || "";
    fields.bio.value = profile.bio || "";
    fields.location.value = profile.location || "";
    fields.website.value = profile.website || "";
    fields.image.value = profile.profile_image || "";
    const membership = profile.membership_type === "vip" ? "DOF VIP" : "FREE ARTIST";
    document.getElementById("membership-label").textContent = membership;
    document.getElementById("membership-title").textContent =
      membership === "DOF VIP" ? "DOF VIP membership" : "Free artist profile";
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!currentUser) return;
    saveButton.disabled = true;
    message(status, "Saving your profile…", "pending");
    const updates = {
      artist_name: fields.name.value.trim(),
      bio: fields.bio.value.trim() || null,
      location: fields.location.value.trim() || null,
      website: fields.website.value.trim() || null,
      profile_image: fields.image.value.trim() || null
    };
    try {
      const { error } = await client.from("artist_profiles").update(updates).eq("user_id", currentUser.id);
      if (error) throw error;
      message(status, "Your artist profile has been saved.", "success");
    } catch (error) {
      message(status, error.message || "We could not save your profile. Please try again.", "error");
    } finally {
      saveButton.disabled = false;
    }
  });

  async function loadWorks() {
    const { data: works, error } = await client.from("artist_works")
      .select("id,title,description,category,image_path,visibility,created_at")
      .eq("user_id", currentUser.id).order("created_at", { ascending: false });
    if (error) {
      galleryGrid.innerHTML = '<p class="p-note">Your gallery is not configured yet. Please complete the Supabase setup steps.</p>';
      message(galleryStatus, "Gallery connection: " + error.message, "error");
      return;
    }
    if (!works || !works.length) {
      galleryGrid.innerHTML = '<p class="p-note gallery-empty">Your gallery is ready. Upload your first photograph or artwork above.</p>';
      return;
    }
    galleryGrid.innerHTML = works.map(work => {
      const imageUrl = client.storage.from("artist-works").getPublicUrl(work.image_path).data.publicUrl;
      const visibility = work.visibility === "private" ? "PRIVATE" : "PUBLIC";
      return '<article class="gallery-card">' +
        '<img src="' + safeText(imageUrl) + '" alt="' + safeText(work.title) + '" loading="lazy">' +
        '<div class="gallery-card-body"><span class="p-kicker">' + safeText(work.category) + ' / ' + visibility + '</span>' +
        '<h3>' + safeText(work.title) + '</h3>' +
        (work.description ? '<p>' + safeText(work.description) + '</p>' : '') +
        '<button class="gallery-delete" type="button" data-delete-work="' + safeText(work.id) + '">Remove artwork</button></div></article>';
    }).join("");
  }

  workForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!currentUser) return;
    const file = document.getElementById("work-file").files[0];
    if (!file) return message(galleryStatus, "Choose an image file first.", "error");
    if (!ALLOWED_TYPES.includes(file.type)) return message(galleryStatus, "Please use a JPG, PNG or WebP image.", "error");
    if (file.size > MAX_IMAGE_SIZE) return message(galleryStatus, "This image is larger than 10 MB. Please choose a smaller file.", "error");
    uploadButton.disabled = true;
    message(galleryStatus, "Uploading your artwork…", "pending");
    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const imagePath = currentUser.id + "/" + crypto.randomUUID() + "." + extension;
    try {
      const { error: uploadError } = await client.storage.from("artist-works").upload(imagePath, file, {
        cacheControl: "3600", upsert: false, contentType: file.type
      });
      if (uploadError) throw uploadError;
      const { error: insertError } = await client.from("artist_works").insert({
        user_id: currentUser.id,
        title: document.getElementById("work-title").value.trim(),
        description: document.getElementById("work-description").value.trim() || null,
        category: document.getElementById("work-category").value,
        image_path: imagePath,
        visibility: document.getElementById("work-visibility").value
      });
      if (insertError) {
        await client.storage.from("artist-works").remove([imagePath]);
        throw insertError;
      }
      workForm.reset();
      message(galleryStatus, "Your artwork has been uploaded.", "success");
      await loadWorks();
    } catch (error) {
      message(galleryStatus, "Upload failed: " + (error.message || "Please try again."), "error");
    } finally {
      uploadButton.disabled = false;
    }
  });

  galleryGrid.addEventListener("click", async function (event) {
    const button = event.target.closest("[data-delete-work]");
    if (!button || !currentUser) return;
    const workId = button.getAttribute("data-delete-work");
    if (!window.confirm("Remove this artwork from your gallery?")) return;
    button.disabled = true;
    const { data: work, error: readError } = await client.from("artist_works")
      .select("image_path").eq("id", workId).eq("user_id", currentUser.id).single();
    if (readError || !work) {
      message(galleryStatus, "We could not find this artwork.", "error");
      button.disabled = false;
      return;
    }
    const { error } = await client.from("artist_works").delete().eq("id", workId).eq("user_id", currentUser.id);
    if (error) {
      message(galleryStatus, "Could not remove artwork: " + error.message, "error");
      button.disabled = false;
      return;
    }
    await client.storage.from("artist-works").remove([work.image_path]);
    message(galleryStatus, "Artwork removed.", "success");
    await loadWorks();
  });

  signOutButton.addEventListener("click", async function () {
    signOutButton.disabled = true;
    const { error } = await client.auth.signOut();
    if (error) {
      message(status, "Sign out failed: " + error.message, "error");
      signOutButton.disabled = false;
      return;
    }
    window.location.replace("auth.html");
  });

  loadProfile();
})();