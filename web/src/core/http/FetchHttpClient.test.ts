import { FetchHttpClient } from './FetchHttpClient';
import { HttpError } from './HttpError';

const respond = (status: number, body: unknown) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('FetchHttpClient', () => {
  afterEach(() => vi.restoreAllMocks());

  it('gửi kèm Bearer token', async () => {
    const fetchMock = respond(200, { ok: true });

    await new FetchHttpClient({ baseUrl: 'http://api', getToken: () => 'jwt' }).get('/me');

    expect(fetchMock).toHaveBeenCalledWith(
      'http://api/me',
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer jwt' }) }),
    );
  });

  it('lấy thông báo lỗi từ "error"', async () => {
    respond(409, { error: 'email đã được dùng' });

    await expect(new FetchHttpClient({ baseUrl: '' }).post('/auth/register')).rejects.toThrow('email đã được dùng');
  });

  it('lấy thông báo lỗi từ "message" của BaseResponse', async () => {
    respond(500, { status: 500, message: 'lỗi truy vấn', response: null });

    const err = await new FetchHttpClient({ baseUrl: '' }).get('/product/products').catch((e: unknown) => e);

    expect(err).toBeInstanceOf(HttpError);
    expect(err).toMatchObject({ status: 500, message: 'lỗi truy vấn' });
  });
});
