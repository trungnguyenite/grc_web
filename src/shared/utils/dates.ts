import { DATE_FORMAT } from "@shared-constants";
import { Locale } from "@shared-types";
import dayjs from "dayjs";
import "dayjs/locale/en";
import "dayjs/locale/vi";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const setDateLocale = (locale?: Locale) => {
  dayjs.locale(locale || Locale.EN);
};

/**
 * Format date to standard date format that is mostly used in the app (DD/MM/YYYY)
 */
export const formatStandardDate = (
  date?: string | number | Date | dayjs.Dayjs | null
) => {
  return dayjs(date).format(DATE_FORMAT);
};

export const formatMMM = (
  date?: string | number | Date | dayjs.Dayjs | null
) => {
  return dayjs(date).format("MMM");
};

export const formatYYYYMMDD = (
  date?: string | number | Date | dayjs.Dayjs | null
) => {
  return dayjs(date).format("YYYY-MM-DD");
};

export const now = () => dayjs();

export const formatRelativeTime = (
  date?: string | number | Date | dayjs.Dayjs | null
) => {
  return dayjs(date).fromNow();
};

export const getYear = (date?: string | number | Date | dayjs.Dayjs | null) => {
  return dayjs(date).year();
};

export const toDayjs = (date?: string | number | Date | dayjs.Dayjs | null) => {
  return date ? dayjs(date) : null;
};
