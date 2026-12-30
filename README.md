<div align="center">
  <h1>React UI Essentials</h1>
  <p><strong>Windows 11 / Fluent 2–inspired React component library built with TypeScript and Tailwind CSS.</strong></p>
  <p>
    140+ production-ready, accessible, theme-aware UI components styled with Mica/Acrylic surfaces, crisp bevel strokes, Segoe UI Variable typography, and automatic light/dark theming.
  </p>
</div>

---

## Highlights

- **Windows 11 / Fluent 2 Aesthetic** — Layered Mica canvas, translucent Acrylic flyouts, 1px bevel control borders, 2px bottom accent focus edges, 3px vertical/horizontal active pill indicators, and Segoe UI Variable / Cascadia Code typography tokens.
- **140+ Components Included** — Core essentials plus rich extended controls (`AppShell`, `FloatingWindow`, `Combobox`, `Cascader`, `MultiSelect`, `Tree`, `TreeSelect`, `Stepper`, `Timeline`, `Stat`, `ColorWheel`, `PinInput`, `PhoneInput`, `MaskInput`, `JsonInput`, `TagsInput`, `Mentions`, `AudioPlayer`, `VideoPlayer`, `MediaPlayer`, `ImageCropper`, `ImageEditor`, `ImageZoom`, `Lightbox`, `CompareSlider`, `CameraCapture`, `ScreenCapture`, `PDFViewer`, `QRCode`, `Waveform`, `RingProgress`, `SemiCircleProgress`, `RollingNumber`, and more).
- **Strict TypeScript** — Full `.d.ts` type declarations emitted with `vite-plugin-dts` and `strict: true`.
- **Automatic Light / Dark / System Theming** — Driven by `color-scheme`, `prefers-color-scheme`, `<meta name="color-scheme">`, `[data-theme]`, and `.dark` class tokens with zero flash of un-themed content.
- **Native Accessibility** — Built around native `<dialog>` modals, native `<details>` accordions, arrow-key-navigable menus/selects/tabs, forced-colors support, and `prefers-reduced-motion` guards.
- **Lean Exports** — Package ships pure library source/bundles only (`dist/react-ui-essentials.es.js`, `dist/react-ui-essentials.umd.js`, `dist/index.d.ts`, `dist/style.css`, and standalone `dist/tokens.css`).

---

## Installation

Zero icon peer dependencies required — crisp Fluent-style SVG icons are built right in.

```bash
npm install react-ui-essentials
```

```bash
pnpm add react-ui-essentials
```

```bash
yarn add react-ui-essentials
```

### Peer Dependencies

| Package | Supported Versions |
| --- | --- |
| `react` | `^18.0.0 \|\| ^19.0.0` |
| `react-dom` | `^18.0.0 \|\| ^19.0.0` |

---

## Quick Start (2 Lines)

All Windows 11 / Fluent 2 design tokens automatically follow OS light and dark modes with zero provider required:

```tsx
import "react-ui-essentials/style.css";
import { Button, Card } from "react-ui-essentials";

export function App() {
  return (
    <Card className="p-5">
      <Button variant="primary">Hello Fluent 2</Button>
    </Card>
  );
}
```

### Optional: Manual Light / Dark / System Toggle

Wrap your root in `ThemeProvider` only if you want runtime theme switching:

```tsx
import React from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "react-ui-essentials";
import "react-ui-essentials/style.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider defaultMode="system">
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
```

### 2. Prevent flash of wrong theme (`index.html`)

```html
<meta name="color-scheme" content="light dark" />
<script>
  try {
    var stored = localStorage.getItem("color-scheme");
    if (stored === "light" || stored === "dark") {
      document.querySelector('meta[name="color-scheme"]').content = stored;
      document.documentElement.setAttribute("data-theme", stored);
      document.documentElement.classList.add(stored);
    }
  } catch (e) {}
</script>
```

### 3. Use components anywhere

