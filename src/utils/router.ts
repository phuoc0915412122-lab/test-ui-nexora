/**
 * Hash-based SPA Router for NEXORA Educational Portal
 * Preserves all 15 active routes (#/home, #/to-hop, #/nganh, #/truong, #/tinh-diem, ...)
 */

export type ViewRoute =
  | 'home'
  | 'co-van'
  | 'to-hop'
  | 'to-hop-detail'
  | 'nganh'
  | 'nganh-detail'
  | 'truong'
  | 'truong-detail'
  | 'tinh-diem'
  | 'diem-chuan'
  | 'hoc-phi'
  | 'ban-do'
  | 'so-sanh'
  | 'nguon-du-lieu'
  | 'lich-thi'
  | 'thi-truong';

export const VALID_SPA_ROUTES: readonly ViewRoute[] = [
  'home',
  'co-van',
  'to-hop',
  'to-hop-detail',
  'nganh',
  'nganh-detail',
  'truong',
  'truong-detail',
  'tinh-diem',
  'diem-chuan',
  'hoc-phi',
  'ban-do',
  'so-sanh',
  'nguon-du-lieu',
  'lich-thi',
  'thi-truong',
];

export interface ParsedHashRouteState {
  route: ViewRoute;
  comboId?: string;
  schoolCode?: string;
  focusedMajor?: string;
  focusedCampusId?: string;
  calcSchoolCode?: string;
  majorCode?: string;
  nganhTab?: 'catalog' | 'curriculum';
}

export function parseHashRouteState(): ParsedHashRouteState {
  if (typeof window === 'undefined') return { route: 'home' };
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!rawHash) return { route: 'home' };

  const [hashPath, queryPart] = rawHash.split('?');
  const searchParams = new URLSearchParams(queryPart || '');
  const campusParam = searchParams.get('campus') || undefined;
  const calcSchoolParam = searchParams.get('school')?.toUpperCase().trim() || undefined;
  const tabParam = searchParams.get('tab');
  const nganhTab: 'catalog' | 'curriculum' = tabParam === 'curriculum' ? 'curriculum' : 'catalog';

  const segments = hashPath
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });

  const base = segments[0] as ViewRoute;
  const param = segments.slice(1).join('/');

  if (base === 'to-hop' && param) {
    return { route: 'to-hop-detail', comboId: param.toUpperCase() };
  }
  if (base === 'truong' && param) {
    if (param.includes(':')) {
      const [code, ...rest] = param.split(':');
      return {
        route: 'truong-detail',
        schoolCode: code.toUpperCase(),
        focusedMajor: rest.join(':'),
        focusedCampusId: campusParam,
      };
    }
    return {
      route: 'truong-detail',
      schoolCode: param.toUpperCase(),
      focusedCampusId: campusParam,
    };
  }
  if (base === 'nganh' && param) {
    return { route: 'nganh-detail', majorCode: param };
  }
  if (base === 'nganh') {
    return { route: 'nganh', nganhTab };
  }
  if (base === 'tinh-diem') {
    return { route: 'tinh-diem', calcSchoolCode: calcSchoolParam };
  }
  if (VALID_SPA_ROUTES.includes(base)) {
    return { route: base };
  }
  return { route: 'home' };
}

export function buildHashUrlForRoute(
  route: ViewRoute,
  opts: {
    comboId: string;
    schoolCode: string;
    focusedMajor: string;
    focusedCampusId?: string;
    calcSchoolCode?: string;
    majorCode: string;
  },
  explicitParam?: string
): string {
  if (route === 'to-hop-detail') {
    const c = (explicitParam || opts.comboId || 'A00').toUpperCase();
    return `#/to-hop/${encodeURIComponent(c)}`;
  }
  if (route === 'truong-detail') {
    if (explicitParam && explicitParam.includes('?')) {
      const [codePart, queryPart] = explicitParam.split('?');
      return `#/truong/${encodeURIComponent(codePart)}?${queryPart}`;
    }
    const p = explicitParam || (opts.focusedMajor ? `${opts.schoolCode}:${opts.focusedMajor}` : opts.schoolCode);
    const campusSuffix =
      !explicitParam && opts.focusedCampusId ? `?campus=${encodeURIComponent(opts.focusedCampusId)}` : '';
    return `#/truong/${encodeURIComponent(p)}${campusSuffix}`;
  }
  if (route === 'tinh-diem') {
    if (explicitParam && explicitParam.includes('school=')) {
      return `#/tinh-diem?${explicitParam.replace(/^\?/, '')}`;
    }
    if (explicitParam) {
      return `#/tinh-diem?school=${encodeURIComponent(explicitParam.toUpperCase())}`;
    }
    return opts.calcSchoolCode ? `#/tinh-diem?school=${encodeURIComponent(opts.calcSchoolCode)}` : '#/tinh-diem';
  }
  if (route === 'nganh-detail') {
    const m = explicitParam || opts.majorCode || '7480201';
    return `#/nganh/${encodeURIComponent(m)}`;
  }
  if (route === 'nganh' && explicitParam === 'curriculum') {
    return '#/nganh?tab=curriculum';
  }
  return `#/${route}`;
}
