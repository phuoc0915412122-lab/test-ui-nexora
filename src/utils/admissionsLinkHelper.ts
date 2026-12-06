export type AdmissionsLinkKind = 'scheme_pdf' | 'admissions_portal' | 'official_website';

export interface ClassifiedAdmissionsLink {
  label: 'Đề án / PDF' | 'Cổng tuyển sinh' | 'Website trường';
  kind: AdmissionsLinkKind;
  isDirectScheme: boolean;
}

export function classifyAdmissionsLink(url?: string, urlType?: string): ClassifiedAdmissionsLink {
  const raw = String(url || '').trim();
  if (!raw) {
    return {
      label: 'Website trường',
      kind: 'official_website',
      isDirectScheme: false,
    };
  }

  const lower = raw.toLowerCase();
  const isPdfOrDirectDocument =
    /\.pdf(\?|#|$)/i.test(lower) ||
    /de-an|thong-tin-tuyen-sinh|thong-tin-ts|admissions-methods|phuong-thuc-tuyen-sinh|diem-trung-tuyen|xet-tuyen-dai-hoc|xet-tuyen-thang|nguong-dam-bao|\.aspx|\.html/i.test(
      lower
    );

  if (isPdfOrDirectDocument) {
    return {
      label: 'Đề án / PDF',
      kind: 'scheme_pdf',
      isDirectScheme: true,
    };
  }

  const isAdmissionsSubdomainOrPath =
    /^https?:\/\/(tuyensinh|ts\d*|xettuyen|dkxt|thongtintuyensinh|dangkyxettuyendaihoc)\./i.test(lower) ||
    /\/(tuyen-sinh|tuyensinh|admissions|ts|phanhieu)(\/|\?|#|$)/i.test(lower);

  if (isAdmissionsSubdomainOrPath) {
    return {
      label: 'Cổng tuyển sinh',
      kind: 'admissions_portal',
      isDirectScheme: true,
    };
  }

  if (urlType === 'SCHEME_DIRECT' && !/^https?:\/\/[^/]+\/?$/i.test(lower)) {
    return {
      label: 'Đề án / PDF',
      kind: 'scheme_pdf',
      isDirectScheme: true,
    };
  }

  return {
    label: 'Website trường',
    kind: 'official_website',
    isDirectScheme: false,
  };
}