```tsx
import { useState } from "react";
import { Alert, Button, Card, Modal, Switch, useTheme } from "react-ui-essentials";

export function Example() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <Card className="max-w-md space-y-4 p-5">
      <Alert variant="info" title="Windows Fluent 2">
        Active theme: <strong>{resolvedTheme}</strong>
      </Alert>

      <div className="flex items-center justify-between">
        <Switch
          checked={resolvedTheme === "dark"}
          onChange={toggleTheme}
          label="Dark mode"
        />
        <Button variant="primary" onClick={() => setOpen(true)}>
          Open Dialog
        </Button>
      </div>

      <Modal openModal={open} onClose={() => setOpen(false)} size="sm">
        <Modal.Header closeButton onClose={() => setOpen(false)}>
          <Modal.Title>Confirm Action</Modal.Title>
        </Modal.Header>
        <Modal.Body>Built on native &lt;dialog&gt; with Esc and light dismiss.</Modal.Body>
        <Modal.Footer>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => setOpen(false)}>Confirm</Button>
        </Modal.Footer>
      </Modal>
    </Card>
  );
}
```

---

## Component Catalog

| Category | Components |
| --- | --- |
| **Layout & Shell** | `AppShell`, `AspectRatio`, `Box`, `Center`, `Collapse`, `Container`, `Row`, `Col`, `Grid`, `GridCol`, `SimpleGrid`, `Group`, `Stack`, `Div`, `Divider`, `DotSeparator`, `ContentScrollable`, `Splitter`, `FloatingWindow`, `OverflowList`, `SectionHeader`, `Fieldset`, `Figure`, `BackgroundImage`, `GridBackground`, `GridLines` |
| **Buttons & Actions** | `Button`, `ActionBar`, `ActionIcon`, `Burger`, `CloseButton`, `CopyButton`, `DownloadTrigger`, `FileButton`, `FullScreenToggle`, `Link`, `LinkBar`, `LinkButton`, `Ripple`, `SplitButton`, `Toggle`, `ToggleGroup`, `Toolbar` |
| **Forms & Inputs** | `Form`, `Input`, `Label`, `TextArea`, `Checkbox`, `CheckboxCard`, `Radio`, `RadioCard`, `RadioGroup`, `Switch`, `Select`, `NativeSelect`, `Combobox`, `Autocomplete`, `MultiSelect`, `Cascader`, `TreeSelect`, `Dropdown`, `PinInput`, `PasswordInput`, `PhoneInput`, `MaskInput`, `NumberInput`, `JsonInput`, `TagsInput`, `Mentions`, `FileInput`, `Range`, `Slider`, `RangeSlider`, `AlphaSlider`, `AngleSlider`, `HueSlider`, `ColorInput`, `ColorPicker`, `ColorSwatch`, `ColorWheel`, `ColorPaletteGenerator`, `Chip`, `Rating` |
| **Navigation** | `Breadcrumb`, `Tabs`, `Tab`, `TabList`, `SegmentedControl`, `Drawer`, `Navbar`, `NavLink`, `Sidebar`, `Menu`, `Menubar`, `Pagination`, `SearchBar`, `Stepper`, `TableOfContents`, `Tree`, `TreeView`, `ScrollToTop`, `FloatingIndicator` |
| **Data Display & Typography** | `Heading`, `Paragraph`, `Text`, `Blockquote`, `Code`, `Kbd`, `Mark`, `Highlighter`, `TextHighlighter`, `Spoiler`, `NumberFormatter`, `RollingNumber`, `Stat`, `Avatar`, `Persona`, `Badge`, `Indicator`, `Tag`, `ThemeIcon`, `Card`, `BasicCard`, `FlexibleCard`, `HeaderCard`, `ImageCard`, `MiniCard`, `Table`, `TableList`, `EditableTable`, `Lists`, `UnOrderedList`, `OrderedList`, `ListGroups`, `Timeline`, `JsonViewer`, `Marquee`, `TextCarousel`, `QRCode` |
| **Media & Creative** | `Image`, `ImageViewer`, `ImageCropper`, `ImageEditor`, `ImageZoom`, `CompareSlider`, `Gallery`, `Lightbox`, `Carousel`, `Audio`, `AudioPlayer`, `Video`, `VideoPlayer`, `VideoThumbnail`, `MediaPlayer`, `Waveform`, `FilePreview`, `UploadPreview`, `PDFViewer`, `CameraCapture`, `ScreenCapture` |
| **Feedback & Overlays** | `Alert`, `Banner`, `Notification`, `ToastContainer`, `showToast`, `Modal`, `Dialog`, `Overlay`, `LoadingOverlay`, `Popover`, `HoverCard`, `Tooltip`, `Progress`, `RingProgress`, `SemiCircleProgress`, `Spinner`, `Loader`, `Skeleton`, `SkeletonTheme`, `Empty`, `NonIdealState`, `ErrorPage` |

