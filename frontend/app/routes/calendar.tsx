import { t } from "i18next";
import CalendarComponent from "~/components/ui/calendar/CalendarComponent";
import ComponentCard from "~/components/ui/cards/ComponentCard";

export const meta = () => [{ title: t("routes.calendar") }];

export default function Calendar() {
  return (
    <div className="min-h-screen rounded-2xl border border-gray-200 bg-white p-2 dark:border-gray-800 dark:bg-gray-900">
      <ComponentCard title={t("calendar.title")}>
        <CalendarComponent />
      </ComponentCard>
    </div>
  );
}
