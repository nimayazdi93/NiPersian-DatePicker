import { useState } from "react";
import type { ReactNode } from "react";
import { PersianDatePicker } from "../../src";
import type { CalendarMode } from "../../src";

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="demo-card">
      <header>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </header>
      <div className="demo-card-body">{children}</div>
    </section>
  );
}

export default function App() {
  const [birthday, setBirthday] = useState<string | null>("1993-10-27");
  const [inline, setInline] = useState<string | null>(null);
  const [mode, setMode] = useState<CalendarMode>("persian");
  const [bounded, setBounded] = useState<string | null>(null);
  const [english, setEnglish] = useState<string | null>("2024-03-20");
  const [formValue, setFormValue] = useState<string | null>(null);

  return (
    <main className="demo-page">
      <header className="demo-header">
        <h1>nipersian-datepicker</h1>
        <p>React date picker with Persian (Jalali) and Gregorian calendars.</p>
      </header>

      <div className="demo-grid">
        <Card
          title="کنترل‌شده"
          description={`onChange → ${birthday ?? "null"}`}
        >
          <PersianDatePicker
            label="تاریخ تولد"
            value={birthday}
            onChange={(value) => setBirthday(value)}
            error={birthday ? undefined : "تاریخ را انتخاب کنید"}
            required
          />
        </Card>

        <Card title="حالت اینلاین" description={`onChange → ${inline ?? "null"}`}>
          <PersianDatePicker inline value={inline} onChange={setInline} />
        </Card>

        <Card
          title="تغییر تقویم کنترل‌شده"
          description={`mode → ${mode}`}
        >
          <PersianDatePicker
            label="تاریخ"
            mode={mode}
            onModeChange={(next) => setMode(next)}
            value={bounded}
            onChange={setBounded}
          />
        </Card>

        <Card
          title="بازه و روزهای غیرفعال"
          description="فقط ۳۰ روز آینده؛ جمعه‌ها غیرفعال"
        >
          <PersianDatePicker
            label="تاریخ جلسه"
            defaultValue={new Date().toISOString().slice(0, 10)}
            minDate={new Date()}
            maxDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)}
            disabledDates={(date) => date.getDay() === 5}
            onChange={setBounded}
          />
        </Card>

        <Card
          title="English / Gregorian"
          description={`ISO output → ${english ?? "null"}`}
        >
          <PersianDatePicker
            locale="en"
            defaultMode="gregorian"
            allowModeSwitch={false}
            weekStartsOn={0}
            label="Start date"
            value={english}
            onChange={setEnglish}
            outputFormat="jalali"
          />
        </Card>

        <Card title="تم سفارشی" description="با CSS Variables">
          <div className="demo-theme">
            <PersianDatePicker
              inline
              defaultValue="2024-03-20"
              onChange={() => undefined}
            />
          </div>
        </Card>

        <Card
          title="داخل فرم"
          description={`مقدار ارسال‌شده: ${formValue ?? "-"}`}
        >
          <form
            className="demo-form"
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
              onChange={() => undefined}
            />
            <button type="submit">ارسال</button>
          </form>
        </Card>
      </div>
    </main>
  );
}
