# Proctor Pro Design System

Comprehensive UI/UX design tokens, layout architecture, and component documentation for **Proctor Pro**, the enterprise online examination, live proctoring, and automated evaluation platform.

---

## 🎨 1. Theme & Color Tokens

Defined in `tokens.css` with WCAG AA compliance (contrast ratio ≥ 4.5:1 for body copy and ≥ 3:1 for large text/badges).

### Brand & Core Palette
* **Deep Navy (`#0B1B3F`)**: Primary brand dark, top-tier surfaces, and desktop sidebar background.
* **Electric Blue (`#2F6BFF` / `#1E56E8`)**: High-contrast interactive accent for primary buttons, active navigation indicators, and progress tracks.
* **Neutral Grays (`#F5F7FB`, `#E5E9F2`, `#8E9BB3`)**: Off-white application canvas, crisp subtle borders, and secondary text labels.
* **White (`#FFFFFF`)**: Card surfaces, elevated popovers, and high-clarity content areas.

### Semantic Status Tokens (Always Icon + Text + Color)
| Status | Background Token | Border Token | Text Token (WCAG AA) | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Success** | `var(--status-success-bg)` (`#ECFDF5`) | `var(--status-success-border)` (`#A7F3D0`) | `var(--status-success-text)` (`#047857`) | Live feeds nominal, active sessions, passed outcome |
| **Warning** | `var(--status-warning-bg)` (`#FFFBEB`) | `var(--status-warning-border)` (`#FDE68A`) | `var(--status-warning-text)` (`#B45309`) | Proctor review flags, draft assessments, <10m timer |
| **Danger** | `var(--status-danger-bg)` (`#FEF2F2`) | `var(--status-danger-border)` (`#FECACA`) | `var(--status-danger-text)` (`#B91C1C`) | Terminated exams, high risk score, <5m timer countdown |
| **Neutral / Info** | `var(--brand-tint)` (`#EEF4FF`) | `var(--brand-tint-border)` (`#BFD3FF`) | `var(--brand-primary)` (`#1E56E8`) | Marks allocated, telemetry diagnostics, student role |

---

## 📐 2. Spatial Grid, Radii & Typography

### 8px Spatial Grid
* Scale: `4px` (`--space-0_5`), `8px` (`--space-1`), `12px` (`--space-1_5`), `16px` (`--space-2`), `24px` (`--space-3`), `32px` (`--space-4`), `48px` (`--space-6`).
* Responsive 12-column grid (`.grid-12`, `.col-span-12`, `.md:col-span-6`, `.lg:col-span-3`).

### Radii
* `6px` (`--radius-sm`) for pills, badges, and icon buttons.
* `8px` (`--radius-md`) for form controls, option tiles, and sub-cards.
* `12px` (`--radius-lg`) for primary cards and modal dialogs.
* `9999px` (`--radius-full`) for status pills and timer countdown capsules.

### Typography
* **Font Family**: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.
* **Tabular Numerals**: `.tabular-nums` (`font-variant-numeric: tabular-nums`) applied to countdown timers, candidate risk scores, and question marks to avoid jitter during real-time updates.

---

## 🧱 3. Reusable Component Inventory

All components are located in `src/components/ui/`:

1. **`Button`**: Supports `primary`, `secondary`, `outline`, `ghost`, `danger`, and `warning` with hover micro-transitions and accessible focus rings.
2. **`Card` / `CardHeader` / `CardTitle` / `CardDescription`**: Clean elevated cards with subtle 1px border lines and optional hover lift (`--shadow-md`).
3. **`StatusPill` / `Badge`**: Accessible status chips that always combine **Icon + Text + Color** to ensure users with color vision deficiency can immediately comprehend state.
4. **`Input` / `Select` / `Textarea` / `Field`**: Labeled form controls with visible focus rings, hints, and `aria-invalid` bindings.
5. **`Table`**: Responsive, keyboard-focusable table container with hover row highlights.
6. **`Modal`**: Focus-trapped dialog with backdrop blur, `Escape` key dismiss, and smooth entrance animation.
7. **`Drawer`**: Right-side slide-over panel for proctor telemetry inspections and paper audit trails.
8. **`ToastContainer`**: Auto-dismissing notification toasts with countdown progress indicator.
9. **`Tabs`**: ARIA `role="tablist"` with full left/right keyboard navigation.
10. **`Tooltip`**: Hover/focus floating labels for collapsed sidebar icons and quick actions.
11. **`Skeleton`**: Shimmer skeleton loader for graceful async data fetching.
12. **`EmptyState`**: Centered fallback states with custom icon, description, and primary action CTA.
13. **`AnimatedCounter`**: Smooth count-up animation for KPI metrics and percentages.
14. **`Sparkline`**: Lightweight inline SVG sparkline charts for visual trend indication.

