"use client";

import { useTheme } from "~/context/ThemeContext";
import { useLanguage } from "~/context/LanguageContext";
import { useTranslation } from "react-i18next";

import type {
  DateSelectInfo,
  DayCellInfo,
  DayHeaderInfo,
  EventClickInfo,
  EventDisplayInfo,
  MoreLinkInfo,
  ToolbarSectionInfo,
} from "@fullcalendar/react";

import FullCalendar, { type CalendarRef } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import multiMonthPlugin from "@fullcalendar/react/multimonth";
import themePlugin from "@fullcalendar/react/themes/classic";

import { useCallback, useEffect, useRef, useState } from "react";

import CalendarEventItem from "./CalendarEventItem";
import CalendarEventModal from "./CalendarEventModal";
import CalendarViewSelect from "./CalendarViewSelect";

import {
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
} from "../../../assets/icons/index";

import type { CalendarEvent, EventFormData } from "./types";

import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/classic/theme.css";
import "@fullcalendar/react/themes/classic/palette.css";

import { useAuth } from "~/context/AuthContext";

import type { CalendarEventDto } from "~/types/calendarEvents/CalendarEventDto";

import {
  addCalendarEvent,
  getUserCalendarEventsForRange,
  updateCalendarEvent,
} from "~/services/api/calendarEvents";

import { CalendarColors } from "~/types/calendarEvents/CalendarColor";
import type { AddCalendarEventDto } from "~/types/calendarEvents/AddCalendarEventDto";
import type { UpdateCalendarEventDto } from "~/types/calendarEvents/UpdateCalendarEventDto";

import { getExclusiveEndDate } from "~/utils/calculations";

