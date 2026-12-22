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
| Chương 1: Nhập môn nghề giáo | 29 | 36 | 11 | 13 | 24 | 113 |
| Chương 2: Những vấn đề chung của Giáo dục học | 140 | 101 | 38 | 12 | 49 | 340 |
| Chương 3: Hoạt động giáo dục ở nhà trường phổ thông | 29 | 59 | 12 | 8 | 17 | 125 |
| Chương 4: Công tác chủ nhiệm lớp ở nhà trường phổ thông | 14 | 27 | 2 | 10 | 10 | 63 |
| Chương 5: Tổ chức Hoạt động trải nghiệm ở nhà trường phổ thông | 43 | 46 | 8 | 21 | 7 | 125 |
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
