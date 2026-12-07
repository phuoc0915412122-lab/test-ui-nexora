import curriculumCatalogRaw from '../data/curriculumCatalog.json';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { resolveCatalogMajorByKey, resolveStandard7DigitMajorCode } from './careerCatalog';

const normalizeFacultyDisplayKey = (name: string): string =>
  String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[–—\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();

export interface CurriculumCourse {
  code: string;
  name: string;
  credits: number;
  semester?: number;
  group?: string;
  prereq?: string;
  desc?: string;
}

export interface CurriculumMajorProgram {
  majorCode: string;
  majorName: string;
  facultyId: string;
  facultyName: string;
  programType: string;
  totalCreditsTarget: number;
  sourceLabel: 'Chính thức từ trường' | 'Theo đề án tuyển sinh trường';
  isOfficialCourseTable?: boolean;
  sourceUrl?: string;
  moetGroupCode?: string;
  courses: CurriculumCourse[];
}

export interface CurriculumFacultyGroup {
  facultyId: string;
  facultyName: string;
  majors: CurriculumMajorProgram[];
}

export interface InstitutionCurriculumModel {
  schoolCode: string;
  schoolName: string;
  sourceUrl?: string;
  faculties: CurriculumFacultyGroup[];
  allMajors: CurriculumMajorProgram[];
}

interface CatalogOfficialMajorJson {
  majorCode: string;
  majorName: string;
  programType?: string;
  totalCreditsTarget?: number;
  courses: CurriculumCourse[];
}

interface CatalogOfficialFacultyJson {
  facultyId: string;
  facultyName: string;
  majors: CatalogOfficialMajorJson[];
}

interface CatalogOfficialSchoolJson {
  schoolName: string;
  sourceLabel: string;
  sourceUrl?: string;
  faculties: CatalogOfficialFacultyJson[];
}

interface CatalogTemplateJson {
  groupName: string;
  facultyFallback: string;
  courses: CurriculumCourse[];
}

const catalogData = curriculumCatalogRaw as unknown as {
  officialSchools: Record<string, CatalogOfficialSchoolJson>;
  moetGroupTemplates: Record<string, CatalogTemplateJson>;
};

function normalizeKey(str: string): string {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function inferMoet4Prefix(majorCode: string, majorName: string): string {
  if (/^\d{7}$/.test(majorCode)) {
    const p4 = majorCode.slice(0, 4);
    if (catalogData.moetGroupTemplates[p4]) return p4;
    if (p4 === '7310') return '7340';
    if (p4 === '7580' || p4 === '7510') return '7520';
    if (p4 === '7620' || p4 === '7420') return 'DEFAULT';
  }
  const norm = normalizeKey(majorName);
  if (/(cong nghe thong tin|khoa hoc may tinh|ky thuat phan mem|tri tue nhan tao|an toan thong tin|du lieu|mang may tinh)/.test(norm)) return '7480';
  if (/(ky thuat|co khi|dien|dien tu|tu dong hoa|o to|ban dan|vi mach|xay dung|kien truc)/.test(norm)) return '7520';
  if (/(kinh te|quan tri|tai chinh|ngan hang|ke toan|kiem toan|marketing|logistics|thuong mai|kinh doanh)/.test(norm)) return '7340';
  if (/(y khoa|duoc|dieu duong|rang ham mat|y hoc|xet nghiem|suc khoe)/.test(norm)) return '7720';
  if (/(su pham|giao duc)/.test(norm)) return '7140';
  if (/(luat|phap ly|kiem sat)/.test(norm)) return '7380';
  if (/(ngon ngu|tieng anh|tieng trung|tieng nhat|tieng han|van hoc|bao chi|truyen thong)/.test(norm)) return '7220';
  return 'DEFAULT';
}

function inferFacultyFromMajor(
  majorName: string,
  template: CatalogTemplateJson,
  schoolCode?: string
): { facultyId: string; facultyName: string } {
  const norm = normalizeKey(majorName);
  const codeUpper = String(schoolCode || '').toUpperCase();

  if (codeUpper === 'BKA') {
    if (/(cong nghe thong tin|khoa hoc may tinh|ky thuat may tinh|phan mem|tri tue nhan tao|an toan|du lieu|it e10|it1|it2)/.test(norm)) {
      return { facultyId: 'BKA_SOICT', facultyName: 'Trường Công nghệ Thông tin và Truyền thông (SOICT)' };
    }
    if (/(dien|dien tu|tu dong|vi mach|nano|et1|et2|ee2|ee e8)/.test(norm)) {
      return { facultyId: 'BKA_SEEE', facultyName: 'Trường Điện - Điện tử (SEEE)' };
    }
    if (/(co khi|o to|nhiet|co dien tu|hang khong|me1|te1)/.test(norm)) {
      return { facultyId: 'BKA_SME', facultyName: 'Trường Cơ khí (SME)' };
    }
    if (/(hoa|sinh|thuc pham|my pham|moi truong|ch e20|bf)/.test(norm)) {
      return { facultyId: 'BKA_SCLS', facultyName: 'Trường Hóa và Khoa học sự sống (SCLS)' };
    }
    if (/(kinh te|quan tri|tai chinh|ke toan|logistics|thuong mai|em e17)/.test(norm)) {
      return { facultyId: 'BKA_SEM', facultyName: 'Trường Kinh tế (SEM)' };
    }
    if (/(tam ly|su pham|giao duc|ed5)/.test(norm)) {
      return { facultyId: 'BKA_FED', facultyName: 'Khoa Khoa học và Công nghệ Giáo dục (FED)' };
    }
  }

  if (/(cong nghe thong tin|khoa hoc may tinh|phan mem|tri tue nhan tao|an toan|du lieu)/.test(norm)) {
    return { facultyId: 'FAC_CNTT', facultyName: 'Khoa Công nghệ thông tin' };
  }
  if (/(co khi|dien|tu dong|o to|nhiet|co dien tu|ban dan|vi mach)/.test(norm)) {
    return { facultyId: 'FAC_KT', facultyName: 'Khoa Kỹ thuật - Công nghệ' };
  }
  if (/(kinh te|quan tri|tai chinh|ngan hang|ke toan|marketing|logistics|thuong mai)/.test(norm)) {
    return { facultyId: 'FAC_KTQL', facultyName: 'Khoa Kinh tế - Quản trị' };
  }
  if (/(y khoa|duoc|dieu duong|rang ham mat|y hoc|y te)/.test(norm)) {
    return { facultyId: 'FAC_YDUOC', facultyName: 'Khoa Y - Dược' };
  }
  if (/(su pham|giao duc)/.test(norm)) {
    return { facultyId: 'FAC_SP', facultyName: 'Khoa Sư phạm' };
  }
  if (/(luat|phap ly)/.test(norm)) {
    return { facultyId: 'FAC_LUAT', facultyName: 'Khoa Luật' };
  }
  if (/(ngon ngu|tieng |van hoc|bao chi|du lich|quan he quoc te)/.test(norm)) {
    return { facultyId: 'FAC_NNXH', facultyName: 'Khoa Ngoại ngữ & KHXH' };
  }
  if (/(nong|lam|ngu|thuy san|thuc pham|sinh hoc)/.test(norm)) {
    return { facultyId: 'FAC_NLS', facultyName: 'Khoa Nông nghiệp & Sinh học' };
  }
  if (/(kien truc|xay dung|thiet ke|my thuat|am nhac|san khau)/.test(norm)) {
    return { facultyId: 'FAC_KTNT', facultyName: 'Khoa Kiến trúc & Nghệ thuật' };
  }
  if (/(an ninh|canh sat|quan su|chinh tri|hau can|pccc)/.test(norm)) {
    return { facultyId: 'FAC_ANQP', facultyName: 'Khoa Nghiệp vụ An ninh - Quốc phòng' };
  }
  return {
    facultyId: `FAC_${inferMoet4Prefix('', majorName)}`,
    facultyName: template.facultyFallback,
  };
}

function inferProgramTypeLabel(majorName: string): string {
  const norm = normalizeKey(majorName);
  if (/(^| )([a-z]{1,3} e[0-9]+|elitech)( |$)/.test(norm) || /(tien tien|tt)/.test(norm)) {
    return 'Chương trình ELITECH / Tiên tiến';
  }
  if (/(chat luong cao|clc)/.test(norm)) return 'Chất lượng cao';
  if (/(tieng anh|quoc te|lien ket)/.test(norm)) return 'Giảng dạy Tiếng Anh / Quốc tế';
  return 'Chương trình chuẩn';
}

const curriculumCache = new Map<string, InstitutionCurriculumModel>();

export function getInstitutionCurriculum(rawSchoolCode: string): InstitutionCurriculumModel {
  const schoolCode = String(rawSchoolCode || 'TCT').trim().toUpperCase();
  const cached = curriculumCache.get(schoolCode);
  if (cached) return cached;

  const instMeta = AUDITED_INSTITUTIONS_300.find((i) => i.code.toUpperCase() === schoolCode);
  const officialEntry = catalogData.officialSchools[schoolCode];
  const schoolName = officialEntry?.schoolName || instMeta?.official_name || schoolCode;
  const sourceUrl = officialEntry?.sourceUrl || instMeta?.official_scheme_or_cutoff_url;

  const facultyMap = new Map<string, CurriculumFacultyGroup>();
  const facultyByNormalizedName = new Map<string, CurriculumFacultyGroup>();
  const seenMajorKeys = new Set<string>();

  // 1. Nạp dữ liệu chính thức từ trường (nếu nằm trong danh sách trường trọng điểm đã trích xuất khung CTĐT)
  if (officialEntry) {
    for (const fac of officialEntry.faculties) {
      const majorsList: CurriculumMajorProgram[] = fac.majors.map((m) => {
        seenMajorKeys.add(normalizeKey(m.majorName));
        seenMajorKeys.add(m.majorCode);
        return {
          majorCode: m.majorCode,
          majorName: m.majorName,
          facultyId: fac.facultyId,
          facultyName: fac.facultyName,
          programType: m.programType || 'Chương trình chuẩn',
          totalCreditsTarget: m.totalCreditsTarget || 135,
          sourceLabel: 'Chính thức từ trường',
          isOfficialCourseTable: true,
          sourceUrl: officialEntry.sourceUrl,
          courses: m.courses,
        };
      });
      const facObj: CurriculumFacultyGroup = {
        facultyId: fac.facultyId,
        facultyName: fac.facultyName,
        majors: majorsList,
      };
      facultyMap.set(fac.facultyId, facObj);
      facultyByNormalizedName.set(normalizeFacultyDisplayKey(fac.facultyName), facObj);
    }
  }

  // 2. Bổ sung đầy đủ các ngành xét tuyển thực tế của trường từ AUDITED_MAJOR_METHOD_SCORING_DB theo khung chuẩn nhóm ngành Bộ GD&ĐT
  const schoolRecords = AUDITED_MAJOR_METHOD_SCORING_DB.filter(
    (r) => r.institution_code.toUpperCase() === schoolCode
  );

  for (const rec of schoolRecords) {
    const cleanName = rec.audited_major_name.trim();
    const normName = normalizeKey(cleanName);
    if (!normName || seenMajorKeys.has(normName)) continue;

    const resolvedCatalog = resolveCatalogMajorByKey(cleanName);
    const std7 = resolveStandard7DigitMajorCode(cleanName, instMeta?.primary_sector);
    const prog7 = String(rec.program_id || '').match(/(?:_|^)(\d{7})(?:$|_)/)?.[1];
    const majorCode =
      resolvedCatalog?.codeTT09 && /^\d{7}$/.test(resolvedCatalog.codeTT09)
        ? resolvedCatalog.codeTT09
        : /^\d{7}$/.test(std7)
          ? std7
          : prog7 || rec.program_id || 'Chính quy';

    if (/^\d{7}$/.test(majorCode) && seenMajorKeys.has(majorCode) && !officialEntry) {
      // keep additional specialized tracks unless duplicate name
    }
    seenMajorKeys.add(normName);

    const prefix4 = inferMoet4Prefix(majorCode, cleanName);
    const template = catalogData.moetGroupTemplates[prefix4] || catalogData.moetGroupTemplates.DEFAULT;
    const { facultyId, facultyName } = inferFacultyFromMajor(cleanName, template, schoolCode);
    const normFacKey = normalizeFacultyDisplayKey(facultyName);

    let facGroup = facultyMap.get(facultyId) || facultyByNormalizedName.get(normFacKey);
    if (!facGroup) {
      facGroup = { facultyId, facultyName, majors: [] };
      facultyMap.set(facultyId, facGroup);
      facultyByNormalizedName.set(normFacKey, facGroup);
    }

    const isPreschool = majorCode === '7140201' || /mam non/i.test(normName);

    facGroup.majors.push({
      majorCode,
      majorName: cleanName,
      facultyId: facGroup.facultyId,
      facultyName: facGroup.facultyName,
      programType: inferProgramTypeLabel(cleanName),
      totalCreditsTarget: prefix4 === '7720' ? 180 : prefix4 === '7520' || prefix4 === '7480' ? 145 : 132,
      sourceLabel: 'Theo đề án tuyển sinh trường',
      isOfficialCourseTable: false,
      sourceUrl: instMeta?.official_scheme_or_cutoff_url,
      moetGroupCode: isPreschool ? 'Nhóm ngành Giáo dục Mầm non (mã 7140201)' : template.groupName,
      courses: [],
    });
  }

  const faculties = Array.from(facultyMap.values()).filter((f) => f.majors.length > 0);
  if (faculties.length === 0) {
    const defTemplate = catalogData.moetGroupTemplates.DEFAULT;
    faculties.push({
      facultyId: 'FAC_DEFAULT',
      facultyName: defTemplate.facultyFallback,
      majors: [
        {
          majorCode: 'Chính quy',
          majorName: 'Ngành đào tạo đại học chính quy',
          facultyId: 'FAC_DEFAULT',
          facultyName: defTemplate.facultyFallback,
          programType: 'Chương trình chuẩn',
          totalCreditsTarget: 132,
          sourceLabel: 'Theo đề án tuyển sinh trường',
          isOfficialCourseTable: false,
          sourceUrl,
          moetGroupCode: defTemplate.groupName,
          courses: [],
        },
      ],
    });
  }

  const allMajors = faculties.flatMap((f) => f.majors);
  const model: InstitutionCurriculumModel = {
    schoolCode,
    schoolName,
    sourceUrl,
    faculties,
    allMajors,
  };
  curriculumCache.set(schoolCode, model);
  return model;
}

export function getAllCurriculumInstitutions(): Array<{ code: string; name: string; city: string; hasOfficial: boolean }> {
  return AUDITED_INSTITUTIONS_300.map((inst) => ({
    code: inst.code,
    name: inst.official_name,
    city: inst.verified_province_city || '',
    hasOfficial: Boolean(catalogData.officialSchools[inst.code.toUpperCase()]),
  }));
}
