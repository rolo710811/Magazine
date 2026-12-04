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
  if (!window.supabase || !window.DOF_SUPABASE_URL || !window.DOF_SUPABASE_PUBLISHABLE_KEY) {
    setMessage(status, "The secure account service could not load. Please refresh and try again.", "error");
    form.querySelectorAll("input,button").forEach(el => el.disabled = true);
    return;
  }
  const client = window.supabase.createClient(window.DOF_SUPABASE_URL, window.DOF_SUPABASE_PUBLISHABLE_KEY);

  async function loadAccount() {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) {
      window.location.replace("community-account.html");
      return;
    }
    const user = data.user;
    if (!user.user_metadata || user.user_metadata.account_type !== "community") {
      await client.auth.signOut();
      window.location.replace("community-account.html");
      return;
    }
    name.textContent = user.user_metadata.community_name || "reader";
    email.textContent = user.email || "Community member";
    setMessage(status, "Your Community Account is active.", "success");
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (password.value !== confirmPassword.value) {
      setMessage(passwordStatus, "The passwords do not match.", "error");
      return;
    }
    if (password.value.length < 8) {
      setMessage(passwordStatus, "Use at least 8 characters for your new password.", "error");
      return;
    }
    submit.disabled = true;
    setMessage(passwordStatus, "Updating your password…", "");
    try {
      const { error } = await client.auth.updateUser({ password: password.value });
      if (error) throw error;
      form.reset();
      setMessage(passwordStatus, "Your password has been updated.", "success");
    } catch (error) {
      setMessage(passwordStatus, error.message || "We could not update your password. Please try again.", "error");
    } finally {
      submit.disabled = false;
    }
  });

  logout.addEventListener("click", async function () {
    logout.disabled = true;
    const { error } = await client.auth.signOut();
    if (error) {
      setMessage(status, "Sign out failed: " + error.message, "error");
      logout.disabled = false;
      return;
    }
    window.location.replace("community-account.html");
  });

  loadAccount();
})();