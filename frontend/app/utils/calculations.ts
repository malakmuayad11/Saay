export function getPassedDays(startDate: string): number {
  const [year, month, day] = startDate.split("-").map(Number);

  const start = new Date(year, month - 1, day);
  start.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const difference = today.getTime() - start.getTime();

  if (difference < 0) return 0;

  return Math.floor(difference / (1000 * 60 * 60 * 24)) + 1;
}

export const getExclusiveEndDate = (dateString: string) => {
  const [year, month, day] = dateString.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day + 1));

  return date.toISOString().split("T")[0];
};
