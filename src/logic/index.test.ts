import { main, filterPrayers } from '.';
import fetchPrayers from './fetchPrayers';
import messages from './messages';
import apiResponse from './sampleApiResponse.json';

jest.mock('./fetchPrayers', () => jest.fn());

describe('Index', () => {
  // setups because we are mutating the original array using `delete`
  let originalTimings;

  beforeAll(() => {
    originalTimings = { ...apiResponse.data.data.timings };
  });

  beforeEach(() => {
    (fetchPrayers as any).mockImplementation(() => ({
      ...apiResponse.data.data.timings,
      AsrHanafi: '18:20'
    }));
  });

  afterEach(() => {
    apiResponse.data.data.timings = { ...originalTimings };
  });

  it('filterPrayers', () => {
    const expected = {
      Fajr: '04:57',
      Dhuhr: '12:54',
      Asr: '17:33',
      Maghrib: '19:30',
      Isha: '20:58'
    };

    const actual = filterPrayers(apiResponse.data.data.timings as any);
    expect(actual).toEqual(expected);
  });

  it('main', async () => {
    const prayerReminders = await main();

    expect(prayerReminders).toHaveLength(Object.keys(messages).length);
    expect(Object.values(messages).join()).not.toMatch(/Sunrise|PreFajr/);

    const texts = prayerReminders.map(
      (r) => r.alertInfo.spokenInfo.content[0].text
    );
    const times = prayerReminders.map((r) => r.trigger.scheduledTime);

    expect([...texts].sort()).toEqual(Object.values(messages).sort());
    expect(times).toEqual([...times].sort());
    expect(texts.filter((text) => /uh sir/.test(text))).toHaveLength(3);
  });
});
