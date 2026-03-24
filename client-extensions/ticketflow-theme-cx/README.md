# TicketFlow Theme Client Extension

A Liferay DXP Theme Client Extension that:

- ✅ **Hides** the default Liferay header, navigation, breadcrumbs, search bar, and footer
- ✅ **Shows** only a minimal top bar with the **TicketFlow logo at the top-right**
- ✅ **Makes your React CX** fill every page automatically
- ✅ **Dark theme** (`#0a0c10` background) matching the TicketFlow app
- ✅ **Admin-safe**: edit-mode toolbar is preserved for admins

---

## File Structure

```
ticketflow-theme-cx/
├── client-extension.yaml   ← Registers CX with Liferay
├── package.json
├── build.js                ← Simple build script
└── src/
    ├── global.css          ← Hides Liferay chrome + injects theme
    └── global.js           ← Injects logo badge + stretches React CX
```

---

## Build & Deploy

### 1. Build
```bash
node build.js
```
This copies `src/global.css` and `src/global.js` to `build/static/`.

### 2. Package (if using Liferay workspace)
Place this folder inside your Liferay workspace:
```
[workspace]/client-extensions/ticketflow-theme-cx/
```
Then run:
```bash
../../gradlew build
```

### 3. Deploy
Copy the generated `.zip` from `dist/` to your Liferay's deploy folder:
```bash
cp dist/ticketflow-theme-cx.zip $LIFERAY_HOME/deploy/
```
Liferay auto-deploys on file drop.

---

## Apply to Pages

After deployment, go to:

**Site Administration → Pages → Select a page → Design → Theme Client Extensions**

- Add **TicketFlow Global CSS** → set scope to **All pages**  
- Add **TicketFlow Global JS** → set scope to **All pages**

Or apply at the **Site level**:

**Site Administration → Design → Pages → Look and Feel → Theme Client Extensions**

---

## Customize Logo

Edit `src/global.js`, lines 9–12:

```js
var LOGO_TEXT_PLAIN  = 'Ticket';   // white part of wordmark
var LOGO_TEXT_ACCENT = 'Flow';     // colored part
var LOGO_ABBR        = 'T#';       // icon badge text
var LOGO_LINK        = '/';        // logo click destination
```

Then rebuild and redeploy.

---

## Admin Edit Mode

When Liferay's edit mode is active the control menu is preserved and the
header shifts down automatically — no manual override needed.
