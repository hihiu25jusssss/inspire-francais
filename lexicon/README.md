# Nguồn từ điển

Phần mục từ, phiên âm, nghĩa và ví dụ trong `fr.js` và `vi.js` được trích và rút gọn từ đóng góp của cộng đồng [Wiktionary tiếng Việt](https://vi.wiktionary.org/) và [Wiktionnaire tiếng Pháp](https://fr.wiktionary.org/) qua [Kaikki.org](https://kaikki.org/) và công cụ [Wiktextract](https://github.com/tatuylonen/wiktextract) của Tatu Ylonen và các cộng tác viên. Dữ liệu phái sinh này được chia sẻ theo [Creative Commons Ghi công – Chia sẻ tương tự 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Mỗi thẻ có liên kết tới trang mục từ gốc. Xem lịch sử sửa đổi ở đó để biết danh sách tác giả.

- [Pháp → Việt](https://kaikki.org/viwiktionary/Ti%E1%BA%BFng%20Ph%C3%A1p/index.html) · [Tải fr.jsonl](https://kaikki.org/viwiktionary/Ti%E1%BA%BFng%20Ph%C3%A1p/kaikki.org-dictionary-Ti%E1%BA%BFngPh%C3%A1p.jsonl)
- [Việt → Pháp](https://kaikki.org/frwiktionary/Vietnamien/index.html) · [Tải vi.jsonl](https://kaikki.org/frwiktionary/Vietnamien/kaikki.org-dictionary-Vietnamien.jsonl)

Để tạo lại hai tệp dữ liệu từ thư mục dự án, chạy `python3 lexicon/prepare.py /tmp/fr.jsonl /tmp/vi.jsonl` với hai tệp trên. Chương trình chuẩn hóa chữ, bỏ mục trống, bỏ mục ký tự đơn thuộc loại character, gộp các nghĩa theo từ loại và giữ tối đa hai cặp ví dụ ngắn mỗi nhóm. Các bản tải mới có thể khác bản đang dùng.

Ứng dụng bổ sung từ cơ bản và ví dụ trong `essentials.js` cùng từ trong giáo trình, ưu tiên nghĩa giao tiếp. Dữ liệu cộng đồng có thể có lỗi hoặc cách dùng ít gặp. Phát âm dùng giọng đọc khả dụng trên thiết bị.
