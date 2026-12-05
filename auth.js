(function () {
  const status = document.getElementById("auth-status");
  const form = document.getElementById("auth-form");
  const nameField = document.getElementById("artist-name-field");
  const nameInput = document.getElementById("artist-name");
  const emailInput = document.getElementById("auth-email");
  const passwordInput = document.getElementById("auth-password");
  const submitButton = document.getElementById("auth-submit");
  const modeLabel = document.getElementById("auth-mode-label");
  const switchButton = document.getElementById("auth-switch");
  let mode = "signup";

  function message(text, kind) {
    status.textContent = text;
    status.className = "auth-status" + (kind ? " " + kind : "");
  }

  if (!window.supabase || !window.DOF_SUPABASE_URL || !window.DOF_SUPABASE_PUBLISHABLE_KEY) {
    message("The secure sign-in service could not load. Please refresh and try again.", "error");
    return;
  }

  const client = window.supabase.createClient(window.DOF_SUPABASE_URL, window.DOF_SUPABASE_PUBLISHABLE_KEY);

  function setMode(nextMode) {
    mode = nextMode;
    const signingUp = mode === "signup";
    nameField.hidden = !signingUp;
    nameInput.required = signingUp;
    submitButton.textContent = signingUp ? "Create artist account" : "Sign in";
    modeLabel.textContent = signingUp ? "Create your free artist account" : "Welcome back";
    switchButton.textContent = signingUp ? "Already have an account? Sign in" : "New to DOF? Create a free account";
    passwordInput.autocomplete = signingUp ? "new-password" : "current-password";
    message("", "");
  }

  async function ensureArtistProfile(user) {
    const { data: existing, error: lookupError } = await client.from("artist_profiles")
      .select("id").eq("user_id", user.id).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) return;
    const artistName = (user.user_metadata && user.user_metadata.artist_name) ||
      (user.email ? user.email.split("@")[0] : "DOF Artist");
    const { error: insertError } = await client.from("artist_profiles")
      .insert({ user_id: user.id, artist_name: artistName });
    if (insertError) throw insertError;
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    submitButton.disabled = true;
    message("Please wait…", "pending");
    try {
      const email = emailInput.value.trim();
      const password = passwordInput.value;
      if (mode === "signup") {
        const artistName = nameInput.value.trim();
        const { data, error } = await client.auth.signUp({
          email, password,
          options: {
            data: { artist_name: artistName },
            emailRedirectTo: window.location.origin + window.location.pathname.replace(/[^/]*$/, "auth.html")
          }
        });
        if (error) throw error;
        if (data.session && data.user) {
          await ensureArtistProfile(data.user);
          window.location.assign("dashboard.html");
        } else {
          message("Account request received. Check your email and confirm your address. You will then be able to access your artist dashboard.", "success");
        }
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const accountType = data.user && data.user.user_metadata && data.user.user_metadata.account_type;
        if (accountType === "community") {
          await client.auth.signOut();
          throw new Error("This is a Community Account. Please sign in through the Community Account page.");
        }
        if (data.user) await ensureArtistProfile(data.user);
        window.location.assign("dashboard.html");
      }
    } catch (error) {
      message(error.message || "Something went wrong. Please try again.", "error");
    } finally {
      submitButton.disabled = false;
    }
  });

  switchButton.addEventListener("click", function () {
    setMode(mode === "signup" ? "login" : "signup");
  });

  client.auth.getSession().then(async function ({ data, error }) {
    if (error) return;
    if (data.session && data.session.user) {
      try {
        await ensureArtistProfile(data.session.user);
        message("Your email is confirmed. Opening your artist dashboard…", "success");
        window.setTimeout(function () { window.location.replace("dashboard.html"); }, 700);
      } catch (profileError) {
        message("Your account is confirmed, but the artist profile could not be created: " + profileError.message, "error");
      }
    }
  });

  setMode("signup");
})();