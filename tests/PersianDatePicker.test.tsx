import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PersianDatePicker } from "../src/PersianDatePicker";

const VALUE = "2024-03-20"; // 1403-01-01

async function openPicker(triggerName = "۱۴۰۳/۰۱/۰۱") {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: triggerName }));
  return { user, dialog: await screen.findByRole("dialog") };
}

describe("PersianDatePicker field", () => {
  it("shows the formatted value and opens the calendar", async () => {
    render(<PersianDatePicker defaultValue={VALUE} />);
    expect(screen.getByText("۱۴۰۳/۰۱/۰۱")).toBeInTheDocument();

    const { dialog } = await openPicker();
    expect(within(dialog).getByText("فروردین ۱۴۰۳")).toBeInTheDocument();
    expect(
      [...dialog.querySelectorAll(".ndp-weekday")].map((node) => node.textContent),
    ).toEqual(["ش", "ی", "د", "س", "چ", "پ", "ج"]);
  });

  it("shows the placeholder when empty", () => {
    render(<PersianDatePicker />);
    expect(screen.getByText("انتخاب تاریخ...")).toBeInTheDocument();
  });

  it("selects a day and returns an ISO value", async () => {
    const onChange = vi.fn();
    render(<PersianDatePicker defaultValue={VALUE} onChange={onChange} />);
    const { user, dialog } = await openPicker();

    await user.click(within(dialog).getByRole("button", { name: "۱۵ فروردین ۱۴۰۳" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe("2024-04-03");
    expect(onChange.mock.calls[0][1]).toBeInstanceOf(Date);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("clears the value from the trigger", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<PersianDatePicker defaultValue={VALUE} onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "پاک کردن تاریخ" }));

    expect(onChange).toHaveBeenCalledWith(null, null);
  });

  it("keeps a controlled value unchanged but reports changes", async () => {
    const onChange = vi.fn();
    render(<PersianDatePicker value={VALUE} onChange={onChange} />);
    const { user, dialog } = await openPicker();

    await user.click(within(dialog).getByRole("button", { name: "۱۵ فروردین ۱۴۰۳" }));

    expect(onChange.mock.calls[0][0]).toBe("2024-04-03");
    expect(screen.getByText("۱۴۰۳/۰۱/۰۱")).toBeInTheDocument();
  });

  it("renders a hidden input for native forms", () => {
    const { container } = render(<PersianDatePicker name="birthday" defaultValue={VALUE} />);
    const input = container.querySelector<HTMLInputElement>('input[name="birthday"]');
    expect(input?.value).toBe("2024-03-20");
  });

  it("supports the jalali output format", async () => {
    const onChange = vi.fn();
    render(
      <PersianDatePicker defaultValue={VALUE} outputFormat="jalali" onChange={onChange} />,
    );
    const { user, dialog } = await openPicker();

    await user.click(within(dialog).getByRole("button", { name: "۱۵ فروردین ۱۴۰۳" }));

    expect(onChange.mock.calls[0][0]).toBe("1403/01/15");
  });
});

describe("PersianDatePicker options", () => {
  it("disables days before minDate", async () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} minDate="2024-03-25" />);

    expect(await screen.findByRole("button", { name: "۱ فروردین ۱۴۰۳" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "۶ فروردین ۱۴۰۳" })).not.toBeDisabled();
  });

  it("supports a disabledDates predicate", async () => {
    render(
      <PersianDatePicker
        defaultOpen
        defaultValue={VALUE}
        disabledDates={(date) => date.getDate() === 21}
      />,
    );

    expect(await screen.findByRole("button", { name: "۲ فروردین ۱۴۰۳" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "۳ فروردین ۱۴۰۳" })).not.toBeDisabled();
  });

  it("switches to the Gregorian calendar", async () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "میلادی" }));

    expect(screen.getByText("March 2024")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1 March 2024" })).toBeInTheDocument();
    expect(
      [...screen.getByRole("dialog").querySelectorAll(".ndp-weekday")].map(
        (node) => node.textContent,
      ),
    ).toEqual(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
  });

  it("hides the mode switcher when disabled", () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} allowModeSwitch={false} />);
    expect(screen.queryByRole("button", { name: "میلادی" })).not.toBeInTheDocument();
  });

  it("keeps the mode tabs in a fixed order when switching calendars", async () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} />);
    const user = userEvent.setup();

    const modesBefore = document.querySelector<HTMLElement>(".ndp-modes");
    expect(modesBefore).toHaveAttribute("dir", "rtl");
    expect(modesBefore?.children[0]).toHaveTextContent("فارسی");

    await user.click(screen.getByRole("button", { name: "میلادی" }));

    const modesAfter = document.querySelector<HTMLElement>(".ndp-modes");
    expect(modesAfter).toHaveAttribute("dir", "rtl");
    expect(modesAfter?.children[0]).toHaveTextContent("Persian");
    expect(modesAfter?.children[1]).toHaveTextContent("Gregorian");
  });

  it("localizes the footer to English in Gregorian mode", async () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} />);
    const user = userEvent.setup();

    expect(screen.getByRole("button", { name: "امروز" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "میلادی" }));

    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "امروز" })).not.toBeInTheDocument();
  });

  it("is localized to English", () => {
    render(<PersianDatePicker locale="en" />);
    expect(screen.getByText("Select a date...")).toBeInTheDocument();
  });

  it("accepts label overrides", () => {
    render(<PersianDatePicker placeholder="Pick a day" labels={{ today: "Now" }} />);
    expect(screen.getByText("Pick a day")).toBeInTheDocument();
  });

  it("renders inline without a trigger", async () => {
    const onChange = vi.fn();
    render(<PersianDatePicker inline defaultValue={VALUE} onChange={onChange} />);
    const user = userEvent.setup();

    expect(screen.getByRole("group", { name: "گاه‌شمار انتخاب تاریخ" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "۱۵ فروردین ۱۴۰۳" }));
    expect(onChange.mock.calls[0][0]).toBe("2024-04-03");
  });

  it("can render the popover without a portal", () => {
    render(<PersianDatePicker portal={false} defaultOpen defaultValue={VALUE} />);
    const dialog = screen.getByRole("dialog");
    expect(dialog.closest(".ndp-popover")).not.toBeNull();
  });

  it("navigates months", async () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "ماه بعد" }));

    expect(screen.getByText("اردیبهشت ۱۴۰۳")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "۱ اردیبهشت ۱۴۰۳" })).toBeInTheDocument();
  });

  it("jumps to a year through the quick-jump panel", async () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} />);
    const user = userEvent.setup();

    await user.click(screen.getByTitle("انتخاب ماه"));
    expect(screen.getByText("انتخاب سال:")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "۱۴۰۲" }));
    expect(screen.getByText("فروردین ۱۴۰۲")).toBeInTheDocument();
  });
});

