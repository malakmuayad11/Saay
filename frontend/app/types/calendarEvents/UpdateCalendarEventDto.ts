export interface UpdateCalendarEventDto {
  readonly calendarEventId: number;
  title: string;
  startDate: string;
  endDate: string;
  color: number;
}
