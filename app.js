const STORAGE_KEYS = {
  profiles: "birthdayWisher::profiles",
  wishes: "birthdayWisher::wishes",
  seeded: "birthdayWisher::seeded",
  logo: "birthdayWisher::logo",
  heading: "birthdayWisher::heading"
};

const sampleProfiles = [
  {
    id: crypto.randomUUID(),
    name: "Ananya Sharma",
    birthday: "1994-11-07",
    photo:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80",
    whatsapp: "+911234567890"
  },
  {
    id: crypto.randomUUID(),
    name: "Rahul Verma",
    birthday: "1988-01-15",
    photo:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
    whatsapp: "+919876543210"
  },
  {
    id: crypto.randomUUID(),
    name: "Fatima Khan",
    birthday: "1992-05-27",
    photo:
      "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=400&q=80",
    whatsapp: ""
  }
];

const dom = {
  todayContainer: document.getElementById("today-birthdays"),
  profileRows: document.getElementById("profile-rows"),
  wishesList: document.getElementById("wishes-list"),
  addProfileBtn: document.getElementById("add-profile-btn"),
  resetDataBtn: document.getElementById("reset-data-btn"),
  refreshBtn: document.getElementById("refresh-btn"),
  profileDialog: document.getElementById("profile-dialog"),
  profileForm: document.getElementById("profile-form"),
  profileDialogTitle: document.getElementById("profile-dialog-title"),
  wishDialog: document.getElementById("wish-dialog"),
  wishForm: document.getElementById("wish-form"),
  wishDialogTitle: document.getElementById("wish-dialog-title"),
  wishDialogSubtitle: document.getElementById("wish-dialog-subtitle"),
  todayCardTemplate: document.getElementById("today-card-template"),
  wishTemplate: document.getElementById("wish-item-template"),
  appLogo: document.getElementById("app-logo"),
  changeLogoBtn: document.getElementById("change-logo-btn"),
  removeLogoBtn: document.getElementById("remove-logo-btn"),
  logoInput: document.getElementById("logo-input"),
  appTitle: document.getElementById("app-title"),
  editTitleBtn: document.getElementById("edit-title-btn"),
  adminToggleBtn: document.getElementById("admin-toggle-btn"),
  adminDialog: document.getElementById("admin-dialog"),
  adminForm: document.getElementById("admin-form"),
  adminPassword: document.getElementById("admin-password"),
  profileName: document.getElementById("profile-name"),
  profileBirthday: document.getElementById("profile-birthday"),
  profilePhotoUrl: document.getElementById("profile-photo-url"),
  profilePhotoFile: document.getElementById("profile-photo-file"),
  profilePhotoPreview: document.getElementById("profile-photo-preview"),
  clearPhotoBtn: document.getElementById("clear-photo-btn"),
  profileWhatsapp: document.getElementById("profile-whatsapp"),
  wishFrom: document.getElementById("wish-from"),
  wishMessage: document.getElementById("wish-message")
};

let editingProfileId = null;
let activeWishProfile = null;
let isAdmin = false;
let currentPhotoData = "";

const DEFAULT_LOGO_URL = "https://ui-avatars.com/api/?name=KM&background=1d4ed8&color=fff&size=256";
const DEFAULT_HEADING_TEXT = "Kanavu Meipada Birthday Wisher";
const ADMIN_PASSCODE = "kapilash12";
const ADMIN_STATE_KEY = "birthdayWisher::admin-active";

init();

function init() {
  ensureSampleData();
  ensureHeading();
  ensureLogo();
  restoreAdminState();
  wireEvents();
  resetProfilePhotoState();
  renderAll();
}

