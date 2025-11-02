# SanitiQ Design Guidelines

## Design Approach

**Hybrid Approach**: Professional SaaS aesthetic inspired by Linear's clarity and Stripe's trustworthiness, combined with hospitality industry warmth. The system prioritizes efficiency for quick guest feedback while providing sophisticated data visualization for hotel management.

**Key Design Principles**:
- Trust & Professionalism: Hotel-grade polish with corporate credibility
- Speed & Simplicity: Guest ratings completed in under 30 seconds
- Data Clarity: Analytics that drive actionable insights
- Dual-Context Design: Mobile-optimized guest experience + desktop-optimized admin interface

---

## Typography

**Primary Font**: Inter (Google Fonts) - modern, highly legible at all sizes
**Accent Font**: Sora (Google Fonts) - for headings and brand elements

**Type Scale**:
- Hero/Display: text-5xl to text-6xl, font-bold (Sora)
- Page Headings: text-3xl to text-4xl, font-semibold (Sora)
- Section Headings: text-xl to text-2xl, font-semibold (Inter)
- Body Text: text-base, font-normal, leading-relaxed (Inter)
- Small/Meta: text-sm, font-medium (Inter)
- Dashboard Metrics: text-4xl to text-5xl, font-bold (Sora) for large numbers

**Hierarchy Application**:
- Guest Forms: Large, friendly text (text-lg+) for touch accessibility
- Dashboard: Compact, information-dense typography (text-sm to text-base)
- Ratings Display: Bold, prominent numbers (text-3xl+) with subtle supporting text

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** for consistent rhythm
- Tight spacing: p-2, gap-2 (dashboard cards, compact lists)
- Standard spacing: p-4, gap-4, mb-6 (form elements, section padding)
- Generous spacing: p-8, gap-8, mb-12 (page sections, hero areas)
- Extra generous: p-16, py-24 (marketing sections, major divisions)

**Grid Systems**:
- Guest Interface: Single column, max-w-lg centered
- Admin Dashboard: 12-column grid with sidebar (w-64 fixed sidebar + flex-1 main content)
- Analytics Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 or lg:grid-cols-4
- Data Tables: Full-width with horizontal scroll on mobile

**Container Strategy**:
- Guest pages: max-w-md to max-w-lg (optimal mobile reading)
- Dashboard content: max-w-7xl with px-6 to px-8
- Marketing pages: max-w-6xl with strategic full-width sections

---

## Component Library

### Navigation & Structure

**Admin Sidebar Navigation**:
- Fixed left sidebar (w-64) with logo, navigation links, user profile at bottom
- Navigation items with icons (Heroicons) + text labels
- Active state: subtle background + border-l-4 accent indicator
- Collapsible on mobile (hamburger menu)

**Top Bar** (Dashboard):
- Breadcrumbs + page title on left
- Search bar (center or right)
- Notifications bell + user avatar dropdown on far right
- Height: h-16, border-b for separation

**Guest Interface Header**:
- Centered SanitiQ logo
- Minimal, no navigation needed
- Room number displayed prominently (text-2xl, font-semibold)

### Forms & Input Elements

**Rating Component** (Guest Feedback):
- Large, tappable star icons (w-12 h-12 minimum, gap-2 to gap-4)
- Filled stars for selected ratings
- Hover states with scale and brightness changes
- Display rating number prominently below stars

**Text Input Fields**:
- Generous padding: px-4 py-3
- Border: border-2 with focus:border-[accent] and focus:ring-4 ring-opacity-20
- Placeholder text: text-gray-400
- Labels: text-sm font-medium mb-2, positioned above inputs
- Error states: border-red-500 with text-sm text-red-600 message below

**Text Areas** (Comments):
- Minimum h-32 for guest comments
- Resize-y enabled
- Character count indicator (bottom-right, text-sm text-gray-500)

**File Upload** (Photo):
- Drag-and-drop zone with dashed border
- Icon (Heroicons: photo/camera) + "Tap to upload or drag photo" text
- Image preview with remove button after upload
- Max file size indicator (text-xs text-gray-500)

**Buttons**:
- Primary CTA: px-6 py-3, text-base font-semibold, rounded-lg
- Secondary: border-2 style with transparent background
- Icon buttons (dashboard actions): p-2, rounded-md
- Button groups: space-x-2 with consistent heights

### Dashboard Components

**Stat Cards** (Metrics Display):
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
- Card structure: p-6, rounded-xl, border or subtle shadow
- Icon (top-left, w-10 h-10 in circular background)
- Metric number: text-3xl to text-4xl, font-bold
- Label: text-sm text-gray-600, mt-1
- Trend indicator: Small arrow icon + percentage (text-sm with color coding)

**Data Tables**:
- Header row: sticky top-0, font-semibold, text-sm, py-3 px-4
- Data rows: py-3 px-4, border-b, hover:bg-gray-50
- Alternating row backgrounds (optional for long tables)
- Action buttons (right column): Icon buttons with tooltips
- Sortable columns: Icon indicator (up/down arrows)
- Pagination: Bottom of table, showing "1-10 of 247 entries"

