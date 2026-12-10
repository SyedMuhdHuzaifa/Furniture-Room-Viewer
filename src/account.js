const api = process.env.REACT_APP_API_ORIGIN || '';

export async function accountRequest(path, options = {}) {
  const response = await fetch(api + '/api' + path, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (response.status === 401 && path === '/session') return { user: null };
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The account request failed.');
  return result;
}
