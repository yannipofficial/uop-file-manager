export interface Breadcrumb {
  label: string;
  path: string;
}

export function buildBreadcrumbs(currentPath: string): Breadcrumb[] {
  if (!currentPath) return [];

  const sep = currentPath.includes('\\') ? '\\' : '/';
  const parts = currentPath.replace(/\\/g, '/').split('/').filter(Boolean);
  const rootPath = sep === '\\' ? currentPath.slice(0, 3) : '/';
  const rootLabel = sep === '\\' ? currentPath.slice(0, 3) : '/';

  const crumbs: Breadcrumb[] = [{ label: rootLabel, path: rootPath }];
  let accumulated = sep === '\\' ? currentPath.slice(0, 2) : '';

  for (const part of parts) {
    accumulated += (accumulated.endsWith('/') || accumulated.endsWith('\\') ? '' : '/') + part;
    crumbs.push({ label: part, path: accumulated });
  }

  return crumbs;
}
