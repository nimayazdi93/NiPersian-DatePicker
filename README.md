# nipersian-datepicker

A lightweight, accessible date picker for React with **Persian (Jalali / Shamsi)** and **Gregorian** calendars.

**[Live demo →](https://nimayazdi93.github.io/NiPersian-DatePicker/)**

- Dual calendar with an optional inline switcher
- RTL-first layout with logical CSS (works in both directions)
- Self-contained CSS (no Tailwind required), themeable with CSS variables
- Controlled and uncontrolled usage
- Month / year quick jump, min & max dates, custom disabled dates
- Locale-aware labels and digits (`fa` / `en`)
- Keyboard navigation and screen-reader friendly markup
- Written in TypeScript, ships ESM + CJS + type definitions
- No timezone surprises: date-only strings are parsed as local dates

> فارسی: [README.fa.md](./README.fa.md)

## Installation

```bash
npm install nipersian-datepicker
```

Peer dependencies:

```bash
npm install react react-dom iconsax-reactjs
```

Requires React 18 or newer. `iconsax-reactjs` is used for the calendar icons and is **not** bundled.

## Styles

Import the stylesheet once, for example in your root layout or entry file:

```ts
import "nipersian-datepicker/styles.css";
```

### Next.js (App Router)

Add the stylesheet import to `app/layout.tsx` (or any global CSS file):

```tsx
// app/layout.tsx
import "nipersian-datepicker/styles.css";
```

The package already includes the `"use client"` directive, so you can import the component from a server component, but it must be rendered inside a client component boundary. The simplest option is to create your own client wrapper:

```tsx
"use client";

import { useState } from "react";
import { PersianDatePicker } from "nipersian-datepicker";

export function BirthdayField() {
  const [value, setValue] = useState<string | null>("1998-07-14");

  return (
    <PersianDatePicker
      label="تاریخ تولد"
      value={value}
      onChange={(next) => setValue(next)}
    />
  );
}
```

## Quick start

```tsx
"use client";

import { useState } from "react";
import { PersianDatePicker } from "nipersian-datepicker";
import "nipersian-datepicker/styles.css";

export default function Example() {
  const [date, setDate] = useState<string | null>("2024-03-20");

  return (
    <PersianDatePicker
      label="تاریخ"
      value={date}
      onChange={(iso, parsedDate) => {
        setDate(iso);
        console.log(iso, parsedDate);
      }}
    />
  );
}
```

## Value handling

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | `string \| Date \| null` | Controlled value. Strings should be `YYYY-MM-DD` (Gregorian). |
| `defaultValue` | `string \| Date \| null` | Initial value for uncontrolled usage. |
| `onChange` | `(value: string \| null, date: Date \| null) => void` | Called on select, clear, and "today". |

- Values are always **Gregorian**. `2024-03-20` is 1403-01-01 in the Persian calendar.
- Returned `Date` objects are at **local midnight**.
- `YYYY-MM-DD` strings are parsed manually, so they never shift a day because of UTC parsing.
- `outputFormat="jalali"` returns `YYYY/MM/DD` in Latin digits, e.g. `1403/01/01`.
- Use `format` to fully customize the text shown on the trigger.

## Examples

### Inline calendar

```tsx
<PersianDatePicker inline value={date} onChange={setDate} />
```

### Min / max and disabled dates

```tsx
<PersianDatePicker
  value={date}
  onChange={setDate}
  minDate={new Date()}
  maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
  disabledDates={(day) => day.getDay() === 5} // Fridays
/>
```

`disabledDates` can also be an array of dates:

```tsx
<PersianDatePicker disabledDates={["2024-03-25", "2024-03-26"]} ... />
```

### Gregorian / English

```tsx
<PersianDatePicker
  locale="en"
  defaultMode="gregorian"
  weekStartsOn={0}
  allowModeSwitch={false}
  label="Start date"
  value={date}
  onChange={setDate}
/>
```

### Controlled calendar mode

```tsx
const [mode, setMode] = useState<"persian" | "gregorian">("persian");

<PersianDatePicker
  mode={mode}
  onModeChange={setMode}
  value={date}
  onChange={setDate}
/>
```

### Custom labels

```tsx
<PersianDatePicker
  labels={{
    placeholder: "Pick a day",
    today: "Now",
    clear: "Reset",
  }}
  value={date}
  onChange={setDate}
/>
```

### Custom display format

```tsx
import { toJalali } from "nipersian-datepicker";

<PersianDatePicker
  format={(date) => {
    const { jy, jm, jd } = toJalali(date);
    return `${jd}/${jm}/${jy}`;
  }}
  value={date}
  onChange={setDate}
/>
```

### Native forms

```tsx
<form>
  <PersianDatePicker name="delivery" defaultValue="2024-03-20" />
  <button type="submit">Send</button>
</form>
```

A hidden input with the selected value is submitted with the form (formatted according to `outputFormat`).

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| Date \| null` | – | Controlled value. |
| `defaultValue` | `string \| Date \| null` | – | Initial uncontrolled value. |
| `onChange` | `(value, date) => void` | – | Selection callback. |
| `mode` | `"persian" \| "gregorian"` | – | Controlled calendar mode. |
| `defaultMode` | `"persian" \| "gregorian"` | `"persian"` | Initial calendar mode. |
| `onModeChange` | `(mode) => void` | – | Called when the calendar is switched. |
| `allowModeSwitch` | `boolean` | `true` | Show the calendar switcher. |
| `label` | `string` | – | Label above the trigger. |
| `placeholder` | `string` | locale default | Placeholder text. |
| `error` | `string` | – | Error message and error styling. |
| `disabled` | `boolean` | `false` | Disables the trigger. |
| `readOnly` | `boolean` | `false` | Prevents changing the value. |
| `required` | `boolean` | `false` | Marks the field as required. |
| `minDate` | `Date \| string` | – | Earliest selectable date. |
| `maxDate` | `Date \| string` | – | Latest selectable date. |
| `disabledDates` | `(Date \| string)[] \| (date) => boolean` | – | Custom disabled dates. |
| `inline` | `boolean` | `false` | Renders the calendar without a trigger. |
| `className` | `string` | – | Class name for the outer element. |
| `style` | `CSSProperties` | – | Inline style for the outer element. |
| `id` | `string` | auto | `id` of the trigger button. |
| `name` | `string` | – | Renders a hidden input for forms. |
| `locale` | `"fa" \| "en"` | `"fa"` | UI language and digits. |
| `labels` | `Partial<DatePickerLabels>` | – | Text overrides. |
| `weekStartsOn` | `0..6` | `6` / `0` | First weekday (Saturday / Sunday). |
| `outputFormat` | `"iso" \| "jalali"` | `"iso"` | Value format passed to `onChange`. |
| `format` | `(date, mode) => string` | – | Custom trigger formatter. |
| `showAlternate` | `boolean` | `true` | Show the other calendar's equivalent. |
| `showTodayButton` | `boolean` | `true` | Show the "today" shortcut. |
| `showClearButton` | `boolean` | `true` | Show clear buttons. |
| `closeOnSelect` | `boolean` | `true` | Close after picking a day. |
| `open` | `boolean` | – | Controlled popover state. |
| `defaultOpen` | `boolean` | `false` | Initial popover state. |
| `onOpenChange` | `(open) => void` | – | Popover visibility callback. |
| `onMonthChange` | `(viewDate, mode) => void` | – | Called on month navigation. |
| `portal` | `boolean` | `true` | Render the popover in a portal. |
| `placement` | `"bottom-start" \| "bottom-end" \| "top-start" \| "top-end"` | `"bottom-start"` | Preferred placement (auto-flips). |
| `zIndex` | `number` | `50` | Popover z-index. |
| `dir` | `"rtl" \| "ltr" \| "auto"` | by mode | Text direction. |
| `aria-label` | `string` | – | Accessible name for the trigger. |
| `aria-labelledby` | `string` | – | Id of an external label. |
| `aria-describedby` | `string` | – | Id of external helper text. |

### Labels

All texts can be overridden with the `labels` prop:

`persianTab`, `gregorianTab`, `previousMonth`, `nextMonth`, `selectMonth`, `selectYear`, `backToCalendar`, `today`, `clear`, `clearDate`, `placeholder`, `calendarDialog`, `gregorianEquivalent`, `persianEquivalent`.

### Exports

```ts
import {
  PersianDatePicker, // named (default export also available)
  parseDate,
  formatIso,
  formatJalali,
  toJalali,
  fromJalali,
  startOfDay,
  addDays,
  buildMonthGrid,
  getYearRange,
  isSameDay,
  isWeekend,
  FA_LABELS,
  EN_LABELS,
} from "nipersian-datepicker";

import type {
  PersianDatePickerProps,
  CalendarMode,
  DatePickerLabels,
  Locale,
  WeekStartsOn,
  OutputFormat,
  PopoverPlacement,
} from "nipersian-datepicker";
```

## Theming

The stylesheet exposes CSS variables on the `.ndp` class:

| Variable | Default |
| --- | --- |
| `--ndp-font-family` | `inherit` |
| `--ndp-color-text` | `#2f2f33` |
| `--ndp-color-muted` | `#8b8b93` |
| `--ndp-color-primary` | `#0fb27b` |
| `--ndp-color-primary-soft` | `rgba(15, 178, 123, 0.1)` |
| `--ndp-color-danger` | `#ef4444` |
| `--ndp-color-link` | `#6449fa` |
| `--ndp-color-border` | `#dfe2e8` |
| `--ndp-color-border-strong` | `#c9ced8` |
| `--ndp-color-surface` | `#ffffff` |
| `--ndp-color-surface-muted` | `#f4f5f7` |
| `--ndp-color-surface-soft` | `#f7f8fa` |
| `--ndp-color-disabled-bg` | `#ececef` |
| `--ndp-color-disabled-text` | `#b0b0b8` |
| `--ndp-radius` | `12px` |
| `--ndp-radius-sm` | `8px` |
| `--ndp-shadow` | `0 12px 32px rgba(15, 23, 42, 0.14)` |
| `--ndp-day-size` | `36px` |
| `--ndp-panel-width` | `320px` |
| `--ndp-z-index` | `50` |

```css
.my-date-field .ndp,
.ndp {
  --ndp-color-primary: #7c3aed;
  --ndp-color-primary-soft: rgba(124, 58, 237, 0.12);
  --ndp-radius: 16px;
}
```

Because the popover is rendered in a portal by default, variables set on a wrapper element do **not** reach the panel. Override them globally on `.ndp`, or set `portal={false}` when the field is not inside a clipped container.

## RTL, digits, and week start

- The Persian calendar renders RTL; the Gregorian calendar renders LTR. Override with `dir`.
- Digits follow `locale`: Persian digits for `locale="fa"` in the Persian calendar, Latin digits everywhere else (including Gregorian dates).
- Week start defaults to Saturday (`6`) for Persian and Sunday (`0`) for Gregorian.
- Weekend styling highlights Friday (Persian) or Sunday (Gregorian).

## Accessibility

- The trigger is a real `<button>` with `aria-haspopup`, `aria-expanded`, and `aria-controls`.
- The popover is a labelled `dialog`; each day has an `aria-label` with its full date.
- Focus moves into the grid when the calendar opens and returns to the trigger on `Escape`.
- Keyboard support:
  - `←` / `→` — previous / next day (direction-aware)
  - `↑` / `↓` — previous / next week
  - `Home` / `End` — first / last day of the week
  - `PageUp` / `PageDown` — previous / next month
  - `Enter` / `Space` — select the focused day
  - `Escape` — close and return focus to the trigger
- `prefers-reduced-motion` is respected.

## Development

```bash
npm install
npm run dev      # tsup watch
npm run demo     # Vite playground
npm test         # Vitest + Testing Library
npm run build    # dist (ESM + CJS + d.ts + styles.css)
npm run pack:check
```

## License

MIT
