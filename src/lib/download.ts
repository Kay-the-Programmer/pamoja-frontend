import { api } from './api';

// Fetch a file (with the auth header) and trigger a browser download.
// The blob type is taken from the server response so CSV and PDF both work.
export const downloadFile = async (
  url: string,
  filename: string,
  params?: Record<string, string>
) => {
  const res = await api.get(url, { params, responseType: 'blob' });
  const type = (res.headers['content-type'] as string) || 'application/octet-stream';
  const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type }));
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(blobUrl);
};
