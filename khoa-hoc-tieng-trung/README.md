# Khoá học tiếng Trung, HSK 1 đến HSK 7–9

Trang học tiếng Trung cho người Việt mới bắt đầu: 108 bài, gồm phát âm, từ mới, ngữ pháp, hội thoại, viết chữ, kiểm tra và ôn tập.

- Mở thử: `python3 -m http.server` trong thư mục này, rồi vào `http://localhost:8000`.
- Nội dung bài học: `noi-dung/hsk*.txt`. Dòng `@` là tên bài, `w:` từ mới, `g:` ngữ pháp, `d:` hội thoại.
- Cách đọc chữ đa âm và thanh nhẹ: `noi-dung/pinyin-sua.txt`.
- Tạo lại dữ liệu: `pip install pypinyin`, rồi `python3 build.py`. Khi thêm chữ mới, chạy `python3 build.py <thư mục hanzi-writer-data>` để tạo lại nét chữ.

Từ trong bài do khoá này biên soạn theo chủ đề, không phải danh sách từ HSK chính thức. Dữ liệu nét chữ trong `data/net` theo giấy phép Arphic Public License.
