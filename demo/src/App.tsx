import { useState } from "react";
import type { ReactNode } from "react";
import { PersianDatePicker } from "../../src";
import type { CalendarMode } from "../../src";

const NPM_URL = "https://www.npmjs.com/package/nipersian-datepicker";
const GITHUB_URL = "https://github.com/nimayazdi93/NiPersian-DatePicker";
const ISSUES_URL = `${GITHUB_URL}/issues`;
const README_URL = `${GITHUB_URL}#readme`;

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden fill="currentColor">
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.55v-2.1c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.73-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.3 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.48 3.16-1.18 3.16-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12v3.14c0 .3.21.66.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

function CodeBlock({ code, label = "tsx" }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard can be unavailable in insecure contexts */
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-bar">
        <span>{label}</span>
        <button type="button" onClick={copy}>
          {copied ? "کپی شد ✓" : "کپی"}
        </button>
      </div>
      <pre dir="ltr">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Section({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="docs-section" id={id}>
      <span className="section-eyebrow">{eyebrow}</span>
      <h2 className="section-title">{title}</h2>
      {description && <p className="section-desc">{description}</p>}
      {children}
    </section>
  );
}

function ExampleCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="example-card">
      <header>
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </header>
      {children}
    </article>
  );
}

function Output({ children }: { children: ReactNode }) {
  return <div className="example-output">{children}</div>;
}

