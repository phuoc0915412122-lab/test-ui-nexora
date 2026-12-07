export interface MajorDurationInfo {
  years: number;
  label: string;
}

const THREE_YEAR_CAMPUS_CODES = new Set(['FPT', 'RMU', 'BUV']);

function foldVi(v: string): string {
  return String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
}

export function estimateMajorDurationYears(
  institutionCode: string,
  majorName: string,
  majorCode7?: string
): MajorDurationInfo {
  const code = String(institutionCode || '').toUpperCase().trim();
  const n = foldVi(majorName);
  const mc = String(majorCode7 || '').trim();

  if (THREE_YEAR_CAMPUS_CODES.has(code)) {
    return {
      years: 3,
      label: code === 'FPT' ? '3 năm (9 kỳ chuyên ngành)' : '3 năm',
    };
  }

  if (
    mc === '7720101' ||
    mc === '7720501' ||
    mc === '7720115' ||
    mc === '7720110' ||
    /\b(y khoa|bac si da khoa|bac si y khoa|bac si quan y|rang ham mat|y hoc co truyen|y hoc du phong)\b/.test(n)
  ) {
    return { years: 6, label: '6 năm' };
  }

  if (
    mc === '7720201' ||
    mc === '7580101' ||
    mc === '7640101' ||
    /\b(duoc hoc|kien truc|quy hoach vung|thu y|bac si thu y|pfiev|ky su chat luong cao|ky su hang khong|ky thuat tau thuy)\b/.test(n)
  ) {
    return { years: 5, label: '5 năm' };
  }

  if (/\b(cong nghe ky thuat|ky thuat )\b/.test(n) && !/\b(phan mem|may tinh|xet nghiem|hinh anh|phuc hoi|y hoc|duoc)\b/.test(n)) {
    return { years: 4.5, label: '4,5 năm' };
  }

  return { years: 4, label: '4 năm' };
}

export function estimateAnnualLivingCostMln(province?: string, isMilitaryOrPolice = false): number {
  if (isMilitaryOrPolice) return 0;
  const p = foldVi(province || '');
  if (p.includes('ha noi') || p.includes('ho chi minh') || p.includes('tp.hcm')) {
    return 54;
  }
  if (p.includes('da nang') || p.includes('can tho') || p.includes('hai phong') || p.includes('hue')) {
    return 42;
  }
  return 34;
}

export function resolveMajorSectorGroupLabel(
  majorName: string,
  majorCode7?: string,
  fallbackSector?: string
): string {
  const mc = String(majorCode7 || '').trim();
  const n = foldVi(majorName);

  if (mc.startsWith('714') || /^(su pham\b|giao duc (mam non|tieu hoc|dac biet|cong dan|the chat|phap luat)\b)/.test(n)) {
    return 'Sư phạm & Giáo dục';
  }
  if (mc.startsWith('786') || /an ninh|canh sat|quan su|luc quan|bien phong|phong chay|hau can cand|dieu tra hinh su/.test(n)) {
    return 'Công an & Quân đội';
  }
  if (
    mc.startsWith('762') ||
    mc.startsWith('764') ||
    mc.startsWith('785') ||
    mc.startsWith('74402') ||
    mc.startsWith('74403') ||
    mc.startsWith('7519002') ||
    mc.startsWith('7580211') ||
    mc.startsWith('7540105') ||
    (/\b(nong nghiep|nong hoc|lam nghiep|lam hoc|lam sinh|thuy san|hai san|chan nuoi|thu y|moi truong|tai nguyen|dat dai|khuyen nong|cay trong|bao ve thuc vat|khoa hoc dat|khi tuong|thuy van|hai duong|kiem lam|rau hoa qua)\b/.test(n) &&
      !/di san|ngan hang/.test(n))
  ) {
    return 'Nông nghiệp & Môi trường';
  }
  if (mc.startsWith('772') || /y khoa|rang ham mat|duoc hoc|dieu duong|dinh duong|y te|xet nghiem|hinh anh y hoc|phuc hoi chuc nang|ho sinh/.test(n)) {
    return 'Y Dược & Sức khỏe';
  }
  if (mc.startsWith('748') || mc.startsWith('746') || /cong nghe thong tin|khoa hoc may tinh|tri tue nhan tao|khoa hoc du lieu|an toan thong tin|an ninh mang|ky thuat phan mem|he thong thong tin|mang may tinh|toan hoc|toan tin|vi mach|ban dan/.test(n)) {
    return 'CNTT, AI & Toán – Tin';
  }
  if (mc.startsWith('752') || mc.startsWith('758') || mc.startsWith('751') || mc.startsWith('754') || /ky thuat|cong nghe ky thuat|co khi|co dien tu|tu dong hoa|o to|xay dung|kien truc|cong nghe thuc pham|logistics|chuoi cung ung/.test(n)) {
    return 'Kỹ thuật, Công nghệ & Kiến trúc';
  }
  if (mc.startsWith('734') || mc.startsWith('73101') || /kinh te|quan tri kinh doanh|marketing|tai chinh|ngan hang|ke toan|kiem toan|kinh doanh quoc te|thuong mai dien tu|fintech|nhan luc/.test(n)) {
    return 'Kinh tế, Tài chính & Quản trị';
  }
  if (mc.startsWith('738') || mc === '7310206' || mc === '7310202' || /luat|quan he quoc te|chinh tri|hanh chinh|xay dung dang/.test(n)) {
    return 'Luật, Hành chính & Đối ngoại';
  }
  if (mc.startsWith('722') || mc.startsWith('732') || mc.startsWith('781') || /ngon ngu|bao chi|truyen thong|quan he cong chung|du lich|khach san|tam ly|xa hoi hoc|dong phuong/.test(n)) {
    return 'Ngôn ngữ, Truyền thông, Xã hội & Du lịch';
  }
  if (mc.startsWith('721') || /my thuat|thiet ke|thanh nhac|am nhac|san khau|dien anh|mua/.test(n)) {
    return 'Nghệ thuật & Thiết kế';
  }

  const sectorFallbackMap: Record<string, string> = {
    CNTT_BAN_DAN_AI: 'CNTT, AI & Toán – Tin',
    KY_THUAT_CONG_NGHE: 'Kỹ thuật, Công nghệ & Kiến trúc',
    KINH_TE_QUAN_TRI: 'Kinh tế, Tài chính & Quản trị',
    Y_DUOC_SUC_KHOE: 'Y Dược & Sức khỏe',
    SU_PHAM_GIAO_DUC: 'Sư phạm & Giáo dục',
    LUAT_HANH_CHINH: 'Luật, Hành chính & Đối ngoại',
    NGON_NGU_QUOC_TE: 'Ngôn ngữ, Truyền thông, Xã hội & Du lịch',
    KIEN_TRUC_NGHE_THUAT_TDTT: 'Nghệ thuật & Thiết kế',
    NONG_NGHIEP_MOI_TRUONG: 'Nông nghiệp & Môi trường',
    CONG_AN_QUAN_DOI: 'Công an & Quân đội',
  };
  return sectorFallbackMap[String(fallbackSector || '')] || 'Ngành đào tạo khác';
}
