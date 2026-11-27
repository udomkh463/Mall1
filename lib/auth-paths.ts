const AUTH_PATHS = new Set(['/signin-with-chatgpt', '/signout-with-chatgpt', '/callback']);

export function safeRelativeReturnPath(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2000 || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(value)) return '/';
  try {
    const url = new URL(value, 'https://site.local');
    if (url.origin !== 'https://site.local') return '/';
    let pathname = url.pathname;
    try { pathname = decodeURIComponent(pathname); } catch { return '/'; }
    if (pathname.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(pathname) || pathname === '/api/auth' || pathname.startsWith('/api/auth/') || AUTH_PATHS.has(pathname.replace(/\/+$/, '') || '/')) return '/';
    return `${url.pathname}${url.search}${url.hash}`;
  } catch { return '/'; }
}

export function signInPath(returnTo = '/'): string {
  return `/signin-with-chatgpt?return_to=${encodeURIComponent(safeRelativeReturnPath(returnTo))}`;
}
export function signOutPath(returnTo = '/'): string {
  return `/signout-with-chatgpt?return_to=${encodeURIComponent(safeRelativeReturnPath(returnTo))}`;
}
export function isAdminPath(value: string): boolean {
  const path = decodeURIComponent(new URL(safeRelativeReturnPath(value), 'https://site.local').pathname);
  return path === '/admin' || path.startsWith('/admin/');
}
export function loginPath(returnTo = '/#account'): string {
  const destination = safeRelativeReturnPath(returnTo);
  return `${isAdminPath(destination) ? '/admin/login' : '/login'}?return_to=${encodeURIComponent(destination)}`;
}