function wireEvents() {
  dom.addProfileBtn.addEventListener("click", () => openProfileDialog());
  dom.refreshBtn.addEventListener("click", renderAll);
  dom.resetDataBtn.addEventListener("click", handleReset);

  dom.changeLogoBtn?.addEventListener("click", () => dom.logoInput?.click());
  dom.removeLogoBtn?.addEventListener("click", handleLogoRemove);
  dom.logoInput?.addEventListener("change", handleLogoChange);
  dom.editTitleBtn?.addEventListener("click", handleHeadingEdit);
  dom.adminToggleBtn?.addEventListener("click", handleAdminToggle);
  dom.adminForm?.addEventListener("submit", handleAdminSubmit);
  dom.adminDialog?.addEventListener("click", bubbleCloseDialog);

  dom.profilePhotoUrl?.addEventListener("change", handleProfileUrlChange);
  dom.profilePhotoFile?.addEventListener("change", handleProfileFileChange);
  dom.clearPhotoBtn?.addEventListener("click", handleProfilePhotoClear);

  dom.profileForm.addEventListener("submit", handleProfileSubmit);
  dom.profileDialog.addEventListener("click", bubbleCloseDialog);

  dom.wishForm.addEventListener("submit", handleWishSubmit);
  dom.wishDialog.addEventListener("click", bubbleCloseDialog);

  dom.profileRows.addEventListener("click", handleProfileRowActions);
  dom.todayContainer.addEventListener("click", handleTodayCardActions);
}

function ensureSampleData() {
  const alreadySeeded = localStorage.getItem(STORAGE_KEYS.seeded);
  const existing = loadProfiles();

  if (!alreadySeeded && existing.length === 0) {
    saveProfiles(sampleProfiles);
    localStorage.setItem(STORAGE_KEYS.seeded, "true");
  }
}

function handleReset() {
  if (!isAdmin) {
    alert("Only admins can reset the data.");
    return;
  }
  if (!confirm("Reset local data and reload sample birthdays?")) return;
  localStorage.removeItem(STORAGE_KEYS.profiles);
  localStorage.removeItem(STORAGE_KEYS.wishes);
  localStorage.removeItem(STORAGE_KEYS.seeded);
  ensureSampleData();
  renderAll();
}

function handleProfileSubmit(event) {
  event.preventDefault();
  if (!isAdmin) {
    alert("Only admins can manage birthday profiles.");
    return;
  }
  const formData = new FormData(dom.profileForm);
  const profile = Object.fromEntries(formData.entries());

  const birthday = profile.birthday;
  if (!isValidDateString(birthday)) {
    alert("Please provide a valid birthday (YYYY-MM-DD).");
    return;
  }

  const photoUrl = dom.profilePhotoUrl?.value.trim() || "";
  const photo = currentPhotoData || photoUrl;
  const profiles = loadProfiles();

  const cleanProfile = {
    id: editingProfileId || crypto.randomUUID(),
    name: profile.name.trim(),
    birthday,
    photo,
    whatsapp: profile.whatsapp.trim()
  };

  if (!cleanProfile.name) {
    alert("Please provide a name.");
    return;
  }

  if (editingProfileId) {
    const idx = profiles.findIndex((p) => p.id === editingProfileId);
    if (idx >= 0) {
      profiles[idx] = cleanProfile;
    }
  } else {
    profiles.push(cleanProfile);
  }

  saveProfiles(profiles);
  closeDialog(dom.profileDialog);
  editingProfileId = null;
  dom.profileForm.reset();
  resetProfilePhotoState();
  renderAll();
}

