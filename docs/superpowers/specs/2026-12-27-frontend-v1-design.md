# PrivateCloud Console: frontend v1 design

Date: 2026-12-27
Status: draft, waiting for approval. The `/preview` page shows this design.

## Why

PrivateCloud Console (`pcc`) is an AWS-style console for a small private cloud: Proxmox servers at home, used by the owner and a few friends. It has three goals:

1. Learn how a cloud like AWS works by building one.
2. Be a portfolio project, so it has to look and feel like a real cloud console.
3. Make Proxmox easier to use than its own UI, and later run several Proxmox servers as one "datacenter".

This document covers the **frontend only**. The backend (Proxmox API, Cloudflare Tunnel, Traefik) comes later. Until then the UI runs on fake data.

## Goals (v1)

The v1 frontend has these pages and actions:

- **Login**: email + password form.
- **Dashboard** ("Console Home", modeled on the AWS Console Home): a grid of widgets, each with a header bar.
  - Recently visited.
  - Resources: counts that link to each page.
  - Health: open issues, scheduled changes, notifications.
  - Launch instance.
  - Capacity: CPU, memory and disk meters.
  - Recent activity.
  - Get started: quick links across the full width.
  - "Reset layout" and "Add widgets" are shown but do nothing in v1.
- **Instances**:
  - List of VMs:
    - Count in the title, plus Refresh and an Actions menu.
    - Filter box and pagination.
    - Row checkboxes, so one action can apply to several VMs.
    - A Created column.
  - Launch form: name, size, disk, OS image, key pair.
  - Detail page:
    - Breadcrumb, state, and Stop / Reboot / Delete.
    - Tabs: **Details** (info, SSH command, linked domains), **Monitoring** (fake CPU and memory charts), **Activity**.
- **Key pairs**: add an SSH public key (name + key) and delete it.
- **Domains**: map a hostname (e.g. `app.<domain>`) to an instance. Shows the Traefik label to put in `docker-compose.yml`.
- **Users** (admin only): list users, invite (email + role: admin or member), remove.

## Non-goals (v1)

- Backend and real Proxmox or Cloudflare calls.
- Dark mode: the UI is light only.
- Resource quotas per user.
- Deploying apps from a Git repo or image (App Runner style).
- Private networks, storage volumes, snapshots, billing.
- A zone picker. There is one Proxmox server today; the picker comes back when a second one is added.
- Mobile layout polish. It should not break on small screens, but desktop comes first.

## Anti-goals

- A console that doesn't feel like a cloud console (AWS, GCP).
- Hand-built UI widgets where a shadcn component exists.
- Fake data spread through the pages, so that adding the backend later means rewriting them.

## Constraints

- Next.js 16 (App Router, `cacheComponents` on, React Compiler). Read `node_modules/next/dist/docs/` before using an API.
- shadcn/ui `base-nova` preset (Base UI), Tailwind v4, `lucide-react` icons.
- Biome formatting, no semicolons. UI text is in English.
- Git workflow in `AGENTS.md`: a branch and squash PR per step.
- Keep token cost low: reuse shadcn components, one page per PR, and no browser screenshots unless asked.

## Approaches (layout)

We built seven layout previews (`/preview` spike) and compared them:

1. Classic sidebar (AWS-like): top bar plus a grouped sidebar.
2. Top nav only.
3. Icon rail + section menu (GCP / Azure).
4. Sidebar only (Linear-like).
5. Service grid home (AWS home).
6. List + detail.
7. Sidebar + list + info panel.

**Picked: 1, with the service grid of 5 as the Dashboard.**

1 is closest to the AWS console, which serves the learning goal. A new service is just a new sidebar entry, and shadcn's Sidebar component covers it, so there is little code to write. The grid from 5 gives a strong landing page for the portfolio.

The others were dropped:

- 2: the top bar fills up as services grow.
- 3: icon-only navigation is hard for new users.
- 4: it reads less like a cloud console.
- 6 and 7: suit a detail view, not the whole app. Their detail panel can inspire the instance detail page.

## Design

### Shell

```
+----------------------------------------------------------------+
| PrivateCloud  [Search ...   Ctrl K]     (bell) (?)  [user v]   |
|----------------------------------------------------------------|
| Dashboard      |  <page header: title, description, actions>   |
|                |                                               |
| COMPUTE        |  <page content>                               |
|  Instances     |                                               |
|  Key pairs     |                                               |
| NETWORKING     |                                               |
|  Domains       |                                               |
| IAM            |                                               |
|  Users         |   (Users visible to admins only)              |
|----------------------------------------------------------------|
| * pve-home healthy  1/3 running  Launching...   Synced 10s ago |
+----------------------------------------------------------------+
```

- **Top bar**:
  - Logo.
  - Global search (instances, keys, domains), with a `Ctrl K` shortcut.
  - Notifications bell.
  - Help.
  - User menu: name, role, sign out.
  - No zone picker in v1. Zone shows as a column and on detail pages.
- **Sidebar**: grouped as Compute, Networking and IAM (sentence-case group labels, not all caps). The current page is highlighted.
- **Status bar** (bottom, full width):
  - Left: zone health, running instance count, tasks in progress (e.g. "Launching test-2…").
  - Right: last sync time and unread notification count.
- **Page header**: title, one-line description and primary action (e.g. "Launch instance").

### Search, notifications, account (see `/preview` J to M)

