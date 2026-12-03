# TỔNG HỢP TOÀN BỘ DỮ LIỆU WEBSITE HƯỚNG NGHIỆP & TUYỂN SINH (NX NEXORA)

Thư mục này chứa toàn bộ các tệp cơ sở dữ liệu thực tế đang được website vận hành:

## 1. Dữ Liệu Tuyển Sinh & Điểm Chuẩn 300 Trường Đại Học (2026)
* **`auditedMajorScoringDatabase.ts`**: Cơ sở dữ liệu kiểm toán điểm chuẩn và phương thức xét tuyển của hơn 2.143 ngành x phương thức thuộc 300 trường đại học.
* **`auditedInstitutionsData.ts`**: Danh bạ kiểm toán toàn bộ 300 trường đại học & học viện tại Việt Nam (mã trường, tên chính thức, địa chỉ, tỉnh/thành, nhóm ngành trọng điểm, link đề án).
* **`importedAdmissions2025_2026.json`**: Dữ liệu tuyển sinh chi tiết các năm 2025 – 2026 trích xuất từ đề án tuyển sinh chính thức và workbook.
* **`officialInstitutionTuitionFacts.json`**: Dữ liệu học phí chính thức theo từng trường và nhóm ngành theo Nghị định 238/2025/NĐ-CP.
* **`admissionsAuditedEngine.ts`**: Cấu trúc 9 bảng kiểm toán, 36 họ công thức tính điểm (HUST, HCMUT, FTU, NEU, v.v.), 39 bảng quy đổi điểm và quy tắc ưu tiên khu vực.
* **`admissionsWorkbookSearch.js` & `.d.ts`**: Module tìm kiếm ngữ cảnh tuyển sinh và học phí phục vụ AI chẩn đoán.

## 2. Dữ Liệu Ngành Học & Tâm Trắc Holland RIASEC
* **`seed_data.json`**: Danh mục ngành cấp IV chính thức từ Bộ GD&ĐT, tổ hợp xét tuyển tương ứng, mục tiêu nghề nghiệp và các trường đại học neo (Anchor institutions).
* **`riasecSectorProfiles.ts`**: Vector định chuẩn 6 chiều RIASEC (R, I, A, S, E, C) cho 10 nhóm lĩnh vực đào tạo để đối chiếu ma trận tương quan Pearson.
* **`official2026ProgramEvidence.json`**: Bằng chứng tuyển sinh các chương trình đào tạo chuẩn năm 2026.

## 3. Dữ Liệu Tổ Hợp Môn & Khung Pháp Lý Thông Tư 74/2026
* **`verifiedAdmissionDatabase.ts`**: Danh mục 350 tổ hợp môn xét tuyển đã kiểm toán (345 chuẩn Bộ GD&ĐT gồm trọn bộ 110 mã GDPT 2018 X01–X99 & Y01–Y11 + 5 mã bài thi riêng CA1–CA4 & Q00) và các môn thành phần.
* **`legalMappingTT74.ts`**: Bảng ánh xạ danh mục ngành cấp IV mới theo Thông tư 74/2026/TT-BGDĐT.
* **`institutionPolicyDirectory.js` & `.d.ts`**: Danh mục tra cứu chính sách tuyển sinh, ngưỡng điểm sàn và phương thức quy đổi của các trường đại học.

## 4. Dữ Liệu Nghề Nghiệp & Thị Trường Lao Động
* **`mockData.ts`**: Dữ liệu nghề nghiệp (`OCCUPATIONS_DATA`), lộ trình chuyển đổi (`ALTERNATIVE_PATHS_DATA`), tín hiệu việc làm (`LABOR_MARKET_SIGNALS`) và đơn đặt hàng doanh nghiệp (`EMPLOYER_ORDERS`).
* **`timelineData.ts`**: Lộ trình thăng tiến nghề nghiệp theo các mốc thời gian 1 – 10 năm.
* **`liveAdmissionRecords.ts` & `liveAdmissionData.json`**: Bản ghi dữ liệu tuyển sinh cập nhật từ crawler theo thời gian thực.

## 5. Thư Mục Phân Phối JSON Kiểm Toán (`audited_dist/`)
* **`02_institutions.json`**: Danh bạ 300 trường đại học dạng JSON thuần.
* **`05_major_method_scoring.json`**: Điểm chuẩn toàn bộ ngành x phương thức dạng JSON thuần.
* **`06_formulas.json`**: Bảng công thức tính điểm xét tuyển.
* **`09_score_conversions.json`**: Bảng quy đổi chứng chỉ và điểm thi.
* **`10_normalizations.json`**: Quy tắc chuẩn hóa dữ liệu.
* **`12_eligibility_rules.json`**: Điều kiện và ngưỡng sàn tuyển sinh.
* **`14_sources.json`**: Nguồn dẫn chiếu xác minh dữ liệu.
* **`schema_ddl.sql`**: Lược đồ quan hệ SQL của cơ sở dữ liệu kiểm toán.
