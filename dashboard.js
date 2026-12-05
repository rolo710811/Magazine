(function () {
  const status = document.getElementById("dashboard-status");
  const galleryStatus = document.getElementById("gallery-status");
  const form = document.getElementById("profile-form");
  const workForm = document.getElementById("work-form");
  const saveButton = document.getElementById("save-profile");
  const uploadButton = document.getElementById("upload-work");
  const signOutButton = document.getElementById("sign-out");
  const galleryGrid = document.getElementById("gallery-grid");
  const marketForm = document.getElementById("market-product-form");
  const marketSellerStatus = document.getElementById("market-seller-status");
  const marketSellerList = document.getElementById("market-seller-list");
  const marketSaveButton = document.getElementById("save-market-product");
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
    const accountType = currentUser.user_metadata && currentUser.user_metadata.account_type;
    if (accountType === "community") {
      await client.auth.signOut();
      window.location.replace("community-account.html");
      return;
    }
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
    configureMarket(profileMembership());
    await loadWorks();
    await loadMarketListings();
  }

  let isVipSeller = false;
  function profileMembership() { return isVipSeller ? "vip" : "free"; }
  function configureMarket(membershipType) {
    isVipSeller = String(membershipType || "").toLowerCase() === "vip";
    document.getElementById("market-vip-locked").hidden = isVipSeller;
    document.getElementById("market-seller-tools").hidden = !isVipSeller;
  }

  function fillProfile(profile) {
    fields.name.value = profile.artist_name || "";
    fields.bio.value = profile.bio || "";
    fields.location.value = profile.location || "";
    fields.website.value = profile.website || "";
    fields.image.value = profile.profile_image || "";
    const membership = String(profile.membership_type || "").toLowerCase() === "vip" ? "DOF VIP" : "FREE ARTIST";
    configureMarket(profile.membership_type);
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
        visibility: "public"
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


  const marketImageTypes = ["image/jpeg", "image/png", "image/webp"];
  const marketMaxImageSize = 10 * 1024 * 1024;
  function marketMessage(text, kind) {
    if (marketSellerStatus) {
      marketSellerStatus.textContent = text;
      marketSellerStatus.className = "auth-status" + (kind ? " " + kind : "");
    }
  }
  function marketMoney(value, currency) {
    return new Intl.NumberFormat("en-CA", { style: "currency", currency: currency || "CAD" }).format(Number(value));
  }
  function toggleMarketTypeFields() {
    const digital = document.getElementById("market-product-type").value === "digital";
    document.getElementById("market-physical-fields").hidden = digital;
    document.getElementById("market-digital-fields").hidden = !digital;
  }
  async function loadMarketListings() {
    if (!currentUser || !isVipSeller || !marketSellerList) return;
    const { data, error } = await client.from("market_products")
      .select("id,title,product_type,category,price,currency,image_path,status,created_at")
      .eq("seller_id", currentUser.id).order("created_at", { ascending: false });
    if (error) {
      marketSellerList.innerHTML = '<p class="p-note">We could not load your Market listings: ' + safeText(error.message) + '</p>';
      return;
    }
    if (!data || !data.length) {
      marketSellerList.innerHTML = '<p class="p-note market-empty-seller">You have not created any Market listings yet. Use the form above to add your first product.</p>';
      return;
    }
    marketSellerList.innerHTML = data.map(product => {
      const imageUrl = product.image_path ? client.storage.from("market-product-images").getPublicUrl(product.image_path).data.publicUrl : "";
      const stateLabel = product.status.toUpperCase();
      const nextStatus = product.status === "published" ? "draft" : "published";
      const actionLabel = product.status === "published" ? "Unpublish" : "Publish";
      return '<article class="market-seller-item">' +
        (imageUrl ? '<img src="' + safeText(imageUrl) + '" alt="' + safeText(product.title) + '" loading="lazy">' : '<div class="market-seller-no-image">DOF</div>') +
        '<div class="market-seller-item-info"><span class="p-kicker">' + safeText(product.product_type) + ' / ' + safeText(product.category) + ' / ' + stateLabel + '</span>' +
        '<h4>' + safeText(product.title) + '</h4><strong>' + marketMoney(product.price, product.currency) + '</strong></div>' +
        '<div class="market-seller-item-actions">' +
        (product.status === "archived" || product.status === "sold" ? '' : '<button type="button" class="market-manage-button" data-market-status="' + safeText(product.id) + '" data-next-status="' + nextStatus + '">' + actionLabel + '</button>') +
        '<button type="button" class="market-remove-button" data-market-delete="' + safeText(product.id) + '">Remove</button></div></article>';
    }).join("");
  }
  if (marketForm) {
    document.getElementById("market-product-type").addEventListener("change", toggleMarketTypeFields);
    marketForm.addEventListener("submit", async function(event) {
      event.preventDefault();
      if (!currentUser || !isVipSeller) {
        marketMessage("DOF VIP membership is required to create a Market listing.", "error");
        return;
      }
      const imageFile = document.getElementById("market-product-image").files[0];
      if (imageFile && !marketImageTypes.includes(imageFile.type)) {
        marketMessage("Please use a JPG, PNG or WebP product image.", "error"); return;
      }
      if (imageFile && imageFile.size > marketMaxImageSize) {
        marketMessage("The product image is larger than 10 MB. Please choose a smaller file.", "error"); return;
      }
      marketSaveButton.disabled = true;
      marketMessage("Saving your product listing…", "pending");
      let imagePath = null;
      try {
        if (imageFile) {
          const ext = imageFile.type === "image/jpeg" ? "jpg" : imageFile.type.split("/")[1];
          imagePath = currentUser.id + "/" + crypto.randomUUID() + "." + ext;
          const { error: uploadError } = await client.storage.from("market-product-images").upload(imagePath, imageFile, {
            cacheControl: "3600", upsert: false, contentType: imageFile.type
          });
          if (uploadError) throw uploadError;
        }
        const productType = document.getElementById("market-product-type").value;
        const product = {
          seller_id: currentUser.id,
          title: document.getElementById("market-product-title").value.trim(),
          description: document.getElementById("market-product-description").value.trim(),
          product_type: productType,
          category: document.getElementById("market-product-category").value,
          price: Number(document.getElementById("market-product-price").value),
          currency: "CAD",
          image_path: imagePath,
          dimensions: productType === "physical" ? document.getElementById("market-product-dimensions").value.trim() || null : null,
          edition_details: productType === "physical" ? document.getElementById("market-product-edition").value.trim() || null : null,
          delivery_details: productType === "physical" ? document.getElementById("market-product-delivery").value.trim() || null : null,
          digital_format: productType === "digital" ? document.getElementById("market-product-format").value.trim() || null : null,
          licence_terms: productType === "digital" ? document.getElementById("market-product-licence").value.trim() || null : null,
          status: document.getElementById("market-product-status").value
        };
        const { error: insertError } = await client.from("market_products").insert(product);
        if (insertError) throw insertError;
        marketForm.reset();
        toggleMarketTypeFields();
        marketMessage(product.status === "published" ? "Your listing has been published in DOF Market." : "Your product has been saved as a draft.", "success");
        await loadMarketListings();
      } catch (error) {
        if (imagePath) await client.storage.from("market-product-images").remove([imagePath]);
        marketMessage("Could not save your listing: " + (error.message || "Please try again."), "error");
      } finally {
        marketSaveButton.disabled = false;
      }
    });
    marketSellerList.addEventListener("click", async function(event) {
      const statusButton = event.target.closest("[data-market-status]");
      const deleteButton = event.target.closest("[data-market-delete]");
      if (!currentUser || !isVipSeller) return;
      if (statusButton) {
        statusButton.disabled = true;
        const id = statusButton.getAttribute("data-market-status");
        const nextStatus = statusButton.getAttribute("data-next-status");
        const { error } = await client.from("market_products").update({ status: nextStatus, updated_at: new Date().toISOString() }).eq("id", id).eq("seller_id", currentUser.id);
        if (error) marketMessage("Could not update listing: " + error.message, "error");
        else marketMessage(nextStatus === "published" ? "Your listing is now published." : "Your listing is now a draft and is hidden from the public Market.", "success");
        await loadMarketListings();
      } else if (deleteButton) {
        if (!window.confirm("Permanently remove this Market listing?")) return;
        deleteButton.disabled = true;
        const id = deleteButton.getAttribute("data-market-delete");
        const { data: product, error: readError } = await client.from("market_products").select("image_path").eq("id", id).eq("seller_id", currentUser.id).single();
        if (readError || !product) {
          marketMessage("We could not find this listing.", "error");
          await loadMarketListings(); return;
        }
        const { error } = await client.from("market_products").delete().eq("id", id).eq("seller_id", currentUser.id);
        if (error) marketMessage("Could not remove listing: " + error.message, "error");
        else {
          if (product.image_path) await client.storage.from("market-product-images").remove([product.image_path]);
          marketMessage("Your Market listing has been removed.", "success");
        }
        await loadMarketListings();
      }
    });
  }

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