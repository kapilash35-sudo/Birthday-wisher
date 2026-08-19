/**
 * Birthday Wisher - Modern Smart WhatsApp Birthday Automation
 * Features: Multi-User Account Isolation, AI Prompt Wish Engine, 
 * Accurate Timezone Date Engine, WhatsApp Direct Chat, CSV Bulk Import & Export.
 */

/* ==========================================================================
   1. State & Storage Constants
   ========================================================================== */

const STORAGE_KEYS = {
  USER_REGISTRY: "birthdayWisher::registry::users",
  ACTIVE_SESSION: "birthdayWisher::session::active_user_id",
  GLOBAL_THEME: "birthdayWisher::global::theme"
};

// Default Sample Profiles to populate for first-time / Demo users
const DEMO_CONTACTS_SEED = [
  {
    id: "seed-1",
    name: "Ananya Sharma",
    birthday: "1998-11-07",
    whatsapp: "+919876543210",
    relationship: "Bestie",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    notes: "Loves coffee, traveling, and coding in Python!"
  },
  {
    id: "seed-2",
    name: "Rahul Verma",
    birthday: "1995-01-15",
    whatsapp: "+919812345678",
    relationship: "Friend",
    photoUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80",
    notes: "Cricket fan, college roommate"
  },
  {
    id: "seed-3",
    name: "Priya Sundaram",
    birthday: getTodayFormattedString(),
    whatsapp: "+919765432109",
    relationship: "Family",
    photoUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80",
    notes: "Cousin, always organizes family get-togethers"
  },
  {
    id: "seed-4",
    name: "Karthik Raja",
    birthday: getUpcomingSampleDate(4),
    whatsapp: "+919944556677",
    relationship: "Work",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    notes: "Senior tech lead, loves filter coffee"
  }
];

