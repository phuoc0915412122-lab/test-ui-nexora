import { INSTITUTION_CODE_ALIASES } from './auditedInstitutionsData';

/**
 * Primary English / common acronyms mapped from official MOET institution codes.
 * Strictly sourced from verified Vietnamese university names and international abbreviations.
 */
export const INSTITUTION_PRIMARY_ACRONYMS: Record<string, string> = {
  TCT: 'CTU',
  BKA: 'HUST',
  KHA: 'NEU',
  NTH: 'FTU',
  NTS: 'FTU2',
  KSA: 'UEH',
  KSV: 'UEH',
  QSB: 'HCMUT',
  QSC: 'UIT',
  QST: 'HCMUS',
  QHT: 'HUS',
  QHX: 'USSH-HN',
  QSX: 'USSH-HCM',
  QHI: 'UET',
  QHF: 'ULIS',
  YHB: 'HMU',
  YHT: 'HMU-TH',
  YDS: 'UMP',
  YCT: 'CTUMP',
  SPH: 'HNUE',
  SPS: 'HCMUE',
  SPK: 'HCMUTE',
  BVH: 'PTIT',
  DDK: 'DUT',
  DDQ: 'DUE',
  DDS: 'UED',
  DDF: 'UFL',
  HQT: 'DAV',
  LPH: 'HLU',
  LPS: 'ULAW',
  XDA: 'HUCE',
  MTU: 'MTU',
  GHA: 'UTC',
  GSA: 'UTC2',
  UTH: 'UTH',
  TLA: 'TLU',
  TLS: 'TLU2',
  HVN: 'VNUA',
  NLS: 'NLU',
  DTT: 'TDTU',
  DVL: 'VLU',
  DCN: 'HaUI',
  IUH: 'IUH',
  HTC: 'AOF',
  NHH: 'HVNH',
  NHS: 'HUB',
  HBT: 'AJC',
  HHA: 'VMU',
  TMU: 'TMU',
  SGD: 'SGU',
  MBS: 'OU',
  HSU: 'HSU',
  FPT: 'FPTU',
  RMU: 'RMIT',
  CMC: 'CMC',
  PVU: 'PVU',
  SIU: 'SIU',
  DSG: 'STU',
  DMS: 'UFM',
  UEF: 'UEF',
  KMA: 'ACTVN',
  KTS: 'UAH',
  KTA: 'HAU',
  VKU: 'VKU',
};

