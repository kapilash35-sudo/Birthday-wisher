# 🎂 Birthday Wisher &mdash; Smart AI WhatsApp Birthday Automation

<div align="center">

![Birthday Wisher Banner](https://img.shields.io/badge/Birthday--Wisher-v2.0-6366f1?style=for-the-badge&logo=cakephp&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![WhatsApp](https://img.shields.io/badge/WhatsApp_Chat-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)

**A modern, multi-user web application designed to track friends' & relatives' birthdays, generate creative AI-style prompt wishes in multiple vibes (Tamil, English, Tanglish, Funny, Heartfelt), and send instant personalized greetings via WhatsApp.**

[Features](#-key-features) • [Screenshots](#-interface--highlights) • [How to Use](#-how-to-use) • [CSV Bulk Upload](#-csv-contact-upload-format) • [Deployment](#-how-to-run--deploy) • [தமிழ் விளக்கம்](#-தமிழ்-விளக்கம்-project-summary-in-tamil)

</div>

---

## 🌟 Overview

**Birthday Wisher** solves the hassle of forgetting special days and struggling to write unique birthday greetings. Anyone can create an account, upload/import their entire WhatsApp contact list of friends and relatives, view real-time upcoming birthday countdowns, generate customized prompt-based wishes in multiple tones (including **Tamil Kavithai & Tanglish banter**), and send them directly to WhatsApp in one click!

---

## 🚀 Key Features

### 👥 1. Multi-User Account Support & Data Privacy
- **User Authentication**: Anyone can log in, switch accounts, or use guest demo mode.
- **Isolated Storage**: Each user's contact list, notes, and sent wish history remain completely private in their browser storage.

### 🤖 2. Smart AI-Powered Prompt Wish Engine
- **Multiple Tones & Styles**:
  - 🌟 **Heartfelt & Emotional**: Deep, warm, and sincere blessings.
  - 😂 **Funny & Roast**: Hilarious age banter and treat demands.
  - 🌴 **Tamil Kavithai (தமிழ் வாழ்த்துக்கள்)**: Beautiful Tamil birthday greetings.
  - 🔥 **Tanglish Vibes**: High-energy Chennai/SL style casual wishes (*"Machi Happy Birthday da, treat enga?"*).
  - ✍️ **Poetic & Rhyming**: Melodic rhyming stanzas.
  - 💼 **Professional**: Formal and polite workplace greetings.
  - ⚡ **Short & Sweet**: One-liner punches for WhatsApp statuses.
- **Dynamic Context**: Automatically interpolates the person's name, age turning, relationship type, inside jokes, and custom memories.
- **1-Click Regenerate & Copy**: Generate endless fresh variations instantly.

### 📱 3. Instant 1-Click WhatsApp Direct Chat
- Formats international phone numbers accurately.
- Automatically encodes formatted multi-line wishes with emojis and opens WhatsApp Web or Mobile directly.

### 📅 4. Timezone-Safe Date Calculation Engine
- Fixes JavaScript UTC timezone offset bugs so birthdays are 100% accurate across all global timezones.
- Live countdown badges (*"Today! 🎉"*, *"In 2 days"*, *"In 25 days"*).
- Automatic age calculator (*"Turning 24 yrs"*).

### 📂 5. Bulk Contact Upload (CSV) & Export Backup
- Upload your entire circle of friends from a CSV spreadsheet in seconds.
- Drag-and-drop file upload with a built-in sample template generator and live validation preview.
- 1-Click CSV backup export.

### 🎨 6. Modern Glassmorphism UI & Celebrations
- **Dark & Light Mode**: Smooth theme toggling with curated ambient gradients.
- **Confetti Cannon**: Celebration explosions when birthdays occur or wishes are sent.
- **Digital Greeting Card Preview**: Beautiful visual greeting card for sharing.
- **Instant Search & Category Filter Pills**: Filter by Today, Upcoming (30 days), Family, Best Friends, Teammates, etc.

---

## 📸 Interface & Highlights

```
+-------------------------------------------------------------------------------+
|  🎂 Birthday Wisher        [Theme]  [Confetti]  [ 👤 Kapilash (Account) v ]   |
+-------------------------------------------------------------------------------+
|  [ 👥 Total: 18 ]  [ 🎁 Today: 2 ]  [ ⏳ Upcoming: 5 ]  [ 💬 Sent Wishes: 12 ]|
+-------------------------------------------------------------------------------+
|  🎉 TODAY'S CELEBRATIONS SPOTLIGHT                                            |
|  +-----------------------------+  +-----------------------------+             |
|  | (Avatar) Priya Sundaram 👑  |  | (Avatar) Rahul Verma 👑     |             |
|  | Turning 24 today! ❤️ Family |  | Turning 28 today! ⭐ Bestie |             |
|  | [ ✨ AI Wish ] [ 💬 Chat ]  |  | [ ✨ AI Wish ] [ 💬 Chat ]  |             |
|  +-----------------------------+  +-----------------------------+             |
+-------------------------------------------------------------------------------+
|  🔍 [Search friends...]  [+ Add Person]  [📁 Upload CSV]  [📥 Export]          |
|  (All)  (🎂 Today)  (⏳ Upcoming)  (❤️ Family)  (⭐ Bestie)  (💼 Work)         |
+-------------------------------------------------------------------------------+
|  DIRECTORY CARDS                                                              |
|  +----------------------+ +----------------------+ +----------------------+  |
|  | Ananya Sharma        | | Karthik Raja         | | Fatima Khan          |  |
|  | Birthday: Nov 7      | | Birthday: Apr 12     | | Birthday: May 27     |  |
|  | In 80 days           | | In 12 days           | | In 45 days           |  |
|  | [ ✨ Wish ] [ 💬 ]   | | [ ✨ Wish ] [ 💬 ]   | | [ ✨ Wish ] [ 💬 ]   |  |
|  +----------------------+ +----------------------+ +----------------------+  |
+-------------------------------------------------------------------------------+
```

---

## 📁 CSV Contact Upload Format

You can upload contacts directly using any spreadsheet saved as `.csv`. Click **"Upload Contacts (CSV)"** &rarr; **"Download Sample CSV Template"** inside the app, or create a file with the following columns:

```csv
Name,Birthday,WhatsApp,Relationship,Notes
Ananya Sharma,1998-11-07,+919876543210,Bestie,Loves coffee and road trips
Rahul Verma,1995-01-15,+919812345678,Friend,Cricket enthusiast
Priya Sundaram,2000-08-19,+919765432109,Family,Cousin
Karthik Raja,1992-04-12,+919944556677,Work,Senior Tech Lead
```

*Note: Dates can be in `YYYY-MM-DD` or `DD-MM-YYYY` format.*

---

## 🛠️ How to Run & Deploy

This project is built purely with **Vanilla HTML5, CSS3, and Modern JavaScript (ES6+)**. No heavy build tools, Node.js installations, or servers required!

### 1. Run Locally
1. Clone this repository:
   ```bash
   git clone https://github.com/kapilash35-sudo/Birthday-wisher.git
   ```
2. Navigate into the folder:
   ```bash
   cd Birthday-wisher
   ```
3. Open `index.html` in any modern web browser (or use VS Code Live Server).

### 2. Deploy on GitHub Pages (Free Hosting)
1. Go to your repository settings on GitHub.
2. Under **Pages**, select branch `main` and root folder `/ (root)`.
3. Click **Save** &mdash; your app will be live globally in under 60 seconds!

---

## 🌴 தமிழ் விளக்கம் (Project Summary in Tamil)

> **இந்த அப்ளிகேஷன் எதற்காக உருவாக்கப்பட்டது?**
>
> நமது நண்பர்கள், உறவினர்கள் மற்றும் அலுவலகத் தோழர்களின் பிறந்தநாட்களை (Birthday Dates) மற்றும் அவர்களது WhatsApp எண்களை எளிதாக பதிவுசெய்து அல்லது CSV கோப்பாக Upload செய்து வைத்துக்கொள்ளலாம்.
> 
> பிறந்தநாள் அன்று இந்த அப்ளிகேஷன் தானாகவே **கவித்துவமான தமிழ் வாழ்த்துக்கள், கலகலப்பான Tanglish வாழ்த்துக்கள், Funny Roasts, Heartfelt Wishes** போன்ற சிறந்த Prompts மூலம் அழகான பிறந்தநாள் வாழ்த்துக்களை உருவாக்கும்.
> 
> மேலும், எவரும் தனித்தனியாக Login செய்து தத்தமது நண்பர்களின் பட்டியலை நிர்வகித்து ஒரே கிளிக்கில் WhatsApp மூலமாக நேரடியாக வாழ்த்துக்களை அனுப்ப முடியும்!

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/kapilash35-sudo">Kapilash</a></sub>
</div>
