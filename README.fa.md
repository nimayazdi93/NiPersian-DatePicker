# nipersian-datepicker

یک دیت‌پیکر سبک و دسترس‌پذیر برای React با تقویم **شمسی (جلالی)** و **میلادی**.

**[دموی زنده ←](https://nimayazdi93.github.io/NiPersian-DatePicker/)**

- دو تقویم با امکان جابه‌جایی
- راست‌به‌چپ با CSS منطقی (سازگار با هر دو جهت)
- استایل مستقل؛ بدون نیاز به Tailwind و قابل تم‌دهی با CSS Variables
- حالت کنترل‌شده و کنترل‌نشده
- پرش سریع ماه/سال، حداقل و حداکثر تاریخ، غیرفعال‌کردن روزهای دلخواه
- متن‌ها و ارقام فارسی/انگلیسی (`fa` / `en`)
- ناوبری با کیبورد و مارک‌آپ سازگار با screen reader
- نوشته‌شده با TypeScript و خروجی ESM + CJS + type definitions
- بدون دردسر timezone: تاریخ‌های `YYYY-MM-DD` به‌صورت تاریخ محلی پارس می‌شوند

> English: [README.md](./README.md)

## نصب

```bash
npm install nipersian-datepicker
```

وابستگی‌های peer:

```bash
npm install react react-dom iconsax-reactjs
```

حداقل نسخه React، ۱۸ است. `iconsax-reactjs` برای آیکون‌ها استفاده می‌شود و داخل باندل قرار نمی‌گیرد.

## استایل

یک بار فایل CSS را import کنید:

```ts
import "nipersian-datepicker/styles.css";
```

### Next.js (App Router)

فایل CSS را در `app/layout.tsx` یا هر فایل global CSS دیگری import کنید:

```tsx
// app/layout.tsx
import "nipersian-datepicker/styles.css";
```

پکیج دایرکتیو `"use client"` را همراه دارد، اما کامپوننت باید داخل یک مرز کلاینت رندر شود. ساده‌ترین راه ساخت یک wrapper کلاینتی است:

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

## شروع سریع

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

## مقدار (value) و خروجی

| پراپ | نوع | توضیح |
| --- | --- | --- |
| `value` | `string \| Date \| null` | مقدار کنترل‌شده؛ رشته باید `YYYY-MM-DD` میلادی باشد. |
| `defaultValue` | `string \| Date \| null` | مقدار اولیه در حالت کنترل‌نشده. |
| `onChange` | `(value, date) => void` | هنگام انتخاب، پاک‌کردن و «امروز» صدا زده می‌شود. |

- مقدار همیشه **میلادی** است؛ مثلاً `2024-03-20` معادل ۱۴۰۳/۰۱/۰۱ است.
- `Date` برگشتی در **نیمه‌شب محلی** است.
- رشته‌های `YYYY-MM-DD` دستی پارس می‌شوند تا باگ یک‌روزه‌ی UTC پیش نیاید.
- با `outputFormat="jalali"` خروجی `YYYY/MM/DD` با ارقام لاتین است، مثل `1403/01/01`.
- با `format` می‌توانید متن نمایش‌داده‌شده روی trigger را کامل سفارشی کنید.

## نمونه‌ها

### تقویم اینلاین

```tsx
<PersianDatePicker inline value={date} onChange={setDate} />
```

### حداقل/حداکثر و روزهای غیرفعال

```tsx
<PersianDatePicker
  value={date}
  onChange={setDate}
  minDate={new Date()}
  maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
  disabledDates={(day) => day.getDay() === 5} // جمعه‌ها
/>
```

آرایه‌ای از تاریخ‌ها هم پذیرفته می‌شود:

```tsx
<PersianDatePicker disabledDates={["2024-03-25", "2024-03-26"]} ... />
```

### انگلیسی / میلادی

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

### حالت تقویم کنترل‌شده

```tsx
const [mode, setMode] = useState<"persian" | "gregorian">("persian");

<PersianDatePicker mode={mode} onModeChange={setMode} value={date} onChange={setDate} />;
```

### متن‌های دلخواه

```tsx
<PersianDatePicker
  labels={{ placeholder: "یک روز انتخاب کنید", today: "اکنون", clear: "بازنشانی" }}
  value={date}
  onChange={setDate}
/>
```

### فرم‌های HTML

```tsx
<form>
  <PersianDatePicker name="delivery" defaultValue="2024-03-20" />
  <button type="submit">ارسال</button>
</form>
```

یک input مخفی با مقدار انتخاب‌شده (بر اساس `outputFormat`) همراه فرم ارسال می‌شود.

## پراپ‌ها

| پراپ | نوع | پیش‌فرض | توضیح |
| --- | --- | --- | --- |
| `value` | `string \| Date \| null` | – | مقدار کنترل‌شده. |
| `defaultValue` | `string \| Date \| null` | – | مقدار اولیه کنترل‌نشده. |
| `onChange` | `(value, date) => void` | – | کال‌بک انتخاب. |
| `mode` | `"persian" \| "gregorian"` | – | حالت تقویم کنترل‌شده. |
| `defaultMode` | `"persian" \| "gregorian"` | `"persian"` | حالت اولیه. |
| `onModeChange` | `(mode) => void` | – | تغییر تقویم. |
| `allowModeSwitch` | `boolean` | `true` | نمایش سوییچ تقویم. |
| `label` | `string` | – | برچسب بالای فیلد. |
| `placeholder` | `string` | متن زبان | متن جای‌خالی. |
| `error` | `string` | – | پیام خطا و استایل خطا. |
| `disabled` | `boolean` | `false` | غیرفعال‌کردن فیلد. |
| `readOnly` | `boolean` | `false` | جلوگیری از تغییر مقدار. |
| `required` | `boolean` | `false` | علامت‌گذاری الزامی. |
| `minDate` | `Date \| string` | – | کمترین تاریخ قابل انتخاب. |
| `maxDate` | `Date \| string` | – | بیشترین تاریخ قابل انتخاب. |
| `disabledDates` | `(Date \| string)[] \| (date) => boolean` | – | روزهای غیرفعال. |
| `inline` | `boolean` | `false` | نمایش تقویم بدون trigger. |
| `className` | `string` | – | کلاس عنصر بیرونی. |
| `style` | `CSSProperties` | – | استایل inline عنصر بیرونی. |
| `id` | `string` | خودکار | `id` دکمه trigger. |
| `name` | `string` | – | input مخفی برای فرم. |
| `locale` | `"fa" \| "en"` | `"fa"` | زبان و ارقام. |
| `labels` | `Partial<DatePickerLabels>` | – | بازنویسی متن‌ها. |
| `weekStartsOn` | `0..6` | `6` / `0` | اولین روز هفته (شنبه/یکشنبه). |
| `outputFormat` | `"iso" \| "jalali"` | `"iso"` | فرمت مقدار خروجی. |
| `format` | `(date, mode) => string` | – | فرمت‌دهی نمایش trigger. |
| `showAlternate` | `boolean` | `true` | نمایش معادل تقویم دیگر. |
| `showTodayButton` | `boolean` | `true` | دکمه «امروز». |
| `showClearButton` | `boolean` | `true` | دکمه پاک‌کردن. |
| `closeOnSelect` | `boolean` | `true` | بستن بعد از انتخاب روز. |
| `open` | `boolean` | – | وضعیت کنترل‌شده پاپ‌اور. |
| `defaultOpen` | `boolean` | `false` | وضعیت اولیه پاپ‌اور. |
| `onOpenChange` | `(open) => void` | – | تغییر وضعیت پاپ‌اور. |
| `onMonthChange` | `(viewDate, mode) => void` | – | تغییر ماه نمایش‌داده‌شده. |
| `portal` | `boolean` | `true` | رندر پاپ‌اور در portal. |
| `placement` | `"bottom-start" \| "bottom-end" \| "top-start" \| "top-end"` | `"bottom-start"` | جای‌گذاری (با flip خودکار). |
| `zIndex` | `number` | `50` | z-index پاپ‌اور. |
| `dir` | `"rtl" \| "ltr" \| "auto"` | بر اساس حالت | جهت متن. |
| `aria-label` | `string` | – | نام دسترس‌پذیر trigger. |
| `aria-labelledby` | `string` | – | id برچسب بیرونی. |
| `aria-describedby` | `string` | – | id متن راهنمای بیرونی. |

### متن‌ها (labels)

تمام متن‌ها با پراپ `labels` قابل تغییرند:

`persianTab`، `gregorianTab`، `previousMonth`، `nextMonth`، `selectMonth`، `selectYear`، `backToCalendar`، `today`، `clear`، `clearDate`، `placeholder`، `calendarDialog`، `gregorianEquivalent`، `persianEquivalent`.

### خروجی‌ها

```ts
import {
  PersianDatePicker,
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

## تم‌دهی

متغیرهای CSS روی کلاس `.ndp` تعریف شده‌اند:

| متغیر | پیش‌فرض |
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
.ndp {
  --ndp-color-primary: #7c3aed;
  --ndp-color-primary-soft: rgba(124, 58, 237, 0.12);
  --ndp-radius: 16px;
}
```

چون پاپ‌اور به‌صورت پیش‌فرض در portal رندر می‌شود، متغیرهایی که روی یک wrapper تعریف کنید به پنل نمی‌رسند. متغیرها را سراسری روی `.ndp` تعریف کنید یا از `portal={false}` استفاده کنید.

## RTL، ارقام و شروع هفته

- تقویم شمسی راست‌به‌چپ و تقویم میلادی چپ‌به‌راست است؛ با `dir` می‌توانید تغییر دهید.
- ارقام از `locale` پیروی می‌کنند: فارسی برای `locale="fa"` در تقویم شمسی و لاتین در بقیه موارد.
- شروع هفته به‌صورت پیش‌فرض شنبه (`6`) برای شمسی و یکشنبه (`0`) برای میلادی است.
- آخر هفته در شمسی جمعه و در میلادی یکشنبه است.

## دسترس‌پذیری

- trigger یک `<button>` واقعی با `aria-haspopup`، `aria-expanded` و `aria-controls` است.
- پاپ‌اور یک `dialog` برچسب‌دار است و هر روز `aria-label` کامل تاریخ دارد.
- با باز شدن تقویم فوکوس وارد گرید می‌شود و با `Escape` به trigger برمی‌گردد.
- کیبورد:
  - `←` / `→` — روز قبل / بعد (جهت‌آگاه)
  - `↑` / `↓` — هفته قبل / بعد
  - `Home` / `End` — اول / آخر هفته
  - `PageUp` / `PageDown` — ماه قبل / بعد
  - `Enter` / `Space` — انتخاب روز فوکوس‌شده
  - `Escape` — بستن و بازگشت فوکوس
- `prefers-reduced-motion` رعایت می‌شود.

## توسعه

```bash
npm install
npm run dev      # tsup watch
npm run demo     # محیط آزمایشی Vite
npm test         # Vitest + Testing Library
npm run build    # dist (ESM + CJS + d.ts + styles.css)
npm run pack:check
```

## مجوز

MIT
