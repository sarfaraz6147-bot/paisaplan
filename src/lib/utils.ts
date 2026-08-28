import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
import { format, isToday, isYesterday, parseISO } from "date-fns";

export function formatDate(dateString: string) {
  const date = parseISO(dateString);

  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";

  return format(date, "d MMM yyyy"); // e.g. 31 Jul 2026
}