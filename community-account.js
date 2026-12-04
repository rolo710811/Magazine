(function () {
  const form = document.getElementById("community-form");
  const status = document.getElementById("community-status");
  const nameField = document.getElementById("community-name");
  const emailField = document.getElementById("community-email");
  const passwordField = document.getElementById("community-password");
  const submit = document.getElementById("community-submit");
  const signupTab = document.getElementById("signup-tab");
  const loginTab = document.getElementById("login-tab");
  const forms = document.getElementById("account-forms");
  const signedIn = document.getElementById("signed-in-panel");
  const modeTitle = document.getElementById("form-title");
  const description = document.getElementById("form-description");
  const signOut = document.getElementById("community-signout");
  let mode = "signup";

  function message(text, kind) {
    status.textContent = text;
    status.className = "account-status" + (kind ? " " + kind : "");
  }
  function setMode(next) {
    mode = next;
    const creating = mode === "signup";
    nameField.closest("label").hidden = !creating;
    nameField.required = creating;
    passwordField.autocomplete = creating ? "new-password" : "current-password";
    signupTab.setAttribute("aria-pressed", String(creating));
    loginTab.setAttribute("aria-pressed", String(!creating));
    modeTitle.textContent = creating ? "Join the community." : "Welcome back.";
    description.textContent = creating ? "Create a free reader account with your email address. This is separate from the DOF Artist Profile." : "Sign in to your independent DOF Community Account.";
    submit.textContent = creating ? "Create free account ↗" : "Sign in ↗";
    message("", "");
  }
  if (!window.supabase || !window.DOF_SUPABASE_URL || !window.DOF_SUPABASE_PUBLISHABLE_KEY) {
    message("The secure account service could not load. Please refresh and try again.", "error");
    form.querySelectorAll("input,button").forEach(el => el.disabled = true);
    return;
  }
  const client = window.supabase.createClient(window.DOF_SUPABASE_URL, window.DOF_SUPABASE_PUBLISHABLE_KEY);
  async function showSession() {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return;
    const user = data.user;
    const accountType = user.user_metadata && user.user_metadata.account_type;
    if (accountType !== "community") {
      message("This email is connected to an artist account. Please use the Artist sign-in page.", "error");
      return;
    }
    forms.hidden = true;
    signedIn.hidden = false;
    document.getElementById("signed-in-email").textContent = user.email || "Community member";
    document.getElementById("signed-in-title").textContent = "Welcome to the DOF community" + (user.user_metadata.community_name ? ", " + user.user_metadata.community_name : "") + ".";
  }
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    submit.disabled = true;
    message(mode === "signup" ? "Creating your account…" : "Signing you in…", "");
    try {
      const email = emailField.value.trim();
      const password = passwordField.value;
      if (mode === "signup") {
        const { data, error } = await client.auth.signUp({
          email, password,
          options: {
            data: { account_type: "community", community_name: nameField.value.trim() },
            emailRedirectTo: window.location.origin + window.location.pathname
          }
        });
        if (error) throw error;
        if (data.session && data.user) {
          message("Your Community Account is ready.", "success");
          await showSession();
        } else {
          message("Account request received. Check your email and confirm your address before signing in.", "success");
        }
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const accountType = data.user && data.user.user_metadata && data.user.user_metadata.account_type;
        if (accountType !== "community") {
          await client.auth.signOut();
          throw new Error("This is an artist account. Please sign in through the Artist Profile page.");
        }
        message("You are signed in.", "success");
        await showSession();
      }
    } catch (error) {
      message(error.message || "We could not complete your request. Please try again.", "error");
    } finally {
      submit.disabled = false;
    }
  });
  signupTab.addEventListener("click", () => setMode("signup"));
  loginTab.addEventListener("click", () => setMode("login"));
  signOut.addEventListener("click", async function () {
    signOut.disabled = true;
    const { error } = await client.auth.signOut();
    if (error) {
      message("Sign out failed: " + error.message, "error");
      signOut.disabled = false;
      return;
    }
    signedIn.hidden = true;
    forms.hidden = false;
    form.reset();
    setMode("signup");
    signOut.disabled = false;
  });
  setMode("signup");
  showSession();
})();