- **Search** (`Ctrl K` or a click): a palette opens over the top bar.
  - Results are grouped as Instances, Domains and Pages (actions such as "Launch instance").
  - The keyboard works: arrow keys to move, Enter to open, Esc to close.
- **Notifications** (bell): a dropdown listing events, e.g. "web-1 is running", "Minh joined", "Scheduled maintenance".
  - Each event has an icon, text and time.
  - Unread events get a blue dot.
  - The dropdown has "Mark all as read" and "View all notifications".
- **Account menu** (avatar):
  - Name and email (no role).
  - Links: Account settings, My key pairs, Help & docs.
  - Sign out.
- **Account settings** (`/account`), laid out like GitHub settings:
  - A header with the avatar, name and "Your personal account", plus a "Go to dashboard" button.
  - A sub-menu on the left: Public profile, Password and authentication, Sessions, SSH keys (links to Key pairs).
  - Each section has a large heading with a line under it, and form fields with the label above the input.
  - **Public profile**: name, read-only email, and an "Update profile" button. A large profile picture on the right has an Edit button.
  - **Password and authentication**: old, new and confirm password, and an "Update password" button. Below it, an SSH keys block with "Manage keys".
  - **Sessions**: a "Web sessions" list showing device, IP and last seen. The current session is tagged; the others get a Revoke button.

### Theme

- **Palette**: Azure / Fluent UI, light only. The tokens are in `src/app/globals.css`:

  | Token                 | Value                  |
  | --------------------- | ---------------------- |
  | Primary               | `#0078d4`              |
  | Text / secondary text | `#323130` / `#605e5c`  |
  | Border / muted        | `#edebe9` / `#f3f2f1`  |
  | Page background       | `#faf9f8`              |
  | Success               | `#107c10` on `#dff6dd` |
  | Warning               | `#8a5300` on `#fff4ce` |
  | Destructive           | `#a4262c`              |

- **Corner radius**: 4px (`--radius: 0.25rem`).
- **Type**: IBM Plex Sans (400, 500, 600, 700) for UI text, and IBM Plex Mono for IPs and IDs. It reads technical and infrastructure-like, and avoids the default Geist look.
- **Logo**: a small server rack in brand blue: three white units, with a green status light on the top one. It is the one distinctive mark; everything else stays quiet.
- **Color rule**: only actions are blue: buttons, links that do something and selected rows. Names, labels and numbers use normal text colors.
- **Top bar**: white, with a thin shadow. The sidebar's active item gets a gray background and bold text, with no blue.
- **Tables**: semibold header on a muted background, and rows highlight on hover.

### Routes

| Route             | Page                                                         |
| ----------------- | ------------------------------------------------------------ |
| `/login`          | Login, without the shell                                     |
| `/`               | Redirects to `/dashboard`                                    |
| `/dashboard`      | Console Home widgets                                         |
| `/instances`      | Instance table                                               |
| `/instances/new`  | Launch form                                                  |
| `/instances/[id]` | Instance detail and actions                                  |
| `/key-pairs`      | Key pair table, plus an add dialog                           |
| `/domains`        | Domain table, plus an add dialog and a compose label snippet |
| `/users`          | User table, plus an invite dialog (admin only)               |
| `/account`        | Account settings                                             |

### Data

- One typed data module, e.g. `src/lib/data/`. Pages import functions such as `listInstances()` and `createInstance()`, never raw fake arrays. The backend later replaces the inside of these functions, not the pages.
- Fake data lives in memory on the server, and mutations go through server actions. Changes show up until the dev server restarts.
- A fake session: any email and password signs in, and the user is an admin. Users with the member role don't see the Users page.

### Other pages (see `/preview` E to I)

List pages share one table pattern:

- A count in the title.
- A filter box and pagination.
- Row checkboxes and an Actions menu.

The pages:

- **Launch form**: cards for Name, OS image, Size, Key pair and Storage. A Summary panel on the right holds the Launch and Cancel buttons.
- **Key pairs**:
  - Columns: Name, Type, Fingerprint, Used by, Created.
  - The "Import key pair" dialog takes a name and a pasted public key.
- **Domains**:
  - Columns: Hostname, Instance, Status (Active or Pending), Created.
  - Below the table, a card shows the Traefik labels for the selected domain, with a Copy button.
- **Users**: columns Name, Email, Role (Admin or Member), Status (Active or Invited), Last sign-in, plus an "Invite user" button.
- **Sign in**: a centered card with a centered title (no logo), email and password. There is no sign-up; the admin invites people.

### Instance launch form

- **Name.**
- **Zone**: not asked; set to `pve-home` while there is one server.
- **Size**: presets `small` (1 vCPU / 2 GB), `medium` (2 vCPU / 4 GB), `large` (4 vCPU / 8 GB).
- **Disk**: GB.
- **OS image**: Ubuntu 24.04 or Debian 12.
- **Key pair**: chosen from the user's key pairs.

### Domains

- The hostname is one level under one of the owner's two Cloudflare domains, e.g. `app.example.com`. Deeper names are rejected because the free Cloudflare certificate doesn't cover them.
- The page shows the Traefik label for the chosen hostname, ready to copy into compose.

## Left to the builder

- Exact shadcn components per page (Table, Dialog, Form, Select, Card, Sidebar, DropdownMenu, Badge, Sonner).
- Validation rules beyond the ones above.
- Empty, loading and error states. Each list needs at least an empty state.
- How to delete the `/preview` spike once the shell exists.
