import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import type { Institution } from '../data/admissionsAuditedEngine';
import {
  getCampusesForInstitution,
  type CampusProfileEntry,
} from '../data/campusNetworkCatalog';
import {
  getRegionFromProvinceCity,
  normalizeProvinceKey,
  removeVietnameseTones,
  resolveProvinceAlias,
  type VietnamRegion,
} from '../services/unifiedSearchEngine';
import { resolveInstitutionCategoryBadge } from './admissionsFormatters';
import { getVerifiedSchoolTuitionProfile } from './tuitionProfileResolver';

export interface CampusDirectoryEntry {
  entryKey: string;
  institution: Institution;
  institutionCode: string;
  campusId?: string;
  branchBadge?: string;
  displayName: string;
  shortBranchLabel?: string;
  province: string;
  region: VietnamRegion;
  address: string;
  isBranchProjection: boolean;
  isPrimaryCampus: boolean;
  tuitionRangeAnnualMln?: [number, number];
  tuitionMidpointMln?: number;
  tuitionTextOverride?: string;
  officialUrl: string;
  tuitionUrl?: string;
  provinceAliasNote?: string;
}

const SKIP_CAMPUS_IDS_DUPLICATED_BY_BRANCH_CODES = new Set([
  'NTH_HCM', // Already represented independently by NTS in AUDITED_INSTITUTIONS_300
  'YHB_THANH_HOA', // Already represented independently by YHT in AUDITED_INSTITUTIONS_300
]);

function projectInstitutionCampuses(inst: Institution): CampusDirectoryEntry[] {
  const code = inst.institution_code.toUpperCase();
  const rawCampuses = getCampusesForInstitution(code);

  // NTS and YHT are already dedicated BRANCH_CAMPUS records in 02_institutions.json
  if (code === 'NTS' || code === 'YHT' || rawCampuses.length === 0) {
    return [
      {
        entryKey: code,
        institution: inst,
        institutionCode: code,
        displayName: inst.official_name,
        province: inst.verified_province_city,
        region: getRegionFromProvinceCity(inst.verified_province_city),
        address: inst.detailed_address_and_history,
        isBranchProjection: false,
        isPrimaryCampus: true,
        officialUrl: inst.official_scheme_or_cutoff_url,
      },
    ];
  }

  // Filter out campuses already separated as independent codes or same-province sub-zones (TCT)
  const primaryCampus = rawCampuses.find((c) => c.isPrimary);
  const primaryProvinceKey = normalizeProvinceKey(primaryCampus?.province || inst.verified_province_city);
  const projected: CampusProfileEntry[] = [];
  for (const campus of rawCampuses) {
    if (SKIP_CAMPUS_IDS_DUPLICATED_BY_BRANCH_CODES.has(campus.campusId)) continue;
    const campusProvKey = normalizeProvinceKey(campus.province);
    if (!campus.isPrimary && campusProvKey === primaryProvinceKey) {
      // Keep same-province zones (e.g. TCT Khu I / Hòa An / Sóc Trăng) consolidated on primary card
      continue;
    }
    projected.push(campus);
  }

  if (projected.length === 0) {
    return [
      {
        entryKey: code,
        institution: inst,
        institutionCode: code,
        displayName: inst.official_name,
        province: inst.verified_province_city,
        region: getRegionFromProvinceCity(inst.verified_province_city),
        address: inst.detailed_address_and_history,
        isBranchProjection: false,
        isPrimaryCampus: true,
        officialUrl: inst.official_scheme_or_cutoff_url,
      },
    ];
  }

  return projected.map((campus) => ({
    entryKey: campus.campusId,
    institution: inst,
    institutionCode: code,
    campusId: campus.campusId,
    branchBadge: campus.branchBadge,
    displayName: campus.displayName,
    shortBranchLabel: campus.shortBranchLabel,
    province: campus.province,
    region: getRegionFromProvinceCity(campus.province),
    address: campus.address,
    isBranchProjection: !campus.isPrimary,
    isPrimaryCampus: campus.isPrimary,
    tuitionRangeAnnualMln: campus.tuitionRangeAnnualMln,
    tuitionMidpointMln: campus.tuitionMidpointMln,
    tuitionTextOverride: campus.tuitionText,
    officialUrl: campus.officialUrl || inst.official_scheme_or_cutoff_url,
    tuitionUrl: campus.tuitionUrl,
  }));
}