---

## 🖥️ 4. Layout & Navigation Architecture

* **Collapsible Sidebar**:
  * Default expanded (`256px`) with brand icon, section labels, and navigation titles.
  * Collapses to `72px` with icon-only tooltips.
  * State persisted in `localStorage` across user sessions.
  * Converts automatically to an accessible slide-in drawer on mobile screens (`< 960px`).
* **Top Bar**:
  * Global Search & Command Palette trigger (`Ctrl + K`).
  * Instant Theme Switcher (`Light` / `Dark`).
  * Notifications center with unread badge and "Mark all read" trigger.
  * Profile pill with user role badge and sign out.
* **Global Command Palette (`Ctrl + K`)**:
  * Quick fuzzy jump between assessments, proctor telemetry, question authoring, and theme switching.

---

## 🎯 5. Redesigned Screen Highlights

1. **Admin / Proctor Dashboard**:
   * KPI cards with real-time counters and SVG sparklines (Live Assessments, Active Candidates, Proctor Flags, Graded Papers).
   * Scheduled assessments table with one-click DRAFT / PUBLISHED state toggle.
   * Real-time activity feed streaming telemetry incidents.
2. **Live Monitoring Operations Center**:
   * Multi-candidate video feed grid displaying webcam streams, live status pills, and risk scores (`/100`).
   * Candidate filter chips (All, High Risk, Flagged).
   * Telemetry Inspection Drawer showing high-resolution stream, latency/FPS diagnostics, flag timeline, and proctor interventions (**Issue Warning**, **Pause Exam**, **Terminate Session**).
3. **Student Examination Flow**:
   * **Pre-Exam System Check Wizard**: Automated 4-step hardware diagnostics checking Webcam, Microphone, Fullscreen anti-tab lock, and Gateway latency before allowing exam entry.
   * **Distraction-Free Exam Screen**: Sticky topbar featuring color-shifting countdown timer (Blue → Amber at 10m → Pulsing Red at 5m), live answer progress bar, and autosave timestamp.
   * **Side Question Palette**: Question navigator displaying answered (blue), flagged (amber), and unanswered states.
   * **Keyboard Shortcuts**: Options selection via `1-4` / `A-D`, flag toggle via `F`, question navigation via Arrow keys.
   * **Screen-Reader Announcements**: Live `aria-live="assertive"` warnings at 5-minute and 1-minute milestones.
   * **Submission Confirmation Modal**: Displays summary breakdown of answered, flagged, and unanswered questions.
4. **Evaluation Split View**:
   * Dual-panel review interface: left question navigator, right detailed rubric inspector.
   * AI Evaluation Engine explanation badges and confidence score.
   * Full assessment export to text file.

---

## ♿ 6. Accessibility & Motion Compliance

* **Contrast**: Meets WCAG AA standards with minimum 4.5:1 text contrast.
* **Focus Visibility**: Universal `:focus-visible` ring (`3px` electric blue ring with offset).
* **Keyboard Navigation**: Complete tabstops, `Escape` key modal closure, and Arrow key question navigation.
* **Prefers Reduced Motion**: Embedded `@media (prefers-reduced-motion: reduce)` media query disabling transition durations, transform lifts, and counter animations for sensitive users.
