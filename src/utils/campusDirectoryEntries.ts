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
import {
  getPrimaryAcronym,
  getSearchAliasesForCode,
  resolveAcronymExactMatchScore,
} from '../data/universityAcronyms';
import { resolveInstitutionCategoryBadge } from './admissionsFormatters';
import { getVerifiedSchoolTuitionProfile } from './tuitionProfileResolver';

export interface CampusDirectoryEntry {
  entryKey: string;
  institution: Institution;
  institutionCode: string;
  acronym?: string;
  campusId?: string;
  branchBadge?: string;
  displayName: string;
  shortBranchLabel?: string;
  province: string;
  region: VietnamRegion;
  address: string;
  isBranchProjection: boolean;
  isSameProvinceZone: boolean;
  isPrimaryCampus: boolean;
  tuitionRangeAnnualMln?: [number, number];
  tuitionMidpointMln?: number;
  tuitionTextOverride?: string;
  branchCutoffSummary?: string;
  branchProgramCountLabel?: string;
  officialUrl: string;
  tuitionUrl?: string;
  provinceAliasNote?: string;
}

const SKIP_CAMPUS_IDS_DUPLICATED_BY_BRANCH_CODES = new Set([
  'NTH_HCM', // Already represented independently by NTS in AUDITED_INSTITUTIONS_300
  'YHB_THANH_HOA', // Already represented independently by YHT in AUDITED_INSTITUTIONS_300
  'KSA_VINH_LONG', // Already represented independently by KSV in AUDITED_INSTITUTIONS_300
]);

const DEDICATED_BRANCH_BADGE_BY_CODE: Record<string, { badge: string; shortLabel: string }> = {
  KSV: { badge: 'UEH · Vĩnh Long', shortLabel: 'Phân hiệu Vĩnh Long (ĐBSCL)' },
};