const ALIASES_BY_INSTITUTION_CODE = (() => {
  const map = new Map<string, Set<string>>();
  const addAlias = (code: string, alias: string) => {
    const upCode = code.toUpperCase().trim();
    const cleanAlias = alias.trim();
    if (!upCode || !cleanAlias) return;
    if (!map.has(upCode)) map.set(upCode, new Set<string>());
    map.get(upCode)!.add(cleanAlias);
  };

  for (const [code, primary] of Object.entries(INSTITUTION_PRIMARY_ACRONYMS)) {
    addAlias(code, primary);
  }
  for (const [alias, targetCode] of Object.entries(INSTITUTION_CODE_ALIASES)) {
    addAlias(targetCode, alias);
  }

  // Additional verified abbreviations / sub-variant aliases
  const extraAliases: Record<string, string[]> = {
    TCT: ['CTU', 'Can Tho University', 'DH Can Tho'],
    BKA: ['HUST', 'Bach Khoa Ha Noi', 'BKHN'],
    KHA: ['NEU', 'Kinh te Quoc dan'],
    NTH: ['FTU', 'Ngoai thuong'],
    NTS: ['FTU2', 'Ngoai thuong Co so 2'],
    KSA: ['UEH', 'Kinh te TP.HCM'],
    KSV: ['UEH', 'UEH Vinh Long', 'Kinh te TP.HCM Vinh Long'],
    QSB: ['HCMUT', 'Bach Khoa TP.HCM', 'BK TPHCM'],
    QSC: ['UIT', 'CNTT DHQG'],
    QST: ['HCMUS', 'Tu nhien TP.HCM'],
    QHT: ['HUS', 'VNU-HUS', 'Tu nhien Ha Noi'],
    QHX: ['USSH', 'USSH-HN', 'Nhan van Ha Noi'],
    QSX: ['USSH', 'USSH-HCM', 'Nhan van TP.HCM'],
    QHI: ['UET', 'VNU-UET', 'Cong nghe DHQGHN'],
    QHF: ['ULIS', 'VNU-ULIS'],
    YHB: ['HMU', 'YHN', 'Y Ha Noi'],
    YDS: ['UMP', 'DHYD', 'Y Duoc TP.HCM'],
    YCT: ['CTUMP', 'Y Duoc Can Tho'],
    SPH: ['HNUE', 'SP Ha Noi'],
    SPS: ['HCMUE', 'SP TP.HCM'],
    SPK: ['HCMUTE', 'SPKT', 'Su pham Ky thuat TP.HCM'],
    BVH: ['PTIT', 'Buu chinh Vien thong'],
    DDK: ['DUT', 'Bach Khoa Da Nang'],
    HQT: ['DAV', 'Hoc vien Ngoai giao'],
    LPH: ['HLU', 'Luat Ha Noi'],
    LPS: ['ULAW', 'Luat TP.HCM'],
    XDA: ['HUCE', 'Xay dung Ha Noi'],
    GHA: ['UTC', 'GTVT Ha Noi'],
    TLA: ['TLU', 'Thuy loi'],
    HVN: ['VNUA', 'Nong nghiep Viet Nam'],
    NLS: ['NLU', 'Nong Lam TP.HCM'],
    DTT: ['TDTU', 'Ton Duc Thang'],
    DVL: ['VLU', 'Van Lang'],
    DCN: ['HaUI', 'Cong nghiep Ha Noi'],
    HTC: ['AOF', 'HVTC', 'Hoc vien Tai chinh'],
    NHH: ['HVNH', 'BAV', 'Hoc vien Ngan hang'],
    NHS: ['HUB', 'Ngan hang TP.HCM'],
    HBT: ['AJC', 'Bao chi Tuyen truyen'],
    HHA: ['VMU', 'VIMARU', 'Hang hai'],
    FPT: ['FPTU', 'Dai hoc FPT'],
    RMU: ['RMIT', 'RMIT Vietnam'],
    MBS: ['OU', 'HCMCOU', 'Mo TP.HCM'],
  };

  for (const [code, list] of Object.entries(extraAliases)) {
    for (const item of list) addAlias(code, item);
  }

  return map;
})();

export function getPrimaryAcronym(institutionCode?: string): string | undefined {
  const code = String(institutionCode || '').toUpperCase().trim();
  return INSTITUTION_PRIMARY_ACRONYMS[code];
}

export function getSearchAliasesForCode(institutionCode?: string): string[] {
  const code = String(institutionCode || '').toUpperCase().trim();
  const set = ALIASES_BY_INSTITUTION_CODE.get(code);
  return set ? Array.from(set) : [];
}

/**
 * Higher score when user's trimmed query matches an exact MOET code or primary acronym
 * (e.g. searching "CTU" puts TCT / CTU zones before ICTU substring matches).
 */
export function resolveAcronymExactMatchScore(
  normQuery: string,
  institutionCode: string,
  branchBadge?: string
): number {
  if (!normQuery) return 0;
  const q = normQuery.toLowerCase().trim();
  const code = institutionCode.toLowerCase().trim();
  const badge = String(branchBadge || '').toLowerCase().trim();
  const primaryAcronym = (getPrimaryAcronym(institutionCode) || '').toLowerCase();
  const aliases = getSearchAliasesForCode(institutionCode).map((a) => a.toLowerCase().trim());

  if (q === code || q === primaryAcronym) return 1000;
  if (badge && q === badge) return 950;
  if (aliases.includes(q)) return 850;
  if (primaryAcronym && primaryAcronym.startsWith(q) && q.length >= 2) return 400;
  if (code.startsWith(q) && q.length >= 2) return 350;
  if (aliases.some((a) => a.startsWith(q)) && q.length >= 2) return 200;
  return 0;
}
