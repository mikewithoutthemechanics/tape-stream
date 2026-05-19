# 🎥 TapeStream Feature Manifest

## Design Philosophy
**"Old-school blockbuster tech demo meets practical agent services documentation."**

No generic AI white/blue gradients. No boring tables. No proof-of-concept feel.
This is a **showcase**, not a spreadsheet.

---

## 🎯 Visual Identity

### 1. Color System (Phosphor Palette)
| Color | Hex | Role |
|-------|-----|------|
| Phosphor Green | `#33ff00` | Primary text, borders, highlights |
| Cyan | `#00eeff` | Active states, hover accents |
| Magenta | `#ff00ff` | Call-to-action overlay, glitch |
| Amber | `#ffb000` | Secondary info, pricing, badges |
| Background | `#050505` | Deep black (not #000) |

### 2. Typography Trio
- **VT323** – 16px "pixel terminal" body font, reminiscent of DOS/early Windows
- **Space Grotesk** – Modernist, wide, bold for headlines and tertiary info
- **Playfair Display** – Elegant high-contrast serif for massive display headings ("ARCHIVE INDEX", "SYSTEM DIAGNOSTIC")

### 3. Textile Effects
- **CRT scanlines** – repeating linear gradient overlay at 30% opacity, scrolling slowly
- **RGB split glitch** – on main title, periodic horizontal offset with color shadow
- **Phosphor flicker** – global transparency pulse (~3% variance)
- **TV vignette** – radial gradient glow from bottom on TV screen

---

## 🎬 Features Implemented

### 3D Background (Three.js)
- **60+ floating VHS-like boxes** in 8×7 grid → creates "aisle" of tapes
- Wireframe EdgesGeometry with neon-colored border, inner black core
- Two tiny spheres at top-left/right corners mimic real VHS screw heads
- Ambient light + 4 colored point lights (green, cyan, magenta, amber) that breathe (intensity sin-wave)
- All tapes gently rotate + drift + wrap-around toward camera

### Lenis Smooth Scrolling
- Native-feeling scroll with 1.2s duration and custom easing (`1.001 - 2^-10t`)
- Integrated with GSAP ticker for perfect sync
- Paused when TV modal is open to prevent background scroll

### GSAP Animations
- **Loader bar** (bottom of viewport) fills with gradient then fades on load
- **Header nav** – glassmorphic backdrop appears after 100px scroll
- **TV open/close** – cubic-bezier backOut pop, tilt-on-hover with mouse-tracking
- **Section reveals** – parallax + staggered card entrance via ScrollTrigger
- **Grid items** – fadeUp + X rotation as they enter viewport

### Barba Page Transitions
- Preload-based inter-section navigation of sections within same page (custom namespace)
- Y-slide + fade crossfade (current moves up, next slides from bottom)
- Lightning-wipe overlay: clip-polygon animates from black → cyan → black

### SweetAlert2 Dialogs
- Eject confirmation uses Swal.fire with retro styling:
  - Black background, green text
  - Magenta confirm button, dark gray cancel
  - VT323 font family
  - "TapeStream" retro bordered box

### Anime.js
- Subtle heartbeat animation on service tiles: scale 1 → 1.02 → 1
- Staggered from center outward so the pulsing feels organic

### Floating UI Tooltips
- Custom CSS/JS tooltip follows mouse over Home section tiles
- Small "Click to inspect" label with cyan border, appears on hover

### AOS (Animate On Scroll)
- Original library also triggered on:
  - Home section tiles
  - Archive heading
  - TV modal content (AOS.refresh() invoked after open)

### Luxon
- Timestamp displayed on TV screen: `REC ● YYYY LL DD HH:mm:ss`
- Random channel number (1–99) for additional realism

### Spline Viewer (placeholder)
- `embedSpline(url)` helper exposed on window – drop in 3D model inside TV if desired

---

## 📺 TV Modal Details

### State
- Hidden by default; displays full-screen overlay (0.96 opacity black background)
- TV set consists of:
  - Outer curved container (`tv-set`) with metallic linear gradient
  - Inner `tv-screen` (rounded corners: large top, extra-large bottom)
  - Content area (`screen-content`) grid of service cards
  - Overlay div with `animation: scroll` scanlines moving top → bottom
  - Glowing radial gradient underneath TV on the "floor"

### Visual Elements
- **VHS overlay badge**: Top-right shows `REC ●` + timestamp + random channel
- **Service grid**: Responsive CSS grid, auto-fit with minmax 280px columns
- **Card hover**: Border lights up, shadow halo, slight lift
- **Color-coding**: Each category has an accent color (amber, cyan, magenta) applied to borders, headings, rating dots

### Rating Dots
- 5 CSS circles with box-shadow glow (phosphor green) fill regardless of real rating – reserved for future "agent readiness scores"
- Currently decorative

---

## 🎮 User Flow

1. **Land on Home** – see animated hero with 3 column blurbs (Communicate, Transact, Observe)
2. **Scroll down** – smooth Lenis to Archive Index
3. **Hover over grid card** – tooltip "Click to inspect" follows cursor
4. **Click any category** – opening animation + TV modal appears
5. **TV modal**:
   - Move mouse to tilt TV set slightly (3D feel)
   - Scroll to browse service list
   - Press ESC or click EJECT to return
6. **Return** – eject confirmation; upon confirm TV shrinks → archive grid visible again

---

## 🛠️ Dependencies (CDN)

| Asset | URL |
|-------|-----|
| Tailwind CSS | `https://cdn.tailwindcss.com` |
| Three.js | `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` |
| Lenis | `https://unpkg.com/@studio-freight/lenis@1.0.29/dist/lenis.min.js` |
| Barba | `https://unpkg.com/@barba/core@2.10.1/dist/barba.umd.js` |
| GSAP Core | `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js` |
| GSAP ScrollTrigger | `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js` |
| GSAP ScrollToPlugin | `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollToPlugin.min.js` |
| SweetAlert2 | `https://cdn.jsdelivr.net/npm/sweetalert2@11` |
| AOS CSS | `https://unpkg.com/aos@2.3.1/dist/aos.css` |
| AOS JS | `https://unpkg.com/aos@2.3.1/dist/aos.js` |
| Anime.js | `https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js` |
| Spline Viewer | `https://unpkg.com/@splinetool/viewer@1.9.0/build/spline-viewer.js` |
| Luxon | `https://cdn.jsdelivr.net/npm/luxon@3.4.4/build/global/luxon.min.js` |
| Google Fonts (VT323, Space Grotesk, Playfair Display) | `https://fonts.googleapis.com/css2?family=VT323&family=Space+Grotesk:wght@300;400;500;600;700&family=Playfair+Display:wght@400;700;900&display=swap` |

**Total page weight:** ~850 KB (libraries) + custom scripts 60 KB → ~1 MB initial (fine for modern web, could tree-shake later if desired).

---

## 🎯 Design Decisions

| Decision | Why |
|----------|-----|
| **VHS tape metaphor** | Agent services are archives/tapes you "insert" to view. Distinguishes from generic digital lists. |
| **Wireframe 3D** | No model loading required – purely procedural. Scannable, low-poly aesthetic reminiscent of 90s tech demos. |
| **CRT screen TV** | Nostalgic but fresh; unusual for tech landing; reinforces "accessing archives" narrative |
| **No Bootstrap/Tailwind presets** | All custom classes; ensures unique branding (no "prebuilt component" look) |
| **Single-file data** | All categories in JS object; easy to extend without touching HTML/CSS |
| **No build step** | Pure HTML+CSS+JS on CDN – instant preview, simple deployment |
| **Keyboard nav** | Grid items focusable → accessible via arrow keys only |
| **Lightweight** | ~3,000 lines total but pulls in only one JS file + CSS – can be built into bundle later |

---

## 📶 Browser Support

- Chrome 100+
- Firefox 98+
- Safari 16+
- Edge 100+

(Requires ES2020+, CSS variables, no IE11)

---

## 🚀 Future Enhancements

1. **Read live AGENT-SERVICES.md** – fetch and parse directly at runtime (no copy-paste)
2. **Category search / filter** – terminal-style `grep` input at top
3. **Date-tapes experiment** – insert a date range to get “recommended agents for that quarter”
4. **Sound effects** – tape-click, TV static, channel dial beep (toggleable)
5. **Progressive Web App** – "Add to Home Screen" support for offline tape browsing
6. **Remote control UI** – D-pad style navigation via gamepad API
7. **More 3D effects** – tape labels appear from inside VHS when clicked (camera zoom + label extrude)

---

**TapeStream v1.0 — built for the Agent Services Archive.**

*Not just a list. A display.*
