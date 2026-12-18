import fetchPrayerTimes, { Timings, AllTimings } from './fetchPrayers';
import {
  createMomentObject,
  createMomentTime,
  subtractAndFormat
} from './dateAndTime';
import createReminderRequest from './createReminderRequest';
import messages from './messages';

export const filterPrayers = (prayers: AllTimings): Timings => {
  const toRemove = ['Sunrise', 'Sunset', 'Imsak', 'Midnight'];
  toRemove.forEach((value) => delete prayers[value]);
  return prayers;
};

export const main = async () => {
  const apiTimes = await fetchPrayerTimes();
  if (!apiTimes) {
    return null;
  }

  const filteredPrayers = filterPrayers(apiTimes);
  const { Fajr, Dhuhr, Asr, AsrHanafi, Maghrib, Isha } = filteredPrayers;

  const reminder = (prayer: string, time: string) => ({
    prayer,
    time: subtractAndFormat(createMomentObject(createMomentTime(time)), 25),
    message: messages[prayer] as string
  });
  const prayer = (name: string, time: string) => ({
    prayer: name,
    time: createMomentTime(time),
    message: messages[name] as string
  });

  // Dhuhr ends when Asr begins, which differs by school; both Asr variants
  // end when Maghrib begins. Sorted chronologically (stable for equal times).
  const prayerTimes = [
    prayer('Fajr', Fajr),
    prayer('Dhuhr', Dhuhr),
    reminder('PreAsrJoomoor', Asr),
    prayer('AsrJoomoor', Asr),
    reminder('PreAsrHanafi', AsrHanafi),
    prayer('AsrHanafi', AsrHanafi),
    reminder('PreMaghrib', Maghrib),
    prayer('Maghrib', Maghrib),
    reminder('PreIsha', Isha),
    prayer('Isha', Isha)
  ].sort((a, b) => a.time.localeCompare(b.time));

  return prayerTimes.map((prayerTime) =>
    createReminderRequest(prayerTime.time, prayerTime.message)
  );
};
