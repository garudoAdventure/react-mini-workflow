import type { HttpMethod } from '../../types/workflow';

/** 每種 HTTP method 的強調色，節點邊框、發光與連線顏色都從這裡取 */
export const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#4ade80',
  POST: '#a78bfa',
  PUT: '#fbbf24',
  DELETE: '#f87171',
};

export const DEFAULT_ACCENT = '#9ca3af';

export function getMethodColor(method: HttpMethod | undefined): string {
  return method ? METHOD_COLORS[method] ?? DEFAULT_ACCENT : DEFAULT_ACCENT;
}
