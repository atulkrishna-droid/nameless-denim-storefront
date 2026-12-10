export function titleFromPath(pathname: string): string {
  const segment = pathname.replace(/\/+$/, '').split('/').filter(Boolean).pop();
  if (!segment) return 'The Denim Project';
  if (segment === ':slug') return 'Journal article';
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
