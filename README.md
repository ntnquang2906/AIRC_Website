# Website AIRC

Website của Trung tâm Nghiên cứu tiên tiến quốc tế về Trí tuệ nhân tạo ứng dụng (AIRC), viết bằng Next.js 16 + React 19 + Tailwind CSS 4. Có hai ngôn ngữ Việt / Anh và trang quản trị nội dung tại `/admin`.

## Chạy trên máy

```bash
npm install
npm run dev          # http://localhost:3000
```

Chạy bản production (trên máy chủ):

```bash
npm run build
npm run start
```

## Tài khoản quản trị

Tài khoản không tạo được từ giao diện web, người quản lý máy chủ tạo bằng lệnh:

```bash
npm run admin:add -- <tên đăng nhập> <mật khẩu ít nhất 10 ký tự>   # tạo / đổi mật khẩu
npm run admin:list                                                  # xem danh sách
npm run admin:remove -- <tên đăng nhập>                             # xoá
```

Admin đăng nhập tại `/admin` để thêm, sửa, ẩn, xoá, ghim lên trang chủ các bài trong 4 mục: Sản phẩm, Hoạt động, Nghiên cứu, Đối tác. Menu, bố cục và thiết kế không chỉnh được từ trang quản trị.

## Dữ liệu được lưu ở đâu

| Nội dung | Vị trí |
| --- | --- |
| Bài có sẵn (viết trong code) | `data/products.ts`, `data/activities.ts`, `data/research.ts`, `data/partners.ts` |
| Chữ cố định của các trang (tiêu đề, menu, footer…) | `data/translations/` |
| Ảnh, video có sẵn | `public/images/`, `public/videos/products/` |
| Bài admin đăng, bản sửa, bài bị ẩn, bài ghim trang chủ | `storage/content.json` |
| Ảnh / video admin tải lên | `storage/uploads/` |
| Tài khoản admin (mật khẩu đã băm) | `storage/admin-users.json` |

**Thư mục `storage/` không nằm trong git.** Khi chuyển máy chủ hoặc cài lại, phải chép thư mục này sang, và nên sao lưu định kỳ. Muốn đặt ở nơi khác thì khai báo biến môi trường `AIRC_STORAGE_DIR`.

Trang quản trị ghi file lên ổ đĩa, nên website phải chạy trên máy chủ có ổ đĩa lưu lâu dài (VPS, máy chủ riêng với `npm run start`). Các nền tảng xoá ổ đĩa sau mỗi lần chạy như Vercel sẽ làm mất bài đăng.

Các video lớn `Invoice.mp4` và `VQA.mp4` không đưa lên git (xem `.gitignore`), cần chép tay vào `public/videos/products/` trên máy chủ.

## Cấu trúc thư mục

```
app/                    Các trang (App Router)
  admin/                Trang quản trị (đăng nhập, quản lý nội dung)
  api/admin/            API đăng nhập, thêm / sửa / ẩn / xoá bài
  uploads/[...path]/    Phục vụ ảnh / video admin tải lên (hỗ trợ tua video)
components/
  admin/                Giao diện trang quản trị
  cards/                Thẻ sản phẩm / hoạt động / nghiên cứu / đối tác (+ card-shell: vỏ chung)
  home/                 Các khối của trang chủ
  layout/               Menu, footer
  ui/                   Thành phần dùng chung: tiêu đề trang, bố cục trang chi tiết, hiệu ứng
context/                Ngôn ngữ đang chọn, nội dung website
data/                   Nội dung có sẵn và chữ cố định (hai ngôn ngữ)
lib/content/            Kiểu dữ liệu, đọc / ghi storage, gộp nội dung có sẵn với nội dung admin
lib/admin/              Đăng nhập, kiểm tra form, lưu file tải lên
scripts/                Lệnh quản lý tài khoản admin
```

## Thêm sản phẩm bằng code

Thêm một mục vào cả hai danh sách `en` và `vi` trong `data/products.ts` (cùng `slug` và `date`), ảnh đặt ở `public/images/`, video (nếu có) ở `public/videos/products/` với tên không dấu, không khoảng trắng. `date` là `"YYYY-MM-DD"` (hoặc `"YYYY-MM"`, `"YYYY"` nếu chỉ biết tháng / năm): các trang danh sách sắp xếp mới nhất lên đầu và nhóm theo năm. Trang chủ chỉ hiện bài được ghim: đặt `pinned: true` trong code, hoặc bấm “Ghim” trong trang quản trị (tối đa 4 sản phẩm, 4 hoạt động, 3 nghiên cứu).