export default function CalendarComponent() {
  const locale = useLanguage().currentLanguage.code;
  const isRtlLayout = locale === "ar";

  const { theme } = useTheme();
  const { t } = useTranslation();

  const [error, setError] = useState<string | null>(null);
  const alertTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null,
  );
  const [selectedStartDate, setSelectedStartDate] = useState("");
  const [selectedEndDate, setSelectedEndDate] = useState("");
  const [currentView, setCurrentView] = useState("dayGridMonth");
  const [portalNode, setPortalNode] = useState<Element | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const calendarRef = useRef<CalendarRef>(null);
  const calendarContainerRef = useRef<HTMLDivElement>(null);

  const currentUserId = useAuth()?.currentUserId;

  const [currentMonth, setCurrentMonth] = useState<number>(
    new Date().getMonth() + 1,
  );

  const [currentYear, setCurrentYear] = useState<number>(
    new Date().getFullYear(),
  );

  // Display an error and automatically clear it after five seconds.
  const showError = useCallback(
    (message?: string) => {
      setError(message || t("calendar.errors.generic"));

      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
      }

      alertTimeoutRef.current = setTimeout(() => {
        setError(null);
        alertTimeoutRef.current = null;
      }, 5000);
    },
    [t],
  );

  // Fetch calendar events according to the currently selected view.
  const loadCalendarEvents = useCallback(async () => {
    if (!currentUserId) {
      setEvents([]);
      return;
    }

    let result: CalendarEventDto[] | string = "";

    if (currentView === "dayGridMonth") {
      const startDate = `${currentYear}-${String(currentMonth).padStart(2, "0")}-01`;

      const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1;
      const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear;

      const endDate = `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;

      result = await getUserCalendarEventsForRange(startDate, endDate);
    } else if (currentView === "multiMonthYear") {
      result = await getUserCalendarEventsForRange(
        `${currentYear}-01-01`,
        `${currentYear + 1}-01-01`,
      );
    }

    if (typeof result === "string") {
      showError(t("calendar.errors.generic"));
      return;
    }

    setEvents(
      result.map((event) => ({
        id: event.calendarEventId.toString(),
        title: event.title,
        start: event.startDate,
        end: getExclusiveEndDate(event.endDate),
        allDay: true,
        extendedProps: {
          calendar: CalendarColors[event.color],
        },
      })),
    );
  }, [currentUserId, currentView, currentYear, currentMonth, showError, t]);

  useEffect(() => {
    loadCalendarEvents();
  }, [loadCalendarEvents]);

  // Clear the timeout when the component unmounts.
  useEffect(() => {
    return () => {
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
      }
    };
  }, []);

  const handleViewChange = (viewKey: string) => {
    setCurrentView(viewKey);
    calendarRef.current?.getApi()?.changeView(viewKey);
  };

  // Open the modal with today's date for a new event.
  const handleOpenAddModal = () => {
    const currentDate = new Date();

    const yyyy = currentDate.getFullYear();
    const mm = String(currentDate.getMonth() + 1).padStart(2, "0");
    const dd = String(currentDate.getDate()).padStart(2, "0");

    const combineDate = `${yyyy}-${mm}-${dd}`;

    setError(null);
    setSelectedEvent(null);
    setSelectedStartDate(combineDate);
    setSelectedEndDate(combineDate);
    setIsOpen(true);
  };

  // Open the modal with the dates selected on the calendar.
  const handleDateSelect = (selectInfo: DateSelectInfo) => {
    const startStr = selectInfo.startStr
      ? selectInfo.startStr.split("T")[0]
      : "";

    const endStr = selectInfo.endStr
      ? selectInfo.endStr.split("T")[0]
      : startStr;

    setError(null);
    setSelectedEvent(null);
    setSelectedStartDate(startStr);
    setSelectedEndDate(endStr);
    setIsOpen(true);
  };

  // Open the modal to edit an existing event.
  const handleEventClick = (clickInfo: EventClickInfo) => {
    const event = clickInfo.event;

    if (event.url) {
      window.open(event.url);
      clickInfo.jsEvent?.preventDefault();
      return;
    }

    const startStr = event.startStr ? event.startStr.split("T")[0] : "";
    const endStr = event.endStr ? event.endStr.split("T")[0] : startStr;

    setError(null);
    setSelectedEvent({
      id: event.id,
      title: event.title,
      start: event.startStr,
      end: event.endStr,
      extendedProps: {
        calendar: event.extendedProps?.calendar || "Primary",
      },
    });

    setSelectedStartDate(startStr);
    setSelectedEndDate(endStr);
    setIsOpen(true);
  };

  // Add a new event or update the currently selected event.
  const handleSaveEvent = async (formData: EventFormData) => {
    const titleVal =
      formData.title.trim() ||
      (selectedEvent
        ? t("calendar.defaultEventTitle")
        : t("calendar.newEventTitle"));

    const startDateVal = formData.start;
    const endDateVal = formData.end || startDateVal;
    const levelVal = formData.level || "Primary";

    const colorVal = CalendarColors[
      levelVal as keyof typeof CalendarColors
    ] as number;

    try {
      if (selectedEvent?.id) {
        const calendarEventId = Number(selectedEvent.id);

        if (!Number.isInteger(calendarEventId)) {
          throw new Error(t("calendar.errors.invalidEventId"));
        }

        const updateDto: UpdateCalendarEventDto = {
          calendarEventId,
          title: titleVal,
          startDate: startDateVal,
          endDate: endDateVal,
          color: colorVal,
        };

        const result = await updateCalendarEvent(updateDto);

        if (typeof result === "string" || result === false) {
          throw new Error(
            typeof result === "string"
              ? result
              : t("calendar.errors.updateFailed"),
          );
        }
      } else {
        if (!currentUserId) {
          throw new Error(t("calendar.errors.signInRequired"));
        }

        const addDto: AddCalendarEventDto = {
          userId: currentUserId,
          title: titleVal,
          startDate: startDateVal,
          endDate: endDateVal,
          color: colorVal,
        };

        const result = await addCalendarEvent(addDto);

        if (typeof result === "string" || result === false) {
          throw new Error(
            typeof result === "string"
              ? result
              : t("calendar.errors.addFailed"),
          );
        }
      }

      // Refresh the calendar after a successful API operation.
      if (alertTimeoutRef.current) {
        clearTimeout(alertTimeoutRef.current);
        alertTimeoutRef.current = null;
      }

      setError(null);
      await loadCalendarEvents();
      setIsOpen(false);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : t("calendar.errors.generic"),
      );
    }
  };

  // Detect mobile screens and locate the toolbar portal.
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    const frameId = requestAnimationFrame(() => {
      const el = calendarContainerRef.current?.querySelector(
        ".ta-toolbar-section:last-child",
      );

      if (el) {
        setPortalNode(el);
      }
    });

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", checkMobile);
    };
  }, [isRtlLayout]);

  return (
    <div
      className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900"
      data-color-scheme={theme}
    >
      <div
        className={`custom-calendar relative ${
          currentView === "multiMonthYear" ? "fc-multimonth" : ""
        }`}
        data-color-scheme={theme}
        ref={calendarContainerRef}
      >
        <FullCalendar
          key={isRtlLayout ? "rtl" : "ltr"}
          ref={calendarRef}
          className="gap-0!"
          plugins={[
            themePlugin,
            dayGridPlugin,
            interactionPlugin,
            multiMonthPlugin,
          ]}
          initialView="dayGridMonth"
          locale={isRtlLayout ? "ar" : "en"}
          direction={isRtlLayout ? "rtl" : "ltr"}
          headerToolbar={{
            start: "prev,next addEventButton",
            center: "title",
            end: "",
          }}
          headerToolbarClass="sticky top-0! z-20! bg-white dark:bg-gray-900 flex-wrap! flex-row! items-center justify-between gap-3 sm:gap-4 [padding-inline:16px]! sm:[padding-inline:24px]! pt-4 sm:pt-6 pb-3 sm:pb-4"
          toolbarTitleClass="text-base! sm:text-lg! font-semibold! text-gray-800 dark:text-white/90"
          toolbarSectionClass={(info: ToolbarSectionInfo) => {
            if (info.name === "start") {
              return "ta-toolbar-section ta-toolbar-start order-2 flex w-full items-center justify-between sm:order-1 sm:w-auto sm:justify-start gap-2";
            }

            if (info.name === "center") {
              return "ta-toolbar-section ta-toolbar-center order-1 flex items-center justify-start sm:order-2 sm:justify-center";
            }

            if (info.name === "end") {
              return "ta-toolbar-section ta-toolbar-end order-1 flex items-center justify-end sm:order-3 sm:justify-end";
            }

            return "ta-toolbar-section";
          }}
          buttonGroupClass="gap-2"
          buttons={{
            prev: {
              iconContent: () => (
                <ChevronLeftIcon className="size-5 bg-transparent text-gray-700 sm:size-6 rtl:rotate-180 dark:text-gray-300" />
              ),
              className:
                "flex size-9! sm:size-10! p-0! items-center justify-center! rounded-lg! border! bg-transparent! border-gray-200! text-gray-700 hover:border-gray-300 hover:bg-gray-50! focus:shadow-none active:border-gray-300! active:bg-transparent! active:shadow-none! dark:border-gray-600! dark:text-gray-300 dark:hover:border-gray-500 dark:hover:bg-gray-800! dark:active:border-gray-500!",
            },
            next: {
              iconContent: () => (
                <ChevronRightIcon className="size-5 bg-transparent text-gray-700 sm:size-6 rtl:rotate-180 dark:text-gray-300" />
              ),
              className:
                "flex size-9! sm:size-10! p-0! items-center justify-center! rounded-lg! border! bg-transparent! border-gray-200! text-gray-700 hover:border-gray-300 hover:bg-gray-50! focus:shadow-none active:border-gray-300! active:bg-transparent! active:shadow-none! dark:border-gray-600! dark:text-gray-300 dark:hover:border-gray-500 dark:hover:bg-gray-800! dark:active:border-gray-500!",
            },
            addEventButton: {
              text: t("calendar.addEvent"),
              click: () => handleOpenAddModal(),
              className:
                "rounded-lg! border-0! bg-brand-500! px-3! sm:px-4! py-2! sm:py-2.5! text-xs! sm:text-sm! font-medium! text-white hover:bg-brand-600! focus:shadow-none! w-auto!",
            },
          }}
          views={{
            multiMonthYear: {
              multiMonthMaxColumns: 3,
              showNonCurrentDates: false,
              fixedWeekCount: true,
              singleMonthClass: "fc-multimonth",

              tableClass:
                "overflow-hidden! border-0! sm:border! sm:border-gray-200! dark:sm:border-gray-700! rounded-none! sm:rounded-lg! mt-0! bg-transparent!",

              singleMonthHeaderClass:
                "mb-0! bg-white dark:bg-gray-900 sm:bg-transparent!",

              tableHeaderClass:
                "mb-0! rounded-none! sm:rounded-t-lg! bg-gray-50 dark:bg-gray-800!",

              tableBodyClass: "mt-0!",

              singleMonthMinWidth: 280,

              singleMonthHeaderInnerClass:
                "text-sm font-medium! text-gray-800 dark:text-white/90",

              dayHeaderRowClass: "fc-multimonth-day-header-row",

              dayHeaderClass: (data: DayHeaderInfo) =>
                data.inPopover
                  ? "relative! border-b! border-gray-200! bg-gray-50/70! px-4! py-3! text-start! dark:border-gray-700! dark:bg-gray-800!"
                  : "border-0! bg-gray-50 py-2! dark:bg-gray-800! sm:dark:bg-transparent! first:rounded-none! first:sm:rounded-ss-lg! last:rounded-none! last:sm:rounded-se-lg!",

              dayHeaderInnerClass: (data: DayHeaderInfo) =>
                data.inPopover
                  ? "text-sm! font-semibold! text-gray-800! dark:text-white/90!"
                  : "py-1 text-[11px] sm:text-xs font-medium text-gray-400 uppercase",

              dayCellClass: (data: DayCellInfo) => {
                if (data.inPopover) return "bg-transparent! p-3!";

                let cls = "relative! min-h-[38px]! p-0.5 sm:p-1!";

                if (data.isToday) {
                  cls +=
                    " isolate rounded-sm! bg-gray-100! dark:bg-gray-800/40! font-semibold text-brand-500 dark:text-brand-400";
                }

                if (data.isOther) cls += " bg-transparent!";

                return cls;
              },

              dayCellInnerClass: (data: DayCellInfo) =>
                data.inPopover
                  ? "flex custom-scrollbar max-h-60 flex-col gap-1.5 overflow-y-auto"
                  : "min-h-0 overflow-hidden invisible",

              dayCellTopInnerClass:
                "text-xs! sm:text-sm! text-gray-700 dark:text-gray-300",

              dayMaxEvents: 0,

              moreLinkClass:
                "border-0! bg-transparent! p-0! hover:bg-transparent! focus:outline-none",

              rowMoreLinkClass:
                "relative! -translate-y-6! md:-translate-y-8! z-10! border-0! bg-transparent! p-0!",

              rowMoreLinkInnerClass: "overflow-visible!",

              moreLinkContent() {
                return (
                  <span>
                    <BookmarkIcon className="size-4.5 text-brand-500 sm:size-5.5" />
                  </span>
                );
              },
            },

            dayGridMonth: {
              showNonCurrentDates: false,
              dayMaxEvents: isMobile ? 0 : 2,

              dayHeaderAlign: (data: { inPopover: boolean }) =>
                data.inPopover ? "start" : "center",

              dayHeaderClass: (data: DayHeaderInfo) =>
                data.inPopover
                  ? "relative! border-b! border-gray-200! bg-gray-50/70! px-4! py-3! text-start! dark:border-gray-700! dark:bg-gray-800!"
                  : "border-x-0! border-t border-gray-200! bg-gray-50 dark:border-gray-700! dark:bg-gray-800!",

              dayHeaderInnerClass: (data: DayHeaderInfo) =>
                data.inPopover
                  ? "text-sm! font-semibold! text-gray-800! dark:text-white/90!"
                  : "px-1! py-2! sm:px-3! sm:py-3! md:px-5! md:py-4! text-xs! sm:text-sm! font-medium! text-gray-400 uppercase",

              dayCellClass: (data: DayCellInfo) => {
                if (data.inPopover) return "bg-transparent! p-3!";

                return `bg-transparent! p-1! sm:p-2! ${
                  data.isToday ? "bg-gray-100! dark:bg-gray-800/40!" : ""
                }`;
              },

              dayCellTopInnerClass:
                "text-xs! sm:text-sm! text-gray-700 dark:text-gray-300",

              dayCellInnerClass: (data: DayCellInfo) => {
                if (data.inPopover) {
                  return "flex custom-scrollbar max-h-60 flex-col gap-1.5 overflow-y-auto";
                }

                if (isMobile) {
                  return "h-0 max-h-0 overflow-hidden invisible";
                }

                return data.isToday ? "rounded-sm!" : "";
              },

              rowMoreLinkClass: isMobile
                ? "absolute! -top-1! -start-0.5! z-10! border-0! bg-transparent! p-0!"
                : "",

              rowMoreLinkInnerClass: isMobile ? "overflow-visible!" : "",

              moreLinkClass:
                "border-0! bg-transparent! p-0! hover:bg-transparent! focus:outline-none",

              moreLinkContent(args: MoreLinkInfo) {
                if (isMobile) {
                  return (
                    <span>
                      <BookmarkIcon className="size-4.5 text-brand-500 sm:size-5.5" />
                    </span>
                  );
                }

                return (
                  <span className="fc-more-link-badge inline-flex items-center rounded-sm bg-brand-50 px-1 py-0.5 text-[10px] font-medium text-brand-600 transition-colors hover:bg-brand-100 sm:px-1.5 sm:text-xs dark:bg-brand-500/15 dark:text-brand-400 dark:hover:bg-brand-500/25">
                    {t("calendar.more", { count: args.num })}
                  </span>
                );
              },
            },
          }}
          height="auto"
          borderless={true}
          viewClass="border-t! border-b-0! border-x-0! border-gray-200! bg-transparent! dark:border-gray-700! dark:bg-transparent!"
          tableHeaderClass="border-0! bg-gray-50! dark:bg-gray-800!"
          dayHeaderDividerClass="border-b! border-t-0! border-x-0! border-gray-200! p-0! bg-transparent! dark:border-gray-700!"
          eventClass="focus:shadow-none"
          nowIndicator={false}
          columnEventClass="bg-transparent! border-0! p-1! shadow-none! hover:shadow-none! focus:outline-none"
          columnEventInnerClass="p-0! border-0! bg-transparent! h-full"
          tableHeaderSticky={true}
          tableClass="overflow-hidden bg-transparent!"
          rowEventClass="bg-transparent! border-0! px-1! py-0.5! shadow-none! hover:shadow-none! focus:outline-none"
          rowEventInnerClass="p-0! border-0! bg-transparent!"
          popoverFormat={{
            month: "short",
            day: "numeric",
            year: "numeric",
          }}
          popoverClass="z-99999! w-72 max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-theme-lg dark:border-gray-600 dark:bg-gray-900"
          popoverCloseClass="absolute end-3 top-2.5 flex size-7 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
          popoverCloseContent={() => <CloseIcon className="size-4" />}
          datesSet={(arg) => {
            setCurrentView(arg.view.type);

            if (arg.view.type === "dayGridMonth") {
              setCurrentMonth(arg.view.currentStart.getMonth() + 1);
              setCurrentYear(arg.view.currentStart.getFullYear());
            } else if (arg.view.type === "multiMonthYear") {
              setCurrentYear(arg.view.currentStart.getFullYear());
            }

            requestAnimationFrame(() => {
              const chunk = calendarContainerRef.current?.querySelector(
                ".ta-toolbar-section:last-child",
              );

              if (chunk) {
                setPortalNode(chunk);
              }
            });
          }}
          selectable={true}
          events={events}
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventContent={(eventInfo: EventDisplayInfo) => (
            <CalendarEventItem eventInfo={eventInfo} />
          )}
        />

        <CalendarViewSelect
          currentView={currentView}
          onViewChange={handleViewChange}
          portalNode={portalNode}
        />
      </div>

      <CalendarEventModal
        isOpen={isOpen}
        selectedEvent={selectedEvent}
        initialStartDate={selectedStartDate}
        initialEndDate={selectedEndDate}
        onSave={handleSaveEvent}
        onClose={() => setIsOpen(false)}
        errorMessage={error}
      />
    </div>
  );
}
