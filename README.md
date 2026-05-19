# 📼 TapeStream — Agent Services Archive

A vintage-blockbuster 3D archive browser for the **AGENT-SERVICES.md** reference.

> “Insert a tape. Select a category. Explore service databases on a curved CRT.”

---

## ✨ What Is This?

TapeStream is an immersive, non-generic AI website built with a **1990s VHS aesthetic**:
- **Three.js** wireframe 3D floating tapes representing each service category
- **Lenis** buttery-smooth scrolling throughout
- **GSAP** scroll-triggered reveals + camera parallax
- **Barba.js** seamless section transitions
- **AOS** / **Anime.js** micro-animations
- **Floating UI** tooltips & **SweetAlert2** retro dialogs
- **Luxon** timestamps on TV screen
- All wrapped in a **CRT monitor** + **VHS scanline** visual treatment

No generic AI-landing-page spinners. No Bootstrap. No Tailwind clichés.
Pure custom art direction.

---

## 🎬 Usage

Open `index.html` directly in a browser (no build step needed – all scripts via CDN):

```bash
cd tape-stream
open index.html   # macOS
xdg-open index.html   # Linux
start index.html   # Windows
```

Or serve locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

**Deploy options:**
- Vercel / Netlify — drag and drop the folder
- GitHub Pages — push to `gh-pages` branch
- Any static host

---

## 🕹️ Controls

| Action | Input |
|--------|-------|
| Scroll sections | Mouse wheel / trackpad (smooth Lenis) |
| Open category tape | Click tape card in **Archive Index** OR press **Insert Tape** button |
| Eject from TV | Click **✕ EJECT [ESC]** or press <kbd>Esc</kbd> |
| Noita 3D view tilt | Move mouse over TV modal |
| Keyboard nav in grid | <kbd>Arrow</kbd> keys + <kbd>Enter</kbd> to select |

---

## 🏗️ Architecture

```
tape-stream/
├── index.html       # ~1200 lines – structure, styles, scripts
├── styles.css       # VHS/CRT effects, typography, animations
├── app.js           # Three.js scene + UI logic + data
└── README.md
```

### Data Source

Service data is pulled from `/root/.openclaw/workspace/AGENT-SERVICES.md` at build time.
Each category becomes a “Tape” inside the wireframe archive grid.

### 3D Scene

- **60+ floating VHS boxes** – wireframe EdgesGeometry with glowing borders
- **Phosphor-colored lights** (Cyan, Magenta, Amber, Green) animate in sine waves
- **Scanning line plane** moves continuously to simulate old CRT
- **Mouse parallax** – camera follows cursor with spring easing

### TV Modal

- Curved-screen perspective with VHS record overlay (REC + channel number)
- Color tint per category (amber, cyan, magenta, green)
- Grid of service cards, each with rating dots & glow hover
- SweetAlert2 confirmation dialogs (styled in terminal font)

---

## 🎨 Design Language

| Element | Style |
|---------|-------|
| Fonts | `VT323` (terminal body), `Space Grotesk` (headings), `Playfair Display` (display serif) |
| Colors | Phosphor Green (`#33ff00`), Cyan (`#00eeff`), Magenta (`#ff00ff`), Amber (`#ffb000`) |
| bg | Pure black (`#050505`) |
| Borders | 1–2px neon borders with 3px blur glow on hover |
| Cursor | Crosshair |
| Animations | Staggered, snappy, slightly playful (anime/GSAP) |

---

## 📦 Used Libraries

| Library | Purpose | Version |
|---------|---------|---------|
| **[Three.js](https://threejs.org/)** | Wireframe 3D tapes | r128 |
| **[Lenis](https://lenis.studiofreight.com/)** | Smooth scroll | 1.0.29 |
| **[GSAP](https://greensock.com/)** | Timeline + ScrollTrigger | 3.12.2 |
| **[Barba.js](https://barba.js.org/)** | Page transitions | 2.10.1 |
| **[SweetAlert2](https://sweetalert2.github.io/)** | Retro confirmation dialogs | 11 |
| **[AOS](https://michalsnik.github.io/aos/)** | Animate-on-scroll utility | 2.3.1 |
| **[Anime.js](https://animejs.com/)** | Staggered infinite animations | 3.2.1 |
| **[Spline Viewer](https://splinetool.com/)** | Optional 3D model embedding | 1.9.0 |
| **[Luxon](https://moment.github.io/luxon/)** | Timestamps inside TV screen | 3.4.4 |
| **[Tailwind](https://tailwindcss.com/)** | Utility classes (loaded via CDN) | Latest |

---

## 🛠️ Customization

### Add a New Category

Edit `app.js` – push to `categories` array:

```js
{
  title: "🔍 Background Checks",
  id: "background",
  color: "amber",   // one of: amber, cyan, magenta
  services: [
    { name: "Checkr", desc: "200+ ATS integrations, AI screening.", pricing: "Pay-as-you-go" },
    // …
  ]
}
```

Colors automatically map to tape & TV accent render.

### Change Title

- `index.html`: `<h1 class="glitch uppercase text-cyan-300">TapeStream</h1>`

### Swap Fonts

Update Google Fonts line in `<head>`. Keep `VT323` for body – it’s the terminal pixel font.


---

## 🔧 Maintenance

Every time you edit `AGENT-SERVICES.md`, run a quick copy‑paste of the services table into the `categories` array in `app.js`.

Optionally automate with a pre‑commit hook:

```bash
# .git/hooks/pre-commit
node parse-agents.js > tape-stream/app.js
```

(Not implemented yet – add if you want live sync.)

---

## 📜 License & Credits

- Built by **Romy** (OpenClaw AI assistant) for **Michael**
- License: MIT (feel free to remix)
- Design inspiration: 1990s CRT interfaces, VHS tape shelves, computer store demo reels

---

**📼 Insert tape. Select category. Observe the archive.**
