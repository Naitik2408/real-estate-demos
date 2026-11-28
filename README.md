# Real Estate Client Demo Projects

A collection of modern, high-conversion real estate web demos built for upcoming real estate clients. Each client lives in its own self-contained folder so new projects can be added, previewed, and deployed independently.

## Live Demos

- **Client Demo Portal:** https://naitik2408.github.io/real-estate-demos/
- **Swansgreen Group (Patna):** https://naitik2408.github.io/real-estate-demos/swansgreengroup/

---

## Repository Structure

```text
.
├── index.html                  # Root client demo showcase portal
├── README.md                   # Repository documentation
└── swansgreengroup/            # Client Demo #1 — Swansgreen Infra Project Pvt. Ltd.
    ├── index.html              # Main landing page with clickable project cards & micro-interactions
    ├── styles.css              # Design system, scroll-driven reveals & micro-interactions
    ├── main.js                 # Modals, lightbox, quiz, marquee pause/play & reveal fallback
    ├── project.html            # Dynamic project detail page (modeled after Rocky RO-S-04254)
    ├── project.css             # Detail page 2-column sticky sidebar, hero carousel & EMI styles
    ├── project.js              # Dynamic project hydration, carousel, lightbox & EMI calculator
    ├── projects-data.js        # Structured dataset for all 6 Swansgreen Patna projects
    └── assets/
        └── images/             # Bespoke architectural & editorial visuals
```

---

## Featured Client Demo: Swansgreen Group (`swansgreengroup/`)

### Company Overview
- **Entity:** Swansgreen Infra Project Pvt. Ltd. (*"We Build Dreams"*)
- **CIN:** `U45202BR2019PTC043216` (Incorporated September 4, 2019 — ROC Patna, Bihar)
- **Corporate Office:** Flat No. 402, 4th Floor, Grand Yunus Corporate, S.P. Verma Road, Lodipur, Patna, Bihar 800001
- **Booking Desk:** `+91 92641 92603 / 04 / 05 / 06 / 07`
- **Email:** `info@swansgreengroup.com`
- **Architects (The Abhiram City):** Aryan Architects

### Projects Included
| Project | Location | Type & Configuration | RERA / Status |
| :--- | :--- | :--- | :--- |
| **The Abhiram City** *(Flagship)* | Kuldeep Nagar, Chainpur, Jaganpura, Patna | G+6, 3 Towers (A, B, C) &bull; 1, 2 &amp; 3 BHK (600–1,662 sq.ft.) | `BRERAP194328061225250932E00` |
| **Gokuldham City** | Jaganpura More, Near Bishop Scott Boys School | G+6/G+7, 3 Blocks &bull; 2 &amp; 3 BHK (1,096–1,615 sq.ft.) | `BRERAP12346-001/81/R-1608/2023` |
| **Vrindavan Dham** | New Jaganpura Road, Udaini, Sampatchak | G+6 &amp; B+G+6 Blocks &bull; 2 &amp; 3 BHK | `BRERAP192828061125301230E00` |
| **Swansgreen Homes — Bihta** | Bihta Corridor (Near IIT Patna &amp; Airport) | Freehold Residential Plots (1,000–2,400 sq.ft.) | Immediate Registry |
| **Swansgreen Enclave — Sonpur** | Sonpur / JP Setu Growth Corridor | Plotted Township &amp; Duplex Homes | Gated Layout |
| **Magadh Vatika — Naubatpur** | Bishanpura, Naubatpur, Patna | Freehold Residential Plots (1,200–2,000 sq.ft.) | Clear Title Land |

### Key Website Sections & Interactive Features
1. **Frosted Glass Sticky Header & Mobile Drawer** — Smooth-scroll navigation across all sections.
2. **Full-Bleed Twilight Hero** — Flagship architecture render, WhatsApp + Quick Call CTAs, and 3-column stat bar.
3. **Overview & 20+ Amenities Grid** — Rooftop swimming pool (*The Sky @ Terrace*), yoga & meditation deck, badminton court, children's play area, jogging track, party hall, temple, and 24×7 security/DG backup.
4. **Featured Projects Portfolio (3×2 Grid)** — 6 project cards with RERA badges and pre-filled project enquiry modals.
5. **The Abhiram City Deep-Dive Tabs** — Accessible tabbed view covering:
   - Exact **1, 2 &amp; 3 BHK** carpet, balcony, built-up, and saleable areas across Towers A, B &amp; C.
   - **10-Stage Construction-Linked Payment Plan**, **Down Payment Plan**, and ₹6,00,000 fixed other charges breakdown.
   - Full **Construction &amp; Material Specifications** (earthquake-resistant RCC, vitrified tiles, granite kitchen, ISI cables, lifts &amp; DG backup).
6. **4-Step Patna Property Finder Quiz** — Native `<dialog>` interactive matcher recommending the right Swansgreen development.
7. **Asymmetric 12-Column Gallery + Full-Screen Lightbox** — Keyboard (`ArrowLeft` / `ArrowRight` / `Esc`) and button navigation.
8. **Download Brochure Banner** — Architectural 3D open-booklet mockup and lead-capture modal.
9. **Register Your Interest Form** — Accessible client-side validation (`blur` + `submit`, `:user-invalid`, `aria-live` status updates).
10. **Location &amp; Connectivity** — Custom navy-and-sand SVG corridor map of Jaganpura–Chainpur–Patna with Google Maps link and 5 key drive-time milestones.
11. **Native `<details>` FAQ Accordion, Dark Navy Footer &amp; Floating Quick Contact** (Phone + WhatsApp).

### Tech Stack
- **Zero-build static stack:** Semantic HTML5, modern CSS3 (`:modal`, `::details-content`, `interpolate-size`, `:user-invalid`, CSS Grid/Flexbox), and vanilla ES6 JavaScript.
- **Typography:** Google Fonts (`Outfit` + `Inter`).
- **Deployment:** Hosted on GitHub Pages with zero external runtime dependencies.

---

## Running Locally

Because every demo is pure static HTML, CSS, and JavaScript, you can either open `swansgreengroup/index.html` directly in a browser or serve the folder locally:

```bash
npx http-server . -p 8080
```

Then visit:
- `http://localhost:8080/` (Demo Portal)
- `http://localhost:8080/swansgreengroup/` (Swansgreen Group)

---

## Adding a New Client Demo

1. Create a new folder at the repository root (e.g., `clientname/`).
2. Add the client's `index.html`, stylesheet, scripts, and `assets/`.
3. Add a card linking to `./clientname/` in the root `index.html` and document it in this `README.md`.
4. Commit and push to `main` — GitHub Pages updates automatically.