describe("PersianDatePicker accessibility", () => {
  it("closes with Escape", async () => {
    render(<PersianDatePicker defaultOpen defaultValue={VALUE} />);

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("navigates with the keyboard and selects with Enter", async () => {
    const onChange = vi.fn();
    render(<PersianDatePicker defaultValue={VALUE} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "۱۴۰۳/۰۱/۰۱" });
    await openPicker();

    const firstDay = await screen.findByRole("button", { name: "۱ فروردین ۱۴۰۳" });
    await waitFor(() => expect(firstDay).toHaveFocus());

    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowLeft" });
    const secondDay = await screen.findByRole("button", { name: "۲ فروردین ۱۴۰۳" });
    await waitFor(() => expect(secondDay).toHaveFocus());

    fireEvent.keyDown(document.activeElement as Element, { key: "Enter" });
    expect(onChange.mock.calls[0][0]).toBe("2024-03-21");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("moves focus with the keyboard in inline mode", async () => {
    render(<PersianDatePicker inline defaultValue={VALUE} />);

    const firstDay = screen.getByRole("button", { name: "۱۵ فروردین ۱۴۰۳" });
    fireEvent.focus(firstDay);
    await waitFor(() => expect(firstDay).toHaveAttribute("tabindex", "0"));

    fireEvent.keyDown(firstDay, { key: "ArrowLeft" });

    const nextDay = await screen.findByRole("button", { name: "۱۶ فروردین ۱۴۰۳" });
    await waitFor(() => expect(nextDay).toHaveFocus());
  });

  it("moves to the previous/next month with PageUp/PageDown", async () => {
    render(<PersianDatePicker defaultValue={VALUE} />);
    const { dialog } = await openPicker();
    const grid = dialog.querySelector<HTMLElement>(".ndp-days");
    expect(grid).not.toBeNull();

    fireEvent.keyDown(grid!, { key: "PageDown" });
    expect(await screen.findByText("اردیبهشت ۱۴۰۳")).toBeInTheDocument();

    fireEvent.keyDown(grid!, { key: "PageUp" });
    expect(await screen.findByText("فروردین ۱۴۰۳")).toBeInTheDocument();
  });

  it("labels the trigger with the current value and expanded state", () => {
    render(<PersianDatePicker defaultValue={VALUE} />);
    const trigger = screen.getByRole("button", { name: "۱۴۰۳/۰۱/۰۱" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