**Charts & Visualizations**:
- Use Recharts library for consistency
- Bar charts for room/staff comparisons
- Line charts for trends over time
- Pie/donut charts for rating distributions
- Card containers: p-6, rounded-xl
- Chart titles: text-lg font-semibold mb-4
- Legend: horizontal below chart, text-sm
- Tooltips: Custom styled with rounded corners, p-2

**Filter & Search Panel**:
- Horizontal row of filters (flex gap-4)
- Date pickers with calendar icon
- Dropdown selects for room/staff filtering
- Search input with magnifying glass icon
- "Clear filters" link (text-sm, text-blue-600)

**Rating Display Badges**:
- Large star rating: text-2xl with filled/half/empty stars
- Numeric average: Prominent number (text-4xl) + "/5" suffix
- Rating count: "(Based on 247 ratings)" in text-sm text-gray-600
- Color coding: 4.5+ excellent (green accent), 3.5-4.4 good, <3.5 needs attention (orange/red)

### Overlays & Modals

**Modal Structure**:
- Backdrop: bg-black/50 backdrop-blur-sm
- Modal card: max-w-md to max-w-2xl, rounded-xl, p-6 to p-8
- Header: text-xl font-semibold with close button (top-right X icon)
- Content area: my-6
- Footer: flex justify-end gap-3 with action buttons

**Toast Notifications**:
- Fixed position (top-right or bottom-right)
- p-4, rounded-lg, shadow-lg
- Icon + message + close button layout
- Auto-dismiss after 5 seconds
- Success (green), Error (red), Info (blue) variants

**Confirmation Dialogs**:
- Simple modal with heading, description text, and Cancel/Confirm buttons
- Destructive actions use red accent for confirm button

---

## Page-Specific Guidelines

### Guest Rating Page (Mobile-First)

**Layout**:
- Full-screen centered design (min-h-screen flex items-center justify-center)
- max-w-lg container with px-6 padding
- Vertical flow: Logo → Room Info → Rating Stars → Comment Field → Photo Upload → Submit

**Visual Flow**:
- Hero area (py-8): SanitiQ logo + "Rate Your Room Cleanliness"
- Room card: p-6, rounded-xl, border-2, mb-8 displaying room number and date
- Rating section: py-8 with centered stars
- Form fields: space-y-6 for clear separation
- Submit button: Full-width (w-full), prominent, mb-8

**Success State**:
- Replace form with checkmark icon (w-16 h-16) + "Thank you!" message
- Auto-redirect after 3 seconds (with countdown)

### Admin Dashboard (Desktop-Optimized)

**Layout Structure**:
- Sidebar navigation (fixed left, w-64)
- Main content area (flex-1, ml-64)
- Top bar with breadcrumbs and utilities
- Content padding: p-6 to p-8

**Dashboard Home**:
- Overview metrics: 4-column stat cards (mb-8)
- Two-column layout: Left (Recent Ratings table) + Right (Rating Distribution chart)
- "View All" links for expandable sections

**Ratings List View**:
- Filter panel at top (mb-6)
- Full-width data table
- Expandable rows for detailed comments and photos
- Export button (top-right)

**Staff Performance Page**:
- Staff selector dropdown (mb-6)
- Individual stats cards for selected staff
- Performance chart (line chart showing trend)
- Recent ratings assigned to that staff member

---

## Images

**Logo Placement**:
- Create a clean, modern "SanitiQ" wordmark with a QR code-inspired icon element
- Use on guest pages (centered, w-32 to w-48)
- Use in dashboard sidebar (w-40, left-aligned with padding)
- Favicon: Simple "SQ" or QR grid pattern

**Dashboard Imagery**:
- No hero images needed for dashboard
- Use Heroicons consistently throughout for UI actions
- Empty states: Simple illustration or icon + helpful text (e.g., "No ratings yet")

**Guest Interface**:
- No large hero image needed - focus on speed and simplicity
- Use icons for rating stars, photo upload, success states
- Optional: Small hotel branding area if white-labeled

**Placeholder Content**:
- Staff avatars: Use initials in circular backgrounds (w-10 h-10)
- Sample room photos for uploaded feedback images

---

## Animations

Use sparingly and purposefully:
- Button interactions: Standard hover states (slight scale, brightness)
- Page transitions: Simple fade-in (duration-300)
- Toast notifications: Slide-in from edge (duration-500)
- Chart loading: Simple skeleton state, then smooth render
- Star rating: Scale animation on tap/click (duration-200)

**Critical: No distracting animations.** Hotel environment demands professionalism and speed.

---

## Accessibility

- All interactive elements: min-h-11 (44px) for touch targets
- Form inputs: Clear focus states with visible ring
- Color contrast: WCAG AA minimum for all text
- Error messages: Associated with form fields via aria-describedby
- Icon buttons: aria-label for screen readers
- Keyboard navigation: Logical tab order throughout