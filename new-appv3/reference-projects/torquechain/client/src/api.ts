export const baseUrl = (import.meta.env.VITE_API_URL || '').replace(/[/]$/, '');
export async function health() {
  try {const response = await fetch(baseUrl + '/api/v1/health', {credentials:'include'}); if(!response.ok) return 'API error (' + response.status + ')'; const data = await response.json(); return 'API: ' + data.status + ', database: ' + data.database;} catch {return 'API is not reachable';}
}