function projectInstitutionCampuses(inst: Institution): CampusDirectoryEntry[] {
  const code = inst.institution_code.toUpperCase();
  const acronym = getPrimaryAcronym(code);
  const rawCampuses = getCampusesForInstitution(code);

  // NTS, YHT and KSV are already dedicated BRANCH_CAMPUS records in 02_institutions.json
  if (code === 'NTS' || code === 'YHT' || code === 'KSV' || rawCampuses.length === 0) {
    const dedicated = DEDICATED_BRANCH_BADGE_BY_CODE[code];
    return [
      {
        entryKey: code,
        institution: inst,
        institutionCode: code,
        acronym,
        branchBadge: dedicated?.badge,
        displayName: inst.official_name,
        shortBranchLabel: dedicated?.shortLabel,
        province: inst.verified_province_city,
        region: getRegionFromProvinceCity(inst.verified_province_city),
        address: inst.detailed_address_and_history,
        isBranchProjection: false,
        isSameProvinceZone: false,
        isPrimaryCampus: true,
        officialUrl: inst.official_scheme_or_cutoff_url,
      },
    ];
  }

  // Keep distinct sub-zones/campuses visible separately (e.g. CTU · Khu II, CTU · Khu I, CTU · Hòa An, CTU · Sóc Trăng)
  const primaryCampus = rawCampuses.find((c) => c.isPrimary);
  const primaryProvinceKey = normalizeProvinceKey(primaryCampus?.province || inst.verified_province_city);
  const projected: CampusProfileEntry[] = [];
  for (const campus of rawCampuses) {
    if (SKIP_CAMPUS_IDS_DUPLICATED_BY_BRANCH_CODES.has(campus.campusId)) continue;
    projected.push(campus);
  }

  if (projected.length === 0) {
    return [
      {
        entryKey: code,
        institution: inst,
        institutionCode: code,
        acronym,
        displayName: inst.official_name,
        province: inst.verified_province_city,
        region: getRegionFromProvinceCity(inst.verified_province_city),
        address: inst.detailed_address_and_history,
        isBranchProjection: false,
        isSameProvinceZone: false,
        isPrimaryCampus: true,
        officialUrl: inst.official_scheme_or_cutoff_url,
      },
    ];
  }

  return projected.map((campus) => {
    const campusProvKey = normalizeProvinceKey(campus.province);
    return {
      entryKey: campus.campusId,
      institution: inst,
      institutionCode: code,
      acronym,
      campusId: campus.campusId,
      branchBadge: campus.branchBadge,
      displayName: campus.displayName,
      shortBranchLabel: campus.shortBranchLabel,
      province: campus.province,
      region: getRegionFromProvinceCity(campus.province),
      address: campus.address,
      isBranchProjection: !campus.isPrimary,
      isSameProvinceZone: !campus.isPrimary && campusProvKey === primaryProvinceKey,
      isPrimaryCampus: campus.isPrimary,
      tuitionRangeAnnualMln: campus.tuitionRangeAnnualMln,
      tuitionMidpointMln: campus.tuitionMidpointMln,
      tuitionTextOverride: campus.tuitionText,
      branchCutoffSummary: campus.branchCutoffSummary,
      branchProgramCountLabel: campus.branchProgramCountLabel,
      officialUrl: campus.officialUrl || inst.official_scheme_or_cutoff_url,
      tuitionUrl: campus.tuitionUrl,
    };
  });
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

  const filteredRaw = all.filter((entry) => {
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
    return true;
  });

  const isVnuEntry = (entry: CampusDirectoryEntry) =>
    entry.institution.institution_status === 'VNU_MEMBER' ||
    /^(QH|QS)/.test(entry.institutionCode);

  const buildPrimaryHaystack = (entry: CampusDirectoryEntry) => {
    const aliases = getSearchAliasesForCode(entry.institutionCode);
    const vnuAliases: string[] = [];
    if (isVnuEntry(entry)) {
      vnuAliases.push('dai hoc quoc gia', 'dhqg', 'vnu');
      if (/^QH/.test(entry.institutionCode)) vnuAliases.push('dai hoc quoc gia ha noi', 'dhqg ha noi');
      if (/^QS/.test(entry.institutionCode)) vnuAliases.push('dai hoc quoc gia tp ho chi minh', 'dhqg tphcm');
    }
    return removeVietnameseTones(
      [
        entry.institutionCode,
        entry.acronym || '',
        ...aliases,
        ...vnuAliases,
        entry.branchBadge || '',
        entry.displayName,
        entry.institution.official_name,
        entry.province,
      ].join(' ')
    );
  };

  let matchedEntries = filteredRaw;
  if (qNorm) {
    const primaryMatches = filteredRaw.filter((entry) => {
      const matchPrimary = buildPrimaryHaystack(entry).includes(qNorm);
      const matchQueryAlias =
        queryAlias.matched &&
        queryAlias.province34 &&
        normalizeProvinceKey(entry.province) === normalizeProvinceKey(queryAlias.province34);
      return matchPrimary || matchQueryAlias;
    });
    if (primaryMatches.length > 0) {
      matchedEntries = primaryMatches;
    } else {
      matchedEntries = filteredRaw.filter((entry) =>
        removeVietnameseTones(entry.address).includes(qNorm)
      );
    }
  }

  return matchedEntries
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
    })
    .sort((a, b) => {
      if (!qNorm) return 0;
      const scoreA = resolveAcronymExactMatchScore(qNorm, a.institutionCode, a.branchBadge);
      const scoreB = resolveAcronymExactMatchScore(qNorm, b.institutionCode, b.branchBadge);
      if (scoreB !== scoreA) return scoreB - scoreA;
      if (a.isPrimaryCampus !== b.isPrimaryCampus) return a.isPrimaryCampus ? -1 : 1;
      return 0;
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

export const ACTIVE_PRIMARY_INSTITUTION_COUNT: number = AUDITED_INSTITUTIONS_300.filter(
  (u) =>
    u.institution_status !== 'MERGED_HISTORICAL' &&
    u.institution_status !== 'DUPLICATE_BRANCH_ROW' &&
    u.institution_status !== 'BRANCH_CAMPUS'
).length;

export const ACTIVE_BRANCH_CODE_COUNT: number = AUDITED_INSTITUTIONS_300.filter(
  (u) => u.institution_status === 'BRANCH_CAMPUS'
).length;

export const ACTIVE_CAMPUS_COUNT: number = filterCampusDirectoryEntries({
  includeMergedOrDuplicate: false,
}).length;

export const EXTRA_SHARED_CODE_CAMPUS_COUNT: number =
  ACTIVE_CAMPUS_COUNT - ACTIVE_PRIMARY_INSTITUTION_COUNT - ACTIVE_BRANCH_CODE_COUNT;
