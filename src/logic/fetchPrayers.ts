import athanApi from './api';

export type Timings = {
  Sunrise: string;
  Fajr: string;
  Dhuhr: string;
  Asr: string; // Jumhur (Standard) Asr
  AsrHanafi: string;
  Maghrib: string;
  Isha: string;
};

export type AllTimings = Timings & {
  Sunset: string;
  Imsak: string;
  Midnight: string;
};

const fetchTimings = async (school: 0 | 1) => {
  const params = {
    city: 'Streamwood',
    state: 'Illinois',
    country: 'US',
    method: 2, // ISNA
    school, // Standard (Jumhur) -> 0; 1 -> Hanafi
    tune: '0,0,0,0,0,0,0,0,0'
  };

  const athanResponse = await athanApi.get('/timingsByCity', { params });

  if (athanResponse.status !== 200) {
    return null;
  }

  return athanResponse.data.data.timings as Omit<AllTimings, 'AsrHanafi'>;
};

const fetchPrayers = async () => {
  const [jumhur, hanafi] = await Promise.all([
    fetchTimings(0),
    fetchTimings(1)
  ]);

  if (!jumhur || !hanafi) {
    return null;
  }

  // Asr is the only prayer that differs between schools
  return { ...jumhur, AsrHanafi: hanafi.Asr } as AllTimings;
};

export default fetchPrayers;