function handleWishSubmit(event) {
  event.preventDefault();
  if (!activeWishProfile) return;

  const formData = new FormData(dom.wishForm);
  const wish = {
    id: crypto.randomUUID(),
    profileId: activeWishProfile.id,
    profileName: activeWishProfile.name,
    from: formData.get("from").trim(),
    message: formData.get("message").trim(),
    timestamp: new Date().toISOString()
  };

  if (!wish.from || !wish.message) {
    alert("Please fill out both your name and message.");
    return;
  }

  const wishes = loadWishes();
  wishes.push(wish);
  saveWishes(wishes);

  closeDialog(dom.wishDialog);
  dom.wishForm.reset();
  renderWishes();
  renderToday();
  const profileForWish = activeWishProfile;
  activeWishProfile = null;

  if (!profileForWish) return;

  const whatsappMessage = composeWhatsappWish(
    profileForWish.name,
    wish.from,
    wish.message
  );
  const chatUrl = buildWhatsappUrl(
    profileForWish.whatsapp,
    profileForWish.name,
    whatsappMessage
  );

  if (chatUrl) {
    window.open(chatUrl, "_blank");
  } else {
    alert(
      "Wish saved, but no WhatsApp number is available for this person. Edit their profile to add one."
    );
  }
}

function handleProfileRowActions(event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const row = btn.closest("tr[data-id]");
  if (!row) return;

  const profileId = row.dataset.id;
  const profiles = loadProfiles();
  const profile = profiles.find((p) => p.id === profileId);
  if (!profile) return;

  const action = btn.dataset.action;
  if (!isAdmin && action !== "wish") {
    alert("Only admins can make changes to profiles.");
    return;
  }
  if (action === "edit") {
    openProfileDialog(profile);
  } else if (action === "delete") {
    if (confirm(`Delete ${profile.name}?`)) {
      const updated = profiles.filter((p) => p.id !== profileId);
      saveProfiles(updated);
      removeWishesForProfile(profileId);
      renderAll();
    }
  } else if (action === "wish") {
    openWishDialog(profile);
  }
}

function handleTodayCardActions(event) {
  const trigger = event.target.closest("[data-action]");
  if (!trigger) return;

  const card = trigger.closest("article[data-id]");
  if (!card) return;

  const profileId = card.dataset.id;
  const profile = loadProfiles().find((p) => p.id === profileId);
  if (!profile) return;

  const action = trigger.dataset.action;
  if (action === "wish") {
    openWishDialog(profile);
  } else if (action === "whatsapp") {
    const url = buildWhatsappUrl(profile.whatsapp, profile.name);
    if (url) {
      trigger.href = url;
    } else {
      alert("No WhatsApp number is stored for this person.");
      trigger.removeAttribute("href");
    }
  }
}

function openProfileDialog(profile = null) {
  if (!isAdmin) {
    alert("Only admins can manage birthday profiles.");
    return;
  }
  editingProfileId = profile ? profile.id : null;
  dom.profileDialogTitle.textContent = profile ? "Edit Person" : "Add Person";
  dom.profileForm.reset();
  resetProfilePhotoState();

  if (profile) {
    dom.profileName.value = profile.name;
    dom.profileBirthday.value = profile.birthday;
    const isDataUrl = (profile.photo || "").startsWith("data:");
    currentPhotoData = profile.photo || "";
    if (dom.profilePhotoUrl) {
      dom.profilePhotoUrl.value = !isDataUrl ? profile.photo || "" : "";
    }
    if (dom.profilePhotoFile) {
      dom.profilePhotoFile.value = "";
    }
    updateProfilePreview(currentPhotoData || dom.profilePhotoUrl?.value || "");
    dom.profileWhatsapp.value = profile.whatsapp || "";
  }

  dom.profileDialog.showModal();
}

function openWishDialog(profile) {
  activeWishProfile = profile;
  dom.wishDialogTitle.textContent = `Wish ${profile.name}`;
  dom.wishDialogSubtitle.textContent = `Birthday: ${formatBirthdayDate(profile.birthday)}`;
  dom.wishForm.reset();
  dom.wishDialog.showModal();
}

function closeDialog(dialog) {
  if (typeof dialog.close === "function" && dialog.open) {
    dialog.close();
  }
}

function bubbleCloseDialog(event) {
  if (event.target.dataset.closeDialog !== undefined) {
    closeDialog(event.currentTarget);
  }
}

function renderAll() {
  renderProfiles();
  renderToday();
  renderWishes();
}

