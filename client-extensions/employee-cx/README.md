# Employee Management React Client Extension

A full React CX for Liferay DXP replacing the 3 Employee JSPs with a dark TicketFlow-themed UI.

## Features
- 📋 **List View** — paginated table with search, avatars, stats
- ➕ **Add View** — validated form to create new employees  
- ✏️ **Edit View** — pre-filled form to update an employee
- 🗑️ **Delete** — confirm modal before deletion
- 🔔 **Toasts** — success/error notifications
- 🌙 **Dark theme** — matches TicketFlow aesthetic perfectly

---

## ⚙️ Step 1 — Configure the API object name

Open `src/App.jsx` and update line:

```js
const OBJECT_API = '/o/c/ticketflows'; // ← replace with your actual object API name
```

To find your Object API name in Liferay:
**Control Panel → Object → your object → API → REST API Base URL**

It will look like `/o/c/employees` or `/o/c/myobjects`.

---

## 🏗️ Step 2 — Build & Deploy

### In a Liferay Workspace:

Place this folder at:
```
[workspace]/client-extensions/employee-cx/
```

Then build:
```bash
../../gradlew build
```

Deploy the generated `.zip`:
```bash
cp dist/employee-cx.zip $LIFERAY_HOME/deploy/
```

---

## 📄 Step 3 — Add to a Liferay Page

1. Go to your Liferay page in Edit mode
2. Add a new portlet widget
3. Search for **"Employee Management React CX"**
4. Drop it onto the page
5. Publish

---

## 💻 Local Development

```bash
npm install
npm start
```

Opens at `http://localhost:3000`. API calls will fail without a running Liferay instance — use browser DevTools to mock or proxy.

---

## Field Mapping

The app maps these field names to the Liferay Object API:

| UI Field     | API Field      |
|---|---|
| First Name   | `firstName`    |
| Last Name    | `lastName`     |
| Mobile       | `mobileNumber` |
| Address      | `address`      |
| Email        | `email`        |

Make sure your Liferay Object definition uses **exactly** these field names (camelCase).

---

## Customization

- **Page size**: Change `const PAGE_SIZE = 5` in `App.jsx`
- **Ticket Dashboard URL**: Change `http://localhost:8080/group/guest/cx` in the ListView's `onDashboard` handler
- **Colors**: All CSS variables are in the `CSS` string at the top of `App.jsx`
