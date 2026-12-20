import type { CalendarEventDto } from "~/types/calendarEvents/CalendarEventDto";
import { apiFetch } from "./main";
import type { AddCalendarEventDto } from "~/types/calendarEvents/AddCalendarEventDto";
import type { UpdateCalendarEventDto } from "~/types/calendarEvents/UpdateCalendarEventDto";

const Base_URL: string = "https://saay.runasp.net";

export async function getUserCalendarEventsForRange(
  startDate: string,
  endDate: string,
): Promise<CalendarEventDto[] | string> {
  const url: URL = new URL(
    `api/saay/calendar-events/${startDate}/${endDate}`,
    Base_URL,
  );

  const options: RequestInit = {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  };

  const response = await apiFetch(url, options);

  if (typeof response === "string") {
    return response;
  }

  if (response.status === 404) {
    return "User not found.";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as CalendarEventDto[];
}

export async function addCalendarEvent(
  addCalendarEventDto: AddCalendarEventDto,
): Promise<boolean | string> {
  const url: URL = new URL(`api/saay/calendar-events`, Base_URL);

  const options: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(addCalendarEventDto),
  };

  const response = await apiFetch(url, options);

  if (typeof response === "string") {
    return response;
  }

  if (response.status === 404) {
    return "User not found.";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as boolean;
}

export async function updateCalendarEvent(
  updateCalendarEvent: UpdateCalendarEventDto,
): Promise<boolean | string> {
  const url: URL = new URL(`api/saay/calendar-events`, Base_URL);

  const options: RequestInit = {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updateCalendarEvent),
  };

  const response = await apiFetch(url, options);

  if (typeof response === "string") {
    return response;
  }

  if (response.status === 404) {
    return "Calendar Event not found.";
  }

  if (!response.ok) {
    return "An error occurred. Please try again later.";
  }

  return (await response.json()) as boolean;
}