function renderProfiles() {
  const profiles = sortProfilesByBirthday(loadProfiles());
  dom.profileRows.innerHTML = "";

  if (profiles.length === 0) {
    const row = document.createElement("tr");
    row.className = "empty-row";
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "No profiles yet. Add the first birthday!";
    row.appendChild(cell);
    dom.profileRows.appendChild(row);
    return;
  }

  profiles.forEach((profile) => {
    const row = document.createElement("tr");
    row.dataset.id = profile.id;
    const adminControls = isAdmin
      ? `
          <button type="button" class="btn small ghost" data-action="edit">Edit</button>
          <button type="button" class="btn small ghost" data-action="delete">Delete</button>`
      : "";

    row.innerHTML = `
      <td>
        <div class="person-cell">
          ${renderAvatar(profile.photo, profile.name)}
          <div>
            <div class="person-name">${escapeHtml(profile.name)}</div>
            <div class="person-birthday">${formatBirthdayDate(profile.birthday)}</div>
          </div>
        </div>
      </td>
      <td>${formatBirthdayDate(profile.birthday)}</td>
      <td>${profile.whatsapp ? `<a class="link" href="${buildWhatsappUrl(profile.whatsapp, profile.name)}" target="_blank" rel="noopener">Chat</a>` : "&mdash;"}</td>
      <td>
        <div class="actions">
          <button type="button" class="btn small ghost" data-action="wish">Wish</button>
          ${adminControls}
        </div>
      </td>
    `;

    dom.profileRows.appendChild(row);
  });
}

function renderToday() {
  const today = todayKey();
  const profiles = loadProfiles();
  const cards = profiles.filter((profile) => sameMonthDay(profile.birthday, today));

  dom.todayContainer.innerHTML = "";
  dom.todayContainer.classList.toggle("empty-state", cards.length === 0);

  if (cards.length === 0) {
    dom.todayContainer.innerHTML = "<p>No birthdays today. Check the full list to send early wishes!</p>";
    return;
  }

  cards.forEach((profile) => {
    const fragment = dom.todayCardTemplate.content.cloneNode(true);
    const article = fragment.querySelector("article");
    article.dataset.id = profile.id;

    const img = fragment.querySelector("img");
    img.alt = `${profile.name}'s photo`;
    img.src = profile.photo || getPlaceholderAvatar(profile.name);

    fragment.querySelector(".card-title").textContent = profile.name;
    fragment.querySelector(".card-subtitle").innerHTML = `Birthday today! <span class="badge">${formatBirthdayDate(profile.birthday)}</span>`;

    const whatsappLink = fragment.querySelector('[data-action="whatsapp"]');
    const url = buildWhatsappUrl(profile.whatsapp, profile.name);
    if (url) {
      whatsappLink.href = url;
    } else {
      whatsappLink.removeAttribute("href");
    }

    dom.todayContainer.appendChild(fragment);
  });
}

function renderWishes() {
  const wishes = loadWishes().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  dom.wishesList.innerHTML = "";
  dom.wishesList.classList.toggle("empty-state", wishes.length === 0);

  if (wishes.length === 0) {
    dom.wishesList.innerHTML = "<p>Once people start wishing, the messages will appear here.</p>";
    return;
  }

  wishes.forEach((wish) => {
    const fragment = dom.wishTemplate.content.cloneNode(true);
    fragment.querySelector(".wish-from").textContent = wish.from;
    fragment.querySelector(".wish-message").textContent = wish.message;
    fragment.querySelector(".wish-date").textContent = formatWishTimestamp(wish.timestamp);
    fragment.querySelector(".wish-target").textContent = `For ${wish.profileName}`;
    const article = fragment.querySelector(".timeline-item");
    article.classList.add("fade-in");
    dom.wishesList.appendChild(fragment);
  });
}

function removeWishesForProfile(profileId) {
  const wishes = loadWishes();
  const filtered = wishes.filter((wish) => wish.profileId !== profileId);
  saveWishes(filtered);
}