let cachedEntries: CampusDirectoryEntry[] | null = null;

export function getAllCampusDirectoryEntries(): CampusDirectoryEntry[] {
  if (cachedEntries) return cachedEntries;
  cachedEntries = AUDITED_INSTITUTIONS_300.flatMap((inst) => projectInstitutionCampuses(inst));
  return cachedEntries;
}

export function filterCampusDirectoryEntries(params: {
  searchQuery?: string;
  location?: string;
  region?: 'ALL' | 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL';
  sector?: string;
  statusCategory?: string;
  includeMergedOrDuplicate?: boolean;
}): CampusDirectoryEntry[] {
  const all = getAllCampusDirectoryEntries();
  const rawQuery = String(params.searchQuery || '').trim();
  const qNorm = removeVietnameseTones(rawQuery);
  const queryAlias = resolveProvinceAlias(rawQuery);
  const loc = String(params.location || '').trim();
  const locAlias = loc && loc !== 'All' && loc !== 'ALL' ? resolveProvinceAlias(loc) : null;
  const locKey = loc && loc !== 'All' && loc !== 'ALL' ? normalizeProvinceKey(loc) : '';
  const regionFilter = params.region && params.region !== 'ALL' ? params.region : null;

  return all
    .filter((entry) => {
      const u = entry.institution;
      if (
        !params.includeMergedOrDuplicate &&
        (u.institution_status === 'MERGED_HISTORICAL' ||
          u.institution_status === 'DUPLICATE_BRANCH_ROW')
      ) {
        return false;
      }
      if (params.sector && params.sector !== 'All' && params.sector !== 'ALL') {
        if (u.primary_sector !== params.sector) return false;
      }
      if (params.statusCategory && params.statusCategory !== 'All' && params.statusCategory !== 'ALL') {
        const badge = resolveInstitutionCategoryBadge(u);
        if (badge.categoryKey !== params.statusCategory) return false;
      }
      if (regionFilter) {
        if (entry.region !== regionFilter) return false;
      }
      if (locKey) {
        const entryProvKey = normalizeProvinceKey(entry.province);
        const matchLoc =
          entryProvKey === locKey ||
          entryProvKey.includes(locKey) ||
          locKey.includes(entryProvKey) ||
          (locAlias?.province34 ? normalizeProvinceKey(locAlias.province34) === entryProvKey : false);
        if (!matchLoc) return false;
      }
      if (qNorm) {
        const haystack = removeVietnameseTones(
          [
            entry.institutionCode,
            entry.branchBadge || '',
            entry.displayName,
            u.official_name,
            entry.province,
            entry.address,
          ].join(' ')
        );
        const matchText = haystack.includes(qNorm);
        const matchQueryAlias =
          queryAlias.matched &&
          queryAlias.province34 &&
          normalizeProvinceKey(entry.province) === normalizeProvinceKey(queryAlias.province34);
        if (!matchText && !matchQueryAlias) return false;
      }
      return true;
    })
    .map((entry) => {
      const aliasNote =
        locAlias?.isLegacyAlias && locAlias.note
          ? locAlias.note
          : queryAlias.isLegacyAlias &&
              queryAlias.province34 &&
              normalizeProvinceKey(entry.province) === normalizeProvinceKey(queryAlias.province34)
            ? queryAlias.note
            : undefined;
      return aliasNote ? { ...entry, provinceAliasNote: aliasNote } : entry;
    });
}

export function resolveTuitionRepresentativeAnnualMln(entry: CampusDirectoryEntry): number {
  if (typeof entry.tuitionMidpointMln === 'number') {
    return entry.tuitionMidpointMln;
  }
  const u = entry.institution;
  const prof = getVerifiedSchoolTuitionProfile(u);
  if (prof.isSpecial) return 0;
  const nums = (prof.shortRange.replace(/,/g, '.').match(/\d+(?:\.\d+)?/g) || []).map(Number);
  if (nums.length >= 2) return Number(((nums[0] + nums[1]) / 2).toFixed(1));
  if (nums.length === 1) return nums[0];
  return 28;
}