---

## Design Tokens

Import standalone design tokens without compiled Tailwind utilities:

```ts
import "react-ui-essentials/tokens.css";
```

Key CSS custom properties (all automatically switch between Light and Dark themes):

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--win-bg-canvas` | `#f3f3f3` | `#202020` | App Mica base canvas |
| `--win-bg-layer` | `rgba(255,255,255,0.78)` | `rgba(255,255,255,0.052)` | Elevated card / layer surface |
| `--win-bg-solid` | `#ffffff` | `#2b2b2b` | Dialog & solid panel surface |
| `--win-bg-acrylic` | `rgba(252,252,252,0.84)` | `rgba(44,44,44,0.84)` | Translucent flyout material |
| `--win-accent` | `#005fb8` | `#60cdff` | Primary Fluent accent |
| `--win-success` | `#0f7b0f` | `#6ccb5f` | Success semantic tone |
| `--win-warning` | `#9d5d00` | `#fce100` | Warning semantic tone |
| `--win-danger` | `#c42b1c` | `#ff99a4` | Critical / error tone |
| `--win-radius-sm / md / lg` | `4px / 8px / 12px` | `4px / 8px / 12px` | Control, card & dialog radii |

Semantic aliases (`--background`, `--foreground`, `--card`, `--popover`, `--muted`, `--accent`, `--border`, `--input`, `--ring`, `--primary`, `--secondary`, `--success`, `--warning`, `--danger`, `--info`, `--help`) are also mapped directly to these Windows tokens so custom extensions blend seamlessly.

---

## Hooks & Utilities

- **Theme & Layout Hooks**: `ThemeProvider`, `useTheme`, `DarkModeProvider`, `useDarkMode`, `useBreakpoints`, `useScreenClass`, `useOnlineStatus`, `useLocalStorage`, `usePortal`, `useMergedRef`, `useStableId`, `useDynamicVariantsChange`, `useFilteredContent`
- **Utilities**: `cn`, `getReadableTextColor`, `toSafeCssUrl`, `hexToRgb`, `rgbToHex`, `rgbToHsl`, `chunk`, `shuffle`, `formatDate`, `getRelativeTime`, `formatFileSize`, `getFileExtension`, `formatCurrency`, `formatNumber`, `capitalize`, `slugify`, `truncate`, `debounce`, `throttle`, `omit`, `pick`, `buildUrl`, `getQueryParams`, `isEmail`, `isStrongPassword`

---

## Package Exports

```json
{
  ".": {
    "types": "./dist/index.d.ts",
    "import": "./dist/react-ui-essentials.es.js",
    "require": "./dist/react-ui-essentials.umd.js"
  },
  "./style.css": "./dist/style.css",
  "./tokens.css": "./dist/tokens.css"
}
```

---

## Development

```bash
# Type-check and build library bundles, types, CSS, and tokens
npm run build

# Type-check only
npm run typecheck

# Remove build output
npm run clean
```

---

## License

MIT