function loadProfiles() {
  const raw = localStorage.getItem(STORAGE_KEYS.profiles);
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (Array.isArray(value)) return value;
  } catch (error) {
    console.error("Failed to parse profiles", error);
  }
  return [];
}

function saveProfiles(profiles) {
  localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(profiles));
}

function loadWishes() {
  const raw = localStorage.getItem(STORAGE_KEYS.wishes);
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (Array.isArray(value)) return value;
  } catch (error) {
    console.error("Failed to parse wishes", error);
  }
  return [];
}

function saveWishes(wishes) {
  localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(wishes));
}

function sortProfilesByBirthday(profiles) {
  return [...profiles].sort((a, b) => {
    const aKey = monthDayKey(a.birthday);
    const bKey = monthDayKey(b.birthday);
    return aKey.localeCompare(bKey);
  });
}

function monthDayKey(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date)) return "9999-99";
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function todayKey() {
  const today = new Date();
  return `${today.getMonth() + 1}-${today.getDate()}`;
}

function sameMonthDay(dateStr, key) {
  const date = new Date(dateStr);
  if (Number.isNaN(date)) return false;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}-${day}` === key;
}

function formatBirthdayDate(dateStr) {
  const date = new Date(dateStr);
  if (Number.isNaN(date)) return "Invalid date";
  const opts = { month: "long", day: "numeric" };
  return date.toLocaleDateString(undefined, opts);
}

function formatWishTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date)) return "Recently";
  const opts = { dateStyle: "medium", timeStyle: "short" };
  return date.toLocaleString(undefined, opts);
}

function buildWhatsappUrl(number, name, customMessage) {
  if (!number) return "";
  const digits = number.replace(/[^\d+]/g, "");
  if (!/\d/.test(digits)) return "";
  const messageBody = customMessage || `Happy Birthday ${name}!`;
  const message = encodeURIComponent(messageBody);
  return `https://wa.me/${digits.replace(/^\+/, "")}?text=${message}`;
}

function renderAvatar(photo, name) {
  const url = photo || getPlaceholderAvatar(name);
  return `<img class="inline-avatar" src="${escapeAttribute(url)}" alt="${escapeHtml(name)}" />`;
}