function getTodayFormattedString() {
  const now = new Date();
  const y = now.getFullYear() - 24;
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getUpcomingSampleDate(daysAhead = 3) {
  const target = new Date();
  target.setDate(target.getDate() + daysAhead);
  const y = target.getFullYear() - 22;
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(target.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/* ==========================================================================
   2. Date & Calculation Engine (Bug-Free Timezone-Safe Logic)
   ========================================================================== */

const DateUtils = {
  // Parse YYYY-MM-DD without UTC offset shift
  parseDateParts(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;
    const parts = dateStr.trim().split(/[-/]/);
    if (parts.length !== 3) return null;
    
    let year = parseInt(parts[0], 10);
    let month = parseInt(parts[1], 10);
    let day = parseInt(parts[2], 10);

    // Handle DD-MM-YYYY if user imported that way
    if (parts[0].length <= 2 && parts[2].length === 4) {
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      year = parseInt(parts[2], 10);
    }

    if (isNaN(year) || isNaN(month) || isNaN(day)) return null;
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;

    return { year, month, day };
  },

  isToday(dateStr) {
    const parts = this.parseDateParts(dateStr);
    if (!parts) return false;
    const now = new Date();
    return now.getMonth() + 1 === parts.month && now.getDate() === parts.day;
  },

  getDaysUntil(dateStr) {
    const parts = this.parseDateParts(dateStr);
    if (!parts) return 999;
    
    const now = new Date();
    const currentYear = now.getFullYear();
    const today = new Date(currentYear, now.getMonth(), now.getDate());

    let nextBday = new Date(currentYear, parts.month - 1, parts.day);
    if (nextBday < today) {
      nextBday = new Date(currentYear + 1, parts.month - 1, parts.day);
    }

    const diffTime = nextBday.getTime() - today.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
  },

  calculateTurningAge(dateStr) {
    const parts = this.parseDateParts(dateStr);
    if (!parts) return null;
    const now = new Date();
    const currentYear = now.getFullYear();
    const thisYearBday = new Date(currentYear, parts.month - 1, parts.day);
    const today = new Date(currentYear, now.getMonth(), now.getDate());

    let turningYear = currentYear;
    if (thisYearBday < today) {
      turningYear = currentYear + 1;
    }
    const age = turningYear - parts.year;
    return age > 0 && age < 120 ? age : null;
  },

  formatDisplayDate(dateStr) {
    const parts = this.parseDateParts(dateStr);
    if (!parts) return "Invalid Date";
    const date = new Date(2000, parts.month - 1, parts.day);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
};

/* ==========================================================================
   3. Multi-User Account Manager
   ========================================================================== */

class UserManager {
  constructor() {
    this.users = this.loadUsers();
    this.activeUser = this.loadActiveUser();
  }

  loadUsers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER_REGISTRY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveUsers() {
    localStorage.setItem(STORAGE_KEYS.USER_REGISTRY, JSON.stringify(this.users));
  }

  loadActiveUser() {
    const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
    if (activeId) {
      const found = this.users.find(u => u.id === activeId);
      if (found) return found;
    }
    // Create default starter user if none exists
    if (this.users.length === 0) {
      const defaultUser = {
        id: "user-" + crypto.randomUUID().slice(0, 8),
        name: "My Account",
        phone: "",
        avatarStyle: "initials",
        createdAt: new Date().toISOString()
      };
      this.users.push(defaultUser);
      this.saveUsers();
      this.setActiveUser(defaultUser.id);
      
      // Seed default contacts for new first-time user
      const userContactsKey = `birthdayWisher::user_${defaultUser.id}::contacts`;
      localStorage.setItem(userContactsKey, JSON.stringify(DEMO_CONTACTS_SEED));
      return defaultUser;
    }
    return this.users[0];
  }

  setActiveUser(userId) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, userId);
    this.activeUser = this.users.find(u => u.id === userId) || this.users[0];
  }

  createOrUpdateUser(userData) {
    let existing = this.users.find(u => u.id === userData.id);
    if (existing) {
      Object.assign(existing, userData);
    } else {
      const newUser = {
        id: "user-" + crypto.randomUUID().slice(0, 8),
        name: userData.name || "New User",
        phone: userData.phone || "",
        avatarStyle: userData.avatarStyle || "initials",
        createdAt: new Date().toISOString()
      };
      this.users.push(newUser);
      existing = newUser;
      
      // Initialize with demo contacts for convenience
      const userContactsKey = `birthdayWisher::user_${newUser.id}::contacts`;
      localStorage.setItem(userContactsKey, JSON.stringify(DEMO_CONTACTS_SEED));
    }
    this.saveUsers();
    this.setActiveUser(existing.id);
    return existing;
  }

  getUserStorageKey(subKey) {
    const userId = this.activeUser ? this.activeUser.id : "default";
    return `birthdayWisher::user_${userId}::${subKey}`;
  }
}

/* ==========================================================================
   4. Contacts Data Store (Scoped Per User)
   ========================================================================== */

class ContactStore {
  constructor(userManager) {
    this.userManager = userManager;
  }

  getContacts() {
    const key = this.userManager.getUserStorageKey("contacts");
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  saveContacts(contacts) {
    const key = this.userManager.getUserStorageKey("contacts");
    localStorage.setItem(key, JSON.stringify(contacts));
  }

  addContact(contact) {
    const contacts = this.getContacts();
    const newContact = {
      id: "cnt-" + crypto.randomUUID().slice(0, 8),
      createdAt: new Date().toISOString(),
      ...contact
    };
    contacts.push(newContact);
    this.saveContacts(contacts);
    return newContact;
  }

  updateContact(id, updatedFields) {
    const contacts = this.getContacts();
    const idx = contacts.findIndex(c => c.id === id);
    if (idx !== -1) {
      contacts[idx] = { ...contacts[idx], ...updatedFields };
      this.saveContacts(contacts);
      return contacts[idx];
    }
    return null;
  }

  deleteContact(id) {
    const contacts = this.getContacts();
    const filtered = contacts.filter(c => c.id !== id);
    this.saveContacts(filtered);
  }

  getWishes() {
    const key = this.userManager.getUserStorageKey("wishes");
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  saveWish(wish) {
    const wishes = this.getWishes();
    const newWish = {
      id: "wsh-" + crypto.randomUUID().slice(0, 8),
      timestamp: new Date().toISOString(),
      ...wish
    };
    wishes.unshift(newWish);
    const key = this.userManager.getUserStorageKey("wishes");
    localStorage.setItem(key, JSON.stringify(wishes.slice(0, 50))); // Keep last 50
    return newWish;
  }

  clearWishes() {
    const key = this.userManager.getUserStorageKey("wishes");
    localStorage.removeItem(key);
  }
}

/* ==========================================================================
   5. Smart AI-Style Prompt Wish Engine
   ========================================================================== */

const PromptWishEngine = {
  templates: {
    heartfelt: [
      "Happy Birthday, {name}! 🎉🎂 Wishing you a year ahead full of good health, peace, endless laughter, and boundless happiness. May all your dreams and hard work turn into grand success! Have a truly blessed day! ✨💫",
      "Dearest {name}, wishing you the happiest of birthdays! 🌸💖 May your special day be filled with warm moments, wonderful surprises, and great memories. Thank you for being such an amazing {relation} in my life. Cheers to another year of greatness!",
      "Happy Birthday {name}! 🎈✨ May this new age bring you exciting adventures, boundless prosperity, and good fortunes. Keep shining brightly and spreading positive vibes everywhere you go!"
    ],
    funny: [
      "Happy Birthday {name}! 🎂🎁 You're not getting older, you're just leveling up to vintage perfection! 😎 So, where's the grand birthday treat? Don't think you can escape with just a samosa! 🍕🥳",
      "Happy Birthday {name}! 🥳🎉 Scientifically proven fact: Birthdays are great for your health, because statistics show that people who have the most birthdays live the longest! 😂 Have an epic blast today!",
      "Cheers to your birthday, {name}! 🍻🍰 Another year wiser, cooler, and still struggling to act like an adult! Enjoy your special day to the fullest and save the biggest slice of cake for me! 🎂🔥"
    ],
    tamil: [
      "இனிய பிறந்தநாள் நல்வாழ்த்துக்கள் {name}! 💐🎉 உங்கள் வாழ்வில் எல்லா வளமும், நலமும், நீண்ட ஆயுளும், நீங்காத மகிழ்ச்சியும் பெற்று சீரோடும் சிறப்போடும் வாழ மனதார வாழ்த்துகிறேன்! 🎂✨",
      "பிறந்தநாள் வாழ்த்துக்கள் {name}! 🌟 பிறந்த இந்த இனிய நாளில் நீங்கள் தொடங்கும் அனைத்து நற்காரியங்களும் வெற்றியில் முடியட்டும். நலமும் வளமும் எப்போதும் உங்கள் குடும்பத்தில் பொங்கட்டும்! 🎊💖",
      "இனிய பிறந்தநாள் வாழ்த்துக்கள் {name}! 🌸✨ என்றும் புன்னகையுடனும் ஆரோக்கியத்துடனும் உங்கள் லட்சியங்களை வென்று சிகரம் தொட வாழ்த்துகிறேன்! 🎂🥳"
    ],
    tanglish: [
      "Machi Happy Birthday da {name}! 💥🎉 Intha year fulla unaku vera level success, happiness & mass moments kidaikanum! Treat ku ready aagiko, kandipa periya party venum! Enjoy your day to the max! 🔥🎂",
      "Happy Birthday {name}! 🥳🎉 Stay happy always bro! Intha year unoda dream projects ellam super hit aaganum. Treat eppo nu sollidu! Have a blast! 🚀🍰",
      "Many more happy returns of the day {name}! 🎈✨ Keep rocking as always. Mass ah celebrate pannu! 🎊🔥"
    ],
    poetic: [
      "Another chapter, a brighter sun, ☀️\nA brand new journey has just begun! 🌟\nMay joy and laughter fill your way,\nHappy Birthday to you, {name}, on this special day! 🎂🎉",
      "Like stars that brighten up the night, ✨\nMay your future be glowing and bright! 🌈\nWishing you moments sweet and rare,\nHappy Birthday {name}, beyond compare! 💐💖"
    ],
    formal: [
      "Dear {name}, wishing you a very Happy Birthday! 🎂 May this year bring continued professional accomplishments, good health, and immense prosperity. Have a wonderful celebration!",
      "Warmest birthday wishes, {name}! 🌟 Wishing you success in all your endeavors, great health, and happiness throughout the coming year. Best regards!"
    ],
    short: [
      "Happy Birthday {name}! 🎉🎂 Wishing you joy, success, and a wonderful year ahead! ✨",
      "Happiest Birthday, {name}! 🥳 May your day be as awesome as you are! 🎈",
      "Wishing you a fantastic Birthday and an incredible year ahead, {name}! 🎂💫"
    ]
  },

  generateWish(tone, contact, senderName, customPrompt = "") {
    const list = this.templates[tone] || this.templates.heartfelt;
    const randomIndex = Math.floor(Math.random() * list.length);
    let template = list[randomIndex];

    const turningAge = DateUtils.calculateTurningAge(contact.birthday);
    const ageText = turningAge ? `${turningAge}th` : "";
    const relation = contact.relationship || "friend";
    const sender = senderName ? senderName : "your friend";

    let wish = template
      .replace(/{name}/g, contact.name)
      .replace(/{relation}/g, relation)
      .replace(/{age}/g, ageText);

    // Append custom context if provided
    if (customPrompt && customPrompt.trim()) {
      wish += `\n\nP.S. ${customPrompt.trim()}!`;
    }

    if (contact.notes && contact.notes.trim() && Math.random() > 0.5 && !customPrompt) {
      wish += `\n\n(Remember: ${contact.notes.trim()} 😉)`;
    }

    wish += `\n\n— ${sender}`;
    return wish;
  }
};

/* ==========================================================================
   6. WhatsApp Service
   ========================================================================== */

const WhatsAppService = {
  cleanPhoneNumber(rawNumber) {
    if (!rawNumber) return "";
    return rawNumber.replace(/[^\d+]/g, "").replace(/^\+/, "");
  },

  buildChatUrl(phoneNumber, message) {
    const cleaned = this.cleanPhoneNumber(phoneNumber);
    if (!cleaned) return "";
    const encoded = encodeURIComponent(message || "");
    return `https://wa.me/${cleaned}?text=${encoded}`;
  },

  openDirectChat(phoneNumber, message) {
    const url = this.buildChatUrl(phoneNumber, message);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
      return true;
    }
    return false;
  }
};

/* ==========================================================================
   7. CSV Import / Export Service
   ========================================================================== */

const CSVService = {
  sampleCSVContent: `Name,Birthday,WhatsApp,Relationship,Notes
Ananya Sharma,1998-11-07,+919876543210,Bestie,Loves coffee and road trips
Rahul Verma,1995-01-15,+919812345678,Friend,Cricket fan
Priya Sundaram,2000-08-20,+919765432109,Family,Cousin
Karthik Raja,1992-04-12,+919944556677,Work,Tech lead`,

  downloadSampleTemplate() {
    const blob = new Blob([this.sampleCSVContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "birthday_contacts_template.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  exportContacts(contacts, filename = "my_birthday_contacts.csv") {
    if (!contacts || contacts.length === 0) {
      alert("No contacts to export!");
      return;
    }
    const headers = ["Name", "Birthday", "WhatsApp", "Relationship", "Notes", "PhotoUrl"];
    const rows = contacts.map(c => [
      `"${(c.name || "").replace(/"/g, '""')}"`,
      `"${c.birthday || ""}"`,
      `"${c.whatsapp || ""}"`,
      `"${c.relationship || "Friend"}"`,
      `"${(c.notes || "").replace(/"/g, '""')}"`,
      `"${c.photoUrl || ""}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  parseCSV(text) {
    const lines = text.split(/\r\n|\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length <= 1) return [];

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/^["']|["']$/g, ""));
    const nameIdx = headers.findIndex(h => h.includes("name"));
    const bdayIdx = headers.findIndex(h => h.includes("birth") || h.includes("bday") || h.includes("dob") || h.includes("date"));
    const phoneIdx = headers.findIndex(h => h.includes("what") || h.includes("phone") || h.includes("mobile") || h.includes("contact") || h.includes("number"));
    const relIdx = headers.findIndex(h => h.includes("relat") || h.includes("group") || h.includes("tag"));
    const notesIdx = headers.findIndex(h => h.includes("note") || h.includes("memo") || h.includes("info"));

    const results = [];
    for (let i = 1; i < lines.length; i++) {
      const row = this.parseCSVRow(lines[i]);
      if (row.length === 0) continue;

      const name = nameIdx !== -1 && row[nameIdx] ? row[nameIdx].trim() : "";
      let bday = bdayIdx !== -1 && row[bdayIdx] ? row[bdayIdx].trim() : "";
      const phone = phoneIdx !== -1 && row[phoneIdx] ? row[phoneIdx].trim() : "";
      const rel = relIdx !== -1 && row[relIdx] ? row[relIdx].trim() : "Friend";
      const notes = notesIdx !== -1 && row[notesIdx] ? row[notesIdx].trim() : "";

      if (name && bday) {
        // Normalize birthday to YYYY-MM-DD
        const parts = DateUtils.parseDateParts(bday);
        if (parts) {
          bday = `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
          results.push({
            name,
            birthday: bday,
            whatsapp: phone,
            relationship: rel,
            notes,
            photoUrl: ""
          });
        }
      }
    }
    return results;
  },

  parseCSVRow(rowStr) {
    const row = [];
    let insideQuotes = false;
    let entry = "";
    for (let i = 0; i < rowStr.length; i++) {
      const char = rowStr[i];
      if (char === '"' || char === "'") {
        insideQuotes = !insideQuotes;
      } else if (char === ',' && !insideQuotes) {
        row.push(entry.trim());
        entry = "";
      } else {
        entry += char;
      }
    }
    row.push(entry.trim());
    return row.map(r => r.replace(/^["']|["']$/g, "").trim());
  }
};

/* ==========================================================================
   8. Celebration Confetti Manager
   ========================================================================== */

const ConfettiCelebration = {
  blast() {
    if (typeof confetti === "function") {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 }
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 }
        });
      }, 250);
    }
  }
};

/* ==========================================================================
   9. Main Application Controller
   ========================================================================== */

class BirthdayApp {
  constructor() {
    this.userManager = new UserManager();
    this.contactStore = new ContactStore(this.userManager);

    this.activeFilter = "all";
    this.searchTerm = "";
    this.activeTone = "heartfelt";
    this.activeWishContact = null;
    this.editingContactId = null;
    this.parsedCSVContacts = [];

    this.initDOM();
    this.initTheme();
    this.wireEvents();
    this.render();

    // Check if there are birthdays today & celebrate
    setTimeout(() => this.checkCelebrationConfetti(), 800);
  }

  initDOM() {
    this.dom = {
      // Navbar & User
      themeToggleBtn: document.getElementById("theme-toggle-btn"),
      themeIcon: document.getElementById("theme-icon"),
      globalConfettiBtn: document.getElementById("global-confetti-btn"),
      userMenuToggleBtn: document.getElementById("user-menu-toggle-btn"),
      userDropdownMenu: document.getElementById("user-dropdown-menu"),
      navUserName: document.getElementById("nav-user-name"),
      navUserAvatar: document.getElementById("nav-user-avatar"),
      dropdownProfileBtn: document.getElementById("dropdown-profile-btn"),
      dropdownSwitchUserBtn: document.getElementById("dropdown-switch-user-btn"),
      dropdownDemoAccountBtn: document.getElementById("dropdown-demo-account-btn"),
      dropdownLogoutBtn: document.getElementById("dropdown-logout-btn"),

      // Stats
      statTotalContacts: document.getElementById("stat-total-contacts"),
      statTodayBirthdays: document.getElementById("stat-today-birthdays"),
      statUpcomingBirthdays: document.getElementById("stat-upcoming-birthdays"),
      statWishesSent: document.getElementById("stat-wishes-sent"),

      // Spotlight / Today
      todayCardsContainer: document.getElementById("today-cards-container"),
      todayCountBadge: document.getElementById("today-count-badge"),
      refreshTodayBtn: document.getElementById("refresh-today-btn"),

      // Directory Controls
      contactSearchInput: document.getElementById("contact-search-input"),
      openAddContactBtn: document.getElementById("open-add-contact-btn"),
      openCsvUploadBtn: document.getElementById("open-csv-upload-btn"),
      exportContactsBtn: document.getElementById("export-contacts-btn"),
      categoryFilterBar: document.getElementById("category-filter-bar"),
      contactsContainer: document.getElementById("contacts-container"),

      // Wishes Timeline
      wishesTimelineContainer: document.getElementById("wishes-timeline-container"),
      clearWishesHistoryBtn: document.getElementById("clear-wishes-history-btn"),

      // Auth Modal
      authDialog: document.getElementById("auth-dialog"),
      authForm: document.getElementById("auth-form"),
      authUsername: document.getElementById("auth-username"),
      authPhone: document.getElementById("auth-phone"),
      authAvatarStyle: document.getElementById("auth-avatar-style"),

      // Contact Modal
      contactDialog: document.getElementById("contact-dialog"),
      contactDialogTitle: document.getElementById("contact-dialog-title"),
      contactForm: document.getElementById("contact-form"),
      contactName: document.getElementById("contact-name"),
      contactBirthday: document.getElementById("contact-birthday"),
      contactWhatsapp: document.getElementById("contact-whatsapp"),
      contactRelationship: document.getElementById("contact-relationship"),
      contactPhotoUrl: document.getElementById("contact-photo-url"),
      contactPhotoFile: document.getElementById("contact-photo-file"),
      contactAvatarGenBtn: document.getElementById("contact-avatar-gen-btn"),
      contactNotes: document.getElementById("contact-notes"),

      // Wish Modal
      wishDialog: document.getElementById("wish-dialog"),
      wishForm: document.getElementById("wish-form"),
      wishTargetAvatar: document.getElementById("wish-target-avatar"),
      wishTargetName: document.getElementById("wish-target-name"),
      wishTargetMeta: document.getElementById("wish-target-meta"),
      toneSelectorGrid: document.getElementById("tone-selector-grid"),
      customPromptInput: document.getElementById("custom-prompt-input"),
      aiGeneratedWish: document.getElementById("ai-generated-wish"),
      regenerateWishBtn: document.getElementById("regenerate-wish-btn"),
      previewCardBtn: document.getElementById("preview-card-btn"),
      copyWishBtn: document.getElementById("copy-wish-btn"),
      sendWhatsappBtn: document.getElementById("send-whatsapp-btn"),

      // CSV Upload Modal
      csvUploadDialog: document.getElementById("csv-upload-dialog"),
      csvDropzone: document.getElementById("csv-dropzone"),
      csvFileInput: document.getElementById("csv-file-input"),
      downloadSampleCsvBtn: document.getElementById("download-sample-csv-btn"),
      csvParsedCount: document.getElementById("csv-parsed-count"),
      csvPreviewTableWrap: document.getElementById("csv-preview-table-wrap"),
      csvPreviewTbody: document.getElementById("csv-preview-tbody"),
      confirmCsvImportBtn: document.getElementById("confirm-csv-import-btn"),

      // Greeting Card Modal
      cardPreviewDialog: document.getElementById("card-preview-dialog"),
      cardStageAvatar: document.getElementById("card-stage-avatar"),
      cardStageName: document.getElementById("card-stage-name"),
      cardStageText: document.getElementById("card-stage-text"),
      cardStageSender: document.getElementById("card-stage-sender"),
      blastCardConfettiBtn: document.getElementById("blast-card-confetti-btn"),
      cardSendWhatsappBtn: document.getElementById("card-send-whatsapp-btn"),

      // Toast Notification
      toastContainer: document.getElementById("toast-container")
    };
  }

  initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.GLOBAL_THEME) || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    this.updateThemeIcon(savedTheme);
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEYS.GLOBAL_THEME, next);
    this.updateThemeIcon(next);
  }

  updateThemeIcon(theme) {
    if (this.dom.themeIcon) {
      this.dom.themeIcon.className = theme === "dark" ? "fa-solid fa-sun text-amber" : "fa-solid fa-moon";
    }
  }

  wireEvents() {
    // Theme & Confetti
    this.dom.themeToggleBtn?.addEventListener("click", () => this.toggleTheme());
    this.dom.globalConfettiBtn?.addEventListener("click", () => {
      ConfettiCelebration.blast();
      this.showToast("🎉 Celebrations!", "info");
    });

    // User Dropdown
    this.dom.userMenuToggleBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.dom.userDropdownMenu?.classList.toggle("show");
    });
    document.addEventListener("click", () => {
      this.dom.userDropdownMenu?.classList.remove("show");
    });

    this.dom.dropdownProfileBtn?.addEventListener("click", () => this.openAuthModal());
    this.dom.dropdownSwitchUserBtn?.addEventListener("click", () => this.openAuthModal());
    this.dom.dropdownDemoAccountBtn?.addEventListener("click", () => this.loadDemoAccount());
    this.dom.dropdownLogoutBtn?.addEventListener("click", () => this.handleLogout());

    // Auth Form
    this.dom.authForm?.addEventListener("submit", (e) => this.handleAuthSubmit(e));

    // Stats & Refresh
    this.dom.refreshTodayBtn?.addEventListener("click", () => {
      this.render();
      this.showToast("Refreshed birthday records!", "info");
    });

    // Directory Controls
    this.dom.contactSearchInput?.addEventListener("input", (e) => {
      this.searchTerm = e.target.value.toLowerCase().trim();
      this.renderDirectory();
    });

    this.dom.categoryFilterBar?.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      this.dom.categoryFilterBar.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      this.activeFilter = btn.dataset.filter || "all";
      this.renderDirectory();
    });

    this.dom.openAddContactBtn?.addEventListener("click", () => this.openContactModal());
    this.dom.openCsvUploadBtn?.addEventListener("click", () => this.openCsvModal());
    this.dom.exportContactsBtn?.addEventListener("click", () => {
      const contacts = this.contactStore.getContacts();
      CSVService.exportContacts(contacts, `${this.userManager.activeUser.name.replace(/\s+/g, "_")}_birthdays.csv`);
      this.showToast("Exported contacts to CSV file", "success");
    });

    // Contact Form
    this.dom.contactForm?.addEventListener("submit", (e) => this.handleContactSubmit(e));
    this.dom.contactAvatarGenBtn?.addEventListener("click", () => {
      const randSeed = Math.random().toString(36).substring(7);
      const url = `https://api.dicebear.com/7.x/bottts/svg?seed=${randSeed}`;
      if (this.dom.contactPhotoUrl) this.dom.contactPhotoUrl.value = url;
    });

    this.dom.contactPhotoFile?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          if (this.dom.contactPhotoUrl) this.dom.contactPhotoUrl.value = reader.result;
        };
        reader.readAsDataURL(file);
      }
    });

    // Wish Generator Tones
    this.dom.toneSelectorGrid?.addEventListener("click", (e) => {
      const btn = e.target.closest(".tone-card-btn");
      if (!btn) return;
      this.dom.toneSelectorGrid.querySelectorAll(".tone-card-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      this.activeTone = btn.dataset.tone || "heartfelt";
      this.updateGeneratedWish();
    });

    this.dom.regenerateWishBtn?.addEventListener("click", () => this.updateGeneratedWish());
    this.dom.customPromptInput?.addEventListener("input", () => this.updateGeneratedWish());

    this.dom.copyWishBtn?.addEventListener("click", () => {
      const text = this.dom.aiGeneratedWish?.value;
      if (text) {
        navigator.clipboard.writeText(text);
        this.showToast("Copied wish to clipboard!", "success");
      }
    });

    this.dom.wishForm?.addEventListener("submit", (e) => this.handleSendWishSubmit(e));
    this.dom.previewCardBtn?.addEventListener("click", () => this.openCardPreviewModal());

    // CSV Dropzone
    this.dom.downloadSampleCsvBtn?.addEventListener("click", () => CSVService.downloadSampleTemplate());
    this.dom.csvDropzone?.addEventListener("click", () => this.dom.csvFileInput?.click());
    this.dom.csvFileInput?.addEventListener("change", (e) => this.handleCSVFileSelected(e.target.files?.[0]));

    this.dom.csvDropzone?.addEventListener("dragover", (e) => {
      e.preventDefault();
      this.dom.csvDropzone.classList.add("dragover");
    });
    this.dom.csvDropzone?.addEventListener("dragleave", () => this.dom.csvDropzone.classList.remove("dragover"));
    this.dom.csvDropzone?.addEventListener("drop", (e) => {
      e.preventDefault();
      this.dom.csvDropzone.classList.remove("dragover");
      if (e.dataTransfer.files?.length > 0) {
        this.handleCSVFileSelected(e.dataTransfer.files[0]);
      }
    });

    this.dom.confirmCsvImportBtn?.addEventListener("click", () => this.handleConfirmCSVImport());

    // Card Modal Buttons
    this.dom.blastCardConfettiBtn?.addEventListener("click", () => ConfettiCelebration.blast());
    this.dom.cardSendWhatsappBtn?.addEventListener("click", () => {
      if (this.activeWishContact) {
        const text = this.dom.aiGeneratedWish?.value || "";
        WhatsAppService.openDirectChat(this.activeWishContact.whatsapp, text);
        this.contactStore.saveWish({
          contactId: this.activeWishContact.id,
          contactName: this.activeWishContact.name,
          message: text,
          tone: this.activeTone
        });
        this.render();
      }
    });

    // Wishes History
    this.dom.clearWishesHistoryBtn?.addEventListener("click", () => {
      if (confirm("Clear all sent wish history for this account?")) {
        this.contactStore.clearWishes();
        this.renderWishesTimeline();
        this.showToast("Wishes history cleared", "info");
      }
    });

    // Modal Close via backdrop or buttons
    document.querySelectorAll("[data-close-modal]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const dialog = e.target.closest("dialog");
        if (dialog && typeof dialog.close === "function") dialog.close();
      });
    });
  }

  /* ==========================================================================
     Render Loops & Component Updates
     ========================================================================== */

  render() {
    this.renderUserProfile();
    this.renderStats();
    this.renderTodaySpotlight();
    this.renderDirectory();
    this.renderWishesTimeline();
  }

  renderUserProfile() {
    const user = this.userManager.activeUser;
    if (this.dom.navUserName) this.dom.navUserName.textContent = user.name || "My Account";
    if (this.dom.navUserAvatar) {
      const initial = (user.name || "U").charAt(0).toUpperCase();
      this.dom.navUserAvatar.textContent = initial;
    }
  }

  renderStats() {
    const contacts = this.contactStore.getContacts();
    const wishes = this.contactStore.getWishes();

    let todayCount = 0;
    let upcomingMonthCount = 0;

    contacts.forEach(c => {
      if (DateUtils.isToday(c.birthday)) {
        todayCount++;
      } else {
        const days = DateUtils.getDaysUntil(c.birthday);
        if (days <= 30) upcomingMonthCount++;
      }
    });

    if (this.dom.statTotalContacts) this.dom.statTotalContacts.textContent = contacts.length;
    if (this.dom.statTodayBirthdays) this.dom.statTodayBirthdays.textContent = todayCount;
    if (this.dom.statUpcomingBirthdays) this.dom.statUpcomingBirthdays.textContent = upcomingMonthCount;
    if (this.dom.statWishesSent) this.dom.statWishesSent.textContent = wishes.length;
    if (this.dom.todayCountBadge) this.dom.todayCountBadge.textContent = `${todayCount} Celebrating Today`;
  }

  renderTodaySpotlight() {
    const contacts = this.contactStore.getContacts();
    const todayList = contacts.filter(c => DateUtils.isToday(c.birthday));

    if (!this.dom.todayCardsContainer) return;
    this.dom.todayCardsContainer.innerHTML = "";

    if (todayList.length === 0) {
      this.dom.todayCardsContainer.innerHTML = `
        <div class="empty-celebrate-box" style="grid-column: 1 / -1;">
          <div class="empty-celebrate-icon">🎈</div>
          <h4>No Birthdays Today</h4>
          <p>Check the upcoming list below to schedule early wishes and surprises!</p>
        </div>
      `;
      return;
    }

    todayList.forEach(c => {
      const turningAge = DateUtils.calculateTurningAge(c.birthday);
      const ageStr = turningAge ? `Turning ${turningAge} today! 🎉` : `Birthday Today! 🎉`;
      const avatarSrc = c.photoUrl || this.getAvatarForName(c.name);

      const card = document.createElement("article");
      card.className = "bday-hero-card";
      card.innerHTML = `
        <div class="card-top-row">
          <div class="hero-avatar-wrap">
            <img src="${this.escape(avatarSrc)}" alt="${this.escape(c.name)}" class="hero-avatar-img" />
            <div class="hero-crown-badge">👑</div>
          </div>
          <div class="hero-person-details">
            <h3>${this.escape(c.name)}</h3>
            <div class="meta-sub">${ageStr}</div>
            <span class="tag-badge ${(c.relationship || 'friend').toLowerCase()}">
              ${this.escape(c.relationship || 'Friend')}
            </span>
          </div>
        </div>
        ${c.notes ? `<p style="font-size: 0.85rem; color: var(--text-muted); font-style: italic;">"${this.escape(c.notes)}"</p>` : ''}
        <div class="hero-card-actions">
          <button type="button" class="btn btn-gradient-celebrate btn-sm" data-action="wish-ai" data-id="${c.id}">
            <i class="fa-solid fa-wand-magic-sparkles"></i> AI Wish Generator
          </button>
          <button type="button" class="btn btn-whatsapp btn-sm" data-action="whatsapp-direct" data-id="${c.id}">
            <i class="fa-brands fa-whatsapp"></i> Chat Now
          </button>
        </div>
      `;

      card.querySelector('[data-action="wish-ai"]')?.addEventListener("click", () => this.openWishModal(c));
      card.querySelector('[data-action="whatsapp-direct"]')?.addEventListener("click", () => {
        const defaultWish = `Happy Birthday ${c.name}! 🎉 Wishing you an incredible year ahead!`;
        WhatsAppService.openDirectChat(c.whatsapp, defaultWish);
      });

      this.dom.todayCardsContainer.appendChild(card);
    });
  }

  renderDirectory() {
    let contacts = this.contactStore.getContacts();

    // Sort by upcoming days (closest first)
    contacts.sort((a, b) => {
      const isTodayA = DateUtils.isToday(a.birthday) ? -1 : 1;
      const isTodayB = DateUtils.isToday(b.birthday) ? -1 : 1;
      if (isTodayA !== isTodayB) return isTodayA - isTodayB;
      return DateUtils.getDaysUntil(a.birthday) - DateUtils.getDaysUntil(b.birthday);
    });

    // Apply Filter
    if (this.activeFilter === "today") {
      contacts = contacts.filter(c => DateUtils.isToday(c.birthday));
    } else if (this.activeFilter === "upcoming") {
      contacts = contacts.filter(c => !DateUtils.isToday(c.birthday) && DateUtils.getDaysUntil(c.birthday) <= 30);
    } else if (this.activeFilter !== "all") {
      contacts = contacts.filter(c => (c.relationship || "").toLowerCase() === this.activeFilter.toLowerCase());
    }

    // Apply Search
    if (this.searchTerm) {
      contacts = contacts.filter(c => 
        (c.name && c.name.toLowerCase().includes(this.searchTerm)) ||
        (c.whatsapp && c.whatsapp.includes(this.searchTerm)) ||
        (c.notes && c.notes.toLowerCase().includes(this.searchTerm)) ||
        (c.relationship && c.relationship.toLowerCase().includes(this.searchTerm))
      );
    }

    if (!this.dom.contactsContainer) return;
    this.dom.contactsContainer.innerHTML = "";

    if (contacts.length === 0) {
      this.dom.contactsContainer.innerHTML = `
        <div class="empty-celebrate-box" style="grid-column: 1 / -1;">
          <div class="empty-celebrate-icon">🔍</div>
          <h4>No Contacts Found</h4>
          <p>No profiles match your current search or filter. Try adding a new person or clearing filters.</p>
        </div>
      `;
      return;
    }

    contacts.forEach(c => {
      const isToday = DateUtils.isToday(c.birthday);
      const daysUntil = DateUtils.getDaysUntil(c.birthday);
      const displayDate = DateUtils.formatDisplayDate(c.birthday);
      const turningAge = DateUtils.calculateTurningAge(c.birthday);
      const avatarSrc = c.photoUrl || this.getAvatarForName(c.name);

      let countdownBadgeHtml = "";
      if (isToday) {
        countdownBadgeHtml = `<span class="countdown-badge today"><i class="fa-solid fa-cake-candles"></i> Today!</span>`;
      } else if (daysUntil <= 7) {
        countdownBadgeHtml = `<span class="countdown-badge soon"><i class="fa-regular fa-clock"></i> In ${daysUntil} ${daysUntil === 1 ? 'day' : 'days'}</span>`;
      } else {
        countdownBadgeHtml = `<span class="countdown-badge">In ${daysUntil} days</span>`;
      }

      const card = document.createElement("div");
      card.className = `contact-card ${isToday ? 'is-today' : ''}`;
      card.innerHTML = `
        <div class="contact-header">
          <img src="${this.escape(avatarSrc)}" alt="${this.escape(c.name)}" class="contact-avatar" />
          <div class="contact-title-box">
            <h4>${this.escape(c.name)}</h4>
            <div class="contact-rel">${this.escape(c.relationship || 'Friend')}</div>
          </div>
          ${countdownBadgeHtml}
        </div>

        <div class="contact-details-grid">
          <div class="detail-item">
            <span class="detail-label">Birthday</span>
            <span class="detail-value">${displayDate}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">WhatsApp</span>
            <span class="detail-value">${c.whatsapp ? this.escape(c.whatsapp) : 'None'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Turning Age</span>
            <span class="detail-value">${turningAge ? turningAge + ' yrs' : '—'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Notes</span>
            <span class="detail-value">${c.notes ? this.escape(c.notes) : '—'}</span>
          </div>
        </div>

        <div class="contact-card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="wish" data-id="${c.id}">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Wish
          </button>
          ${c.whatsapp ? `
            <a href="${WhatsAppService.buildChatUrl(c.whatsapp, `Happy Birthday ${c.name}! 🎉`)}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm" title="Chat on WhatsApp">
              <i class="fa-brands fa-whatsapp"></i>
            </a>
          ` : ''}
          <button type="button" class="btn btn-secondary btn-icon-only btn-sm" data-action="edit" data-id="${c.id}" title="Edit Profile">
            <i class="fa-regular fa-pen-to-square"></i>
          </button>
          <button type="button" class="btn btn-secondary btn-icon-only btn-sm" data-action="delete" data-id="${c.id}" title="Delete Profile">
            <i class="fa-regular fa-trash-can text-danger"></i>
          </button>
        </div>
      `;

      card.querySelector('[data-action="wish"]')?.addEventListener("click", () => this.openWishModal(c));
      card.querySelector('[data-action="edit"]')?.addEventListener("click", () => this.openContactModal(c));
      card.querySelector('[data-action="delete"]')?.addEventListener("click", () => this.handleDeleteContact(c));

      this.dom.contactsContainer.appendChild(card);
    });
  }

  renderWishesTimeline() {
    const wishes = this.contactStore.getWishes();
    if (!this.dom.wishesTimelineContainer) return;
    this.dom.wishesTimelineContainer.innerHTML = "";

    if (wishes.length === 0) {
      this.dom.wishesTimelineContainer.innerHTML = `
        <p style="color: var(--text-muted); font-size: 0.88rem; text-align: center; padding: 1.5rem 0;">
          No wishes sent yet for this account. Click "Wish" on any contact to generate and send greetings!
        </p>
      `;
      return;
    }

    wishes.forEach(w => {
      const dateObj = new Date(w.timestamp);
      const timeStr = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

      const item = document.createElement("div");
      item.className = "timeline-card";
      item.innerHTML = `
        <div class="timeline-top">
          <span class="timeline-to"><i class="fa-solid fa-gift"></i> To: ${this.escape(w.contactName)}</span>
          <span class="timeline-time">${timeStr}</span>
        </div>
        <div class="timeline-msg">"${this.escape(w.message)}"</div>
      `;
      this.dom.wishesTimelineContainer.appendChild(item);
    });
  }

  /* ==========================================================================
     Modal Handlers & Business Operations
     ========================================================================== */

  openAuthModal() {
    const user = this.userManager.activeUser;
    if (this.dom.authUsername) this.dom.authUsername.value = user.name || "";
    if (this.dom.authPhone) this.dom.authPhone.value = user.phone || "";
    if (this.dom.authAvatarStyle) this.dom.authAvatarStyle.value = user.avatarStyle || "initials";
    this.dom.authDialog?.showModal();
  }

  handleAuthSubmit(e) {
    e.preventDefault();
    const name = this.dom.authUsername?.value.trim();
    if (!name) {
      alert("Please enter your name.");
      return;
    }

    this.userManager.createOrUpdateUser({
      id: this.userManager.activeUser.id,
      name,
      phone: this.dom.authPhone?.value.trim() || "",
      avatarStyle: this.dom.authAvatarStyle?.value || "initials"
    });

    this.dom.authDialog?.close();
    this.render();
    this.showToast(`Logged in as ${name}!`, "success");
  }

  loadDemoAccount() {
    const demoUser = this.userManager.createOrUpdateUser({
      name: "Demo Account",
      phone: "+91 98765 43210"
    });
    this.render();
    this.showToast("Loaded sample demo account with contacts!", "success");
  }

  handleLogout() {
    if (confirm("Log out of current account?")) {
      // Create fresh new session
      const newUser = this.userManager.createOrUpdateUser({
        name: "Guest User",
        phone: ""
      });
      this.render();
      this.showToast("Logged out successfully", "info");
    }
  }

  openContactModal(contact = null) {
    this.editingContactId = contact ? contact.id : null;
    if (this.dom.contactDialogTitle) {
      this.dom.contactDialogTitle.textContent = contact ? "Edit Person" : "Add New Person";
    }

    if (this.dom.contactForm) this.dom.contactForm.reset();

    if (contact) {
      if (this.dom.contactName) this.dom.contactName.value = contact.name || "";
      if (this.dom.contactBirthday) this.dom.contactBirthday.value = contact.birthday || "";
      if (this.dom.contactWhatsapp) this.dom.contactWhatsapp.value = contact.whatsapp || "";
      if (this.dom.contactRelationship) this.dom.contactRelationship.value = contact.relationship || "Friend";
      if (this.dom.contactPhotoUrl) this.dom.contactPhotoUrl.value = contact.photoUrl || "";
      if (this.dom.contactNotes) this.dom.contactNotes.value = contact.notes || "";
    }

    this.dom.contactDialog?.showModal();
  }

  handleContactSubmit(e) {
    e.preventDefault();
    const name = this.dom.contactName?.value.trim();
    const birthday = this.dom.contactBirthday?.value.trim();
    const whatsapp = this.dom.contactWhatsapp?.value.trim();
    const relationship = this.dom.contactRelationship?.value || "Friend";
    const photoUrl = this.dom.contactPhotoUrl?.value.trim() || "";
    const notes = this.dom.contactNotes?.value.trim() || "";

    if (!name || !birthday) {
      alert("Name and Birthday date are required.");
      return;
    }

    const payload = { name, birthday, whatsapp, relationship, photoUrl, notes };

    if (this.editingContactId) {
      this.contactStore.updateContact(this.editingContactId, payload);
      this.showToast(`Updated ${name}'s profile!`, "success");
    } else {
      this.contactStore.addContact(payload);
      this.showToast(`Added ${name} to birthday list!`, "success");
    }

    this.dom.contactDialog?.close();
    this.editingContactId = null;
    this.render();
  }

  handleDeleteContact(contact) {
    if (confirm(`Delete ${contact.name} from your birthday list?`)) {
      this.contactStore.deleteContact(contact.id);
      this.render();
      this.showToast(`Removed ${contact.name}`, "info");
    }
  }

  openWishModal(contact) {
    this.activeWishContact = contact;
    if (this.dom.wishTargetName) this.dom.wishTargetName.textContent = contact.name;
    if (this.dom.wishTargetAvatar) {
      this.dom.wishTargetAvatar.src = contact.photoUrl || this.getAvatarForName(contact.name);
    }
    if (this.dom.wishTargetMeta) {
      const bdayStr = DateUtils.formatDisplayDate(contact.birthday);
      this.dom.wishTargetMeta.textContent = `Birthday: ${bdayStr} • WhatsApp: ${contact.whatsapp || 'None'}`;
    }
    if (this.dom.customPromptInput) this.dom.customPromptInput.value = "";

    this.updateGeneratedWish();
    this.dom.wishDialog?.showModal();
  }

  updateGeneratedWish() {
    if (!this.activeWishContact) return;
    const senderName = this.userManager.activeUser.name || "Your Friend";
    const customPrompt = this.dom.customPromptInput?.value || "";

    const generated = PromptWishEngine.generateWish(
      this.activeTone,
      this.activeWishContact,
      senderName,
      customPrompt
    );

    if (this.dom.aiGeneratedWish) {
      this.dom.aiGeneratedWish.value = generated;
    }
  }

  handleSendWishSubmit(e) {
    e.preventDefault();
    if (!this.activeWishContact) return;

    const message = this.dom.aiGeneratedWish?.value.trim();
    if (!message) {
      alert("Please write or generate a wish message first.");
      return;
    }

    const whatsapp = this.activeWishContact.whatsapp;
    if (!whatsapp) {
      alert("No WhatsApp number found for this person. Please edit their profile to add a valid number.");
      return;
    }

    const success = WhatsAppService.openDirectChat(whatsapp, message);
    if (success) {
      this.contactStore.saveWish({
        contactId: this.activeWishContact.id,
        contactName: this.activeWishContact.name,
        message,
        tone: this.activeTone
      });
      this.dom.wishDialog?.close();
      this.render();
      this.showToast("WhatsApp opened with your wish!", "success");
      ConfettiCelebration.blast();
    }
  }

  openCardPreviewModal() {
    if (!this.activeWishContact) return;
    const msg = this.dom.aiGeneratedWish?.value || "Happy Birthday!";
    const sender = this.userManager.activeUser.name || "Your Friend";

    if (this.dom.cardStageName) this.dom.cardStageName.textContent = `Happy Birthday ${this.activeWishContact.name}!`;
    if (this.dom.cardStageAvatar) {
      this.dom.cardStageAvatar.src = this.activeWishContact.photoUrl || this.getAvatarForName(this.activeWishContact.name);
    }
    if (this.dom.cardStageText) this.dom.cardStageText.textContent = msg;
    if (this.dom.cardStageSender) this.dom.cardStageSender.textContent = `With love, ${sender}`;

    this.dom.cardPreviewDialog?.showModal();
    ConfettiCelebration.blast();
  }

  openCsvModal() {
    this.parsedCSVContacts = [];
    if (this.dom.csvFileInput) this.dom.csvFileInput.value = "";
    if (this.dom.csvParsedCount) this.dom.csvParsedCount.textContent = "";
    if (this.dom.csvPreviewTableWrap) this.dom.csvPreviewTableWrap.style.display = "none";
    if (this.dom.confirmCsvImportBtn) this.dom.confirmCsvImportBtn.disabled = true;
    this.dom.csvUploadDialog?.showModal();
  }

  handleCSVFileSelected(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result;
      const contacts = CSVService.parseCSV(text);
      this.parsedCSVContacts = contacts;

      if (contacts.length === 0) {
        if (this.dom.csvParsedCount) this.dom.csvParsedCount.textContent = "No valid contacts found in CSV.";
        if (this.dom.confirmCsvImportBtn) this.dom.confirmCsvImportBtn.disabled = true;
        return;
      }

      if (this.dom.csvParsedCount) {
        this.dom.csvParsedCount.textContent = `✓ Found ${contacts.length} valid contacts ready to import!`;
      }
      if (this.dom.confirmCsvImportBtn) this.dom.confirmCsvImportBtn.disabled = false;

      // Render Preview Table
      if (this.dom.csvPreviewTbody) {
        this.dom.csvPreviewTbody.innerHTML = contacts.map(c => `
          <tr style="border-bottom: 1px solid var(--border-subtle);">
            <td style="padding: 6px 8px;">${this.escape(c.name)}</td>
            <td style="padding: 6px 8px;">${this.escape(c.birthday)}</td>
            <td style="padding: 6px 8px;">${this.escape(c.whatsapp || '—')}</td>
            <td style="padding: 6px 8px;">${this.escape(c.relationship || 'Friend')}</td>
          </tr>
        `).join("");
      }
      if (this.dom.csvPreviewTableWrap) this.dom.csvPreviewTableWrap.style.display = "block";
    };
    reader.readAsText(file);
  }

  handleConfirmCSVImport() {
    if (this.parsedCSVContacts.length === 0) return;
    const existing = this.contactStore.getContacts();
    const newItems = this.parsedCSVContacts.map(c => ({
      id: "cnt-" + crypto.randomUUID().slice(0, 8),
      createdAt: new Date().toISOString(),
      ...c
    }));

    this.contactStore.saveContacts([...existing, ...newItems]);
    this.dom.csvUploadDialog?.close();
    this.render();
    this.showToast(`Successfully imported ${newItems.length} contacts!`, "success");
    ConfettiCelebration.blast();
  }

  checkCelebrationConfetti() {
    const contacts = this.contactStore.getContacts();
    const hasToday = contacts.some(c => DateUtils.isToday(c.birthday));
    if (hasToday) {
      ConfettiCelebration.blast();
    }
  }

  /* ==========================================================================
     Helper Utilities
     ========================================================================== */

  getAvatarForName(name) {
    const clean = encodeURIComponent(name || "Friend");
    return `https://ui-avatars.com/api/?name=${clean}&background=6366f1&color=fff&size=128&bold=true`;
  }

  showToast(message, type = "info") {
    if (!this.dom.toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast-item ${type}`;

    let icon = "fa-circle-info";
    if (type === "success") icon = "fa-circle-check";
    if (type === "error") icon = "fa-circle-exclamation";

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${this.escape(message)}</span>`;
    this.dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  }

  escape(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

// Instantiate on DOM load
document.addEventListener("DOMContentLoaded", () => {
  window.app = new BirthdayApp();
});
