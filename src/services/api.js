const API = 'https://angry-dacia-hildebrando-d92c67ab.koyeb.app';

export async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!response.ok) {
    const msg = await response.text();
    throw new Error(msg || 'Erro na requisição');
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}