function LinkCard({
  title,
  description,
  href,
  icon,
}: {
  title: string;
  description: string;
  href: string;
  icon?: ReactNode;
}) {
  return (
    <a className="link-card" href={href} target="_blank" rel="noreferrer">
      <span className="link-card-icon">{icon}</span>
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <ArrowIcon />
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Snippets                                                            */
/* ------------------------------------------------------------------ */

const INSTALL_CODE = "npm install nipersian-datepicker";
const PEERS_CODE = "npm install react react-dom iconsax-reactjs";
const STYLE_CODE = 'import "nipersian-datepicker/styles.css";';

const QUICK_START = `import { useState } from "react";
import { PersianDatePicker } from "nipersian-datepicker";
import "nipersian-datepicker/styles.css";

export function BirthdayField() {
  const [date, setDate] = useState<string | null>("1993-10-27");

  return (
    <PersianDatePicker
      label="تاریخ تولد"
      value={date}
      onChange={(iso) => setDate(iso)}
    />
  );
}`;

const CONTROLLED_CODE = `<PersianDatePicker
  label="تاریخ تولد"
  value={birthday}
  onChange={setBirthday}
  error={birthday ? undefined : "تاریخ را انتخاب کنید"}
  required
/>`;

const INLINE_CODE = `<PersianDatePicker
  inline
  value={date}
  onChange={setDate}
/>`;

const RANGE_CODE = `<PersianDatePicker
  value={date}
  onChange={setDate}
  minDate={new Date()}
  maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
  disabledDates={(day) => day.getDay() === 5} // جمعه‌ها
/>`;

const GREGORIAN_CODE = `<PersianDatePicker
  locale="en"
  defaultMode="gregorian"
  weekStartsOn={0}
  allowModeSwitch={false}
  label="Start date"
  value={date}
  onChange={setDate}
/>`;

const MODE_CODE = `const [mode, setMode] = useState<CalendarMode>("persian");

<PersianDatePicker
  mode={mode}
  onModeChange={setMode}
  value={date}
  onChange={setDate}
/>`;

const THEME_CODE = `.ndp {
  --ndp-color-primary: #7c3aed;
  --ndp-color-primary-soft: rgba(124, 58, 237, 0.12);
  --ndp-color-link: #db2777;
  --ndp-radius: 16px;
  --ndp-day-size: 38px;
}`;

const FORMAT_CODE = `import { toJalali } from "nipersian-datepicker";

<PersianDatePicker
  format={(date) => {
    const { jy, jm, jd } = toJalali(date);
    return \`\${jd}/\${jm}/\${jy}\`;
  }}
/>`;

const FORM_CODE = `<form>
  <PersianDatePicker
    name="delivery"
    defaultValue="2024-03-20"
  />
  <button type="submit">ارسال</button>
</form>`;

/* ------------------------------------------------------------------ */
/* API data                                                            */
/* ------------------------------------------------------------------ */

interface ApiRow {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

const API_GROUPS: Array<{ title: string; rows: ApiRow[] }> = [
  {
    title: "مقدار",
    rows: [
      { name: "value", type: "string | Date | null", description: "مقدار کنترل‌شده. رشته به‌صورت YYYY-MM-DD میلادی." },
      { name: "defaultValue", type: "string | Date | null", description: "مقدار اولیه در حالت کنترل‌نشده." },
      { name: "onChange", type: "(value, date) => void", description: "هنگام انتخاب، پاک‌کردن یا «امروز» صدا زده می‌شود." },
      { name: "name", type: "string", description: "یک input مخفی برای ارسال همراه فرم رندر می‌کند." },
    ],
  },
  {
    title: "گاه‌شمار",
    rows: [
      { name: "mode", type: '"persian" | "gregorian"', description: "حالت کنترل‌شدهٔ گاه‌شمار." },
      { name: "defaultMode", type: '"persian" | "gregorian"', defaultValue: '"persian"', description: "حالت اولیهٔ گاه‌شمار." },
      { name: "onModeChange", type: "(mode) => void", description: "هنگام جابه‌جایی بین فارسی و میلادی." },
      { name: "allowModeSwitch", type: "boolean", defaultValue: "true", description: "نمایش کلید تغییر گاه‌شمار." },
      { name: "minDate", type: "Date | string", description: "کمترین تاریخ قابل انتخاب." },
      { name: "maxDate", type: "Date | string", description: "بیشترین تاریخ قابل انتخاب." },
      { name: "disabledDates", type: "(Date | string)[] | (date) => boolean", description: "روزهای غیرفعال؛ آرایه یا تابع." },
      { name: "weekStartsOn", type: "0 | 1 | ... | 6", defaultValue: "6 / 0", description: "اولین روز هفته؛ شنبه برای گاه‌شمار فارسی و یکشنبه برای میلادی." },
      { name: "locale", type: '"fa" | "en"', defaultValue: '"fa"', description: "زبان رابط و سبک ارقام." },
      { name: "labels", type: "Partial<DatePickerLabels>", description: "بازنویسی تمام متن‌های داخلی." },
      { name: "outputFormat", type: '"iso" | "jalali"', defaultValue: '"iso"', description: "قالب مقدار خروجی onChange." },
      { name: "format", type: "(date, mode) => string", description: "قالب‌بندی سفارشی متن روی دکمهٔ فیلد." },
    ],
  },
  {
    title: "ظاهر و تعامل",
    rows: [
      { name: "label", type: "string", description: "برچسب بالای فیلد." },
      { name: "placeholder", type: "string", description: "متن جای‌خالی؛ پیش‌فرض بر اساس زبان." },
      { name: "error", type: "string", description: "پیام خطا و اعمال ظاهر خطا." },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "غیرفعال‌کردن فیلد." },
      { name: "readOnly", type: "boolean", defaultValue: "false", description: "جلوگیری از تغییر مقدار." },
      { name: "required", type: "boolean", defaultValue: "false", description: "علامت‌گذاری فیلد الزامی." },
      { name: "inline", type: "boolean", defaultValue: "false", description: "نمایش گاه‌شمار بدون دکمهٔ فیلد و popover." },
      { name: "className", type: "string", description: "کلاس عنصر بیرونی." },
      { name: "style", type: "CSSProperties", description: "style به‌صورت inline روی عنصر بیرونی." },
      { name: "id", type: "string", description: "id دکمهٔ فیلد؛ در صورت نبود خودکار ساخته می‌شود." },
      { name: "showAlternate", type: "boolean", defaultValue: "true", description: "نمایش معادل تاریخ در گاه‌شمار دیگر." },
      { name: "showTodayButton", type: "boolean", defaultValue: "true", description: "نمایش میان‌بر «امروز»." },
      { name: "showClearButton", type: "boolean", defaultValue: "true", description: "نمایش دکمه پاک‌کردن." },
    ],
  },
  {
    title: "Popover",
    rows: [
      { name: "open", type: "boolean", description: "وضعیت کنترل‌شدهٔ popover." },
      { name: "defaultOpen", type: "boolean", defaultValue: "false", description: "وضعیت اولیهٔ popover." },
      { name: "onOpenChange", type: "(open) => void", description: "تغییر وضعیت باز/بسته." },
      { name: "onMonthChange", type: "(viewDate, mode) => void", description: "تغییر ماه نمایش‌داده‌شده." },
      { name: "closeOnSelect", type: "boolean", defaultValue: "true", description: "بستن popover بعد از انتخاب روز." },
      { name: "portal", type: "boolean", defaultValue: "true", description: "رندر popover در portal برای جلوگیری از بریدگی." },
      { name: "placement", type: '"bottom-start" | "bottom-end" | "top-start" | "top-end"', defaultValue: '"bottom-start"', description: "جای‌گذاری ترجیحی؛ در صورت کمبود فضا flip می‌شود." },
      { name: "zIndex", type: "number", defaultValue: "50", description: "z-index popover." },
      { name: "dir", type: '"rtl" | "ltr" | "auto"', description: "جهت متن؛ پیش‌فرض بر اساس گاه‌شمار." },
    ],
  },
  {
    title: "دسترس‌پذیری",
    rows: [
      { name: "aria-label", type: "string", description: "نام دسترس‌پذیر دکمهٔ فیلد." },
      { name: "aria-labelledby", type: "string", description: "id برچسب بیرونی." },
      { name: "aria-describedby", type: "string", description: "id متن راهنمای بیرونی." },
    ],
  },
];

const THEME_VARIABLES = [
  ["--ndp-color-primary", "#0fb27b"],
  ["--ndp-color-primary-strong", "#0a6b4d"],
  ["--ndp-color-primary-soft", "rgba(15, 178, 123, 0.1)"],
  ["--ndp-color-text", "#2f2f33"],
  ["--ndp-color-muted", "#6f6f77"],
  ["--ndp-color-danger", "#dc2626"],
  ["--ndp-color-border", "#dfe2e8"],
  ["--ndp-radius", "12px"],
  ["--ndp-shadow", "0 12px 32px rgba(15, 23, 42, 0.14)"],
  ["--ndp-day-size", "36px"],
  ["--ndp-panel-width", "320px"],
];

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [heroValue, setHeroValue] = useState<string | null>("2024-03-20");
  const [birthday, setBirthday] = useState<string | null>("1993-10-27");
  const [inline, setInline] = useState<string | null>(null);
  const [mode, setMode] = useState<CalendarMode>("persian");
  const [bounded, setBounded] = useState<string | null>(null);
  const [english, setEnglish] = useState<string | null>("2024-03-20");
  const [formValue, setFormValue] = useState<string | null>(null);

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;

  return (
    <div className="docs-page" id="top">
      <a className="skip-link" href="#main-content">
        پرش به محتوای اصلی
      </a>
      <header className="docs-header">
        <div className="docs-container docs-header-inner">
          <a className="docs-brand" href="#top">
            <span className="docs-brand-mark" aria-hidden>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
                <path d="M3.5 9.5h17M8 3v4M16 3v4" />
              </svg>
            </span>
            <span>
              nipersian-datepicker
              <small>v0.1.2</small>
            </span>
          </a>

          <nav className="docs-header-nav" aria-label="ناوبری اصلی">
            <a href="#install">نصب</a>
            <a href="#examples">مثال‌ها</a>
            <a href="#api">API</a>
            <a href="#theming">تم‌دهی</a>
            <a href="#accessibility">دسترس‌پذیری</a>
          </nav>

          <div className="docs-header-actions">
            <a className="btn btn--ghost" href={GITHUB_URL} target="_blank" rel="noreferrer">
              <GitHubIcon />
              GitHub
            </a>
            <a className="btn btn--primary" href={NPM_URL} target="_blank" rel="noreferrer">
              npm
              <ArrowIcon />
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="docs-hero">
          <div className="docs-container">
            <div className="hero-grid">
              <div>
                <span className="hero-eyebrow">React · TypeScript · RTL-first</span>
                <h1 className="hero-title">
                  انتخاب‌گر تاریخ <span>فارسی و میلادی</span> برای React
                </h1>
                <p className="hero-lead">
                  یک کامپوننت سبک، دسترس‌پذیر و بدون وابستگی به Tailwind. تاریخ‌ها را بدون
                  دردسر منطقه زمانی مدیریت کنید، بین گاه‌شمار فارسی و میلادی جابه‌جا شوید و
                  ظاهر را فقط با CSS Variables بسازید.
                </p>

                <div className="hero-actions">
                  <a className="btn btn--primary" href="#install">
                    شروع کنید
                  </a>
                  <a className="btn btn--ghost" href={GITHUB_URL} target="_blank" rel="noreferrer">
                    <GitHubIcon />
                    مشاهده در GitHub
                  </a>
                  <a className="btn btn--ghost" href={NPM_URL} target="_blank" rel="noreferrer">
                    npm
                    <ArrowIcon />
                  </a>
                </div>

                <div className="hero-install" dir="ltr">
                  <span aria-hidden>$</span>
                  <code>npm i nipersian-datepicker</code>
                </div>

                <ul className="hero-points">
                  <li>ESM + CJS</li>
                  <li>TypeScript</li>
                  <li>SSR-safe</li>
                  <li>MIT</li>
                </ul>
              </div>

              <div className="hero-card">
                <div className="hero-card-head">
                  <span>دموی زنده</span>
                  <span className="hero-card-badge">بدون پیکربندی</span>
                </div>
                <PersianDatePicker
                  label="تاریخ"
                  value={heroValue}
                  onChange={(value) => setHeroValue(value)}
                />
                <Output>
                  onChange → <strong>{heroValue ?? "null"}</strong>
                </Output>
                <p className="hero-card-note">
                  همه‌چیز کنترل‌شده است؛ همین حالا یک روز را انتخاب کنید.
                </p>
              </div>
            </div>

            <h2 className="ndp-sr-only">ویژگی‌ها</h2>
            <div className="feature-grid">
              <div className="feature">
                <h3>دو گاه‌شمار، یک کامپوننت</h3>
                <p>فارسی و میلادی با کلید جابه‌جایی یکپارچه و شروع هفتهٔ قابل تنظیم.</p>
              </div>
              <div className="feature">
                <h3>بدون وابستگی به CSS</h3>
                <p>ظاهر مستقل و تم‌دهی کامل با متغیرهای --ndp-*.</p>
              </div>
              <div className="feature">
                <h3>دسترس‌پذیر</h3>
                <p>ناوبری کامل کیبورد، ARIA، Escape و مدیریت تمرکز.</p>
              </div>
              <div className="feature">
                <h3>SSR و منطقه زمانی</h3>
                <p>بدون خطای hydration و بدون جابه‌جایی یک‌روزه تاریخ.</p>
              </div>
              <div className="feature">
                <h3>Popover در Portal</h3>
                <p>بدون بریدگی در محفظه‌های دارای overflow و پیمایش داخلی.</p>
              </div>
              <div className="feature">
                <h3>خروجی منعطف</h3>
                <p>ISO میلادی یا YYYY/MM/DD جلالی؛ با formatter سفارشی.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="docs-container docs-main">
          <div className="docs-shell">
            <aside className="docs-sidebar">
              <p className="docs-sidebar-title">راهنما</p>
              <nav aria-label="فهرست مستندات">
                <a href="#install">نصب و راه‌اندازی</a>
                <a href="#quick-start">شروع سریع</a>
                <a href="#examples">مثال‌های کاربردی</a>
                <a href="#api">مرجع Props</a>
                <a href="#theming">تم‌دهی</a>
                <a href="#accessibility">دسترس‌پذیری</a>
                <a href="#links">لینک‌ها</a>
              </nav>
            </aside>

            <div>
              <Section
                id="install"
                eyebrow="شروع"
                title="نصب و راه‌اندازی"
                description="نیازمندی‌ها: React 18 یا جدیدتر. نمادها از iconsax-reactjs می‌آیند و در بستهٔ نهایی قرار نمی‌گیرند."
              >
                <div className="install-grid">
                  <div>
                    <h3 className="mini-title">۱. نصب پکیج</h3>
                    <CodeBlock code={INSTALL_CODE} label="bash" />
                  </div>
                  <div>
                    <h3 className="mini-title">۲. وابستگی‌های peer</h3>
                    <CodeBlock code={PEERS_CODE} label="bash" />
                  </div>
                  <div>
                    <h3 className="mini-title">۳. بارگذاری CSS</h3>
                    <CodeBlock code={STYLE_CODE} label="ts" />
                  </div>
                </div>

                <div className="note">
                  <strong>Next.js App Router:</strong> CSS را در <code>app/layout.tsx</code>{" "}
                  import کنید. پکیج دایرکتیو <code>"use client"</code> را دارد، اما کامپوننت را
                  داخل یک مرز کلاینتی رندر کنید.
                </div>
              </Section>

              <Section
                id="quick-start"
                eyebrow="۵ دقیقه"
                title="شروع سریع"
                description="یک فیلد تاریخ کنترل‌شده با تاریخ تولد پیش‌فرض. خروجی onChange به‌صورت ISO میلادی است."
              >
                <CodeBlock code={QUICK_START} />
              </Section>

              <Section
                id="examples"
                eyebrow="کاربرد"
                title="مثال‌های کاربردی"
                description="همهٔ نمونه‌های زیر زنده هستند و از همین صفحه اجرا می‌شوند."
              >
                <div className="examples-grid">
                  <ExampleCard
                    title="کنترل‌شده + الزامی"
                    description={`onChange → ${birthday ?? "null"}`}
                  >
                    <div className="example-body">
                      <PersianDatePicker
                        label="تاریخ تولد"
                        value={birthday}
                        onChange={setBirthday}
                        error={birthday ? undefined : "تاریخ را انتخاب کنید"}
                        required
                      />
                    </div>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={CONTROLLED_CODE} />
                    </details>
                  </ExampleCard>

                  <ExampleCard title="حالت inline" description={`onChange → ${inline ?? "null"}`}>
                    <div className="example-body example-body--inline">
                      <PersianDatePicker inline value={inline} onChange={setInline} />
                    </div>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={INLINE_CODE} />
                    </details>
                  </ExampleCard>

                  <ExampleCard
                    title="بازه و روزهای غیرفعال"
                    description="۳۰ روز آینده؛ جمعه‌ها غیرفعال"
                  >
                    <div className="example-body">
                      <PersianDatePicker
                        label="تاریخ جلسه"
                        defaultValue={todayIso}
                        minDate={todayIso}
                        maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
                        disabledDates={(date) => date.getDay() === 5}
                        onChange={setBounded}
                      />
                    </div>
                    <Output>انتخاب فعلی → {bounded ?? "null"}</Output>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={RANGE_CODE} />
                    </details>
                  </ExampleCard>

                  <ExampleCard title="میلادی / انگلیسی" description="شروع هفته: یکشنبه">
                    <div className="example-body">
                      <PersianDatePicker
                        locale="en"
                        defaultMode="gregorian"
                        allowModeSwitch={false}
                        weekStartsOn={0}
                        label="Start date"
                        value={english}
                        onChange={setEnglish}
                      />
                    </div>
                    <Output>onChange → {english ?? "null"}</Output>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={GREGORIAN_CODE} />
                    </details>
                  </ExampleCard>

                  <ExampleCard title="گاه‌شمار کنترل‌شده" description={`mode → ${mode}`}>
                    <div className="example-body">
                      <PersianDatePicker
                        label="تاریخ"
                        mode={mode}
                        onModeChange={setMode}
                        value={bounded}
                        onChange={setBounded}
                      />
                    </div>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={MODE_CODE} />
                    </details>
                  </ExampleCard>

                  <ExampleCard title="گاه‌شمار فقط فارسی" description="mode → persian">
                    <div className="example-body">
                      <PersianDatePicker
                        label="تاریخ تولد"
                        mode="persian"
                        defaultValue="1993-10-27"
                        allowModeSwitch={false}
                        onChange={setBounded}
                      />
                    </div>
                    <Output>onChange → {bounded ?? "null"}</Output>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={`<PersianDatePicker
  label="تاریخ تولد"
  mode="persian"
  defaultValue="1993-10-27"
  allowModeSwitch={false}
/>`} />
                    </details>
                  </ExampleCard>

                  <ExampleCard title="گاه‌شمار فقط میلادی" description="mode → gregorian">
                    <div className="example-body">
                      <PersianDatePicker
                        label="Date"
                        mode="gregorian"
                        defaultValue="2024-03-20"
                        allowModeSwitch={false}
                        onChange={setBounded}
                      />
                    </div>
                    <Output>onChange → {bounded ?? "null"}</Output>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={`<PersianDatePicker
  label="Date"
  mode="gregorian"
  defaultValue="2024-03-20"
  allowModeSwitch={false}
/>`} />
                    </details>
                  </ExampleCard>

                  <ExampleCard title="گاه‌شمار دو حالت (فارسی/میلادی)" description="allowModeSwitch={true}">
                    <div className="example-body">
                      <PersianDatePicker
                        label="تاریخ"
                        defaultMode="persian"
                        allowModeSwitch={true}
                        onModeChange={setMode}
                        value={bounded}
                        onChange={setBounded}
                      />
                    </div>
                    <Output>onChange → {bounded ?? "null"}</Output>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={`<PersianDatePicker
  label="Date"
  defaultMode="persian"
  allowModeSwitch={true}
  onModeChange={setMode}
  value={date}
  onChange={setDate}
/>`} />
                    </details>
                  </ExampleCard>

                  <ExampleCard title="داخل فرم HTML" description={`مقدار ارسال‌شده: ${formValue ?? "-"}`}>
                    <form
                      className="example-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        setFormValue(String(data.get("delivery") ?? ""));
                      }}
                    >
                      <PersianDatePicker
                        name="delivery"
                        label="تاریخ تحویل"
                        defaultValue="2024-03-20"
                      />
                      <button className="btn btn--primary" type="submit">
                        ارسال
                      </button>
                    </form>
                    <details className="example-code">
                      <summary>کد این مثال</summary>
                      <CodeBlock code={FORM_CODE} />
                    </details>
                  </ExampleCard>
                </div>
              </Section>

              <Section
                id="api"
                eyebrow="مرجع"
                title="Props"
                description="تمام props عمومی کامپوننت. مقادیر تاریخ ورودی می‌توانند Date یا رشته YYYY-MM-DD باشند."
              >
                {API_GROUPS.map((group) => (
                  <div className="api-group" key={group.title}>
                    <h3 className="api-group-title">{group.title}</h3>
                    <div className="table-wrap">
                      <table className="api-table">
                        <thead>
                          <tr>
                            <th>prop</th>
                            <th>نوع</th>
                            <th>پیش‌فرض</th>
                            <th>توضیح</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.rows.map((row) => (
                            <tr key={row.name}>
                              <td>
                                <code>{row.name}</code>
                              </td>
                              <td className="type">{row.type}</td>
                              <td className="type">{row.defaultValue ?? "—"}</td>
                              <td>{row.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </Section>

              <Section
                id="theming"
                eyebrow="ظاهر"
                title="تم‌دهی با CSS Variables"
                description="بدون Tailwind و بدون override های شکننده. متغیرها را روی .ndp تعریف کنید."
              >
                <div className="split">
                  <div>
                    <CodeBlock code={THEME_CODE} label="css" />
                    <div className="note">
                      popover به‌صورت پیش‌فرض در portal رندر می‌شود؛ بنابراین متغیرها را
                      سراسری روی <code>.ndp</code> تعریف کنید یا از <code>portal={"{false}"}</code>{" "}
                      استفاده کنید.
                    </div>
                  </div>
                  <div className="theme-preview">
                    <div className="docs-theme">
                      <PersianDatePicker
                        inline
                        defaultValue="2024-03-20"
                        onChange={() => undefined}
                      />
                    </div>
                  </div>
                </div>

                <div className="table-wrap theme-table-wrap">
                  <table className="api-table">
                    <thead>
                      <tr>
                        <th>متغیر</th>
                        <th>مقدار پیش‌فرض</th>
                      </tr>
                    </thead>
                    <tbody>
                      {THEME_VARIABLES.map(([name, value]) => (
                        <tr key={name}>
                          <td>
                            <code>{name}</code>
                          </td>
                          <td className="type">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="split split--tight">
                  <div>
                    <h3 className="mini-title">قالب نمایش سفارشی</h3>
                    <CodeBlock code={FORMAT_CODE} />
                  </div>
                  <div>
                    <h3 className="mini-title">استفاده در فرم</h3>
                    <CodeBlock code={FORM_CODE} />
                  </div>
                </div>
              </Section>

              <Section
                id="accessibility"
                eyebrow="A11y"
                title="دسترس‌پذیری"
                description="کامپوننت با کیبورد کامل کار می‌کند و برای صفحه‌خوان‌ها برچسب‌گذاری شده است."
              >
                <div className="a11y-grid">
                  <div className="a11y-card">
                    <h3>کیبورد</h3>
                    <ul>
                      <li>
                        <kbd>←</kbd> / <kbd>→</kbd> روز قبل و بعد (بر اساس جهت صفحه)
                      </li>
                      <li>
                        <kbd>↑</kbd> / <kbd>↓</kbd> هفته قبل و بعد
                      </li>
                      <li>
                        <kbd>Home</kbd> / <kbd>End</kbd> اول و آخر هفته
                      </li>
                      <li>
                        <kbd>PageUp</kbd> / <kbd>PageDown</kbd> ماه قبل و بعد
                      </li>
                      <li>
                        <kbd>Enter</kbd> / <kbd>Space</kbd> انتخاب روز
                      </li>
                      <li>
                        <kbd>Esc</kbd> بستن و بازگشت تمرکز
                      </li>
                    </ul>
                  </div>
                  <div className="a11y-card">
                    <h3>ARIA</h3>
                    <ul>
                      <li>دکمهٔ فیلد یک دکمهٔ واقعی با aria-haspopup و aria-expanded</li>
                      <li>popover یک dialog برچسب‌دار</li>
                      <li>هر روز aria-label کامل تاریخ دارد</li>
                      <li>روز انتخاب‌شده aria-pressed و امروز aria-current</li>
                      <li>احترام به prefers-reduced-motion</li>
                    </ul>
                  </div>
                </div>
              </Section>

              <Section
                id="links"
                eyebrow="ادامه"
                title="لینک‌ها"
                description="مستندات کامل، سورس و انتشار پکیج."
              >
                <div className="links-grid">
                  <LinkCard
                    title="npm"
                    description="نصب و نسخه‌های منتشرشده"
                    href={NPM_URL}
                    icon={<span className="link-npm">npm</span>}
                  />
                  <LinkCard
                    title="GitHub"
                    description="سورس، README و دمو"
                    href={GITHUB_URL}
                    icon={<GitHubIcon />}
                  />
                  <LinkCard
                    title="Issues"
                    description="گزارش باگ و پیشنهاد"
                    href={ISSUES_URL}
                    icon={<span className="link-emoji">🐞</span>}
                  />
                  <LinkCard
                    title="README"
                    description="راهنمای فارسی و انگلیسی"
                    href={README_URL}
                    icon={<span className="link-emoji">📖</span>}
                  />
                </div>
              </Section>
            </div>
          </div>
        </div>
      </main>

      <footer className="docs-footer">
        <div className="docs-container docs-footer-inner">
          <span>
            ساخته‌شده با React و Vazirmatn · منتشرشده تحت مجوز MIT
          </span>
          <div className="docs-footer-links">
            <a href={NPM_URL} target="_blank" rel="noreferrer">
              npm
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={ISSUES_URL} target="_blank" rel="noreferrer">
              Issues
            </a>
            <a href="#top">بازگشت به بالا ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
