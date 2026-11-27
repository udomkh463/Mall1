import { MAX_CONTENT_BYTES } from '../content/validation';
import { ApiError } from './validation';

/** Bound this larger CMS form while retaining the commerce same-origin gate. */
export async function contentRequestBody(request: Request): Promise<unknown> {
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) {
    throw new ApiError(403, 'សូមរក្សាទុកអត្ថបទពីផ្ទាំង Admin របស់គេហទំព័រនេះ។', 'ORIGIN_MISMATCH');
  }
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
    throw new ApiError(415, 'ទម្រង់អត្ថបទមិនត្រឹមត្រូវ។', 'JSON_REQUIRED');
  }
  const limit = MAX_CONTENT_BYTES + 4096;
  if (Number(request.headers.get('content-length')) > limit) {
    throw new ApiError(413, 'អត្ថបទសរុបធំពេក។', 'CONTENT_TOO_LARGE');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, 'មិនមានព័ត៌មានអត្ថបទសម្រាប់រក្សាទុក។');
  const decoder = new TextDecoder('utf-8', {fatal: true});
  let size = 0;
  let raw = '';
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new ApiError(413, 'អត្ថបទសរុបធំពេក។', 'CONTENT_TOO_LARGE');
      }
      raw += decoder.decode(value, {stream: true});
    }
    raw += decoder.decode();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, 'ព័ត៌មានអត្ថបទមិនអាចអានបាន។');
  } finally { reader.releaseLock(); }
  try { return JSON.parse(raw); }
  catch { throw new ApiError(400, 'ទម្រង់ JSON មិនត្រឹមត្រូវ។'); }
}
