# Inspire · Tự học tiếng Pháp A1 và A2

Trang web tĩnh tiếng Việt gồm 16 chương, 63 bài học, 326 mục từ vựng và 557 trang tài liệu (309 trang Livre và 248 trang Cahier). Mở [web học tập](https://hihiu25jusssss.github.io/inspire-francais/) hoặc chạy máy chủ cục bộ từ thư mục dự án bằng `python3 -m http.server 8000` rồi vào http://localhost:8000.

## Từ điển

Tra [Pháp → Việt](https://hihiu25jusssss.github.io/inspire-francais/#dictionary/fr/) hoặc [Việt → Pháp](https://hihiu25jusssss.github.io/inspire-francais/#dictionary/vi/). Có thể gõ không dấu, chọn từ gợi ý, nhấn biểu tượng loa để nghe tiếng Pháp và đánh dấu để ôn lại. Mục Từ vựng cũng cho phép chọn trực tiếp từ trên mỗi dòng để tra theo ngôn ngữ tương ứng.

Dữ liệu được tải theo chiều tra khi mở từ điển. Từ đã lưu đi kèm bản sao tiến độ. [Nguồn, giấy phép và cách tạo dữ liệu](lexicon/README.md).

## Sử dụng

- Tìm bài bằng tên tiếng Pháp hoặc tiếng Việt, có thể gõ không dấu. Phím / đưa con trỏ vào ô tìm kiếm.
- Mở [Bài tập](https://hihiu25jusssss.github.io/inspire-francais/#practice) để chọn trình độ, chương và bài. Chọn **Làm tiếp** để quay lại câu gần nhất. Mỗi bài học có hai phần giải thích tiếng Việt, ví dụ, điền từ, luyện nghe và luyện nói hoặc viết.
- Trong **Bài tập**, chọn nguồn rồi chọn số bài. Dùng **Gõ chữ** hoặc **Đánh dấu** rồi chạm vào ảnh để trả lời. Chọn **Xem** rồi chạm vào chữ đã ghi để sửa. Với bài viết dài, dùng ô trả lời riêng cho mỗi bài. Chấm xanh biểu thị đã ghi câu trả lời, chưa đánh giá đúng sai.
- **Cahier** dùng trang gốc của sách bài tập. **Livre** dùng các hoạt động trong giáo trình. Những bài Techniques dùng phần **Bilan** chung của chương vì Cahier không có mục riêng. Các phần ôn tập dùng chung câu trả lời trong cùng chương.
- Mục **Nghe** phát audio của Hachette FLE theo piste. Tệp MP3 cá nhân và ZIP gốc được lưu riêng trên thiết bị trong IndexedDB.
- Bài điền từ, trắc nghiệm và một số bài đầu A1 có chấm tự động. Với các bài còn lại, tự đối chiếu theo sách và lời thoại nếu có. Thư viện có đủ các trang đã nhận. Bản Cahier A2 dừng ở trang 120, thiếu phần DELF từ trang 121. Một số trang trong bản quét có sẵn nét viết.
- Web ghi nhớ bài học, thẻ từ, câu đã trả lời và trang đang đọc. Chọn **Đánh dấu hoàn thành** khi đã học xong bài.
- Vào **Cài đặt** để chọn giao diện sáng hoặc tối, phóng to chữ, giảm chuyển động hoặc xuất bản sao JSON. Web cũng tôn trọng cài đặt giảm chuyển động của hệ điều hành.

## Cài thành ứng dụng

Trên Chromebook hoặc máy tính, mở web bằng Chrome rồi bấm **Cài ứng dụng** ở cuối menu, hoặc biểu tượng cài đặt trong thanh địa chỉ. Bài học, thẻ từ và trắc nghiệm mở được khi mất mạng. Trong **Cài đặt → Ứng dụng** có thể tải trọn sách về máy (khoảng 40 MB mỗi trình độ).

Phím tắt: `/` tìm kiếm. Thẻ từ: `Space` lật, `←` `→` chuyển, `1` ôn lại, `2` đã thuộc, hoặc kéo thẻ sang trái, phải. Trắc nghiệm: `1` đến `3` chọn đáp án, `Enter` sang câu.

## Chuyển tiến độ

Dữ liệu học nằm trong trình duyệt theo địa chỉ web. Trước khi đổi máy, đổi địa chỉ hoặc xóa dữ liệu trang, hãy chọn **Cài đặt → Xuất bản sao**. Ở web mới, chọn **Nhập bản sao** và chọn tệp vừa tải. Web hỗ trợ cả bản sao Inspire cũ, đồng thời lưu một bản trước lần nhập gần nhất để khôi phục nếu cần. Tệp JSON không chứa audio. Không đưa bản sao cá nhân vào repo.

## Triển khai

Chọn **Settings → Pages → Deploy from a branch → main → / (root)**. Các đường dẫn tài nguyên đều tương đối. Dự án không yêu cầu cài gói hoặc biên dịch. Thư mục `thumbs` chứa bản thu nhỏ của các trang sách dùng làm ảnh xem trước. Khi thay ảnh trong `pages` hoặc `cahier`, hãy tạo lại bản thu nhỏ cùng tên. `sw.js` luôn lấy mã mới nhất khi có mạng nên không cần đánh số phiên bản. Riêng ảnh, phông và từ điển được giữ trên máy người học: khi thay nội dung, hãy đổi tên tệp hoặc tăng số `?v=`.

Bài học dựa trên giáo trình Inspire 1 và Inspire 2 của Hachette FLE. Bản quyền tài liệu và hình ảnh thuộc các chủ sở hữu tương ứng. Giấy phép của Lucide, Lora và Plus Jakarta Sans nằm trong thư mục assets.

### Tra và luyện chia động từ

- Thử [ăn](https://hihiu25jusssss.github.io/inspire-francais/#dictionary/vi/%C4%83n), [mangeons](https://hihiu25jusssss.github.io/inspire-francais/#dictionary/fr/mangeons) hoặc [elles sont allées](https://hihiu25jusssss.github.io/inspire-francais/#dictionary/fr/elles%20sont%20all%C3%A9es). Bảng hỗ trợ 7.802 động từ và tối đa 18 mục thì, thức và cấu trúc thường dùng. Chọn ngôi nữ và đổi trợ động từ khi có lựa chọn. Dùng **Luyện chia** để điền đáp án và tự kiểm tra.
- Khi tra từ tiếng Việt có nhiều nghĩa, chọn động từ Pháp theo ngữ cảnh. Các cụm như “đã ăn” hay “sắp ăn” chỉ gợi ý thì cho cụm có sẵn trong từ điển. Đây là công cụ tra từ và mẫu chia. Để chọn thì trong câu đầy đủ cần xét thêm ngữ cảnh.
- Trong bài học, bấm từ ở danh sách từ vựng hoặc chọn chữ trong ví dụ để tra nhanh. Lịch sử mười lượt tra gần nhất chỉ lưu trên trình duyệt, có thể xóa riêng và không nằm trong bản sao tiến độ.
- Kiểm tra dữ liệu bằng `node tests/conjugation.cjs`. Xem [nguồn Lefff, giấy phép và giới hạn](lexicon/README.md#chia-động-từ).

## Audio A1 và A2

[Kho audio](https://hihiu25jusssss.github.io/inspire-francais/#audio/1l/2) nằm trong **Thư viện** và từng mục **Nghe**. Tại đây có 533 piste, gồm cả thông báo bản quyền đầu mỗi bộ. Dữ liệu số piste và nhãn bài trong `pistes.js` được đối chiếu với danh mục [Hachette FLE](https://inspire.hachettefle.fr/) và danh sách MP3 trong các ZIP của nhà xuất bản. Ứng dụng chỉ phát MP3 từ máy chủ của nhà xuất bản khi người học bấm phát. Các tệp âm thanh không nằm trong kho mã nguồn.

| Sách | Piste | Nguồn chính thức |
|---|---:|---|
| Livre A1 | 166 | [Inspire 1](https://inspire.hachettefle.fr/inspire-1_livre-de-l-eleve_fr.html) |
| Cahier A1 | 94 | [Inspire 1](https://inspire.hachettefle.fr/inspire-1_cahier-d-activites_fr.html) |
| Livre A2 | 177 | [Inspire 2](https://inspire.hachettefle.fr/inspire-2_livre-de-l-eleve_fr.html) |
| Cahier A2 | 96 | [Inspire 2](https://inspire.hachettefle.fr/inspire-2_cahier-d-activites_fr.html) |

- Khi danh mục ghi số hoạt động, web mở đúng piste theo bài. Với tài liệu dùng chung, chọn số piste theo trang sách. Các bài chỉ dùng video hoặc tự luyện có thể không có piste riêng. Cahier A1 dừng ở 94 vì mục 95 trong danh mục trả về 404 và cũng không có trong ZIP của nhà xuất bản.
- Chọn **A–B** khi đang nghe để đặt mốc đầu, chọn lại để đặt mốc cuối và bấm lần nữa để hủy. Các nút −5 s, +5 s dùng để tua. Có thể điều chỉnh tốc độ từ 0,5× đến 1,25×.
- Chọn **Nhập ZIP** trong Kho audio để giữ một hoặc nhiều bộ trên máy. Cần trình duyệt có IndexedDB và giải nén Deflate Raw. Ứng dụng ưu tiên MP3 cá nhân của từng piste, sau đó ZIP, cuối cùng là nghe trực tuyến. Tệp cá nhân cho cả leçon vẫn ở phần riêng bên dưới trình phát. Xóa dữ liệu trang sẽ xóa cả audio đã nhập. Giữ lại ZIP gốc khi chuyển thiết bị.
