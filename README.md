# Trắc nghiệm Giáo dục học (`EDUC2802` — HCMUE)

Trang web **tĩnh 100%** phục vụ ôn tập và luyện thi trắc nghiệm học phần **Giáo dục học (EDUC2802 — 4 tín chỉ)**, xây dựng trên nền tảng **Docusaurus v3** với tông màu **Trắng – Xanh Navy**.

- **Không lưu trữ dữ liệu:** Không sử dụng backend, cookie, `localStorage` hay `sessionStorage`. Mọi trạng thái làm bài chỉ tồn tại trong bộ nhớ tạm của phiên hiện tại và tự đặt lại khi tải lại trang.
- **Một đáp án duy nhất:** Tất cả câu hỏi đều theo định dạng trắc nghiệm A, B, C, D (chọn 1 đáp án đúng).
- **Nguồn câu hỏi nguyên bản:** 100% câu hỏi được trích xuất từ bộ tài liệu và đề thi trong thư mục học phần.

**Chủ sở hữu:** Lâm Thanh Phong · `lamthanhphong.13.10.2006@gmail.com`

## 5 phân hệ chính

1. **Ôn theo từng chương (`/on-tap`)**: Học Chương 1 → Chương 5, kiểm tra ngay khi chọn đáp án, lọc nhiều mức độ cùng lúc (kèm nút trộn nhanh `TB + Khá + Rất khó`), tìm kiếm từ khóa, xáo trộn và tùy chọn mở lời giải thích Đúng / Sai dưới mỗi câu.
2. **Đề thi theo từng chương (`/de-theo-chuong`)**: Chọn chương (1–5) hoặc trộn cả 5 chương, chọn mức độ (**Dễ, Trung bình, Khá, Khó, Rất khó**, **Ngẫu nhiên** hoặc tự phối trộn nhiều mức), chọn số câu (10 / 20 / 30 / 50 / Tất cả), đồng hồ đếm ngược, chấm điểm thang 10.
3. **Đề thi thật (`/de-thi-that`)**: **Chỉ lấy đúng 7 bộ đề gốc từ `gdh tai lieu 2026 1.pdf`** (`Đề 1A`, `Đề 1B`, `Đề 2`, `Đề 4`, `Bản 38 câu/40c`, `Đề C3`, `Đề C5`), kèm riêng **Đề thi thử nâng cao 2026 (50 câu: 26 Rất khó + 24 Khó)** & **Đề trộn ngẫu nhiên 50 câu** theo đúng biểu mẫu thi kết thúc học phần `EDUC2802`.
4. **Flashcard (`/flashcard`)**: **154 thẻ lật 3D** trích đầy đủ từ **Tài liệu chuyên sâu 38 trang** (`Ch1: 32 · Ch2: 30 · Ch3: 32 · Ch4: 28 · Ch5: 32` — gồm 34 con số vàng, 20 cặp khái niệm dễ nhầm & 100 từ khóa/trích dẫn theo 10 chuyên đề, hỗ trợ đánh dấu Đã thuộc / Chưa thuộc & xem dạng bảng tra nhanh).
5. **Tài liệu nguồn (`/tai-lieu`)**: Trọn bộ **19 file tài liệu** (gồm bản **Sơ đồ tư duy đa trang theo từng chương & Luồng con số 14 trang** đánh số mục `1.1 → 5.6` & bản **38 trang lý thuyết + 14 trang SĐTD = 52 trang**) được sắp xếp trong 3 thư mục trên [Google Drive (chế độ Chỉ xem)](https://drive.google.com/drive/folders/15LovlEmIKi-FfiMeQqThrRvDUvweYJnr?usp=sharing) — ai có đường link đều mở xem và tải xuống được, không chỉnh sửa được bản gốc.

## Thống kê ngân hàng câu hỏi

| Chương | Dễ | Trung bình | Khá | Khó | Rất khó | Tổng |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chương 1: Nhập môn nghề giáo | 27 | 35 | 17 | 20 | 28 | 127 |
| Chương 2: Những vấn đề chung của Giáo dục học | 134 | 86 | 42 | 19 | 50 | 331 |
| Chương 3: Hoạt động giáo dục ở nhà trường phổ thông | 34 | 74 | 17 | 16 | 30 | 171 |
| Chương 4: Công tác chủ nhiệm lớp ở nhà trường phổ thông | 13 | 19 | 18 | 18 | 18 | 86 |
| Chương 5: Tổ chức Hoạt động trải nghiệm ở nhà trường phổ thông | 43 | 45 | 14 | 27 | 14 | 143 |
| **Tổng cộng (`758` gốc + `100` tình huống/nâng cao)** | **251** | **259** | **108** | **100** | **140** | **858** |

## Chạy cục bộ

```bash
npm install
npm start
```

## Build bản tĩnh

```bash
npm run build
```

Bản build tĩnh được triển khai trực tiếp lên **GitHub Pages** thông qua nhánh `gh-pages`.
