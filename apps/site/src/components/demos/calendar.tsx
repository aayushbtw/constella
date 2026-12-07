import { addDays } from "@ui-sdk/react/date";

import {
  Calendar,
  CalendarCaption,
  CalendarGrid,
  CalendarHeading,
  CalendarMonths,
  CalendarMonthSelect,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from "@/components/primitives/calendar";
import { visuallyHidden } from "@/lib/constella/styles";
import { DemoRow } from "~/components/demos/frame";

// Fixed, as the page is prerendered and a live date would differ from the build's on hydration.
const today = "2026-06-18";

function CalendarDemo() {
  return (
    <DemoRow>
      <Calendar aria-label="Due date" defaultValue={today} today={today} />
    </DemoRow>
  );
}

function CalendarRangeDemo() {
  return (
    <DemoRow>
      <Calendar
        aria-label="Trip dates"
        defaultValue={[addDays(today, -6), today]}
        mode="range"
        months={2}
        today={today}
      />
    </DemoRow>
  );
}

function CalendarSelectsDemo() {
  return (
    <DemoRow>
      <Calendar
        aria-label="Date of birth"
        defaultMonth="1990-06"
        max={today}
        min="1930-01-01"
        today={today}
      >
        <CalendarMonths>
          <CalendarHeading sx={visuallyHidden.base} />
          <CalendarGrid>
            <CalendarCaption>
              <CalendarMonthSelect />
              <CalendarYearSelect />
            </CalendarCaption>
            <CalendarWeekdays />
            <CalendarWeeks />
          </CalendarGrid>
        </CalendarMonths>
      </Calendar>
    </DemoRow>
  );
}

export { CalendarDemo, CalendarRangeDemo, CalendarSelectsDemo };