function getPlaceholderAvatar(name) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=2563eb&color=fff&size=128`;
}

function escapeHtml(text) {
  const span = document.createElement("span");
  span.textContent = text ?? "";
  return span.innerHTML;
}

function isValidDateString(value) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date);
}

function escapeAttribute(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}

function handleProfileUrlChange() {
  if (!dom.profilePhotoUrl) return;
  const value = dom.profilePhotoUrl.value.trim();
  currentPhotoData = value;
  updateProfilePreview(value);
}

function handleProfileFileChange(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file.");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") {
      currentPhotoData = reader.result;
      if (dom.profilePhotoUrl) {
        dom.profilePhotoUrl.value = "";
      }
      updateProfilePreview(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

function handleProfilePhotoClear() {
  currentPhotoData = "";
  if (dom.profilePhotoUrl) {
    dom.profilePhotoUrl.value = "";
  }
  if (dom.profilePhotoFile) {
    dom.profilePhotoFile.value = "";
  }
  updateProfilePreview("");
}

function updateProfilePreview(src) {
  if (!dom.profilePhotoPreview) return;
  const hasImage = Boolean(src);
  if (hasImage) {
    dom.profilePhotoPreview.src = src;
    dom.profilePhotoPreview.style.display = "block";
  } else {
    dom.profilePhotoPreview.removeAttribute("src");
    dom.profilePhotoPreview.style.display = "none";
  }
  if (dom.clearPhotoBtn) {
    dom.clearPhotoBtn.style.display = hasImage ? "inline-flex" : "none";
  }
}

function resetProfilePhotoState() {
  currentPhotoData = "";
  if (dom.profilePhotoUrl) {
    dom.profilePhotoUrl.value = "";
  }
  if (dom.profilePhotoFile) {
    dom.profilePhotoFile.value = "";
  }
  updateProfilePreview("");
}

function ensureHeading() {
  const stored = localStorage.getItem(STORAGE_KEYS.heading);
  if (stored) {
    setHeading(stored, false);
  } else {
    setHeading(DEFAULT_HEADING_TEXT, false);
  }
}

function setHeading(value, persist = true) {
  if (dom.appTitle) {
    dom.appTitle.textContent = value;
  }
  document.title = value;
  if (!persist) return;
  if (!value || value === DEFAULT_HEADING_TEXT) {
    localStorage.removeItem(STORAGE_KEYS.heading);
  } else {
    localStorage.setItem(STORAGE_KEYS.heading, value);
  }
}

function handleHeadingEdit() {
  if (!isAdmin) {
    alert("Only admins can change the heading.");
    return;
  }
  const current = dom.appTitle?.textContent?.trim() || DEFAULT_HEADING_TEXT;
  const input = prompt("Enter a new heading title", current);
  if (input === null) return;
  const next = input.trim();
  if (!next) {
    alert("Heading cannot be empty.");
    return;
  }
  setHeading(next);
}

function ensureLogo() {
  const stored = localStorage.getItem(STORAGE_KEYS.logo);
  if (stored) {
    setLogo(stored, false);
  } else {
    setLogo(DEFAULT_LOGO_URL, false);
  }
}

function setLogo(src, persist = true) {
  if (!dom.appLogo) return;
  dom.appLogo.src = src;
  dom.appLogo.alt = "Kanavu Meipada logo";
  if (!persist) return;
  if (src === DEFAULT_LOGO_URL) {
    localStorage.removeItem(STORAGE_KEYS.logo);
  } else {
    localStorage.setItem(STORAGE_KEYS.logo, src);
  }
}

function handleLogoChange(event) {
  if (!isAdmin) {
    alert("Only admins can update the logo.");
    event.target.value = "";
    return;
  }
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Please choose an image file.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") {
      setLogo(reader.result);
    }
  };
  reader.readAsDataURL(file);
  event.target.value = "";
}

function handleLogoRemove() {
  if (!isAdmin) {
    alert("Only admins can update the logo.");
    return;
  }
  setLogo(DEFAULT_LOGO_URL);
}

function composeWhatsappWish(profileName, from, message) {
  return `Hi ${profileName}! 🎉\n\n${message}\n\n— ${from}`;
}

function restoreAdminState() {
  const stored = sessionStorage.getItem(ADMIN_STATE_KEY) === "true";
  setAdminState(stored, false);
}

function setAdminState(state, persist = true) {
  isAdmin = Boolean(state);
  document.body.classList.toggle("is-admin", isAdmin);
  if (dom.adminToggleBtn) {
    dom.adminToggleBtn.textContent = isAdmin ? "Admin Logout" : "Admin Login";
  }
  if (!isAdmin) {
    closeDialog(dom.profileDialog);
    closeDialog(dom.adminDialog);
    editingProfileId = null;
  }
  if (persist) {
    if (isAdmin) {
      sessionStorage.setItem(ADMIN_STATE_KEY, "true");
    } else {
      sessionStorage.removeItem(ADMIN_STATE_KEY);
    }
  }
  renderProfiles();
}

function handleAdminToggle() {
  if (isAdmin) {
    setAdminState(false);
    return;
  }
  dom.adminForm?.reset();
  dom.adminDialog?.showModal();
  dom.adminPassword?.focus();
}

function handleAdminSubmit(event) {
  event.preventDefault();
  const password = dom.adminPassword?.value || "";
  if (password === ADMIN_PASSCODE) {
    setAdminState(true);
    dom.adminDialog?.close();
    dom.adminForm?.reset();
  } else {
    alert("Incorrect passcode. Please try again.");
    dom.adminPassword?.focus();
  }
}

