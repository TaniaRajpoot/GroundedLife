# GroundedLife — Responsive Frontend Wellness Dashboard

**DecodeLabs Industrial Training Kit — Project 1 (Responsive Frontend Interface)**  
**Batch:** 2026  
**Intern Submission By:** [Intern Name / Candidate ID]  
**Technology Stack:** Vanilla HTML5, CSS3 Grid & Flexbox, JavaScript (No Frameworks)

---

## Project Overview
**GroundedLife** is a clean, minimal, and responsive daily wellness dashboard built using the fundamental building blocks of the web: semantic HTML, raw CSS, and vanilla JavaScript. It is designed to act as an offline-capable daily companion where users can track their core habits, log their mental state, and write reflective journal entries. 

Following a **"Mobile-First" design paradigm** and adopting a **2025 "Warm and Grounded" aesthetic**, this application helps users find calmness and maintain progress, all while resizing fluidly from compact mobile screens up to wide desktop monitors.

---

## The Six-Step Roadmap Execution

### 1. Discovery
To ground the design in user needs, a discovery process was conducted:
*   **"How Might We" (HMW) Question:** *How might we create a lightweight daily habits dashboard that feels warm and calming, loads instantly, and runs offline on any device without framework bloat?*
*   **Empathy Map Insights:**
    *   **Say & Do:** Users express wanting to track routines but find existing platforms cluttered. They prefer quick, single-click updates.
    *   **Think & Feel:** Users want to feel encouraged, not punished. Standard tracking tools feel clinical; GroundedLife aims for a "cosy room" feeling.
    *   **Pains:** High-latency load times on poor connections, confusing navigation on mobile, and loss of data when offline.
    *   **Gains:** A secure, local-first database, layout that doesn't disrupt focus, and instant response times.

### 2. Wireframing
A mobile-first wireframing methodology was used.
*   **Mobile Screen (< 768px):** A single vertical column. The header occupies the top, followed by a welcome greeting, the completion metrics, the checklist tracker, and finally the mood reflection interface. All interactive buttons stretch to a minimum height of `42px` to prevent misclicks on touchscreens.
*   **Tablet Screen (768px - 1023px):** Transition to a 2-column grid. The habit list and metrics sidebar sit side-by-side, sharing equal horizontal space. The journal reflection card spans across the bottom row.
*   **Desktop Screen (>= 1024px):** A 3-column layout. The left column contains metrics and quote displays; the middle column holds the dynamic habits container; the right column displays the mood button grid and reflection textarea. Sidebar components are set to `position: sticky` so they remain in view as the habit checklist grows.

### 3. Semantics (HTML5 Infrastructure)
To guarantee high search-engine discoverability (SEO) and screen-reader accessibility, structural landmarks were used:
*   `<header>`: Houses the brand identity and the theme selector controls.
*   `<nav>`: Used for the quick navigation section and dynamic calendar clock display.
*   `<main>`: Wraps the core wellness grid structure, ensuring browsers parse the main purpose of the document immediately.
*   `<section>`: Grouped by unique IDs (e.g. `habit-panel`, `journal-panel`) and explicitly labelled with matching `aria-labelledby` headings.
*   `<form>`: Enforces natural form submission on enter and binds input labels with semantic links.
*   `<footer>`: Details project credentials and accessible compliance badges.

### 4. Style (CSS3 Skin & Layout)
The design shifts away from sterile modernism to a warm, grounded visual theme:
*   **Typography:** Headlines use `Montserrat` (weights: 500, 600, 700) for clean structure, and body text uses `Open Sans` for readability.
*   **Warm Palette Variables:**
    *   `Mocha Mousse (#A5986E)`: Serves as the theme's core primary highlight.
    *   `Ethereal Blue (#A0D4E0)`: Highlights accent containers, buttons, and selected states.
    *   `Moonlit Grey (#F2F0EA)`: Serves as the background tone.
*   **WCAG AAA Compliance:** High-contrast text matches are defined:
    *   Dark Espresso text (`#2E251B`) is used on Moonlit Grey (`#F2F0EA`) to achieve a contrast ratio of **12:1** (exceeding AAA standard of 7:1).
    *   Deep Teal (`#1A363D`) is layered over Ethereal Blue (`#A0D4E0`) for text readability.
*   **Grid & Flexbox Coordination:** Grid sets the macro layout columns, while Flexbox handles internal elements (e.g., custom checkboxes, tab controls, input groups, and headers).
*   **Theme Engine:** Supports a system-independent "Dark Espresso Mode" using a `[data-theme="dark"]` HTML attribute selector.

### 5. Logic (JavaScript State Management)
All interactive scripts are contained in `app.js`:
*   **Local State Management:** A global `state` object coordinates data structures, rendering updates instantly.
*   **Persistence:** Integrates with `localStorage`. Changes to habits, theme, mood selections, or journals are saved locally.
*   **Habit CRUD Engine:** Supports adding new habits, preventing duplicates, completing items, filtering items (All, Active, Completed), and removing items with transition animations.
*   **Streak Algorithm:**
    *   A streak increments when all habits in the list are checked (100% completion).
    *   It checks the last completed date. If the last completion was yesterday, the streak increases. If it was today, it doesn't duplicate. If a day is missed, the streak resets.
    *   Unchecking a habit under 100% completions on the current day rolls back the streak immediately.
*   **Input Sanitization:** Habit names are sanitized using an HTML escape utility to block potential Cross-Site Scripting (XSS).

### 6. Audit & Performance
*   **Contrast Audit:** Contrast ratios were calculated using the relative luminance formula. All text combinations exceed WCAG AA requirements, with primary copy exceeding AAA.
*   **Accessibility Checks:** All input fields contain associated `<label>` tags or explicit `aria-label` tags. Buttons utilize `aria-checked` and `aria-selected` attributes for screen readers. Tab order is logically styled, and focus rings (`outline: 3px solid var(--color-accent)`) are styled for keyboard navigation.
*   **Layout Shift (CLS) Prevention:** Containers for list items and states have predefined minimum heights to prevent visual jumping when habits are rendered. Fonts are loaded with `display=swap` to avoid render-blocking invisible text.

---

## File Architecture
```
/d:/DecodeLab/Project 1/
├── index.html   # HTML5 structure with semantic landmarks
├── style.css    # Responsive styles, grid, color palette & dark mode
├── app.js       # Client state, local storage and streak logic
└── README.md    # Intern documentation and project report
```

---

## Running the Project
1.  **Clone or Open Folder:** Open the Project 1 folder in your text editor or local environment.
2.  **Open in Browser:** Double-click `index.html` to launch the application. Because this app is built with pure frontend assets, it runs completely client-side without any server dependencies or build scripts.
3.  **Local Dev Server (Optional):** If testing live edits, run:
    ```bash
    npx -y browser-sync start --server --files "*.html, *.css, *.js"
    ```
