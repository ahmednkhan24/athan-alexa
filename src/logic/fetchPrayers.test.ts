import fetchPrayers from './fetchPrayers';
import athanApi from './api';
import apiResponse from './sampleApiResponse.json';

describe('FetchPrayers', () => {
  it('returns prayer times array from api call', async () => {
    const hanafiResponse = {
      ...apiResponse,
      data: {
        data: { timings: { ...apiResponse.data.data.timings, Asr: '18:20' } }
      }
    };
    const spy = jest
      .spyOn(athanApi, 'get')
      .mockReturnValueOnce(apiResponse as any)
      .mockReturnValueOnce(hanafiResponse as any);

    const expected = { ...apiResponse.data.data.timings, AsrHanafi: '18:20' };
    const actual = await fetchPrayers();
    expect(actual).toEqual(expected);
    expect(
      spy.mock.calls.map(([, config]: any) => config.params.school)
    ).toEqual([0, 1]);
  });

  it('error from api', async () => {
    (jest.spyOn(athanApi, 'get') as any).mockReturnValue({
      status: 404,
      data: null
    });

    const actual = await fetchPrayers();
    expect(actual).toEqual(null);
  });
});
