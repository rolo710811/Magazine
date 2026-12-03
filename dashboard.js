(function () {
  const status = document.getElementById("dashboard-status");
  const form = document.getElementById("profile-form");
  const saveButton = document.getElementById("save-profile");
  const signOutButton = document.getElementById("sign-out");
  const fields = {
    name: document.getElementById("profile-name"),
    bio: document.getElementById("profile-bio"),
    location: document.getElementById("profile-location"),
    website: document.getElementById("profile-website"),
    image: document.getElementById("profile-image")
  };

  function message(text, kind) {
    status.textContent = text;
    status.className = "auth-status" + (kind ? " " + kind : "");
  }

  if (!window.supabase || !window.DOF_SUPABASE_URL || !window.DOF_SUPABASE_PUBLISHABLE_KEY) {
    message("The secure artist service could not load. Please refresh the page.", "error");
    form.querySelectorAll("input, textarea, button").forEach(el => el.disabled = true);
    return;
  }

  const client = window.supabase.createClient(
    window.DOF_SUPABASE_URL,
    window.DOF_SUPABASE_PUBLISHABLE_KEY
  );
  let currentUser = null;

  async function loadProfile() {
    const { data: authData, error: authError } = await client.auth.getUser();
    if (authError || !authData.user) {
      window.location.replace("auth.html");
      return;
    }
    currentUser = authData.user;
    document.getElementById("account-email").textContent = currentUser.email || "Signed-in DOF artist";

    const { data: profile, error } = await client
      .from("artist_profiles")
      .select("artist_name,bio,location,website,profile_image,membership_type")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (error) {
      message("We could not load your artist profile: " + error.message, "error");
      return;
    }

    if (!profile) {
      const fallbackName = (currentUser.user_metadata && currentUser.user_metadata.artist_name) ||
        (currentUser.email ? currentUser.email.split("@")[0] : "DOF Artist");
      const { data: created, error: createError } = await client
        .from("artist_profiles")
        .insert({ user_id: currentUser.id, artist_name: fallbackName })
        .select("artist_name,bio,location,website,profile_image,membership_type")
        .single();
      if (createError) {
        message("Your account is active, but your artist profile could not be created: " + createError.message, "error");
        return;
      }
      fillProfile(created);
      return;
    }
    fillProfile(profile);
  }

  function fillProfile(profile) {
    fields.name.value = profile.artist_name || "";
    fields.bio.value = profile.bio || "";
    fields.location.value = profile.location || "";
    fields.website.value = profile.website || "";
    fields.image.value = profile.profile_image || "";
    const membership = profile.membership_type === "vip" ? "DOF VIP" : "FREE ARTIST";
    document.getElementById("membership-label").textContent = membership;
    document.getElementById("membership-title").textContent = membership === "DOF VIP" ? "DOF VIP membership" : "Free artist profile";
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!currentUser) return;
    saveButton.disabled = true;
    message("Saving your profile…", "pending");
    const updates = {
      artist_name: fields.name.value.trim(),
      bio: fields.bio.value.trim() || null,
      location: fields.location.value.trim() || null,
      website: fields.website.value.trim() || null,
      profile_image: fields.image.value.trim() || null
    };
    try {
      const { error } = await client
        .from("artist_profiles")
        .update(updates)
        .eq("user_id", currentUser.id);
      if (error) throw error;
      message("Your artist profile has been saved.", "success");
    } catch (error) {
      message(error.message || "We could not save your profile. Please try again.", "error");
    } finally {
      saveButton.disabled = false;
    }
  });

  signOutButton.addEventListener("click", async function () {
    signOutButton.disabled = true;
    const { error } = await client.auth.signOut();
    if (error) {
      message("Sign out failed: " + error.message, "error");
      signOutButton.disabled = false;
      return;
    }
    window.location.replace("auth.html");
  });

  loadProfile();
})();