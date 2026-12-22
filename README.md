# Trắc nghiệm Giáo dục học (`EDUC2802` — HCMUE)

Trang web **tĩnh 100%** phục vụ ôn tập và luyện thi trắc nghiệm học phần **Giáo dục học (EDUC2802 — 4 tín chỉ)**, xây dựng trên nền tảng **Docusaurus v3** với tông màu **Trắng – Xanh Navy**.

- **Không lưu trữ dữ liệu:** Không sử dụng backend, cookie, `localStorage` hay `sessionStorage`. Mọi trạng thái làm bài chỉ tồn tại trong bộ nhớ tạm của phiên hiện tại và tự đặt lại khi tải lại trang.
- **Một đáp án duy nhất:** Tất cả câu hỏi đều theo định dạng trắc nghiệm A, B, C, D (chọn 1 đáp án đúng).
- **Nguồn câu hỏi nguyên bản:** 100% câu hỏi được trích xuất từ bộ tài liệu và đề thi trong thư mục học phần.

## 3 phân hệ chính

1. **Ôn theo từng chương (`/on-tap`)**: Học Chương 1 → Chương 5, kiểm tra ngay khi chọn đáp án, lọc theo độ khó, tìm kiếm từ khóa, xáo trộn và tùy chọn mở lời giải thích Đúng / Sai dưới mỗi câu.
2. **Đề thi theo từng chương (`/de-theo-chuong`)**: Chọn chương (1–5), chọn mức độ (**Dễ, Trung bình, Khá, Khó, Rất khó** hoặc **Ngẫu nhiên**), chọn số câu (10 / 20 / 30 / Tất cả), đồng hồ đếm ngược, chấm điểm thang 10.
3. **Đề thi thật (`/de-thi-that`)**: 9 bộ đề thi gốc theo đúng biểu mẫu đề thi kết thúc học phần `EDUC2802` (đầu đề HCMUE, đồng hồ đếm ngược, bảng điều hướng câu hỏi, thống kê theo chương và giải thích chi tiết từng câu).

## Thống kê ngân hàng câu hỏi

| Chương | Dễ | Trung bình | Khá | Khó | Rất khó | Tổng |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chương 1: Giáo dục học là một khoa học | 29 | 39 | 11 | 14 | 24 | 117 |
| Chương 2: Giáo dục và sự phát triển nhân cách | 141 | 101 | 38 | 12 | 50 | 342 |
| Chương 3: Hoạt động giáo dục ở nhà trường phổ thông | 29 | 60 | 12 | 8 | 17 | 126 |
| Chương 4: Tổ chức hoạt động giáo dục & GVCN | 13 | 23 | 2 | 9 | 9 | 56 |
| Chương 5: Hoạt động dạy học ở nhà trường phổ thông | 43 | 46 | 8 | 21 | 7 | 125 |
| **Tổng cộng (đã lọc trùng)** | **255** | **269** | **71** | **64** | **107** | **766** |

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
