---
name: find
description: Use when you need to locate something in the NEXORA portal (test-ui-nexora) before editing it — a file, component, route, wizard step, localStorage key, data source or API endpoint — instead of grepping blindly or opening huge generated files.
---

# find — bản đồ tra cứu repo NEXORA

Mục tiêu: từ một câu hỏi ("nút cấp hồ sơ ở đâu", "key nào lưu điểm Holland", "route điểm chuẩn là gì") đi thẳng tới file + dòng, trong 1–2 lệnh.

## Quy tắc trước khi grep

- Chỉ tìm trong `src/`, `api/`, `scripts/`, `*.ts`, `*.tsx`, `*.mjs`, `*.json` nhỏ. Không bao giờ grep vào `node_modules` (symlink sang `../NX/node_modules`), `dist`, `.git`, `data/chroma_db`, `*.duckdb`, `*.sqlite3`.
- File dữ liệu rất lớn, chỉ mở theo cửa sổ dòng, không đọc cả file:
  - `src/data/auditedMajorScoringDatabase.ts` (~3.7 MB)
  - `src/data/audited_dist/*.json`, `src/data/schoolPhotoGalleries.json`, `src/data/importedAdmissions2025_2026.json`
  - `src/data` và `data/` có bản trùng tên: **bản app dùng là `src/data`**, `data/` là đầu vào engine Python.
- `src/features/home/GuidanceWizard.tsx` ~2000 dòng: luôn grep lấy số dòng rồi đọc cửa sổ ±80 dòng.

## Bản đồ nhanh

- App shell: `src/App.tsx`, `src/main.tsx`, `src/index.css` (có `@media print` + `.no-print`).
- Router hash: `src/utils/router.ts` — `ViewRoute` 16 route: `home, co-van, to-hop, to-hop-detail, nganh, nganh-detail, truong, truong-detail, tinh-diem, diem-chuan, hoc-phi, ban-do, so-sanh, nguon-du-lieu, lich-thi, thi-truong`; query: `comboId, schoolCode, focusedMajor, focusedCampusId, calcSchoolCode, majorCode, nganhTab`.
- UI dùng chung: `src/ui/` — `PortalSidebar`, `PortalHeader`, `PortalTopBar`, `PortalFooter`, `PortalCard`, `PortalTable`, `PortalBadge`, `SectionHeader`, `StepTransition`, `CollapsibleSection`, `ExpandableText`, `EmptyStateBanner`, `QuickSearchModal`, `motion/`.
- Feature theo trang: `src/features/{home,counselor,majors,schools,combinations,compare,calculator,cutoffs,tuition,schedule,labor,legal,map,overlays,shared}/`.
- Cố vấn tuyển sinh: `src/features/counselor/CounselorPage.tsx` (linkCards + sự kiện `nx-open-dossier`), `counselor/DossierReviewPanel.tsx`, `home/GuidanceWizard.tsx` (5 bước), `home/FuturePanoramaReportView.tsx`, `home/HeroUniversityBanner.tsx`.
- Bài trắc nghiệm + lục giác: `src/features/shared/RiasecAssessment.tsx` (60 câu), `shared/HollandHexagonRadar.tsx` (kéo trên SVG), `src/utils/riasecHelpers.ts`.
- Wizard step id thực tế: `step-holland | step-personality | step-interests | step-scores | step-review` (còn `step-panorama`, `step-university` ở phần khác cùng file) — kiểm lại bằng lệnh bên dưới, đừng tin trí nhớ.
- Lưu trữ: `src/utils/dossierStorage.ts` (`nexora_student_dossier_v2`), `src/utils/calculatorHelpers.ts`, `src/utils/tuitionProfileResolver.ts`. Key localStorage có tiền tố `nexora_*` (gồm `nexora_learner_profile_v2`, `nexora_career_eportfolio_v1`, `nexora_riasec_responses_v1`, `nexora_calculator_state_v2`, `nexora_copilot_profile`, các key API key/model).
- Backend/Vercel: `api/ai/counselor/{analyze,chat,status,index}.ts`, `api/admissions/research-school-profile.ts`, `server.ts`, `dev_server.mjs`, `scripts/`.
- Dữ liệu nghiệp vụ: `src/data/`, `src/services/careerCatalog.ts`, `src/services/counselorBackend.ts`, `src/services/ai/counselorSchema.ts`, `seed_data.json`.
- Python engine (không thuộc bundle Vite): `src/ai_query_engine.py`, `src/hybrid_db.py`, `src/engine/`, `src/context/`.
- Lịch sử quyết định: `MEMORY.md` (Build #89–#96 trở đi), `AGENTS.md`, `SPEC.md` — đọc mục liên quan trước khi sửa hành vi đã chốt.

## Công thức tìm

```bash
cd test-ui-nexora

# 1) Tìm chuỗi/khái niệm trong code app (bỏ qua dữ liệu lớn)
grep -rn --include=*.ts --include=*.tsx --include=*.mjs -i "dossier" src api scripts | head -40

# 2) Tìm theo tên file/component
find src api -type f \( -name "*Dossier*" -o -name "*counselor*" \)

# 3) Route + query param
grep -n "VALID_SPA_ROUTES\|parseHashRouteState\|ViewRoute" -A 25 src/utils/router.ts

# 4) Key localStorage đang dùng
grep -rho "nexora_[a-z0-9_]*" src | sort -u

# 5) Step của wizard và điều hướng
grep -n "step-[a-z-]*\|goToStep\|setActiveStep" src/features/home/GuidanceWizard.tsx | head -40

# 6) Ai đọc/ghi một key cụ thể
grep -rn "nexora_student_dossier_v2" src
```

Khi đã có số dòng, đọc cửa sổ: `sed -n '440,520p' src/features/home/GuidanceWizard.tsx`.

## Trước khi báo "không tìm thấy"

- Thử cả tiếng Việt không dấu và có dấu (`co-van` vs `cố vấn`), cả `camelCase` và `kebab-case`.
- Thử tên biểu diễn qua `--include` khác (`.json`, `.css`) và trong `api/` (chuỗi có thể chỉ tồn tại ở server).
- Nếu vẫn không thấy: nói rõ đã tìm pattern nào, ở đâu, rồi mới kết luận.

## Kiểm tra sau khi sửa

```bash
cd test-ui-nexora
"$FREEBUFF_BUN" x tsc --noEmit
"$FREEBUFF_BUN" x vite build
```

Dev server: `127.0.0.1:5173` (`"$FREEBUFF_BUN" x vite --host 127.0.0.1`). Không commit/push/publish khi chưa được yêu cầu.
