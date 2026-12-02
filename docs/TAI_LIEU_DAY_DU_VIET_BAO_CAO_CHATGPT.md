# Tài liệu đầy đủ viết báo cáo đồ án Green Wedding bằng ChatGPT

## Bổ sung nội dung và sơ đồ báo cáo ngày 02/12/2026

Đã bổ sung lời mở đầu khoảng một trang A4 và bản giới thiệu mở rộng gồm tám mục. Bộ thiết kế chi tiết có 36 hình: 7 use case, 13 tuần tự, 7 hoạt động có làn trách nhiệm, 6 ERD và 3 hình kiến trúc/triển khai/trạng thái. Mỗi hình có ảnh SVG, mã PlantUML và thuyết minh, tham khảo hình thức tài liệu Word mẫu do sinh viên cung cấp. Schema và khai báo API được giữ để đối chiếu với mã nguồn.

## Thông tin đơn vị Green Wedding được xác nhận ngày 02/12/2026

| Thuộc tính | Giá trị |
|---|---|
| Tên đơn vị | Green Wedding |
| Điện thoại | 0799392717 |
| Email liên hệ | huynhsanh2k4@gmail.com |
| Địa chỉ | Điện Bàn Bắc, Đà Nẵng |
| Người đại diện | Huỳnh Trần Sơn Sanh |

Các giá trị này tương ứng nhóm biến `BUSINESS_*`, dùng cho thông tin doanh nghiệp, tư vấn và hợp đồng/PDF. Cấu hình riêng, file mẫu và giá trị mặc định Docker Compose đã được đồng bộ; trang liên hệ và các thông tin tĩnh hiện có cũng đã được đối chiếu. Tài khoản đăng nhập quản trị là dữ liệu riêng, không tự đổi email tài khoản khi cập nhật email liên hệ doanh nghiệp.

## Điều chỉnh giao diện Admin ngày 02/12/2026

Trang `/admin/settings` và menu tương ứng được giữ lại với tên “Thông tin doanh nghiệp”, hiển thị tên đơn vị, số điện thoại, email liên hệ, địa chỉ và người đại diện bằng nhãn tiếng Việt. Phần “Tích hợp bên ngoài” và mô tả cấu hình kỹ thuật được ẩn khỏi giao diện Admin. Cấu hình và mã tích hợp chatbot, bản đồ, thanh toán vẫn giữ nguyên; API cấu hình công khai tiếp tục phục vụ các thành phần nghiệp vụ đang sử dụng. Quản lý nội dung trang khách tiếp tục dùng màn hình riêng.

## Cập nhật webhook thanh toán ngày 02/12/2026

Webhook payOS hiện dùng `https://greenwedding.ap.vn/api/payments/payos/webhook`. Đã cập nhật biến `PAYMENT_WEBHOOK_URL` trong các cấu hình riêng và cấu hình mẫu; cấu hình VPS dùng `CLIENT_URL=https://greenwedding.ap.vn`. Endpoint `/api/health` trên domain trả HTTP 200, API công khai báo payOS đang bật và payOS đã xác nhận đăng ký webhook mới thành công. Những mô tả tunnel cũ không truy cập được ở các mốc trước là lịch sử, không còn là địa chỉ webhook hiện tại.

Việc xác nhận webhook không phải bằng chứng đã thực hiện một giao dịch ngân hàng mới xuyên suốt. Kết quả chuyển khoản thật cần được ghi nhận riêng khi thực hiện.

## Cập nhật mã nguồn và tài liệu ngày 01/12/2026

Mã nguồn chỉ giữ tài liệu Markdown tổng hợp này; những phần hướng dẫn, hồ sơ, schema/ERD, use case, kiểm thử, API và triển khai ở dưới được đọc như các phần của cùng một tài liệu. Các tên file tài liệu cũ trong đoạn lịch sử không còn là đầu vào bắt buộc. Chức năng đóng gói Docker sử dụng file tổng hợp này.

Trước khi cập nhật GitHub, đã chạy lại TypeScript/lint, build và 595 bài kiểm thử tự động (546 backend, 49 frontend), đều đạt. Con số 32 bước QA và các phép thử dịch vụ bên ngoài ở các phần sau vẫn là kết quả các lần kiểm chứng trước, không phải một giao dịch ngân hàng mới trong lần cập nhật Git này.

Repository cung cấp mã nguồn, migration, dữ liệu mẫu và tài nguyên giao diện. Cấu hình riêng, uploads, SQL có dữ liệu tài khoản, log và các bản backup không được đưa vào bản cập nhật. Sau khi clone, cấu hình môi trường riêng rồi dùng migration/seed phù hợp cho môi trường mới; không chạy seed demo vào database vận hành đang có dữ liệu. Chuyển dữ liệu thật và uploads sang VPS bằng bản sao riêng.

Ngày tổng hợp: **01/12/2026**.

Đây là tài liệu duy nhất được giữ lại trong mã nguồn, tổng hợp dữ kiện dự án, câu lệnh viết báo cáo và hướng dẫn triển khai. Nội dung các tài liệu thành phần đã được gộp vào các phần dưới đây. Đọc phần hướng dẫn trước, cung cấp thêm mẫu/thông tin sinh viên, rồi yêu cầu ChatGPT viết từng chương. Các kết quả kiểm thử có thời điểm riêng trong hồ sơ; tài liệu không chứa khóa tích hợp, cấu hình riêng hoặc dữ liệu khách hàng.

Thứ tự nội dung: hướng dẫn sử dụng; hồ sơ dự án hiện hành; các câu lệnh ChatGPT; cơ sở dữ liệu và ERD; use case/sơ đồ/kiểm thử; kiểm kê khai báo API. Những đoạn mã schema là nguồn cấu trúc, không phải bản SQL dữ liệu thật.


---

# Bộ tài liệu viết báo cáo đồ án Green Wedding bằng ChatGPT

Ngày tổng hợp: **01/12/2026**.

Bộ này cung cấp dữ kiện kỹ thuật và nghiệp vụ để ChatGPT hỗ trợ viết báo cáo đúng dự án. Đây chưa phải bản báo cáo theo mẫu trường và chưa có thông tin cá nhân/ảnh chụp của sinh viên. Các kết quả thực nghiệm được ghi theo những lần kiểm tra đã lưu, không được coi là kết quả mới chỉ vì tài liệu mang ngày hôm nay.

## 1. Tải tài liệu vào ChatGPT

Chỉ cần tải file `docs/TAI_LIEU_DAY_DU_VIET_BAO_CAO_CHATGPT.md` này vào ChatGPT, kèm mẫu báo cáo của trường nếu có. Toàn bộ hồ sơ, câu lệnh, schema/ERD, use case, sơ đồ, kiểm thử, khai báo API và hướng dẫn VPS đã nằm trong một file.

Các phần chính theo thứ tự:

| Phần | Nội dung |
|---|---|
| Hồ sơ dự án | Mục tiêu, phạm vi, nghiệp vụ, kiến trúc, các phân hệ và kết quả |
| Các câu lệnh ChatGPT | Lời nhắc mở đầu, viết từng chương, rà soát và phản biện |
| Cơ sở dữ liệu | 33 model, 13 enum, từ điển trường, ERD và schema |
| Use case, sơ đồ, kiểm thử | Đặc tả, luồng chính/ngoại lệ, ảnh cần chụp và demo |
| Kiểm kê API | Prefix và khai báo route theo file nguồn |
| Hướng dẫn VPS | Các bước SSH, Docker, HTTPS, cấu hình và sao lưu |

Những tên tài liệu cũ xuất hiện trong đoạn mô tả lịch sử chỉ giúp đối chiếu nguồn gốc, không phải các file cần tải thêm. Mã nguồn hiện hành là căn cứ cho chức năng thực tế.

## 2. Các bước viết báo cáo

1. Tạo cuộc trò chuyện hoặc Project riêng cho đồ án.
2. Tải file tài liệu đầy đủ này, kèm mẫu trường nếu có.
3. Sao chép **câu lệnh mở đầu ở mục 2 của phần Các câu lệnh viết báo cáo ChatGPT**. Yêu cầu ChatGPT tóm tắt lại dữ kiện trước khi viết.
4. Cung cấp sinh viên/MSSV, trường/khoa/lớp, giảng viên, thời gian, quy định bố cục/định dạng/trích dẫn.
5. Chốt đề cương sáu chương hoặc điều chỉnh theo trường.
6. Yêu cầu viết từng chương bằng các câu lệnh tương ứng trong phần Các câu lệnh viết báo cáo ChatGPT. Đọc và đối chiếu dữ kiện sau mỗi chương.
7. Bổ sung ảnh giao diện thật và bằng chứng mới nếu có. Phần Use case, sơ đồ và kiểm thử chỉ rõ những ảnh nên chụp.
8. Chạy câu lệnh rà soát toàn bộ trước khi định dạng Word và nộp.

Câu lệnh ngắn dùng ngay sau khi tải file:

```text
Hãy đọc bộ tài liệu Green Wedding tôi gửi, lập đề cương báo cáo đồ án theo sáu chương và liệt kê thông tin còn cần tôi cung cấp. Chưa viết toàn bộ báo cáo ngay. Dùng đúng phiên bản dự án: giá gói gồm thực đơn/âm thanh/ánh sáng; tối đa ba tiệc/ngày; trả đủ hợp đồng cũ được đặt tiếp ngay; QR hiện dùng payOS; chatbot kết hợp database/quy tắc/API AI, không fine-tune. Phân biệt kết quả đã kiểm chứng với kế hoạch VPS/domain và kiểm thử tiền thật chưa hoàn tất.
```

## 3. Những dữ kiện cần giữ nhất quán

- Ba vai trò: ADMIN, STAFF và CUSTOMER; khách vãng lai xem nội dung công khai.
- React/TypeScript/Vite; Express/TypeScript; Prisma/MySQL.
- Một VPS Ubuntu dự kiến chạy toàn bộ ứng dụng/database, Docker/Nginx/Cloudflare; Termius dùng quản trị SSH/SFTP.
- payOS đang bật; Casso riêng chưa đủ cấu hình trong lần kiểm tra gần nhất. Không dùng hai bộ khóa thay cho nhau.
- Giá gói mới bao gồm một combo, âm thanh, ánh sáng; tùy chọn khác có thể thêm tiền.
- Chấm công không đồng nhất với check-in/out hoặc trả lương.
- FAQ website độc lập kho chatbot; ví dụ/prompt không phải fine-tune trọng số.
- Kết quả lưu: 595 test tự động, 32 bước QA tách biệt, 156 câu/22 nhóm chatbot. Không coi những số này là độ chính xác AI hoặc cam kết không lỗi.
- Đã chạy Docker local; chưa có bằng chứng nghiệm thu VPS/domain/thanh toán ngân hàng mới xuyên suốt.

## 4. Tài liệu nguồn và nội dung không tải lên

Hồ sơ được tổng hợp từ mã hiện hành, schema, cấu hình không chứa bí mật, các bài kiểm thử và kết quả kiểm tra đã lưu. Những tài liệu lịch sử có thể còn mốc Vercel/Aiven, quy tắc giá cũ hoặc số test cũ; không trộn chúng thành trạng thái hiện tại.

Không tải `.env`, `.env.docker`, `.env.vps`, SQL dữ liệu thật, bản sao cấu hình, token, OTP hoặc toàn bộ thư mục tmp lên ChatGPT. Không dùng tên/điện thoại/email/hợp đồng thật trong ví dụ minh họa. Bộ Markdown/ZIP này chỉ chứa tài liệu, schema cấu trúc và tên đường dẫn nguồn; không có các khóa tích hợp hay bản ghi khách hàng.

## 5. Cách bổ sung kết quả sau này

Khi deploy hoặc chạy thử mới, ghi ngày/môi trường/kịch bản/kết quả và bằng chứng đã ẩn dữ liệu nhạy cảm. Cập nhật mục tương ứng, ví dụ “VPS đã chạy ngày …, URL …, thử webhook …”; không chỉ xóa dòng hạn chế để báo cáo trông hoàn chỉnh. Nếu quy tắc nghiệp vụ đổi, đối chiếu lại cả chương phân tích, thiết kế, giao diện và kiểm thử.

Bộ sơ đồ báo cáo chính dùng PlantUML và có ảnh SVG đi kèm theo hình thức UML trong mẫu Word; sơ đồ Mermaid tổng thể được giữ để đối chiếu dữ liệu. Font, cỡ hình và hướng trang phải điều chỉnh theo mẫu trường. Kịch bản và bảng test không tự tạo ra ảnh màn hình hoặc bằng chứng thử thật.


---

# Lời mở đầu dùng trong báo cáo

Trong quá trình tổ chức một tiệc cưới, sự phối hợp giữa khách hàng và đơn vị cung cấp dịch vụ diễn ra qua nhiều giai đoạn, từ tìm hiểu gói cưới, lựa chọn thực đơn, thống nhất thời gian và địa điểm đến ký hợp đồng, đặt cọc, triển khai công việc và quyết toán sau tiệc. Mỗi giai đoạn đều phát sinh những thông tin cần được ghi nhận chính xác. Một thay đổi về số bàn, một khoản thanh toán chưa được đối chiếu hoặc một ca làm việc bị trùng lịch đều có thể ảnh hưởng đến các bước tiếp theo. Vì vậy, việc xây dựng công cụ quản lý tập trung có ý nghĩa thiết thực đối với hoạt động cung cấp dịch vụ tiệc cưới.

Khi thông tin tư vấn, hợp đồng, lịch phục vụ và chứng từ thu tiền được lưu ở nhiều nơi, người phụ trách phải thực hiện nhiều thao tác để kiểm tra lại nội dung đã thỏa thuận. Khách hàng cũng cần một kênh theo dõi rõ ràng để biết mình đã chọn những dịch vụ nào, đã thanh toán bao nhiêu và còn những bước nào cần hoàn tất. Bài toán đặt ra không chỉ là giới thiệu các gói cưới trên website mà còn là kết nối quá trình phục vụ, bảo đảm tính nhất quán của dữ liệu và phân định trách nhiệm giữa khách hàng, nhân viên và người quản lý.

Xuất phát từ nhu cầu đó, em thực hiện đề tài “Xây dựng website quản lý dịch vụ tiệc cưới Green Wedding tích hợp chatbot tư vấn”. Đề tài hướng đến một ứng dụng web hỗ trợ quá trình từ tư vấn ban đầu đến bàn giao sau tiệc. Khách hàng có thể tìm hiểu gói dịch vụ, lựa chọn combo thực đơn, lập hợp đồng, ký xác nhận và theo dõi thanh toán. Quản trị viên quản lý dịch vụ, duyệt hợp đồng, điều phối nhân viên, đối chiếu giao dịch và chốt quyết toán. Nhân viên tiếp nhận ca được giao, cập nhật ảnh hiện trường và báo cáo những vấn đề phát sinh trong quá trình thực hiện công việc.

Trong quá trình xây dựng, đề tài chú trọng những quy tắc có ảnh hưởng trực tiếp đến tính đúng đắn của hệ thống. Giá gói đã bao gồm một combo thực đơn cùng âm thanh và ánh sáng; số tiệc nhận trong một ngày được giới hạn; khách hàng cần thanh toán đủ hợp đồng trước khi tạo hợp đồng mới. Các khoản thu được ghi nhận có tham chiếu để hạn chế cộng tiền trùng lặp. Sau tiệc, chi phí hư hại được xem xét và chỉ bổ sung vào công nợ khi chốt bàn giao, đồng thời giữ nguyên giá trị hợp đồng đã ký.

Hệ thống được phát triển với React, TypeScript, Node.js, Express, Prisma và MySQL; Docker Compose được sử dụng để tổ chức triển khai trên VPS. Bên cạnh các chức năng quản lý, chatbot hỗ trợ tiếp nhận câu hỏi tiếng Việt, tìm gói theo nhu cầu, tìm món trong thực đơn và hướng dẫn những quy trình đã có. Chatbot kết hợp dữ liệu của ứng dụng với API AI bên ngoài trong phạm vi phù hợp, không thay thế quyết định xác nhận giao dịch hoặc khả năng nhận tiệc tại bước tạo hợp đồng.

Thông qua đề tài, em vận dụng kiến thức về phân tích yêu cầu, mô hình hóa hệ thống, thiết kế cơ sở dữ liệu, lập trình web và kiểm thử phần mềm vào một bài toán có nhiều bước liên quan. Báo cáo trình bày cơ sở lựa chọn đề tài, các yêu cầu nghiệp vụ, thiết kế, quá trình xây dựng và kết quả kiểm chứng. Những giới hạn về phạm vi và những nội dung chưa có đủ bằng chứng vận hành được nêu rõ để làm cơ sở tiếp tục hoàn thiện hệ thống trong thời gian tới.

Gợi ý dàn trang: phần trên được soạn để xấp xỉ một trang A4 khi dùng Times New Roman cỡ 13, giãn dòng khoảng 1,3 và lề theo quy định của trường. Số trang thực tế phụ thuộc mẫu Word; cần kiểm tra lại sau khi dàn trang. Đoạn hướng dẫn này không đưa vào lời mở đầu của bản nộp. Lời cảm ơn và lời cam đoan là các mục riêng, không tự thêm tên giảng viên hoặc số liệu khảo sát.

# Chương 1. Giới thiệu đề tài — bản mở rộng

## 1.1. Bối cảnh của bài toán

Dịch vụ tiệc cưới có đặc điểm là nhiều công việc phải hoàn thành theo cùng một mốc thời gian đã thỏa thuận với khách hàng. Việc lựa chọn gói dịch vụ và thực đơn diễn ra trước ngày tổ chức; công tác chuẩn bị, lắp đặt và phân công nhân sự được thực hiện ở các giai đoạn tiếp theo; bàn giao và quyết toán thường diễn ra sau khi kết thúc công việc. Dữ liệu của một hợp đồng vì vậy không chỉ là tên khách hàng và giá tiền, mà còn bao gồm số bàn, lựa chọn món, địa điểm, lịch thực hiện, nhân viên phụ trách và các khoản đã thu.

Các thông tin này có quan hệ chặt chẽ. Số bàn tác động đến giá trị dịch vụ; ngày tổ chức tác động đến khả năng tiếp nhận thêm tiệc; khoản cọc và chữ ký là điều kiện để hợp đồng đi tiếp; kết quả nghiệm thu và báo cáo hư hại tác động đến nghĩa vụ thanh toán cuối cùng. Khi thiết kế phần mềm, từng chức năng cần được đặt trong mối liên hệ với các bước trước và sau thay vì xây dựng thành những màn hình nhập liệu độc lập.

Đề tài sử dụng Green Wedding làm bối cảnh xây dựng ứng dụng quản lý dịch vụ tiệc cưới. Các thông tin liên hệ và người đại diện đã được chủ dự án cung cấp nằm ở phần thông tin đơn vị trong tài liệu này. Tuy nhiên, báo cáo không sử dụng tên đơn vị để suy ra đã có một cuộc khảo sát thực địa, số nhân viên cụ thể, doanh thu hoặc quy mô kinh doanh nếu chưa có tài liệu chứng minh.

## 1.2. Lý do chọn đề tài

Lý do thứ nhất là nhu cầu liên kết giữa tư vấn và thực hiện dịch vụ. Khách hàng có thể bắt đầu bằng một câu hỏi ngắn về ngân sách hoặc món ăn, nhưng sau đó cần chuyển những lựa chọn đã thống nhất thành nội dung hợp đồng. Một hệ thống tập trung giúp khách tham khảo dữ liệu dịch vụ và tiếp tục thực hiện các bước đặt tiệc trên cùng một môi trường, đồng thời tạo điều kiện để người quản lý đối chiếu những thông tin đã được xác nhận.

Lý do thứ hai là tính cần thiết của việc kiểm soát lịch và thanh toán. Hai khách cùng gửi yêu cầu vào một ngày có thể làm phát sinh tranh chấp suất phục vụ nếu chỉ kiểm tra ở giao diện. Tương tự, thông báo giao dịch được gửi lại có thể gây sai lệch công nợ nếu hệ thống không nhận diện được chứng từ trùng. Đây là những tình huống phù hợp để vận dụng giao dịch cơ sở dữ liệu, ràng buộc duy nhất và kiểm tra nghiệp vụ phía máy chủ.

Lý do thứ ba là khả năng kết hợp phát triển web với tư vấn có hỗ trợ AI. Chatbot có thể giúp người dùng tiếp cận gói cưới, thực đơn và quy trình nhanh hơn, nhưng câu trả lời phải gắn với dữ liệu thật của ứng dụng. Việc xử lý cách nói phổ biến như “50k”, “50 nghìn”, “50 ngàn”, phân biệt “trở xuống” với “trở lên” và tìm combo có món khách yêu cầu tạo ra bài toán cụ thể để đánh giá chất lượng tư vấn.

## 1.3. Phát biểu bài toán

Hệ thống cần hỗ trợ ba nhóm người sử dụng chính là khách hàng, nhân viên và quản trị viên; đồng thời cung cấp thông tin công khai cho người chưa đăng nhập. Với khách hàng, bài toán là lựa chọn dịch vụ, tạo và ký hợp đồng, theo dõi các khoản thanh toán và tiếp cận thông tin tiến độ. Với nhân viên, bài toán là tiếp nhận công việc đúng phạm vi được giao và ghi nhận bằng chứng thực hiện. Với quản trị viên, bài toán là duy trì dữ liệu dịch vụ, kiểm soát hợp đồng, điều phối nhân sự và chốt nghĩa vụ tài chính sau tiệc.

Đầu vào của hệ thống gồm thông tin tài khoản, dữ liệu gói và thực đơn, lựa chọn đặt tiệc, chữ ký, chứng từ giao dịch, ảnh hiện trường, yêu cầu chấm công và báo cáo hư hại. Đầu ra gồm hợp đồng có thể tải PDF, lịch công việc, trạng thái thanh toán, biên bản quyết toán, thông báo và nội dung tư vấn. Những đầu ra này phải được truy xuất theo đúng quyền của người sử dụng, không để một khách hàng hoặc nhân viên xem tùy ý dữ liệu của người khác.

Các ràng buộc trọng tâm gồm tối đa ba tiệc trong một ngày; không cho khách tạo hợp đồng mới khi hợp đồng trước còn nghĩa vụ thanh toán; giá thực đơn, âm thanh và ánh sáng đã được tính trong gói; các khoản hư hại chỉ được cộng khi chốt bàn giao. Khi không có đủ dữ liệu, chatbot cần hỏi bổ sung hoặc nêu giới hạn, thay vì tự đưa ra mức phí, ưu đãi hay cam kết tiếp nhận.

## 1.4. Mục tiêu của đề tài

Mục tiêu tổng quát là xây dựng website hỗ trợ quản lý xuyên suốt quá trình cung cấp dịch vụ tiệc cưới, bảo đảm phân quyền và tính nhất quán giữa hợp đồng, lịch phục vụ và thanh toán. Đề tài đồng thời xây dựng trợ lý tư vấn dựa trên dữ liệu để hỗ trợ người dùng tìm hiểu dịch vụ và thực hiện các bước cần thiết.

Về chức năng, hệ thống cần cung cấp nội dung giới thiệu, gói cưới, thực đơn và FAQ website; cho phép đăng ký, đăng nhập, cập nhật hồ sơ và khôi phục mật khẩu bằng OTP email; hỗ trợ tạo hợp đồng, ghi nhận chữ ký ảnh và tải PDF. Các chức năng thanh toán cần hỗ trợ QR/link payOS, ghi nhận tiền mặt bởi quản trị viên và phản ánh số đã thu, số còn thiếu theo từng hợp đồng.

Về vận hành, hệ thống cần quản lý phân công, ảnh trước và sau thi công, check-in/check-out, yêu cầu chấm công, báo cáo hư hại và bàn giao. Về tư vấn, chatbot cần hiểu các cách diễn đạt tiếng Việt phổ biến, duy trì ngữ cảnh phù hợp và trả lời theo dữ liệu dịch vụ. Về kỹ thuật, ứng dụng cần có cấu hình triển khai, cơ chế lưu trữ bền vững và kiểm thử cho các nhánh nghiệp vụ quan trọng.

## 1.5. Đối tượng và phạm vi nghiên cứu

Đối tượng nghiên cứu là quy trình quản lý dịch vụ tiệc cưới và các kỹ thuật xây dựng ứng dụng web có phân quyền, truy cập cơ sở dữ liệu quan hệ, tích hợp thanh toán và hỗ trợ tư vấn bằng API AI. Phạm vi phần mềm phục vụ một đơn vị Green Wedding, sử dụng một cơ sở dữ liệu tập trung và ba vai trò tài khoản. Hệ thống không được mô tả như nền tảng nhiều doanh nghiệp hoặc nhiều chi nhánh khi chưa có chức năng tương ứng.

Phạm vi nghiệp vụ tập trung vào gói cưới, lựa chọn combo thực đơn, hợp đồng, đặt cọc, các lần thu, phân công, ảnh hiện trường, chấm công, hư hại và quyết toán. Các nội dung quản lý kho nguyên liệu, điều hành bếp, bố trí khách mời theo bàn, điều xe và trả lương đầy đủ không thuộc phạm vi đã hoàn thiện. Chữ ký ảnh và hash nội dung được trình bày đúng bản chất, không thay thế mô tả về chứng thư chữ ký số.

Phạm vi triển khai gồm frontend, backend và MySQL trên cùng VPS sử dụng Docker Compose. API AI và SMTP là dịch vụ bên ngoài; mô hình AI không chạy trên VPS. Cấu hình domain, HTTPS và webhook cần được đối chiếu với môi trường vận hành; việc có mã cấu hình không đồng nghĩa mọi kết nối đã được nghiệm thu.

## 1.6. Phương pháp thực hiện

Đề tài bắt đầu bằng việc phân tích các bước nghiệp vụ và xác định tác nhân, dữ liệu, điều kiện thực hiện cùng những ngoại lệ có thể phát sinh. Các yêu cầu được mô hình hóa bằng use case, biểu đồ tuần tự, biểu đồ hoạt động, biểu đồ trạng thái và mô hình dữ liệu. Mỗi sơ đồ phải có phần thuyết minh và liên hệ với các chức năng đã xây dựng.

Trong thiết kế và cài đặt, frontend phụ trách tương tác người dùng; backend phụ trách kiểm tra quyền, kiểm tra đầu vào và xử lý quy tắc nghiệp vụ; Prisma và MySQL đảm nhiệm truy cập và lưu trữ dữ liệu. Các lựa chọn quan trọng tại thời điểm đặt được lưu lại để phục vụ đối chiếu. Các phép thử tập trung vào nhánh thành công, sai đầu vào, sai quyền, gửi trùng, xung đột dữ liệu và những điều kiện chưa đủ để chuyển bước.

Đánh giá kết quả dựa trên chức năng thực hiện được và bằng chứng kiểm thử có thật. Báo cáo phân biệt kiểm thử tự động, thử nghiệm trong môi trường cô lập, kiểm tra kết nối dịch vụ, người dùng xác nhận nhận email và giao dịch tài chính thực tế. Không tự chuyển một kịch bản dự kiến thành kết quả đã đạt hoặc suy ra hiệu quả kinh doanh từ số lượng bài kiểm thử.

## 1.7. Ý nghĩa và đóng góp của đề tài

Về mặt ứng dụng, đề tài xây dựng một luồng dữ liệu liên kết từ nhu cầu đặt tiệc đến nghĩa vụ thanh toán sau bàn giao. Khách hàng có nơi theo dõi hợp đồng và công nợ; nhân viên có phạm vi công việc rõ ràng; quản trị viên có công cụ đối chiếu tình trạng dịch vụ, công việc và khoản thu. Giá trị này được trình bày như khả năng phần mềm cung cấp, không quy đổi thành tỷ lệ tiết kiệm thời gian nếu chưa đo thực tế.

Về mặt học tập, đề tài giúp vận dụng các kỹ thuật thiết kế cơ sở dữ liệu, xác thực, phân quyền, xử lý transaction, tích hợp webhook, lưu trữ ảnh và tổ chức triển khai. Phần chatbot tạo điều kiện phân tích khác biệt giữa câu trả lời có vẻ tự nhiên và câu trả lời đúng dữ liệu, đúng câu hỏi, đúng phạm vi. Những giới hạn được ghi nhận làm cơ sở xác định hướng phát triển tiếp theo.

## 1.8. Cấu trúc báo cáo

Báo cáo có thể tổ chức thành sáu chương: tổng quan đề tài; cơ sở lý thuyết và công nghệ; phân tích yêu cầu; thiết kế hệ thống; xây dựng và kiểm thử; kết luận và hướng phát triển. Trong trường hợp mẫu của trường gộp phân tích với thiết kế, có thể đổi số chương và số hình nhưng giữ nguyên nội dung nghiệp vụ. Các sơ đồ chi tiết trong phần bổ sung bên dưới là nguồn để đưa vào chương phân tích và thiết kế, không sao chép sơ đồ khách sạn từ tài liệu tham khảo.

---

# Hồ sơ dự án Green Wedding dùng để viết báo cáo đồ án

Ngày tổng hợp: 01/12/2026. Tài liệu mô tả phiên bản mã nguồn trong dự án `Wedding/wedding-management-system`. Các kết quả kiểm thử được ghi theo lần thực hiện, không coi ngày tổng hợp tài liệu là ngày chạy lại toàn bộ phép thử.

## 1. Tên đề tài và mô tả tóm tắt

Tên đề tài đề xuất: **Xây dựng website quản lý dịch vụ tiệc cưới Green Wedding tích hợp chatbot tư vấn**.

Tên tiếng Anh tham khảo: **Development of the Green Wedding Service Management Website with a Consultation Chatbot**.

Green Wedding là ứng dụng web hỗ trợ quá trình cung cấp dịch vụ tổ chức tiệc cưới: khách tìm hiểu gói, lựa chọn thực đơn, lập và ký hợp đồng điện tử, đặt cọc, theo dõi tiến độ và thanh toán phần còn lại. Đơn vị cung cấp dịch vụ sử dụng hệ thống để quản lý nội dung, hợp đồng, giao dịch, phân công nhân viên, ảnh hiện trường, chấm công và chi phí hư hại. Chatbot hỗ trợ tư vấn từ danh mục và quy tắc của hệ thống, kết hợp API AI bên ngoài cho những nội dung phù hợp.

Ứng dụng có ba vai trò tài khoản: quản trị viên, nhân viên và khách hàng. Khách chưa đăng nhập được xem nội dung công khai. Frontend dùng React và TypeScript; backend dùng Node.js, Express và TypeScript; Prisma truy cập MySQL. Phương án triển khai gồm frontend, backend và MySQL trên cùng một VPS, sử dụng Docker Compose, Nginx và Cloudflare.

Thông tin sinh viên, mã số, lớp, khoa, trường, giảng viên, niên khóa và mẫu trình bày phải do sinh viên bổ sung. Không tự đặt tên người, đơn vị khảo sát, số người tham gia hoặc số liệu kinh doanh.

## 2. Bối cảnh và bài toán

Một đơn vị tổ chức tiệc cưới cần quản lý nhiều thông tin liên quan: gói dịch vụ, số bàn, thực đơn, địa điểm, ngày lắp đặt, ngày tổ chức, nhân viên phụ trách, khoản cọc và công nợ. Nếu các thông tin nằm rải rác trong tin nhắn hoặc bảng ghi chép, việc đối chiếu lựa chọn của khách, lịch phục vụ và tiền đã thu có thể mất nhiều thao tác.

Bài toán của đề tài là xây dựng một hệ thống tập trung để kết nối quá trình tư vấn, đặt tiệc, thực hiện và quyết toán. Các vấn đề thiết kế trọng tâm gồm kiểm tra lịch khi nhiều người đặt cùng ngày; giữ nhất quán giá trị hợp đồng; ngăn cộng tiền hai lần khi nhận lại thông báo ngân hàng; bảo đảm nhân viên chỉ thao tác ca của mình; và trả lời tư vấn phù hợp với dữ liệu hiện có.

Đây là phần phân tích nhu cầu nghiệp vụ của đề tài. Chưa có bộ khảo sát người dùng hoặc dữ liệu đo trước/sau triển khai trong tài liệu nguồn. Vì vậy không viết rằng dự án đã khảo sát doanh nghiệp thực tế, giảm một tỷ lệ chi phí cụ thể hay tăng doanh thu nếu chưa bổ sung bằng chứng.

## 3. Mục tiêu

### 3.1. Mục tiêu tổng quát

Xây dựng website quản lý dịch vụ tiệc cưới có quy trình xuyên suốt từ tìm hiểu dịch vụ đến quyết toán sau tiệc, với phân quyền theo vai trò và trợ lý tư vấn dựa trên dữ liệu hệ thống.

### 3.2. Mục tiêu cụ thể

1. Cung cấp giao diện tìm hiểu gói cưới, hình ảnh, thực đơn, câu hỏi thường gặp và liên hệ.
2. Cho phép khách lập hợp đồng theo gói, số bàn, ngày và địa điểm; backend kiểm tra đầu vào, giá và khả năng nhận tiệc.
3. Ghi nhận chữ ký điện tử và cho tải hợp đồng PDF tiếng Việt.
4. Tích hợp QR/link thanh toán payOS và phiếu thu tiền mặt do Admin xác nhận.
5. Theo dõi nhiều lần thu, thanh toán một phần, khoản dư và các giao dịch cần đối soát.
6. Phân công nhân viên, kiểm tra xung đột lịch, ghi nhận ảnh và thao tác tại hiện trường.
7. Duyệt chấm công độc lập với check-in/check-out.
8. Ghi nhận hư hại và cộng chi phí được duyệt vào quyết toán cuối.
9. Hỗ trợ chatbot nhận nhu cầu tiếng Việt, tìm gói/món, kiểm tra lịch và hướng dẫn quy trình.
10. Có bộ kiểm thử, cấu hình Docker và tài liệu triển khai VPS để tiếp tục kiểm chứng vận hành.

## 4. Phạm vi và giới hạn

### 4.1. Phạm vi triển khai trong mã nguồn

Hệ thống phục vụ một đơn vị dịch vụ Green Wedding, không phải nền tảng nhiều doanh nghiệp thuê chung. Giới hạn đặt tiệc tính theo ngày, không có mô hình sảnh/phòng/ghế ngồi riêng. Hạng mục được quản lý trong gói cưới; các bảng danh mục nội bộ vẫn được giữ để liên kết dữ liệu. Nội dung website được Admin chỉnh sửa trực tiếp, không có luồng chỉnh sửa nội dung bằng Excel.

Nhân sự trong phạm vi sử dụng gồm phân ca, ảnh, check-in/check-out, báo cáo hư hại và chấm công. Các trường dữ liệu đơn giá, tiền công hoặc thời điểm trả lương còn trong schema phục vụ tương thích dữ liệu cũ không đồng nghĩa có phân hệ tính/trả lương hoàn chỉnh. Các đường dẫn payroll trên giao diện được chuyển hướng về chấm công.

### 4.2. Chưa triển khai thành quy trình đầy đủ

- Quản lý kho nguyên liệu, mua hàng, bếp và tồn kho thiết bị.
- Sơ đồ bàn/ghế, quản lý khách mời, quản lý nhiều chi nhánh hoặc phân tuyến xe.
- Phụ lục thay đổi nội dung sau ký; quy trình đổi ngày và chính sách giữ chỗ tự hết hạn đã được chủ dịch vụ chốt.
- Phê duyệt và thực hiện hoàn tiền ngân hàng xuyên suốt. Enum `REFUND` không chứng minh có luồng hoàn tiền hoàn chỉnh.
- Chữ ký số bằng chứng thư của tổ chức cung cấp chứng thực. Hệ thống hiện ghi chữ ký vẽ dưới dạng ảnh và hash nội dung.
- Huấn luyện trọng số hoặc chạy mô hình ngôn ngữ trên VPS.
- Đo tải lớn, đo hiệu quả kinh doanh, khảo sát hài lòng và đánh giá chatbot bằng người dùng đại diện.

## 5. Tác nhân và phân quyền

| Tác nhân | Chức năng và phạm vi |
|---|---|
| Khách truy cập | Xem trang chủ, gói cưới, chi tiết, FAQ website và liên hệ; đăng ký/đăng nhập/quên mật khẩu |
| CUSTOMER | Quản lý hồ sơ; tạo/xem hợp đồng của mình; ký; xem yêu cầu thu và thanh toán; nhận thông báo; dùng hội thoại chatbot theo tài khoản |
| STAFF | Xem ca được giao; tải ảnh; check-in/check-out; gửi hư hại; gửi và xem chấm công; sửa hồ sơ/ảnh đại diện |
| ADMIN | Quản lý tài khoản, gói, món/combo, hợp đồng, phân công, chấm công, hư hại, nội dung, FAQ web, kiến thức chatbot, giao dịch, báo cáo và nhật ký |
| payOS | Cấp dữ liệu link/QR, cung cấp API kiểm tra giao dịch và gửi webhook có chữ ký |
| SMTP | Chuyển email OTP và thông báo giao dịch theo cấu hình |
| Nhà cung cấp AI | Xử lý lời nhắc/ngữ cảnh do backend gửi qua API tương thích; không có quyền trực tiếp sửa database |

Ẩn nút ở frontend chỉ giúp giao diện phù hợp vai trò. Quyền được quyết định ở backend bằng JWT, trạng thái tài khoản, vai trò và quyền sở hữu đối tượng. Ví dụ: biết ID hợp đồng của người khác không cho phép một khách hàng đọc hợp đồng đó.

## 6. Danh sách yêu cầu chức năng

| Mã | Nhóm yêu cầu | Kết quả cần đạt |
|---|---|---|
| F01 | Tài khoản | Đăng ký khách, đăng nhập, làm mới phiên, đăng xuất, cập nhật hồ sơ |
| F02 | Khôi phục mật khẩu | OTP gửi email, hết hạn, giới hạn nhập sai, đổi mật khẩu và thu hồi phiên cũ |
| F03 | Tài khoản nội bộ | Admin tạo/quản lý nhân viên và khách, vai trò/trạng thái, ảnh đại diện |
| F04 | Gói cưới | Xem/quản trị giá chuẩn, số bàn chuẩn, phong cách, mô tả, ảnh bìa/gallery và hạng mục |
| F05 | Thực đơn | Quản trị combo và món; khách chọn combo và món thay thế hợp lệ |
| F06 | Đặt tiệc | Kiểm tra ngày, số bàn, địa điểm, giá và giới hạn ba tiệc/ngày |
| F07 | Hợp đồng | Tạo, tra cứu, ký, tải PDF và theo dõi trạng thái |
| F08 | Thanh toán | Cọc, thu phần còn lại, QR/link payOS và tiền mặt có phiếu |
| F09 | Đối soát | Lưu chứng từ, chống lặp, xử lý khoản thiếu/dư và giao dịch cần rà soát |
| F10 | Phân công | Chọn nhân viên/công việc/thời gian, kiểm tra xung đột và thông báo |
| F11 | Hiện trường | Ảnh trước/sau, check-in/out đúng quyền và trạng thái |
| F12 | Chấm công | Staff gửi, Admin duyệt/từ chối, lọc theo ngày/tháng và nhân viên |
| F13 | Hư hại | Báo cáo có ảnh liên quan, đánh giá và duyệt chi phí |
| F14 | Bàn giao | Chốt sau nghiệm thu, lưu bảng quyết toán và tạo khoản thu cuối |
| F15 | Chatbot | Tiếp nhận nhu cầu, tìm gói/món, trả lịch, hướng dẫn và tra cứu đúng phạm vi |
| F16 | Nội dung | Admin sửa nội dung website; FAQ web tách khỏi kiến thức chatbot |
| F17 | Hỗ trợ/thông báo | Gửi yêu cầu liên hệ, xử lý hỗ trợ và đọc thông báo trong ứng dụng |
| F18 | Quản trị vận hành | Tổng quan tiền thu, thông tin doanh nghiệp và nhật ký thao tác; có công cụ sao lưu phía vận hành |

## 7. Yêu cầu phi chức năng và cách đánh giá

| Nhóm | Thiết kế đang áp dụng | Giới hạn đánh giá |
|---|---|---|
| Nhất quán | FK, unique, transaction, khóa tài khoản/ngày, cập nhật có điều kiện | Không thay thế đo tải lớn hoặc kiểm toán tài chính |
| Bảo vệ truy cập | JWT, tokenVersion, RBAC, kiểm tra quyền đối tượng, validation | Token trình duyệt hiện lưu localStorage; cần tiếp tục đánh giá rủi ro XSS |
| Khả dụng | Container có healthcheck/restart, volume, giới hạn tài nguyên | Một VPS vẫn là điểm lỗi tập trung; chưa chứng minh HA |
| Khôi phục | Có SQL/uploads backup và hướng dẫn phục hồi | Cần diễn tập khôi phục trước vận hành thực |
| Trải nghiệm | Tiếng Việt, trạng thái tải/rỗng/lỗi, ảnh từ thiết bị, giao diện responsive | Chưa có đánh giá định lượng hoặc kiểm thử điện thoại vật lý đầy đủ |
| Bảo trì | TypeScript, tách route/service/domain, Prisma migration, test | `npm run lint` hiện kiểm tra TypeScript, không phải ESLint |
| Hiệu năng | Build tĩnh, truy vấn có giới hạn/chỉ mục, pool kết nối và giới hạn container | Chưa có số liệu p95, TPS, số người đồng thời hoặc SLA |

## 8. Quy tắc nghiệp vụ chính xác theo phiên bản hiện tại

### 8.1. Giá trọn gói

Giá gói cưới đã bao gồm một combo thực đơn đang phục vụ được khách chọn, âm thanh và ánh sáng. Đổi giữa các combo đang hoạt động không cộng giá thực đơn vào hợp đồng mới. Dữ liệu `pricePerTable` vẫn có trong menu nhưng không dùng làm khoản phụ thu khi lập hợp đồng theo quy tắc hiện hành.

Hạng mục bắt buộc không được bỏ. Các hạng mục thuộc quyền lợi đã bao gồm được tự chọn và ghi đơn giá/phụ thu bằng 0 trong chi tiết hợp đồng phiên bản mới. Hạng mục tùy chọn khác chỉ được cộng nếu khách chọn. Không mô tả việc bỏ hạng mục bắt buộc như một hình thức giảm giá.

Hợp đồng mới có `pricingVersion = 2`. Một số dữ liệu cũ có phiên bản khác; không được suy diễn rằng hệ thống tự sửa tổng tiền/chữ ký của mọi hợp đồng cũ khi đổi quy tắc giá.

### 8.2. Công thức

```text
Giá gói theo số bàn = round(giá chuẩn / số bàn chuẩn × số bàn đặt)
Phụ thu tùy chọn = tổng round(đơn giá hạng mục × số lượng)
Giá trị hợp đồng = giá gói theo số bàn + phụ thu tùy chọn
Tiền cọc = round(giá trị hợp đồng × tỷ lệ cọc / 100)
Tổng quyết toán = giá trị hợp đồng + chi phí hư hại được duyệt
Còn phải thu = max(0, tổng quyết toán − tiền đã ghi nhận)
```

Hàm giá tổng quát có tham số giảm giá, nhưng luồng lập hợp đồng đang không cung cấp ưu đãi tự động. Không trình bày rằng chatbot được tự giảm giá. Luồng tạo hợp đồng chặn tổng giá trị nhỏ hơn hoặc bằng 0. Tỷ lệ cọc cấu hình mặc định là 50%; hợp đồng lưu tỷ lệ và số tiền của chính hợp đồng đó.

Ví dụ minh họa tự đặt để giải thích công thức, **không phải bảng giá thật**: giá chuẩn 100.000.000 VNĐ cho 20 bàn; đặt 25 bàn được phần gói 125.000.000 VNĐ. Tùy chọn thêm 2.000.000 VNĐ làm hợp đồng thành 127.000.000 VNĐ; cọc 50% là 63.500.000 VNĐ. Sau tiệc có hư hại duyệt 1.000.000 VNĐ thì còn thu 64.500.000 VNĐ. Chọn combo đã bao gồm không phát sinh thêm một lần tiền đồ ăn.

### 8.3. Lịch nhận tiệc và đặt thêm hợp đồng

- Mỗi ngày theo múi giờ Việt Nam nhận tối đa **3 tiệc**.
- Các trạng thái được đếm: `PENDING_DEPOSIT`, `DEPOSITED`, `APPROVED`, `IN_PROGRESS`, `COMPLETED`.
- Hợp đồng thứ tư cùng ngày bị từ chối với thông báo ngày đã full show.
- `DailyCapacity` là cấu trúc khóa nội bộ, không còn màn hình Admin tự tăng giới hạn ngày.
- Khách còn nợ hợp đồng chưa hủy/từ chối không được lập hợp đồng mới. Thanh toán đủ được đặt ngay, **không cần chờ số ngày**.
- Như vậy một khách có thể có nhiều hợp đồng, nhưng không được tạo thêm trong khi hợp đồng cũ còn chưa đủ tiền theo kiểm tra của backend.
- Đã có hợp đồng chờ cọc được tính giữ suất; chưa có quy tắc tự hết hạn giữ chỗ hoàn chỉnh để báo cáo là đã triển khai.

### 8.4. Ký, sửa và hủy

Khách sở hữu hợp đồng ký trước khi đặt cọc. Backend lưu file chữ ký, người ký, thời gian, IP/user-agent và hash SHA-256 nội dung chuẩn hóa. Nội dung chỉ được sửa trong các trạng thái được phép và trước khi ký. Sau ký, hệ thống chặn sửa trực tiếp; chức năng phụ lục chưa hoàn chỉnh.

Khách chỉ tự hủy khi còn `DRAFT` hoặc `PENDING_DEPOSIT`, chưa ký và chưa có tiền. Đã ký, có tiền hoặc đang thực hiện thì cần gửi yêu cầu hỗ trợ để Admin xử lý. Hệ thống không tự suy ra phần trăm hoàn cọc/phạt từ việc hủy.

### 8.5. Phân công và hiện trường

Chỉ phân công khi hợp đồng đã ký, đủ cọc, chưa bàn giao và thuộc trạng thái được phép. Nhân viên phải đang hoạt động. Giờ kết thúc phải sau giờ bắt đầu. Backend kiểm tra trùng ca đang hoạt động và khoảng đệm di chuyển, mặc định 30 phút.

Check-in chỉ do nhân viên được giao thực hiện, vào đúng ngày phân công theo lịch Việt Nam và cần ảnh `BEFORE_SETUP`. Check-out cần đã check-in và có ảnh `AFTER_SETUP`. Admin chỉ nghiệm thu hoàn tất sau check-out. Không đổi lịch/nhân viên tùy ý đối với ca đã thực hiện hoặc đã có chứng từ chấm công. Các ảnh đã dùng làm bằng chứng có điều kiện khóa xóa.

### 8.6. Chấm công độc lập

Một ca có tối đa một bản ghi Attendance. Staff gửi `PENDING` đúng ngày làm việc. Admin có thể duyệt/từ chối yêu cầu hoặc xác nhận trực tiếp ca đã đến ngày; không duyệt ca tương lai. Từ chối cần lý do. Bản đã quyết định không được tự ghi đè.

Chấm công độc lập với check-in/out: gửi yêu cầu Attendance hiện không bắt buộc phải có ảnh hay checkout. `NONE` trên bộ lọc là ca chưa có bản ghi Attendance, không phải một giá trị enum lưu trong cột trạng thái.

### 8.7. Hư hại và bàn giao

Nhân viên gửi báo cáo liên quan ca/hợp đồng; Admin xem ảnh hiện trường, duyệt hoặc từ chối chi phí. Khi quyết toán, chỉ tính các báo cáo `APPROVED` hoặc `RESOLVED` có tổng `approvedCost` hợp lệ. Không cộng thêm lần nữa các dòng chi tiết nếu chúng chỉ là cấu phần giải thích cho tổng đó.

Chốt bàn giao đòi hỏi hợp đồng đang thực hiện, có chữ ký, đã đến thời gian tổ chức, ít nhất một ca `COMPLETED`, mọi ca còn lại đã hoàn tất hoặc hủy và không còn báo cáo hư hại chờ xử lý. Bảng quyết toán lưu snapshot; lần chốt lặp trả biên bản cũ, không cộng thêm phí. Khoản thu phần còn lại được tạo theo số thiếu sau chốt; hợp đồng chỉ hoàn thành khi đã bàn giao và hết nợ.

Luồng hiện vẫn cho tạo khoản thanh toán phần còn lại khi đủ cọc trước bàn giao. Đây là khả năng trả trước; không được khẳng định trong báo cáo rằng API chỉ nhận phần còn lại sau tiệc. Bàn giao sau tiệc vẫn là bước tính phát sinh cuối cùng.

## 9. Công nghệ và vai trò trong hệ thống

| Thành phần | Công nghệ trong dự án | Vai trò |
|---|---|---|
| Giao diện | React 18, TypeScript, Vite 8, TailwindCSS | Thành phần giao diện và build frontend |
| Điều hướng/truy vấn | React Router, TanStack Query, Axios | Đường dẫn, dữ liệu server, trạng thái tải/lỗi, HTTP |
| Trực quan | Recharts, Lucide, qrcode.react | Biểu đồ, biểu tượng và biểu diễn QR |
| Máy chủ ứng dụng | Node.js, Express 5, TypeScript | REST API và nghiệp vụ |
| Kiểm tra đầu vào | Zod, Multer | Schema yêu cầu và tải file |
| Dữ liệu | Prisma 6.12, MySQL 8.4 trong Compose | ORM, migration, ràng buộc, transaction |
| Xác thực | jsonwebtoken, bcryptjs | JWT và hash mật khẩu |
| Tài liệu/email | PDFKit, Nodemailer | PDF tiếng Việt và SMTP |
| Chuyển khoản | @payos/node | Tạo link/QR, xác thực webhook, đọc giao dịch |
| AI | SDK tương thích OpenAI, model cấu hình Gemini | Gọi dịch vụ AI bên ngoài |
| Kiểm thử | Vitest, jsdom | Test backend và giao diện mô phỏng DOM |
| Triển khai | Docker Compose, Nginx, Ubuntu, Cloudflare | Chạy các service, reverse proxy và HTTPS |
| Quản trị VPS | Termius | SSH và SFTP, không phải thành phần xử lý nghiệp vụ |

Các số phiên bản lấy từ manifest dự án; dấu `^` trong package.json là khoảng phiên bản, không phải cam kết mọi bản cài đều giống nhau. Khi cần ghi phiên bản chính xác trong báo cáo, dùng package-lock và môi trường nghiệm thu.

## 10. Kiến trúc phần mềm

Ứng dụng có frontend và backend tách riêng trong một repository dùng npm workspaces. Frontend là ứng dụng trang đơn, gọi API và không trực tiếp truy cập MySQL. Backend là ứng dụng Express chia thành route, middleware, service, domain, validator và config. Đây là kiến trúc ứng dụng nhiều lớp, không phải hệ thống microservices độc lập theo từng nghiệp vụ.

Luồng xử lý điển hình:

```text
Trang React
  → Axios gửi yêu cầu và access token
  → Middleware xác thực/phân quyền
  → Route kiểm tra schema
  → Service kiểm tra quy tắc và thực hiện transaction
  → Prisma thao tác MySQL
  → API trả JSON/lỗi có mã trạng thái
  → Giao diện cập nhật truy vấn và hiển thị kết quả
```

| Vùng mã nguồn | Trách nhiệm |
|---|---|
| `frontend/src/pages` | Màn hình public/customer/admin/staff |
| `frontend/src/components` | Thành phần dùng lại, biểu mẫu, hợp đồng, ảnh và chat |
| `frontend/src/features/auth` | Phiên và trạng thái đăng nhập |
| `frontend/src/lib/api.ts` | HTTP và xử lý làm mới token |
| `backend/src/app.ts` | Middleware và mount API |
| `backend/src/routes` | Điểm vào yêu cầu HTTP |
| `backend/src/services` | Nghiệp vụ hợp đồng, thu tiền, quyết toán, chấm công, email |
| `backend/src/domain` | Giá, ngày Việt Nam, lịch, phân tích ngôn ngữ/chatbot |
| `backend/src/validators` | Chuẩn hóa và kiểm tra đầu vào |
| `backend/prisma/schema.prisma` | Model, quan hệ, enum, ràng buộc dữ liệu |
| `backend/prisma/migrations` | Lịch sử thay đổi schema |
| `backend/tests`, các file frontend `.test.*` | Bộ kiểm thử tự động |

## 11. Thiết kế cơ sở dữ liệu

Phụ lục `03_CO_SO_DU_LIEU_VA_ERD.md` chứa danh sách model, trường, ràng buộc và schema nguồn. Có thể chia thành các nhóm:

1. Tài khoản: Role, User, RefreshToken, PasswordResetToken.
2. Danh mục gói và thực đơn: WeddingPackage, PackageImage, CatalogItem, PackageCatalogItem, MenuCombo, MenuDish.
3. Hợp đồng: WeddingContract, ContractItem, ContractMenuItem, ContractSignature, DailyCapacity.
4. Tài chính: ContractPayment, BankTransaction, CassoWebhookEvent.
5. Vận hành: StaffRate, StaffAssignment, AssignmentPhoto, Attendance, DamageReport, DamageCostItem.
6. Tư vấn và nội dung: ChatbotConversation, ChatbotMessage, ChatbotFaq, WebsiteFaq, SiteContent, SupportRequest.
7. Theo dõi: Notification, AuditLog, EmailNotification.

`WeddingContract` là thực thể trung tâm. Một khách có nhiều hợp đồng; một hợp đồng có nhiều khoản thanh toán và nhiều ca phân công. Mỗi khoản thanh toán nhận nhiều chứng từ ngân hàng/tiền mặt. Một ca có nhiều ảnh và báo cáo hư hại nhưng tối đa một Attendance. WebsiteFaq và ChatbotFaq là hai bảng khác nhau.

Các snapshot quan trọng gồm tên/giá hạng mục trong ContractItem, món gốc/món chọn trong ContractMenuItem và bảng quyết toán JSON của WeddingContract. Snapshot giúp bảo toàn một phần dữ liệu đã thỏa thuận khi danh mục thay đổi. Tuy nhiên một số phần hiển thị vẫn tham chiếu tên gói/combo hiện hành; không khẳng định toàn bộ nội dung hợp đồng đã được đóng băng hoàn toàn.

## 12. Các thuật toán và điểm kỹ thuật nổi bật

### 12.1. Đặt tiệc đồng thời

Service tính giá ở backend rồi mở transaction, khóa hàng User bằng `SELECT ... FOR UPDATE` để kiểm tra công nợ của cùng khách. Hàng DailyCapacity theo ngày được upsert/cập nhật để đồng bộ các yêu cầu cùng ngày. Sau khi có khóa, hệ thống đếm lại các hợp đồng giữ suất và chỉ tạo khi chưa đủ ba.

Luồng tạo hợp đồng dùng ReadCommitted cùng khóa tường minh và retry giới hạn cho một số lỗi tranh chấp. Các luồng khác có dùng Serializable. Không viết rằng mọi transaction trong dự án đều cùng một mức cô lập.

### 12.2. Đối soát có tính lặp an toàn

Mỗi chứng từ có `providerReference` duy nhất, kết hợp tên kênh với mã giao dịch. Nếu nhà cung cấp gửi lại cùng mã, hệ thống đọc chứng từ đã có thay vì cộng tiền lần nữa. Với giao dịch mới hợp lệ, việc lưu chứng từ, cập nhật khoản thu, tổng hợp tiền hợp đồng, thông báo, audit và hàng đợi email được thực hiện trong giao dịch dữ liệu.

Hệ thống lưu riêng `ContractPayment` là yêu cầu thu và `BankTransaction` là từng lần nhận tiền. Nhờ đó một yêu cầu 50 triệu có thể nhận hai lần 20 triệu và 30 triệu. Tiền dư được ghi nhận nhưng cần đối soát; dữ liệu không xác định được không tự nhận là đã thanh toán cho một hợp đồng tùy ý.

### 12.3. Xung đột ca

Hệ thống so khoảng thời gian dự kiến với các ca đang hoạt động của cùng nhân viên và khoảng đệm cấu hình. Kết quả trùng lịch hoặc không đủ thời gian di chuyển làm yêu cầu bị từ chối. Khoảng đệm là số phút cố định, không phải thời gian di chuyển tự động tính từ bản đồ.

### 12.4. Quyết toán một lần

`handedOverAt` và snapshot quyết toán xác định hợp đồng đã chốt. Nếu được gọi lại sau khi đã chốt, service trả dữ liệu cũ. Chi phí được cộng từ tổng duyệt của từng báo cáo. Các yêu cầu thu phần còn lại cũ được đóng/chốt theo phần đã nhận, tránh dùng yêu cầu cũ làm bảng quyết toán mới.

## 13. Thanh toán payOS, Casso và tiền mặt

### 13.1. Kênh đang cấu hình

Trong lần kiểm tra cấu hình gần nhất ngày 01/12/2026, bản Docker tại localhost:8080 bật payOS; Casso riêng chưa đủ cấu hình. Bộ Client ID/API key/Checksum Key đã được cung cấp là bộ khóa payOS. Không ghi rằng hệ thống đã nhận webhook Casso thật thành công.

### 13.2. Luồng QR/link payOS

1. Khách ký hợp đồng và mở khoản cần thanh toán.
2. Frontend gọi API tạo liên kết của khoản thu.
3. Backend xác thực người dùng, hợp đồng, chữ ký và số cần thu, sau đó gọi payOS.
4. Backend lưu metadata đơn/link và trả dữ liệu QR/link cho frontend.
5. Khách dùng ứng dụng ngân hàng quét QR và xác nhận trên ngân hàng.
6. payOS gửi webhook có chữ ký tới backend; backend xác thực bằng SDK và đối soát chứng từ.
7. Frontend lấy trạng thái mới. Nếu chưa có webhook, nút Kiểm tra trạng thái gọi API payOS để lấy từng giao dịch và đưa qua cùng luồng đối soát.

Return URL trên trình duyệt không đủ để chứng minh tiền đã về. Hệ thống phải dựa vào webhook đã xác thực hoặc dữ liệu lấy trực tiếp từ API nhà cung cấp.

Các phép thử trước đã đọc được một đơn có sẵn ở trạng thái PAID. Chưa có một giao dịch chuyển tiền thật mới xuyên suốt ngân hàng/domain production được xác nhận trong bộ tài liệu. Ngày 02/12/2026, domain `greenwedding.ap.vn` đã được kiểm tra và payOS xác nhận đăng ký webhook tại `/api/payments/payos/webhook`; cần tiếp tục kiểm chứng cập nhật trạng thái qua một giao dịch thực tế có đối soát.

### 13.3. Tiền mặt

Khách chọn tiền mặt để xem hướng dẫn, nhưng không tự đánh dấu đã trả. Admin xác nhận số tiền với số phiếu duy nhất và ghi chú. Sổ giao dịch lưu người thu/thời điểm theo payload và audit. Yêu cầu thu vượt số còn phải thu hoặc đặt cọc trước ký bị chặn. Gửi lại cùng phiếu không cộng tiền lần hai.

### 13.4. Mã trạng thái không thay cho quy trình

`PARTIAL` nghĩa là đã nhận một phần; `OVERPAID` cần kiểm tra phần dư; `REFUNDED` tồn tại trong schema nhưng không chứng minh đã có quy trình trả lại tiền thực tế. Một số chứng từ đã gắn khoản thu nhưng cần rà soát vẫn có hạn chế thao tác đối soát. Không diễn đạt tất cả ngoại lệ tài chính đã được tự động giải quyết.

## 14. Chatbot tư vấn

### 14.1. Cách tiếp cận

Chatbot kết hợp quy tắc xử lý tiếng Việt, truy vấn dữ liệu có cấu trúc, ví dụ nhận dạng ý định, lịch sử hội thoại và API AI. Đây là cơ chế tư vấn kết hợp; không có bằng chứng triển khai vector database, embedding search hoặc fine-tune trọng số để mô tả như một hệ thống RAG vector/huấn luyện mô hình riêng.

Model đang cấu hình trong dự án là `gemini-3.5-flash-lite`, được gọi qua gateway tương thích OpenAI. Tên biến/SDK có chữ OPENAI không đồng nghĩa model đang chạy là GPT. Model cụ thể phụ thuộc khả năng của nhà cung cấp/gateway. Backend là bên nắm dữ liệu và quyết định nghiệp vụ.

### 14.2. Luồng trả lời

```text
Nhận câu hỏi và hội thoại thuộc tài khoản
  → Chuẩn hóa tiếng Việt và cách diễn đạt
  → Phát hiện ý định, số tiền, số bàn/khách, ngày, phong cách, món
  → Kết hợp nhu cầu người dùng đã cung cấp
  → Truy vấn gói/combo/món/lịch/chính sách phù hợp
  → Backend trả trực tiếp dữ liệu quan trọng hoặc tính báo giá
  → Với nội dung phù hợp: gọi AI cùng ngữ cảnh đã giới hạn
  → Trả nội dung/ảnh, lưu cặp tin nhắn và chống lặp request
```

Giới hạn ngữ cảnh hiện có: lịch sử tối đa 40 tin trong cửa sổ 30 ngày; mỗi câu hỏi tối đa 2.000 ký tự. Đây là giới hạn truy xuất/ngữ cảnh, không phải cam kết mọi hội thoại tự bị xóa sau 30 ngày.

### 14.3. Khả năng có dữ liệu hỗ trợ

| Nhóm | Ví dụ | Cách trả lời cần mô tả |
|---|---|---|
| Gói/quyền lợi | Gói đã có đồ ăn, âm thanh ánh sáng chưa? | Nêu quyền lợi trọn gói và tùy chọn khác |
| Ngân sách | Tư vấn gói cưới 50k | Hiểu ngân sách tối đa 50.000, lọc dữ liệu đang hoạt động |
| So sánh | Gói rẻ và gói cao cấp khác nhau thế nào? | Đối chiếu dữ liệu gói, không tự tạo ưu đãi |
| Đơn vị tiền | 50 nghìn, 50 ngàn, 50k, 50 củ | Chuẩn hóa giá trị; 50 củ là 50 triệu |
| Tiền theo đơn vị | 50k mỗi bàn, 20 bàn | Tính tổng ngân sách 1.000.000; không coi 50k là tổng |
| Thực đơn | Menu có gà hoặc tôm không? | Tìm món và combo thật, có ảnh nếu dữ liệu có |
| Điều kiện kết hợp | Menu có cả gà và tôm | Yêu cầu combo thỏa cả hai nhóm món |
| Lịch | Ngày cụ thể còn nhận tiệc không? | Đếm theo ngày và giới hạn ba tiệc |
| Quy trình | Ký ở đâu, cọc bao nhiêu, trả phần còn lại thế nào? | Hướng dẫn theo chức năng hiện có |
| Cá nhân | Hợp đồng của tôi còn thiếu bao nhiêu? | Chỉ tra cứu khi có quyền, không nhận lời khách là bằng chứng đã thu |
| Chính sách | Hủy trước bảy ngày hoàn bao nhiêu? | Chỉ dùng chính sách đủ điều kiện; thiếu thì liên hệ nhân viên |
| Dị ứng | Khách dị ứng tôm có ăn menu này được không? | Không cam kết an toàn khi chưa có thành phần/cách chế biến xác nhận |

“Gói 50k”, “từ 50k trở lên”, “dưới 50k”, “đúng 50k” là những điều kiện khác nhau. Không gộp thành một ý định giá chính xác. Chatbot cũng phải ưu tiên câu hỏi mới: hỏi lịch sau khi hỏi gói không được trả lại toàn bộ báo giá cũ.

### 14.4. Kho kiến thức và ví dụ

WebsiteFaq phục vụ trang câu hỏi thường gặp, do Admin quản lý riêng. ChatbotFaq chứa câu trả lời, từ khóa, nguồn, phê duyệt và thời gian hiệu lực cho kho chatbot. Chỉ bật isActive không đủ để coi mọi chính sách đã được duyệt. Lần rà soát 25/11 ghi nhận các mục kiến thức chính sách chưa đủ điều kiện duyệt/nguồn/hiệu lực; tài liệu hiện không xác nhận người quản trị đã hoàn tất bổ sung chúng.

Bộ ví dụ hiện được kiểm chứng gồm 156 câu thuộc 22 nhóm. Thêm ví dụ, sửa prompt hoặc thêm kiến thức không phải fine-tune. Một bộ test đạt không phải tỷ lệ hiểu đúng trên mọi câu hỏi tiếng Việt. Đề tài chưa có tập dữ liệu độc lập gắn nhãn bởi chuyên gia để công bố precision/recall/F1.

### 14.5. Vai trò giới hạn của AI

AI không được tự sửa hợp đồng, giữ chỗ, xác nhận tiền, đặt ưu đãi hoặc công bố chính sách chưa có. Giá, lịch, trạng thái và công nợ do backend lấy/tính. Hệ thống có nhánh dữ liệu/dự phòng khi không gọi được AI; lỗi AI không được làm hỏng nghiệp vụ hợp đồng/thanh toán. Lời khách nói “tôi chuyển rồi” chỉ là yêu cầu kiểm tra, không phải sự kiện ghi nhận tiền.

## 15. OTP, phiên đăng nhập và email

Mật khẩu được hash bằng bcryptjs; refresh token lưu hash. Access token chứa thông tin xác thực; backend kiểm tra tài khoản và tokenVersion. Frontend hiện lưu access/refresh token ở localStorage, làm mới theo cơ chế gom yêu cầu và xóa bộ nhớ truy vấn khi đổi tài khoản/đăng xuất. Không mô tả đây là cơ chế cookie HttpOnly đã triển khai.

Quên mật khẩu sử dụng OTP sáu số hiệu lực 10 phút, gửi lại sau tối thiểu 60 giây, tối đa năm lần nhập sai cho một mã. Mã được lưu dạng HMAC hash gắn challenge; kiểm tra mã sử dụng so sánh an toàn. Đổi mật khẩu thành công vô hiệu các mã chưa dùng và thu hồi phiên cũ. API trả thông báo chung để hạn chế suy ra email có tồn tại hay không. Giao diện nhập email/OTP/mật khẩu mới/xác nhận và có đếm ngược gửi lại. Luồng token link cũ vẫn được hỗ trợ tương thích.

Email ký hợp đồng và nhận tiền sử dụng bảng EmailNotification. Thông tin cần gửi được lưu cùng transaction nghiệp vụ; worker kiểm tra mỗi 30 giây, khóa lượt xử lý và thử tối đa năm lần theo lịch chờ. Event key duy nhất ngăn tạo lại cùng thông báo nghiệp vụ. Đây không phải bảo đảm SMTP chỉ giao thư đúng một lần trong mọi sự cố, ví dụ SMTP đã nhận nhưng tiến trình chết trước khi ghi sentAt.

OTP gửi trực tiếp qua SMTP, không lưu mã thô trong hàng đợi thông báo dài hạn. Ngày 02/12/2026, người dùng đã xác nhận nhận OTP yêu cầu từ website online và nhận đủ hai email thử cho mẫu hợp đồng đã ký / xác nhận thanh toán. Hai thư mẫu không phát sinh hợp đồng hay giao dịch tiền thật; chưa dùng kết quả này để kết luận một lần ký và thanh toán thực tế mới trên VPS đã chạy xuyên suốt. Chưa đo tỷ lệ giao thư hoặc tỷ lệ thư rác.

## 16. Ảnh, PDF và nội dung

Ảnh bìa/gallery, món, nội dung, ảnh hiện trường, chữ ký và avatar có luồng tải file từ máy tính/điện thoại. Backend nhận multipart, kiểm tra quyền, MIME/dung lượng và lưu tên file ngẫu nhiên. Ảnh JPG/PNG/WebP có giới hạn 8 MB; nội dung video có luồng media riêng. Không mặc định mọi trường đều hỗ trợ GIF; icon robot GIF hiện là tài nguyên giao diện có sẵn.

Cloudinary đã được loại khỏi mã chạy, dependency và cấu hình. File tải mới nằm trong `backend/uploads` khi local và volume `uploads_data` khi Docker. File không nằm trong MySQL như một BLOB; database lưu đường dẫn và metadata. Cần sao lưu cả MySQL lẫn uploads.

PDF được kết xuất bằng PDFKit, có font tiếng Việt đóng gói phía server. Chữ ký ảnh và hash hỗ trợ ghi nhận/đối chiếu nội dung; không khẳng định có chứng thư số hoặc được cơ quan chứng thực xác nhận. Bố cục PDF cần kiểm tra riêng bằng tệp xuất thực tế.

Một hạn chế cần trình bày trong phần đánh giá là các file local dưới `/uploads` hiện được phục vụ công khai khi biết đường dẫn. Không viết rằng mọi ảnh chữ ký đã có cơ chế truy cập riêng tư đầy đủ.

### 16.1. Địa điểm và Google Maps

Biểu mẫu hợp đồng có địa chỉ, địa chỉ định dạng, tọa độ và placeId. Backend có các endpoint geocode, place-details và directions gọi Google Maps khi có khóa cấu hình; người dùng vẫn có thể nhập địa chỉ thủ công khi chưa bật dịch vụ. API directions không đồng nghĩa hệ thống đã có thuật toán điều phối xe, tối ưu tuyến hoặc tự tính khoảng đệm phân công từ giao thông thực tế.

### 16.2. Tổng quan và tiền thu theo tháng

Trang Admin tổng hợp số hợp đồng, tài khoản hoạt động, ca đang thực hiện, hư hại chờ, trạng thái và tiền đã ghi nhận. Tiền thu tính cả khoản PARTIAL, SUCCESS và OVERPAID, loại khoản loại REFUND trong truy vấn tổng hợp. Báo cáo tháng sử dụng sự kiện audit của từng lần thu và xử lý trùng mã tham chiếu; khi dữ liệu lịch sử thiếu chi tiết, hàm tổng hợp còn có nhánh phân bổ phần dư theo ngày ghi nhận cuối.

Đây là số tiền thu theo dữ liệu hệ thống, không phải lợi nhuận ròng, doanh thu kế toán đã kiểm toán hoặc báo cáo thuế. Việc có mã REFUND nhưng chưa có quy trình hoàn tiền đầy đủ cũng giới hạn cách diễn giải số tổng. Không dùng biểu đồ này để công bố hiệu quả kinh doanh chưa được đo.

## 17. Thiết kế triển khai

### 17.1. Môi trường đã chạy

Docker local gồm mysql, backend, frontend và nginx; URL dùng cho kiểm tra là `http://localhost:8080`. Backend ngoài Docker có thể dùng cổng 4000, Vite phát triển cổng 5173, nhưng hai tiến trình này không mặc định luôn chạy. Bốn container bản cập nhật đã được xác minh healthy trong lần hoàn thiện trước.

### 17.2. Phương án VPS đã thống nhất

| Thuộc tính | Cấu hình dự kiến |
|---|---|
| Nhà cung cấp | VPSTTT |
| Hệ điều hành | Ubuntu Server 24.04 LTS |
| Tài nguyên | 2 vCPU, RAM 4 GB, SSD tối thiểu 30 GB |
| Quản trị | SSH với root/sudo, Termius |
| Chạy ứng dụng | Docker Engine và Docker Compose |
| Reverse proxy | Nginx |
| DNS/HTTPS | Cloudflare, origin certificate và Full (strict) |
| Database | MySQL trong cùng VPS, user ứng dụng riêng |
| File | Volume uploads_data, sao lưu ngoài máy chủ |
| AI | API bên ngoài, không có model/GPU trên VPS |

Nginx là service mở cổng 80/443 ở cấu hình VPS; backend và MySQL đi trong mạng Compose. Nginx chuyển tiếp API/uploads tới backend và giao diện tới frontend. Cloudflare xử lý DNS/proxy/HTTPS; không thay thế MySQL hay ổ lưu ảnh. Full (strict) yêu cầu chứng chỉ origin hợp lệ cho hostname theo [tài liệu chính thức Cloudflare](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/).

Không sử dụng Vercel, Aiven, Render hoặc database hosting bên ngoài trong phương án triển khai hiện hành. Các tên này xuất hiện trong tài liệu lịch sử không được dùng làm kiến trúc chính của báo cáo.

### 17.3. Các bước triển khai ở mức khái quát

Chuẩn bị VPS và quyền SSH; cài Docker/Compose; chuyển source hoặc image phù hợp; chuyển cấu hình riêng; phục hồi SQL và uploads đúng môi trường; đặt domain/DNS và chứng chỉ; khởi động; kiểm tra migration/health/giao diện; đăng ký webhook payOS; thử luồng thanh toán/email; thiết lập sao lưu và kiểm tra phục hồi. Lệnh chi tiết lấy từ phần Hướng dẫn triển khai VPS ở cuối tài liệu.

Đây là phương án đã có cấu hình, chưa có bằng chứng triển khai hoàn tất trên VPS VPSTTT/domain thật. Không tự điền tên miền/IP hoặc viết kết quả production thành công khi sinh viên chưa thực hiện.

## 18. Kiểm thử và bằng chứng

### 18.1. Kết quả đã lưu

| Nhóm | Kết quả | Bằng chứng cục bộ | Cách diễn đạt |
|---|---|---|---|
| Backend tự động | 546 test/35 file đạt | `tmp/maintenance-2026-11-25/tests-recovered.log` | Kết quả bộ kiểm thử tại lần chạy đã lưu |
| Frontend tự động | 49 test/14 file đạt | Cùng log trên | Chủ yếu jsdom, không gọi là đầy đủ E2E trên điện thoại |
| Tổng tự động | 595 test đạt | Hai nhóm trên | Không chuyển thành tỷ lệ hiểu chatbot hoặc bảo đảm không lỗi |
| Luồng liên thông | 32 bước đạt trong database QA tách biệt | `qa-isolated-result.json`, các script isolated | Không có email hoặc chuyển khoản thật trong lần QA này |
| Chatbot danh mục thật | 156 câu/22 nhóm đạt bộ kiểm tra | `check-chatbot-training-local.mjs` và kết quả lần hoàn thiện | Kiểm tra tiêu chí định trước, không phải đánh giá ngôn ngữ tổng quát |
| Tìm món | Gà/tôm, OR/AND và ảnh đúng nguồn | `check-chatbot-menu-local.mjs` | Kết quả theo danh mục tại lần chạy |
| Lọc giá | Tối đa/tối thiểu/chính xác 50k | `check-chatbot-price-local.mjs` | Phân biệt điều kiện truy vấn |
| Biên dịch | TypeScript/lint và build đạt | `build-final.log`, kết quả lệnh | Còn cảnh báo chunk biểu đồ lớn |
| Docker/schema | Bốn service healthy, 15 migration | Kiểm tra runtime container lần hoàn thiện | Không đồng nhất với nghiệm thu VPS thật |
| payOS | API đọc được một đơn có sẵn | Kiểm tra tích hợp trước | Không phải giao dịch chuyển mới trong lần thử |
| SMTP | Xác thực và chấp nhận thư thử | `integration-status.json` | Không chứng minh mọi người nhận đã đọc thư |

Các file log nằm trong `tmp` là bằng chứng riêng phục vụ đối chiếu, không đưa nguyên thư mục này vào ChatGPT vì có thể lẫn bản sao cấu hình/dữ liệu khác. Bộ tài liệu báo cáo chỉ trích kết quả cần thiết, không kèm log thô hoặc dữ liệu khách.

### 18.2. Nội dung kiểm tra liên thông 32 bước

Kiểm tra OTP lưu hash, giới hạn gửi lại, sai mã, đổi mật khẩu và chặn dùng lại; token cũ bị từ chối; Admin lưu cùng vai trò/trạng thái giữ phiên; tạo hợp đồng; chặn thu cọc trước ký; ký và tạo thông báo email; chặn khách tự hủy sau ký; phiếu thu tiền mặt lặp không cộng lại; chặn đặt thêm khi còn nợ; chặn bàn giao không có ca hoàn tất; cộng đúng hư hại duyệt; chốt lặp không nhân đôi; thu nốt rồi hoàn thành; đặt hợp đồng tiếp theo ngay; combo nháp và chặn bật khi chưa có món; cập nhật trạng thái không làm mất sortOrder; hàng đợi email ghi nhận các thông báo trong môi trường giả lập SMTP.

### 18.3. Còn cần thực hiện trước khi kết luận vận hành

Thử ngân hàng thật qua domain HTTPS; thử webhook gửi lặp/chậm và đồng bộ; kiểm tra QR còn hiệu lực; thử email OTP/thông báo tới tài khoản người dùng có kiểm tra Inbox/Spam; kiểm tra nhiều thiết bị/trình duyệt; thử khôi phục backup trên môi trường riêng; kiểm tra bảo vệ file chữ ký; xử lý các cảnh báo dependency còn được ghi trong rà soát; đo tải bằng một kế hoạch có số liệu. Không tự đặt kết quả cho các mục này.

## 19. Kết quả, đóng góp và hướng phát triển

Đóng góp kỹ thuật của đề tài nằm ở việc nối các bước tư vấn, hợp đồng, công việc và công nợ trong một mô hình dữ liệu; ràng buộc đặt tiệc theo ngày và công nợ; tách yêu cầu thu khỏi chứng từ; quyết toán hư hại có kiểm soát; và giới hạn vai trò AI đối với dữ liệu nghiệp vụ quan trọng.

Kết quả hiện có là một ứng dụng chạy trên môi trường Docker local với các phân hệ tương ứng và bộ kiểm thử đã lưu. Chưa có cơ sở để kết luận hệ thống đạt hiệu suất thương mại, tiết kiệm một tỷ lệ nhân công cụ thể hoặc chatbot hiểu mọi câu hỏi. Giá demo cần được đơn vị dịch vụ xác nhận trước khi dùng như bảng giá thực tế.

Hướng phát triển phù hợp gồm hoàn thiện quy trình đổi/hủy/phụ lục/hoàn tiền; thời hạn giữ suất; quyền truy cập file riêng tư; xác minh email khi đăng ký; dữ liệu thành phần món do bếp duyệt; đánh giá chatbot bằng tập câu hỏi độc lập; tải đồng thời, quan sát vận hành, sao lưu ngoài máy và diễn tập phục hồi; sau đó mở rộng quản lý nguồn lực nếu có nhu cầu thực.

## 20. Đề cương báo cáo sáu chương

| Chương | Nội dung đề xuất | Dữ liệu dùng |
|---|---|---|
| 1. Tổng quan đề tài | Lý do chọn, bài toán, mục tiêu, phạm vi, phương pháp và bố cục | Mục 1–4, 19 |
| 2. Cơ sở lý thuyết và công nghệ | Web nhiều lớp, SPA/API, React, Express, ORM/MySQL, JWT, transaction, QR/webhook, AI API và container | Mục 9–17, nguồn chính thức |
| 3. Phân tích yêu cầu | Tác nhân, ma trận quyền, chức năng/phi chức năng, quy tắc, use case và luồng ngoại lệ | Mục 5–8 và phụ lục use case |
| 4. Thiết kế hệ thống | Kiến trúc, ERD, mô tả bảng, trạng thái, trình tự, API, giao diện, bảo vệ dữ liệu | Mục 10–16 và phụ lục dữ liệu/API |
| 5. Xây dựng và kiểm thử | Cài đặt các luồng tiêu biểu, ảnh giao diện thật, kế hoạch/case/kết quả test, cấu hình Docker | Mục 12–18 và bằng chứng |
| 6. Kết luận và hướng phát triển | Đạt được, hạn chế và lộ trình mở rộng | Mục 19 và bảng phần chưa kiểm chứng |

Nếu mẫu trường có năm chương, có thể ghép cơ sở lý thuyết với tổng quan hoặc ghép thiết kế với xây dựng; không cần thay chức năng dự án để khớp tên chương. Độ dài từng chương phải theo quy định trường, không kéo dài bằng nội dung lặp.

## 21. Các thông tin sinh viên cần bổ sung

- Thông tin bìa, giảng viên, khoa/ngành, thời gian và mẫu báo cáo của trường.
- Quy định số chương, định dạng, trích dẫn và độ dài.
- Ảnh chụp thật của các màn hình; dùng dữ liệu demo đã ẩn email/điện thoại và thông tin thanh toán nhạy cảm.
- Nếu có khảo sát: phiếu, thời gian, đối tượng, số người và kết quả gốc.
- Nếu đã có VPS: thông tin cấu hình được phép công khai, ngày deploy, URL public và kết quả thử thật.
- Các chính sách đổi/hủy/hoàn cọc do chủ dịch vụ duyệt và nguồn trích dẫn.
- Bằng chứng kiểm thử/hiệu năng mới nếu muốn cập nhật các số liệu đã nêu.

## 22. Mẫu tóm tắt có thể sử dụng

Đề tài xây dựng website Green Wedding nhằm hỗ trợ quản lý dịch vụ tiệc cưới từ tư vấn, lập hợp đồng đến tổ chức và quyết toán. Hệ thống phân quyền quản trị viên, nhân viên và khách hàng; cung cấp quản lý gói, thực đơn, hợp đồng điện tử, thanh toán, phân công, chấm công và hư hại. Frontend sử dụng React và TypeScript; backend dùng Express, Prisma và MySQL. Chuyển khoản tích hợp payOS, tiền mặt được quản trị viên xác nhận bằng phiếu thu; chatbot kết hợp xử lý tiếng Việt, truy xuất dữ liệu và API AI. Các quy tắc giới hạn số tiệc theo ngày, kiểm tra công nợ và chống ghi nhận giao dịch lặp được xử lý phía backend. Hệ thống đã được kiểm tra ở môi trường Docker local với bộ test tự động và kịch bản liên thông tách biệt dữ liệu thật. Kết quả thể hiện khả năng kết nối các bước nghiệp vụ trong cùng ứng dụng; triển khai domain/VPS, thanh toán ngân hàng mới và đánh giá người dùng vẫn là các phần cần kiểm chứng tiếp.

Từ khóa: quản lý tiệc cưới; hợp đồng điện tử; đối soát thanh toán; chatbot; React; Express; Prisma; Docker.

## 23. Nguồn và thứ tự ưu tiên

Khi có mâu thuẫn, đối chiếu mã nguồn hiện hành và kết quả kiểm chứng có ngày trước khi dùng các mục lịch sử trong THUYET_MINH_DO_AN.md, ARCHITECTURE.md hoặc DOI_CHIEU_YEU_CAU.md. Các tài liệu đó giữ nhiều lần cập nhật với quy tắc/định hướng cũ.

Nguồn chính trong repository: `schema.prisma`; `App.tsx`; `app.ts`; `contract.service.ts`; `pricing.ts`; `booking-policy.ts`; `payment.service.ts`; `payments.routes.ts`; `settlement.service.ts`; `assignment.service.ts`; `assignment-check.service.ts`; `attendance.service.ts`; `chatbot.service.ts`; các domain chatbot; `password-otp.service.ts`; `email.service.ts`; Docker Compose; bộ test và báo cáo cập nhật 25/11.

Nguồn học thuật/công nghệ tham khảo được kiểm tra đường dẫn ngày 01/12/2026:

1. React, [Quick Start](https://react.dev/learn): mô hình component/giao diện. Tài liệu online có thể nói về phiên bản mới hơn React 18 của dự án.
2. Express, [Official documentation](https://expressjs.com/): framework HTTP và routing/middleware.
3. Prisma, [Transactions](https://www.prisma.io/docs/orm/fundamentals/transactions): khái niệm thực thi nhiều thao tác cùng giao dịch. Ví dụ API ở tài liệu mới có thể khác Prisma 6.12; mô tả mã dự án theo cú pháp `$transaction` trong source.
4. Docker, [Docker Compose](https://docs.docker.com/compose/): định nghĩa/chạy ứng dụng nhiều container.
5. payOS, [Tài liệu tích hợp](https://payos.vn/docs/): link thanh toán, xử lý dữ liệu và webhook.
6. Cloudflare, [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/): HTTPS và yêu cầu chứng chỉ origin.

Các nguồn này giải thích công nghệ, không chứng minh kết quả triển khai hay số liệu của Green Wedding. Khi viết chương cơ sở lý thuyết, bổ sung tài liệu theo chuẩn trích dẫn của trường; không tự tạo tác giả, DOI, số trang hoặc tài liệu khảo sát.


---

# Các câu lệnh viết báo cáo Green Wedding bằng ChatGPT

## 1. Chuẩn bị một cuộc trò chuyện riêng

Tải bộ tài liệu Green Wedding vào cuộc trò chuyện mới hoặc một Project riêng trong ChatGPT. Nếu sử dụng file tổng hợp `TAI_LIEU_DAY_DU_VIET_BAO_CAO_CHATGPT.md` thì không cần tải lại các file thành phần có cùng nội dung. Tải thêm mẫu báo cáo/quy định của trường nếu có. Không tải `.env`, SQL dữ liệu thật, bản sao hệ thống, token, mã OTP hoặc ảnh lộ thông tin khách.

Nên viết lần lượt từng chương để kiểm tra dữ kiện, tránh yêu cầu sinh ngay một báo cáo rất dài rồi không kiểm soát nội dung. Các dòng `[BỔ SUNG ...]` là nơi sinh viên điền thông tin của mình; khi chưa biết thì yêu cầu ChatGPT giữ rõ phần còn thiếu, không tự đặt dữ liệu.

## 2. Câu lệnh mở đầu bắt buộc

```text
Bạn hỗ trợ tôi viết báo cáo đồ án tốt nghiệp bằng tiếng Việt cho đề tài:
“Xây dựng website quản lý dịch vụ tiệc cưới Green Wedding tích hợp chatbot tư vấn”.

Hãy đọc các tài liệu tôi tải lên và xem đây là nguồn dữ kiện của dự án. Chưa viết toàn bộ báo cáo ngay. Trước hết hãy xác nhận tên đề tài, phạm vi, ba vai trò, các phân hệ và những thông tin cá nhân/mẫu trường còn thiếu.

Tuân thủ các quy tắc:
1. Phân biệt chức năng có trong mã, kết quả đã kiểm chứng, phương án triển khai và hướng phát triển.
2. Thanh toán đang cấu hình payOS; Casso riêng chưa đủ cấu hình. Không viết rằng Casso thật đã nghiệm thu. Webhook cần HTTPS hoạt động; không coi return URL là bằng chứng nhận tiền.
3. Giá gói mới gồm một combo thực đơn, âm thanh, ánh sáng. Không cộng tiền menu lần nữa. Chỉ cộng tùy chọn khác khi khách chọn.
4. Tối đa ba tiệc/ngày. Khách phải trả đủ hợp đồng cũ trước khi đặt mới, sau đó được đặt ngay, không có thời gian chờ theo số ngày.
5. Chấm công độc lập với check-in/out; không mô tả phân hệ tính/trả lương đã hoàn chỉnh.
6. Chatbot kết hợp quy tắc, truy vấn database, lịch sử/ví dụ và API AI; không gọi việc sửa prompt/FAQ là fine-tune. Model cấu hình là gemini-3.5-flash-lite qua gateway tương thích. Không tự khẳng định đã có embedding/vector database.
7. FAQ website và kiến thức chatbot là hai nguồn riêng.
8. Triển khai dự kiến là một VPS Ubuntu với Docker, Nginx, MySQL cùng máy và Cloudflare. Không dùng Vercel/Aiven/Render/Cloudinary làm kiến trúc hiện hành.
9. Kết quả đã lưu gồm 546 test backend và 49 test frontend, tổng 595; 32 bước QA liên thông tách biệt; 156 câu/22 nhóm chatbot. Không diễn đạt đó là độ chính xác 100% hay kết quả chạy lại hôm nay.
10. Chưa có bằng chứng deploy VPS/domain thật hoàn tất, chuyển khoản thật mới xuyên suốt, khảo sát người dùng, đo tải hoặc kiểm toán bảo mật đầy đủ.
11. Không tự tạo số liệu, tên doanh nghiệp khảo sát, người hướng dẫn, ảnh màn hình, tài liệu tham khảo hoặc chính sách hoàn cọc.
12. Chữ ký hiện là ảnh vẽ và hash nội dung; không tự nâng thành chữ ký số có chứng thư CA.

Viết theo văn phong báo cáo kỹ thuật: rõ vấn đề, giải pháp, thiết kế và bằng chứng; dùng thuật ngữ nhất quán; hạn chế quảng cáo, lặp ý và liệt kê dài mà không phân tích.
```

## 3. Điền thông tin và chốt đề cương

```text
Thông tin báo cáo của tôi:
- Sinh viên/MSSV: [BỔ SUNG]
- Trường/khoa/ngành/lớp: [BỔ SUNG]
- Giảng viên: [BỔ SUNG]
- Thời gian thực hiện: [BỔ SUNG]
- Mẫu và số chương trường yêu cầu: [BỔ SUNG hoặc dùng đề cương sáu chương trong tài liệu]
- Độ dài/định dạng/trích dẫn: [BỔ SUNG]

Hãy lập đề cương chi tiết đến cấp 3, nêu mục đích của từng chương, sơ đồ/bảng cần có và dữ liệu nguồn tương ứng. Chỉ đề xuất phân bổ trang nếu trường chưa quy định; không coi số trang đó là yêu cầu đã được xác nhận. Chỉ ra những mục cần tôi bổ sung bằng chứng trước khi viết.
```

## 4. Viết chương 1 Tổng quan

```text
Dựa trên bản “Chương 1. Giới thiệu đề tài — bản mở rộng” trong tài liệu này, biên tập chương 1 theo đề cương đã thống nhất, giữ đủ tám mục và phát triển thành các đoạn giải thích có chiều sâu. Không rút toàn bộ giới thiệu về vài đoạn tóm tắt; không tự thêm số liệu khảo sát, doanh thu hoặc hiệu quả định lượng.

Dùng mô tả nhu cầu nghiệp vụ trong hồ sơ Green Wedding. Không biến phân tích nhu cầu thành một cuộc khảo sát đã diễn ra. Làm rõ đây là quản lý dịch vụ tiệc cưới theo gói/hợp đồng/nhân viên, không phải quản lý toàn bộ nhà hàng, kho hay khách mời. Trình bày thành đoạn văn có liên kết và dùng danh sách khi cần.
```

## 5. Viết chương 2 Cơ sở lý thuyết

```text
Hãy viết chương cơ sở lý thuyết và công nghệ, tập trung vào các lựa chọn thực sự dùng trong Green Wedding: ứng dụng web nhiều lớp và SPA/REST API; React/TypeScript/Vite; Express; Prisma/MySQL; transaction và khóa/unique; JWT và hash mật khẩu; QR/webhook; SMTP; API AI; Docker Compose/Nginx/Cloudflare.

Mỗi phần cần giải thích khái niệm ngắn, vai trò trong dự án, lý do lựa chọn phù hợp và giới hạn. Chỉ lấy số phiên bản từ tài liệu dự án, không tự đổi sang phiên bản mới nhất trên Internet. Nếu có truy cập web, ưu tiên tài liệu chính thức và dẫn nguồn hỗ trợ đúng phát biểu. Không dùng nguồn công nghệ để chứng minh kết quả triển khai của Green Wedding; không tự tạo DOI hoặc tác giả.
```

## 6. Viết chương 3 Phân tích yêu cầu

```text
Hãy viết chương phân tích yêu cầu dựa trên tác nhân, F01–F18, quy tắc giá/đặt tiệc/phân công/chấm công/quyết toán trong hồ sơ.

Bao gồm: mô tả bài toán; tác nhân; yêu cầu chức năng; yêu cầu phi chức năng dưới dạng tiêu chí chưa đo khi chưa có số liệu; ma trận quyền; danh sách use case; đặc tả những use case trọng tâm; và các ngoại lệ quan trọng.

Đặc tả use case phải có tác nhân, tiền điều kiện, kích hoạt, luồng chính, luồng thay thế/ngoại lệ và hậu điều kiện. Không cho chatbot quyền sửa hợp đồng hay xác nhận tiền. Phân biệt tự hủy bản chưa ký/chưa thu với gửi yêu cầu hủy hợp đồng đã ký/có tiền.
```

## 7. Viết chương 4 Thiết kế

```text
Hãy viết chương thiết kế Green Wedding từ kiến trúc và schema đã cung cấp.

Trình bày kiến trúc frontend/backend/database/tích hợp; cấu trúc các lớp; ERD và nhóm bảng; các ràng buộc; snapshot của hạng mục/thực đơn/quyết toán; trạng thái hợp đồng/khoản thu/ca/chấm công; API chính; thiết kế giao diện theo vai trò; xác thực và bảo vệ dữ liệu.

Giữ đúng tên model/bảng/trường trong phụ lục. Một ContractPayment có nhiều BankTransaction; Attendance tối đa một bản ghi mỗi ca; WebsiteFaq khác ChatbotFaq. EmailNotification không có FK tới hợp đồng chỉ vì eventKey có mã hợp đồng. Không vẽ FK AuditLog.userId nếu schema không khai báo quan hệ đó.

Nêu rõ token frontend hiện ở localStorage, ảnh /uploads còn hạn chế quyền riêng tư và một số tên gói/combo còn lấy từ danh mục hiện hành. Không biến các hạn chế đó thành tính năng bảo mật đã hoàn tất.
```

## 8. Viết chương 5 Xây dựng và kiểm thử

```text
Hãy viết chương xây dựng và kiểm thử, chọn các luồng có điểm kỹ thuật: tạo hợp đồng/khóa suất; ký và PDF; payOS/phiếu thu; chống cộng tiền lặp; bàn giao cộng hư hại; OTP/email; phân công/chấm công; chatbot tìm món và phân tích ngân sách.

Giải thích cách thực hiện từ frontend đến API/service/database, không chép dài toàn bộ source. Khi cần code minh họa, chỉ trích từ source đã có; nếu không có đoạn source thì mô tả bằng thuật toán và ghi đó là mô tả.

Phần kiểm thử tách unit, giao diện jsdom, QA liên thông database và tích hợp dịch vụ ngoài. Dùng đúng số liệu và thời điểm trong tài liệu: 595 test tự động; 32 bước QA tách biệt; 156 câu/22 nhóm chatbot. Không cộng các nhóm để tạo “số bài độc lập” nếu có khả năng trùng phạm vi. Không tự tạo coverage, tốc độ, p95, TPS hay số người đồng thời. Những kiểm thử còn dự kiến phải để ở mục kế hoạch.

Vị trí ảnh giao diện chỉ viết chú thích ảnh cần bổ sung, không mô tả ảnh chưa được cung cấp là ảnh đã chụp. Phân biệt Docker local đã chạy với VPS/domain còn cần thực hiện.
```

## 9. Viết chương kết luận

```text
Hãy viết chương kết luận: mục tiêu đạt được theo phạm vi, đóng góp kỹ thuật, hạn chế và hướng phát triển.

Đánh giá dựa trên chức năng/test đã có. Không viết “hệ thống hoàn toàn không lỗi”, “chatbot hiểu mọi câu hỏi”, “bảo mật tuyệt đối” hay tăng hiệu quả một phần trăm tự đặt. Các hạn chế cần cụ thể: chính sách đổi/hủy/phụ lục/hoàn tiền, HTTPS/webhook thật, ảnh riêng tư, backup restore, dữ liệu món/dị ứng, tập đánh giá chatbot độc lập và kiểm thử tải.
```

## 10. Viết riêng phần chatbot để tránh sai bản chất

```text
Hãy viết một mục phân tích chuyên sâu về chatbot Green Wedding dưới góc độ kỹ thuật ứng dụng.

Giải thích chuẩn hóa tiếng Việt, nhận ý định, trích nhu cầu, lịch sử, “50k/50 nghìn/50 ngàn”, “50 củ”, “20 mâm”, tiền/bàn/khách so với tổng; lọc MAX/MIN/EXACT; tìm món AND/OR và ảnh; kiểm tra lịch bằng database; giới hạn tra cứu tài khoản; điều kiện sử dụng kho chính sách; và vai trò AI/fallback.

Đưa các ví dụ hội thoại tổng hợp do bạn xây dựng nhưng phải gắn nhãn “ví dụ kỳ vọng”, không gọi là log trả lời thật. Không tự khẳng định model được fine-tune hoặc có điểm F1 khi chưa có tập gắn nhãn. Phân biệt 156 câu kiểm chứng hiện có với một tập đánh giá khách quan ngoài tập phát triển.
```

## 11. Soạn test case và kế hoạch nghiệm thu

```text
Từ các ca kiểm thử trong tài liệu, lập bảng gồm mã, chức năng, tiền điều kiện, dữ liệu vào, bước thực hiện, kết quả mong đợi, kết quả đã có và nguồn bằng chứng.

Chỉ ghi Đạt cho điều đã có kết quả. Các ca ngân hàng/domain/điện thoại/tải/backup restore chưa có kết quả phải ghi Chưa thực hiện hoặc Cần kiểm chứng. Giữ dữ liệu minh họa vô danh. Không lấy ngân sách demo làm giá bán thật.
```

## 12. Soạn sơ đồ và thuyết minh

```text
Dùng bộ sơ đồ PlantUML chi tiết và schema trong tài liệu làm nguồn. Giữ đúng hình thức của mẫu Word: use case actor/hình elip, tuần tự có lifeline/activation/alt, hoạt động có swimlane và ERD có khóa/quan hệ. Mỗi hình đã có mã PlantUML để dựng lại; không thay use case UML bằng flowchart Mermaid.

Với mỗi sơ đồ, giải thích tác nhân, dữ liệu, điều kiện, nhánh lỗi, transaction và nguồn mã đối chiếu. Giữ chú thích hình, tách hình dày thành nhiều trang thay vì giảm chữ quá nhỏ. Không biến mọi enum thành một đường đi trạng thái bắt buộc nếu source không quy định như vậy.
```

## 13. Soạn tóm tắt và nội dung đầu báo cáo

```text
Sử dụng bản “Lời mở đầu dùng trong báo cáo” đã soạn ở đầu tài liệu, chỉ điều chỉnh để vừa khoảng một trang A4 theo mẫu trường; giữ tách biệt với lời cảm ơn và tóm tắt. Hãy viết Tóm tắt, từ khóa và Abstract phù hợp nội dung báo cáo đã hoàn chỉnh. Không thêm kết quả mới vào tóm tắt. Đề xuất danh mục từ viết tắt, bảng và hình theo đúng nội dung đã xuất hiện.

Lời cảm ơn và lời cam đoan chỉ tạo bản nháp để tôi tự xác nhận, không tự nói đã nhận hướng dẫn từ một người chưa có thông tin hoặc đã thực hiện khảo sát/thí nghiệm không có bằng chứng. Thông tin bìa giữ chỗ chưa biết rõ.
```

## 14. Rà soát toàn bộ báo cáo trước khi nộp

```text
Hãy đóng vai người phản biện báo cáo, đối chiếu bản tôi gửi với hồ sơ dự án. Trả bảng: vị trí, phát biểu đang có, vấn đề, bằng chứng nguồn, câu sửa đề xuất.

Tập trung kiểm tra: payOS/Casso; giá trọn gói; ba tiệc/ngày; điều kiện đặt thêm; chấm công/lương; ký điện tử/chữ ký số; chatbot/fine-tune/RAG; token/localStorage; FAQ web/kho chatbot; ảnh local/Cloudinary; VPS dự kiến/triển khai thật; số test/thời điểm; kết quả SMTP/API/tiền thật; dữ liệu nhạy cảm và trích dẫn giả.

Cuối cùng liệt kê thông tin sinh viên cần bổ sung và những câu không thể khẳng định theo bằng chứng hiện có. Không sửa chức năng dự án để hợp thức hóa một mô tả viết sai.
```

## 15. Chuẩn bị bảo vệ và demo

```text
Từ báo cáo đã duyệt, hãy soạn kịch bản trình bày theo thời gian trường yêu cầu và bộ câu hỏi phản biện. Ưu tiên: tại sao tách ContractPayment/BankTransaction; chống đặt tiệc thứ tư đồng thời; tại sao cần khóa theo khách; snapshot và hash bảo vệ gì/chưa bảo vệ gì; QR và webhook khác nhau; tính lặp an toàn; chấm công khác check-in/out; quyết toán hư hại; AI được phép làm gì; 50k hiểu thế nào; dữ liệu bảo mật và hạn chế của VPS đơn.

Kịch bản demo phải phân biệt thao tác dùng dữ liệu QA, SMTP mô phỏng, đọc đơn có sẵn và chuyển tiền thật. Không yêu cầu phát sinh giao dịch tiền thật trên sân khấu nếu chưa có kế hoạch/đồng ý phù hợp. Mọi câu trả lời phải thừa nhận giới hạn đang có.
```

## 16. Cách làm việc để giữ nội dung nhất quán

Sau mỗi chương, yêu cầu ChatGPT xuất một bảng ngắn các dữ kiện kỹ thuật đã dùng và các mục còn chờ sinh viên. Đọc lại bảng đó trước khi viết chương tiếp theo. Khi bổ sung kết quả deploy/test mới, cung cấp ngày, môi trường, đầu vào và bằng chứng; yêu cầu thay mô tả cũ ở các chương liên quan thay vì cộng thêm các đoạn mâu thuẫn.

Nếu chuyển sang một cuộc trò chuyện ChatGPT khác, tải lại bộ hồ sơ và bản báo cáo đang viết. Không giả định cuộc trò chuyện mới đã biết các sửa đổi của dự án.


---

# Cơ sở dữ liệu Green Wedding và ERD

Tổng hợp ngày 01/12/2026 từ `backend/prisma/schema.prisma`. Chỉ mô tả cấu trúc, không có dữ liệu người dùng hoặc bí mật.

## 1. Phạm vi schema

Schema có **33 model** và **13 enum**. Bảng `_prisma_migrations` do Prisma quản lý không nằm trong số model ứng dụng. Các kiểu trong bảng dưới là kiểu Prisma; kiểu SQL/độ dài/precision cụ thể cần đối chiếu `@db.*` và migration, không tự đổi tất cả String thành cùng một cột SQL.

| Model | Bảng MySQL | Ý nghĩa |
|---|---|---|
| `Role` | `roles` | Vai trò của tài khoản. |
| `User` | `users` | Tài khoản, hồ sơ, trạng thái và phiên bản xác thực. |
| `RefreshToken` | `refresh_tokens` | Hash token làm mới, hết hạn và thu hồi. |
| `PasswordResetToken` | `password_reset_tokens` | Challenge khôi phục mật khẩu; loại LINK/OTP, hash, hết hạn và số lần thử. |
| `EmailNotification` | `email_notifications` | Hàng đợi email thông báo giao dịch, khóa xử lý và thử lại. |
| `WeddingPackage` | `wedding_packages` | Gói cưới, giá và số bàn chuẩn. |
| `PackageImage` | `package_images` | Gallery, ảnh bìa và thứ tự ảnh của gói. |
| `CatalogItem` | `catalog_items` | Hạng mục dùng nội bộ trong gói; vẫn cần dù đã bỏ màn hình danh mục riêng. |
| `PackageCatalogItem` | `package_catalog_items` | Liên kết gói–hạng mục, số lượng và bắt buộc/tùy chọn. |
| `WeddingContract` | `wedding_contracts` | Hợp đồng trung tâm: khách, gói, ngày, địa điểm, tiền và quyết toán. |
| `MenuCombo` | `menu_combos` | Combo thực đơn; giá tham khảo nội bộ không tự cộng vào gói mới. |
| `MenuDish` | `menu_dishes` | Món trong combo, hình ảnh và thông tin mô tả. |
| `ContractMenuItem` | `contract_menu_items` | Snapshot món gốc, món đã chọn và trạng thái thay thế. |
| `ContractSignature` | `contract_signatures` | Chữ ký ảnh, người ký, hash nội dung và thông tin ghi nhận. |
| `ContractItem` | `contract_items` | Snapshot hạng mục, số lượng và giá tại thời điểm lập hợp đồng. |
| `ContractPayment` | `contract_payments` | Yêu cầu thu cọc/phần còn lại; một yêu cầu có thể nhận nhiều chứng từ. |
| `DailyCapacity` | `daily_capacities` | Hàng khóa theo ngày; giới hạn ba tiệc được quyết định bởi mã nghiệp vụ. |
| `StaffRate` | `staff_rates` | Loại/đơn giá công việc nội bộ, không chứng minh có chức năng trả lương. |
| `StaffAssignment` | `staff_assignments` | Ca phân công, thời gian, nhân viên và trạng thái thực hiện. |
| `AssignmentPhoto` | `assignment_photos` | Ảnh bằng chứng gắn với ca và người tải. |
| `DamageReport` | `damage_reports` | Báo cáo hư hại và tổng chi phí được duyệt. |
| `DamageCostItem` | `damage_cost_items` | Chi tiết giải thích chi phí trong một báo cáo. |
| `CassoWebhookEvent` | `casso_webhook_events` | Lưu sự kiện webhook; tên bảng giữ lịch sử và còn dùng cho payOS. |
| `ChatbotConversation` | `chatbot_conversations` | Cuộc hội thoại thuộc tài khoản. |
| `ChatbotMessage` | `chatbot_messages` | Tin nhắn, media và khóa chống lặp yêu cầu. |
| `WebsiteFaq` | `website_faqs` | Câu hỏi thường gặp trên website. |
| `ChatbotFaq` | `chatbot_faqs` | Kiến thức chatbot có nguồn, phê duyệt và thời gian hiệu lực. |
| `Notification` | `notifications` | Thông báo trong ứng dụng. |
| `AuditLog` | `audit_logs` | Nhật ký thao tác với dữ liệu cũ/mới. |
| `SupportRequest` | `support_requests` | Yêu cầu hỗ trợ/liên hệ và trạng thái xử lý. |
| `SiteContent` | `site_contents` | Nội dung text/image/video do Admin quản lý trực tiếp. |
| `Attendance` | `attendances` | Một bản ghi chấm công cho một ca; người duyệt và lý do từ chối. |
| `BankTransaction` | `bank_transactions` | Từng chứng từ thu, mã kênh duy nhất và thông tin cần đối soát. |


## 2. Sơ đồ quan hệ tổng thể

Quan hệ được lấy từ các thuộc tính `@relation(fields: ..., references: ...)`. Quan hệ chỉ tồn tại theo tên trường, chẳng hạn AuditLog.userId, không được tự vẽ thành khóa ngoại nếu schema không khai báo. Sơ đồ nhiều bảng nên tách theo nhóm khi đưa vào trang A4.

```mermaid

erDiagram

  Role ||--o{ User : role

  User ||--o{ RefreshToken : user

  User ||--o{ PasswordResetToken : user

  WeddingPackage ||--o{ PackageImage : weddingPackage

  WeddingPackage ||--o{ PackageCatalogItem : weddingPackage

  CatalogItem ||--o{ PackageCatalogItem : catalogItem

  User ||--o{ WeddingContract : customer

  WeddingPackage ||--o{ WeddingContract : weddingPackage

  MenuCombo o|--o{ WeddingContract : menuCombo

  MenuCombo ||--o{ MenuDish : combo

  WeddingContract ||--o{ ContractMenuItem : contract

  MenuDish o|--o{ ContractMenuItem : sourceDish

  WeddingContract ||--o| ContractSignature : contract

  User ||--o{ ContractSignature : signer

  WeddingContract ||--o{ ContractItem : contract

  CatalogItem ||--o{ ContractItem : catalogItem

  WeddingContract ||--o{ ContractPayment : contract

  WeddingContract ||--o{ StaffAssignment : contract

  User ||--o{ StaffAssignment : staff

  StaffRate ||--o{ StaffAssignment : staffRate

  StaffAssignment ||--o{ AssignmentPhoto : assignment

  User ||--o{ AssignmentPhoto : uploader

  WeddingContract ||--o{ DamageReport : contract

  StaffAssignment ||--o{ DamageReport : assignment

  User ||--o{ DamageReport : reporter

  DamageReport ||--o{ DamageCostItem : damageReport

  User o|--o{ ChatbotConversation : user

  ChatbotConversation ||--o{ ChatbotMessage : conversation

  User ||--o{ Notification : user

  User o|--o{ SupportRequest : user

  StaffAssignment ||--o| Attendance : assignment

  User o|--o{ Attendance : reviewer

  ContractPayment o|--o{ BankTransaction : payment

  EmailNotification {

    string id PK

  }

  DailyCapacity {

    string id PK

  }

  CassoWebhookEvent {

    string id PK

  }

  WebsiteFaq {

    string id PK

  }

  ChatbotFaq {

    string id PK

  }

  AuditLog {

    string id PK

  }

  SiteContent {

    string id PK

  }

```


## 3. Từ điển trường và ràng buộc

Dấu `?` là giá trị nullable, `[]` là tập quan hệ và không phải cột lưu trực tiếp. Thuộc tính quan hệ được tách riêng dưới từng bảng. `@default(cuid())` do Prisma tạo giá trị; không mô tả là cột AUTO_INCREMENT. Các ràng buộc `@@index`, `@@unique` và khóa được chép theo source.


### Role — `roles`

Vai trò của tài khoản.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `code` | `code` | `RoleCode` | Không | `@unique` |
| `name` | `name` | `String` | Không | Theo kiểu mặc định của connector |
| `description` | `description` | `String?` | Có | Theo kiểu mặc định của connector |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `users: User[]`


### User — `users`

Tài khoản, hồ sơ, trạng thái và phiên bản xác thực.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `roleId` | `role_id` | `String` | Không | `@map("role_id")` |
| `email` | `email` | `String` | Không | `@unique` |
| `passwordHash` | `password_hash` | `String` | Không | `@map("password_hash")` |
| `tokenVersion` | `token_version` | `Int` | Không | `@default(0) @map("token_version")` |
| `fullName` | `full_name` | `String` | Không | `@map("full_name")` |
| `phone` | `phone` | `String?` | Có | Theo kiểu mặc định của connector |
| `avatarUrl` | `avatar_url` | `String?` | Có | `@map("avatar_url")` |
| `status` | `status` | `UserStatus` | Không | `@default(ACTIVE)` |
| `lastLoginAt` | `last_login_at` | `DateTime?` | Có | `@map("last_login_at")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `role: Role` — `@relation(fields: [roleId], references: [id])`

- `contracts: WeddingContract[]`

- `attendanceReviews: Attendance[]` — `@relation("AttendanceReviewer")`

- `assignments: StaffAssignment[]`

- `photos: AssignmentPhoto[]`

- `damageReports: DamageReport[]`

- `conversations: ChatbotConversation[]`

- `notifications: Notification[]`

- `supportRequests: SupportRequest[]`

- `contractSignatures: ContractSignature[]`

- `refreshTokens: RefreshToken[]`

- `passwordResetTokens: PasswordResetToken[]`


Ràng buộc/chỉ mục của model:


- `@@index([roleId, status])`


### RefreshToken — `refresh_tokens`

Hash token làm mới, hết hạn và thu hồi.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `userId` | `user_id` | `String` | Không | `@map("user_id")` |
| `tokenHash` | `token_hash` | `String` | Không | `@unique @map("token_hash")` |
| `expiresAt` | `expires_at` | `DateTime` | Không | `@map("expires_at")` |
| `revokedAt` | `revoked_at` | `DateTime?` | Có | `@map("revoked_at")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |


Thuộc tính quan hệ:


- `user: User` — `@relation(fields: [userId], references: [id], onDelete: Cascade)`


Ràng buộc/chỉ mục của model:


- `@@index([userId, expiresAt])`


### PasswordResetToken — `password_reset_tokens`

Challenge khôi phục mật khẩu; loại LINK/OTP, hash, hết hạn và số lần thử.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `userId` | `user_id` | `String` | Không | `@map("user_id")` |
| `tokenHash` | `token_hash` | `String` | Không | `@unique @map("token_hash")` |
| `kind` | `kind` | `String` | Không | `@default("LINK") @db.VarChar(20)` |
| `attempts` | `attempts` | `Int` | Không | `@default(0)` |
| `expiresAt` | `expires_at` | `DateTime` | Không | `@map("expires_at")` |
| `usedAt` | `used_at` | `DateTime?` | Có | `@map("used_at")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |


Thuộc tính quan hệ:


- `user: User` — `@relation(fields: [userId], references: [id], onDelete: Cascade)`


Ràng buộc/chỉ mục của model:


- `@@index([userId, expiresAt])`


### EmailNotification — `email_notifications`

Hàng đợi email thông báo giao dịch, khóa xử lý và thử lại.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `eventKey` | `event_key` | `String` | Không | `@unique @db.VarChar(191) @map("event_key")` |
| `recipient` | `recipient` | `String` | Không | `@db.VarChar(254)` |
| `subject` | `subject` | `String` | Không | `@db.VarChar(191)` |
| `text` | `text` | `String` | Không | `@db.Text` |
| `html` | `html` | `String` | Không | `@db.Text` |
| `attempts` | `attempts` | `Int` | Không | `@default(0)` |
| `nextAttemptAt` | `next_attempt_at` | `DateTime` | Không | `@default(now()) @map("next_attempt_at")` |
| `lockedUntil` | `locked_until` | `DateTime?` | Có | `@map("locked_until")` |
| `sentAt` | `sent_at` | `DateTime?` | Có | `@map("sent_at")` |
| `lastErrorCode` | `last_error_code` | `String?` | Có | `@db.VarChar(80) @map("last_error_code")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Ràng buộc/chỉ mục của model:


- `@@index([sentAt, nextAttemptAt])`


### WeddingPackage — `wedding_packages`

Gói cưới, giá và số bàn chuẩn.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `name` | `name` | `String` | Không | Theo kiểu mặc định của connector |
| `slug` | `slug` | `String` | Không | `@unique` |
| `style` | `style` | `String` | Không | Theo kiểu mặc định của connector |
| `description` | `description` | `String` | Không | `@db.Text` |
| `imageUrl` | `image_url` | `String?` | Có | `@map("image_url")` |
| `basePrice` | `base_price` | `Decimal` | Không | `@db.Decimal(14, 2) @map("base_price")` |
| `standardTables` | `standard_tables` | `Int` | Không | `@map("standard_tables")` |
| `isFeatured` | `is_featured` | `Boolean` | Không | `@default(false) @map("is_featured")` |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `packageItems: PackageCatalogItem[]`

- `images: PackageImage[]`

- `contracts: WeddingContract[]`


Ràng buộc/chỉ mục của model:


- `@@index([isActive, isFeatured])`


### PackageImage — `package_images`

Gallery, ảnh bìa và thứ tự ảnh của gói.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `packageId` | `package_id` | `String` | Không | `@map("package_id")` |
| `url` | `url` | `String` | Không | `@db.VarChar(500)` |
| `altText` | `alt_text` | `String?` | Có | `@db.VarChar(255) @map("alt_text")` |
| `sortOrder` | `sort_order` | `Int` | Không | `@default(0) @map("sort_order")` |
| `isCover` | `is_cover` | `Boolean` | Không | `@default(false) @map("is_cover")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `weddingPackage: WeddingPackage` — `@relation(fields: [packageId], references: [id], onDelete: Cascade)`


Ràng buộc/chỉ mục của model:


- `@@index([packageId, sortOrder])`


### CatalogItem — `catalog_items`

Hạng mục dùng nội bộ trong gói; vẫn cần dù đã bỏ màn hình danh mục riêng.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `name` | `name` | `String` | Không | Theo kiểu mặc định của connector |
| `type` | `type` | `CatalogType` | Không | Theo kiểu mặc định của connector |
| `description` | `description` | `String?` | Có | Theo kiểu mặc định của connector |
| `imageUrl` | `image_url` | `String?` | Có | `@map("image_url")` |
| `unit` | `unit` | `String` | Không | `@default("goi")` |
| `unitPrice` | `unit_price` | `Decimal` | Không | `@db.Decimal(14, 2) @map("unit_price")` |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `packageItems: PackageCatalogItem[]`

- `contractItems: ContractItem[]`


Ràng buộc/chỉ mục của model:


- `@@index([type, isActive])`

- `@@unique([name, type])`


### PackageCatalogItem — `package_catalog_items`

Liên kết gói–hạng mục, số lượng và bắt buộc/tùy chọn.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `packageId` | `package_id` | `String` | Không | `@map("package_id")` |
| `catalogItemId` | `catalog_item_id` | `String` | Không | `@map("catalog_item_id")` |
| `quantity` | `quantity` | `Int` | Không | `@default(1)` |
| `isRequired` | `is_required` | `Boolean` | Không | `@default(false) @map("is_required")` |


Thuộc tính quan hệ:


- `weddingPackage: WeddingPackage` — `@relation(fields: [packageId], references: [id], onDelete: Cascade)`

- `catalogItem: CatalogItem` — `@relation(fields: [catalogItemId], references: [id])`


Ràng buộc/chỉ mục của model:


- `@@unique([packageId, catalogItemId])`


### WeddingContract — `wedding_contracts`

Hợp đồng trung tâm: khách, gói, ngày, địa điểm, tiền và quyết toán.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `contractCode` | `contract_code` | `String` | Không | `@unique @map("contract_code")` |
| `customerId` | `customer_id` | `String` | Không | `@map("customer_id")` |
| `packageId` | `package_id` | `String` | Không | `@map("package_id")` |
| `menuComboId` | `menu_combo_id` | `String?` | Có | `@map("menu_combo_id")` |
| `hostName` | `host_name` | `String` | Không | `@map("host_name")` |
| `hostPhone` | `host_phone` | `String` | Không | `@map("host_phone")` |
| `tableCount` | `table_count` | `Int` | Không | `@map("table_count")` |
| `setupDate` | `setup_date` | `DateTime` | Không | `@map("setup_date")` |
| `eventDate` | `event_date` | `DateTime` | Không | `@map("event_date")` |
| `address` | `address` | `String` | Không | Theo kiểu mặc định của connector |
| `formattedAddress` | `formatted_address` | `String?` | Có | `@map("formatted_address")` |
| `latitude` | `latitude` | `Decimal?` | Có | `@db.Decimal(10, 7)` |
| `longitude` | `longitude` | `Decimal?` | Có | `@db.Decimal(10, 7)` |
| `placeId` | `place_id` | `String?` | Có | `@map("place_id")` |
| `notes` | `notes` | `String?` | Có | `@db.Text` |
| `pricingVersion` | `pricing_version` | `Int` | Không | `@default(1) @map("pricing_version")` |
| `subtotal` | `subtotal` | `Decimal` | Không | `@db.Decimal(14, 2)` |
| `totalAmount` | `total_amount` | `Decimal` | Không | `@db.Decimal(14, 2) @map("total_amount")` |
| `depositRate` | `deposit_rate` | `Decimal` | Không | `@db.Decimal(5, 2) @map("deposit_rate")` |
| `depositAmount` | `deposit_amount` | `Decimal` | Không | `@db.Decimal(14, 2) @map("deposit_amount")` |
| `paidAmount` | `paid_amount` | `Decimal` | Không | `@default(0) @db.Decimal(14, 2) @map("paid_amount")` |
| `remainingAmount` | `remaining_amount` | `Decimal` | Không | `@db.Decimal(14, 2) @map("remaining_amount")` |
| `damageAmount` | `damage_amount` | `Decimal` | Không | `@default(0) @db.Decimal(14, 2) @map("damage_amount")` |
| `handedOverAt` | `handed_over_at` | `DateTime?` | Có | `@map("handed_over_at")` |
| `settlement` | `settlement` | `Json?` | Có | Theo kiểu mặc định của connector |
| `status` | `status` | `ContractStatus` | Không | `@default(PENDING_DEPOSIT)` |
| `approvedAt` | `approved_at` | `DateTime?` | Có | `@map("approved_at")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `customer: User` — `@relation(fields: [customerId], references: [id])`

- `weddingPackage: WeddingPackage` — `@relation(fields: [packageId], references: [id])`

- `menuCombo: MenuCombo?` — `@relation(fields: [menuComboId], references: [id])`

- `items: ContractItem[]`

- `menuItems: ContractMenuItem[]`

- `signature: ContractSignature?`

- `payments: ContractPayment[]`

- `assignments: StaffAssignment[]`

- `damageReports: DamageReport[]`


Ràng buộc/chỉ mục của model:


- `@@index([customerId, status])`

- `@@index([eventDate, status])`


### MenuCombo — `menu_combos`

Combo thực đơn; giá tham khảo nội bộ không tự cộng vào gói mới.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `code` | `code` | `String` | Không | `@unique` |
| `name` | `name` | `String` | Không | Theo kiểu mặc định của connector |
| `groupName` | `group_name` | `String` | Không | `@map("group_name")` |
| `description` | `description` | `String?` | Có | Theo kiểu mặc định của connector |
| `pricePerTable` | `price_per_table` | `Decimal` | Không | `@default(0) @db.Decimal(14, 2) @map("price_per_table")` |
| `sortOrder` | `sort_order` | `Int` | Không | `@default(0) @map("sort_order")` |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `dishes: MenuDish[]`

- `contracts: WeddingContract[]`


Ràng buộc/chỉ mục của model:


- `@@index([isActive, sortOrder])`


### MenuDish — `menu_dishes`

Món trong combo, hình ảnh và thông tin mô tả.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `comboId` | `combo_id` | `String` | Không | `@map("combo_id")` |
| `name` | `name` | `String` | Không | Theo kiểu mặc định của connector |
| `referenceUrl` | `reference_url` | `String?` | Có | `@db.VarChar(500) @map("reference_url")` |
| `imageUrl` | `image_url` | `String?` | Có | `@db.VarChar(500) @map("image_url")` |
| `description` | `description` | `String?` | Có | Theo kiểu mặc định của connector |
| `sortOrder` | `sort_order` | `Int` | Không | `@default(0) @map("sort_order")` |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `combo: MenuCombo` — `@relation(fields: [comboId], references: [id], onDelete: Cascade)`

- `contractItems: ContractMenuItem[]`


Ràng buộc/chỉ mục của model:


- `@@index([comboId, isActive, sortOrder])`


### ContractMenuItem — `contract_menu_items`

Snapshot món gốc, món đã chọn và trạng thái thay thế.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `contractId` | `contract_id` | `String` | Không | `@map("contract_id")` |
| `sourceDishId` | `source_dish_id` | `String?` | Có | `@map("source_dish_id")` |
| `originalDishName` | `original_dish_name` | `String` | Không | `@map("original_dish_name")` |
| `selectedDishName` | `selected_dish_name` | `String` | Không | `@map("selected_dish_name")` |
| `referenceUrl` | `reference_url` | `String?` | Có | `@db.VarChar(500) @map("reference_url")` |
| `imageUrl` | `image_url` | `String?` | Có | `@db.VarChar(500) @map("image_url")` |
| `isReplacement` | `is_replacement` | `Boolean` | Không | `@default(false) @map("is_replacement")` |
| `sortOrder` | `sort_order` | `Int` | Không | `@default(0) @map("sort_order")` |


Thuộc tính quan hệ:


- `contract: WeddingContract` — `@relation(fields: [contractId], references: [id], onDelete: Cascade)`

- `sourceDish: MenuDish?` — `@relation(fields: [sourceDishId], references: [id], onDelete: SetNull)`


Ràng buộc/chỉ mục của model:


- `@@index([contractId, sortOrder])`


### ContractSignature — `contract_signatures`

Chữ ký ảnh, người ký, hash nội dung và thông tin ghi nhận.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `contractId` | `contract_id` | `String` | Không | `@unique @map("contract_id")` |
| `signerId` | `signer_id` | `String` | Không | `@map("signer_id")` |
| `signerName` | `signer_name` | `String` | Không | `@map("signer_name")` |
| `signatureUrl` | `signature_url` | `String` | Không | `@db.VarChar(500) @map("signature_url")` |
| `documentHash` | `document_hash` | `String` | Không | `@db.VarChar(64) @map("document_hash")` |
| `consentVersion` | `consent_version` | `String` | Không | `@default("green-wedding-contract-v1") @map("consent_version")` |
| `ipAddress` | `ip_address` | `String?` | Có | `@map("ip_address")` |
| `userAgent` | `user_agent` | `String?` | Có | `@db.Text @map("user_agent")` |
| `signedAt` | `signed_at` | `DateTime` | Không | `@default(now()) @map("signed_at")` |


Thuộc tính quan hệ:


- `contract: WeddingContract` — `@relation(fields: [contractId], references: [id], onDelete: Restrict)`

- `signer: User` — `@relation(fields: [signerId], references: [id], onDelete: Restrict)`


### ContractItem — `contract_items`

Snapshot hạng mục, số lượng và giá tại thời điểm lập hợp đồng.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `contractId` | `contract_id` | `String` | Không | `@map("contract_id")` |
| `catalogItemId` | `catalog_item_id` | `String` | Không | `@map("catalog_item_id")` |
| `itemName` | `item_name` | `String` | Không | `@map("item_name")` |
| `itemType` | `item_type` | `CatalogType` | Không | `@map("item_type")` |
| `unitPrice` | `unit_price` | `Decimal` | Không | `@db.Decimal(14, 2) @map("unit_price")` |
| `quantity` | `quantity` | `Int` | Không | Theo kiểu mặc định của connector |
| `lineTotal` | `line_total` | `Decimal` | Không | `@db.Decimal(14, 2) @map("line_total")` |


Thuộc tính quan hệ:


- `contract: WeddingContract` — `@relation(fields: [contractId], references: [id], onDelete: Cascade)`

- `catalogItem: CatalogItem` — `@relation(fields: [catalogItemId], references: [id])`


Ràng buộc/chỉ mục của model:


- `@@index([contractId])`


### ContractPayment — `contract_payments`

Yêu cầu thu cọc/phần còn lại; một yêu cầu có thể nhận nhiều chứng từ.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `contractId` | `contract_id` | `String` | Không | `@map("contract_id")` |
| `transactionCode` | `transaction_code` | `String` | Không | `@unique @map("transaction_code")` |
| `transferContent` | `transfer_content` | `String` | Không | `@unique @map("transfer_content")` |
| `type` | `type` | `PaymentType` | Không | Theo kiểu mặc định của connector |
| `expectedAmount` | `expected_amount` | `Decimal` | Không | `@db.Decimal(14, 2) @map("expected_amount")` |
| `receivedAmount` | `received_amount` | `Decimal` | Không | `@default(0) @db.Decimal(14, 2) @map("received_amount")` |
| `status` | `status` | `PaymentStatus` | Không | `@default(PENDING)` |
| `externalReference` | `external_reference` | `String?` | Có | `@unique @map("external_reference")` |
| `paidAt` | `paid_at` | `DateTime?` | Có | `@map("paid_at")` |
| `metadata` | `metadata` | `Json?` | Có | Theo kiểu mặc định của connector |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `contract: WeddingContract` — `@relation(fields: [contractId], references: [id], onDelete: Cascade)`

- `bankTransactions: BankTransaction[]`


Ràng buộc/chỉ mục của model:


- `@@index([contractId, status])`


### DailyCapacity — `daily_capacities`

Hàng khóa theo ngày; giới hạn ba tiệc được quyết định bởi mã nghiệp vụ.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `date` | `date` | `DateTime` | Không | `@unique @db.Date` |
| `maxEvents` | `max_events` | `Int` | Không | `@map("max_events")` |
| `notes` | `notes` | `String?` | Có | Theo kiểu mặc định của connector |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


### StaffRate — `staff_rates`

Loại/đơn giá công việc nội bộ, không chứng minh có chức năng trả lương.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `jobName` | `job_name` | `String` | Không | `@unique @map("job_name")` |
| `description` | `description` | `String?` | Có | Theo kiểu mặc định của connector |
| `amount` | `amount` | `Decimal` | Không | `@db.Decimal(14, 2)` |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `assignments: StaffAssignment[]`


### StaffAssignment — `staff_assignments`

Ca phân công, thời gian, nhân viên và trạng thái thực hiện.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `contractId` | `contract_id` | `String` | Không | `@map("contract_id")` |
| `staffId` | `staff_id` | `String` | Không | `@map("staff_id")` |
| `staffRateId` | `staff_rate_id` | `String` | Không | `@map("staff_rate_id")` |
| `title` | `title` | `String` | Không | Theo kiểu mặc định của connector |
| `startTime` | `start_time` | `DateTime` | Không | `@map("start_time")` |
| `endTime` | `end_time` | `DateTime` | Không | `@map("end_time")` |
| `wageAmount` | `wage_amount` | `Decimal` | Không | `@db.Decimal(14, 2) @map("wage_amount")` |
| `status` | `status` | `AssignmentStatus` | Không | `@default(SCHEDULED)` |
| `actualCheckin` | `actual_checkin` | `DateTime?` | Có | `@map("actual_checkin")` |
| `actualCheckout` | `actual_checkout` | `DateTime?` | Có | `@map("actual_checkout")` |
| `completionNotes` | `completion_notes` | `String?` | Có | `@map("completion_notes")` |
| `paidAt` | `paid_at` | `DateTime?` | Có | `@map("paid_at")` |
| `paidById` | `paid_by_id` | `String?` | Có | `@map("paid_by_id")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `contract: WeddingContract` — `@relation(fields: [contractId], references: [id])`

- `staff: User` — `@relation(fields: [staffId], references: [id])`

- `staffRate: StaffRate` — `@relation(fields: [staffRateId], references: [id])`

- `attendance: Attendance?`

- `photos: AssignmentPhoto[]`

- `damageReports: DamageReport[]`


Ràng buộc/chỉ mục của model:


- `@@index([staffId, startTime, endTime, status])`

- `@@index([contractId])`


### AssignmentPhoto — `assignment_photos`

Ảnh bằng chứng gắn với ca và người tải.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `assignmentId` | `assignment_id` | `String` | Không | `@map("assignment_id")` |
| `uploaderId` | `uploader_id` | `String` | Không | `@map("uploader_id")` |
| `type` | `type` | `PhotoType` | Không | Theo kiểu mặc định của connector |
| `url` | `url` | `String` | Không | Theo kiểu mặc định của connector |
| `thumbnailUrl` | `thumbnail_url` | `String?` | Có | `@map("thumbnail_url")` |
| `note` | `note` | `String?` | Có | Theo kiểu mặc định của connector |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |


Thuộc tính quan hệ:


- `assignment: StaffAssignment` — `@relation(fields: [assignmentId], references: [id], onDelete: Cascade)`

- `uploader: User` — `@relation(fields: [uploaderId], references: [id])`


Ràng buộc/chỉ mục của model:


- `@@index([assignmentId, type])`


### DamageReport — `damage_reports`

Báo cáo hư hại và tổng chi phí được duyệt.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `contractId` | `contract_id` | `String` | Không | `@map("contract_id")` |
| `assignmentId` | `assignment_id` | `String` | Không | `@map("assignment_id")` |
| `reporterId` | `reporter_id` | `String` | Không | `@map("reporter_id")` |
| `description` | `description` | `String` | Không | `@db.Text` |
| `quantity` | `quantity` | `Int` | Không | `@default(1)` |
| `estimatedCost` | `estimated_cost` | `Decimal?` | Có | `@db.Decimal(14, 2) @map("estimated_cost")` |
| `approvedCost` | `approved_cost` | `Decimal?` | Có | `@db.Decimal(14, 2) @map("approved_cost")` |
| `status` | `status` | `DamageStatus` | Không | `@default(PENDING)` |
| `reviewNote` | `review_note` | `String?` | Có | `@map("review_note")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `contract: WeddingContract` — `@relation(fields: [contractId], references: [id])`

- `assignment: StaffAssignment` — `@relation(fields: [assignmentId], references: [id])`

- `reporter: User` — `@relation(fields: [reporterId], references: [id])`

- `costItems: DamageCostItem[]`


Ràng buộc/chỉ mục của model:


- `@@index([status, createdAt])`


### DamageCostItem — `damage_cost_items`

Chi tiết giải thích chi phí trong một báo cáo.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `damageReportId` | `damage_report_id` | `String` | Không | `@map("damage_report_id")` |
| `description` | `description` | `String` | Không | Theo kiểu mặc định của connector |
| `amount` | `amount` | `Decimal` | Không | `@db.Decimal(14, 2)` |


Thuộc tính quan hệ:


- `damageReport: DamageReport` — `@relation(fields: [damageReportId], references: [id], onDelete: Cascade)`


### CassoWebhookEvent — `casso_webhook_events`

Lưu sự kiện webhook; tên bảng giữ lịch sử và còn dùng cho payOS.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `externalEventId` | `external_event_id` | `String` | Không | `@unique @map("external_event_id")` |
| `payload` | `payload` | `Json` | Không | Theo kiểu mặc định của connector |
| `signatureValid` | `signature_valid` | `Boolean` | Không | `@map("signature_valid")` |
| `processed` | `processed` | `Boolean` | Không | `@default(false)` |
| `errorMessage` | `error_message` | `String?` | Có | `@map("error_message")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `processedAt` | `processed_at` | `DateTime?` | Có | `@map("processed_at")` |


### ChatbotConversation — `chatbot_conversations`

Cuộc hội thoại thuộc tài khoản.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `userId` | `user_id` | `String?` | Có | `@map("user_id")` |
| `title` | `title` | `String` | Không | `@default("Cuoc tro chuyen moi")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `user: User?` — `@relation(fields: [userId], references: [id], onDelete: SetNull)`

- `messages: ChatbotMessage[]`


Ràng buộc/chỉ mục của model:


- `@@index([userId, updatedAt])`


### ChatbotMessage — `chatbot_messages`

Tin nhắn, media và khóa chống lặp yêu cầu.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `conversationId` | `conversation_id` | `String` | Không | `@map("conversation_id")` |
| `role` | `role` | `ChatRole` | Không | Theo kiểu mặc định của connector |
| `content` | `content` | `String` | Không | `@db.Text` |
| `media` | `media` | `Json?` | Có | Theo kiểu mặc định của connector |
| `clientRequestId` | `client_request_id` | `String?` | Có | `@map("client_request_id") @db.VarChar(64)` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |


Thuộc tính quan hệ:


- `conversation: ChatbotConversation` — `@relation(fields: [conversationId], references: [id], onDelete: Cascade)`


Ràng buộc/chỉ mục của model:


- `@@index([conversationId, createdAt])`

- `@@unique([conversationId, clientRequestId, role])`


### WebsiteFaq — `website_faqs`

Câu hỏi thường gặp trên website.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `question` | `question` | `String` | Không | `@db.VarChar(500)` |
| `answer` | `answer` | `String` | Không | `@db.Text` |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `sortOrder` | `sort_order` | `Int` | Không | `@default(0) @map("sort_order")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Ràng buộc/chỉ mục của model:


- `@@index([isActive, sortOrder])`


### ChatbotFaq — `chatbot_faqs`

Kiến thức chatbot có nguồn, phê duyệt và thời gian hiệu lực.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `question` | `question` | `String` | Không | Theo kiểu mặc định của connector |
| `answer` | `answer` | `String` | Không | `@db.Text` |
| `keywords` | `keywords` | `String` | Không | Theo kiểu mặc định của connector |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `source` | `source` | `String?` | Có | `@db.VarChar(500)` |
| `approvedAt` | `approved_at` | `DateTime?` | Có | `@map("approved_at")` |
| `effectiveFrom` | `effective_from` | `DateTime?` | Có | `@map("effective_from")` |
| `effectiveUntil` | `effective_until` | `DateTime?` | Có | `@map("effective_until")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Ràng buộc/chỉ mục của model:


- `@@index([isActive])`


### Notification — `notifications`

Thông báo trong ứng dụng.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `userId` | `user_id` | `String` | Không | `@map("user_id")` |
| `title` | `title` | `String` | Không | Theo kiểu mặc định của connector |
| `message` | `message` | `String` | Không | Theo kiểu mặc định của connector |
| `type` | `type` | `String` | Không | Theo kiểu mặc định của connector |
| `link` | `link` | `String?` | Có | Theo kiểu mặc định của connector |
| `readAt` | `read_at` | `DateTime?` | Có | `@map("read_at")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |


Thuộc tính quan hệ:


- `user: User` — `@relation(fields: [userId], references: [id], onDelete: Cascade)`


Ràng buộc/chỉ mục của model:


- `@@index([userId, readAt, createdAt])`


### AuditLog — `audit_logs`

Nhật ký thao tác với dữ liệu cũ/mới.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `userId` | `user_id` | `String?` | Có | `@map("user_id")` |
| `action` | `action` | `String` | Không | Theo kiểu mặc định của connector |
| `entityType` | `entity_type` | `String` | Không | `@map("entity_type")` |
| `entityId` | `entity_id` | `String?` | Có | `@map("entity_id")` |
| `oldData` | `old_data` | `Json?` | Có | `@map("old_data")` |
| `newData` | `new_data` | `Json?` | Có | `@map("new_data")` |
| `ipAddress` | `ip_address` | `String?` | Có | `@map("ip_address")` |
| `userAgent` | `user_agent` | `String?` | Có | `@map("user_agent")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |


Ràng buộc/chỉ mục của model:


- `@@index([entityType, entityId])`

- `@@index([userId, createdAt])`


### SupportRequest — `support_requests`

Yêu cầu hỗ trợ/liên hệ và trạng thái xử lý.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `userId` | `user_id` | `String?` | Có | `@map("user_id")` |
| `name` | `name` | `String` | Không | Theo kiểu mặc định của connector |
| `email` | `email` | `String` | Không | Theo kiểu mặc định của connector |
| `phone` | `phone` | `String?` | Có | Theo kiểu mặc định của connector |
| `message` | `message` | `String` | Không | `@db.Text` |
| `status` | `status` | `SupportStatus` | Không | `@default(OPEN)` |
| `adminNote` | `admin_note` | `String?` | Có | `@db.Text @map("admin_note")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `user: User?` — `@relation(fields: [userId], references: [id], onDelete: SetNull)`


Ràng buộc/chỉ mục của model:


- `@@index([status, createdAt])`

- `@@index([userId, createdAt])`


### SiteContent — `site_contents`

Nội dung text/image/video do Admin quản lý trực tiếp.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `key` | `key` | `String` | Không | `@unique` |
| `section` | `section` | `String` | Không | Theo kiểu mặc định của connector |
| `label` | `label` | `String` | Không | Theo kiểu mặc định của connector |
| `type` | `type` | `SiteContentType` | Không | `@default(TEXT)` |
| `value` | `value` | `String` | Không | `@db.Text` |
| `altText` | `alt_text` | `String?` | Có | `@map("alt_text")` |
| `sortOrder` | `sort_order` | `Int` | Không | `@default(0) @map("sort_order")` |
| `isActive` | `is_active` | `Boolean` | Không | `@default(true) @map("is_active")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Ràng buộc/chỉ mục của model:


- `@@index([section, isActive, sortOrder])`


### Attendance — `attendances`

Một bản ghi chấm công cho một ca; người duyệt và lý do từ chối.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `assignmentId` | `assignment_id` | `String` | Không | `@unique @map("assignment_id")` |
| `workDate` | `work_date` | `DateTime` | Không | `@db.Date @map("work_date")` |
| `status` | `status` | `AttendanceStatus` | Không | `@default(PENDING)` |
| `reviewerId` | `reviewer_id` | `String?` | Có | `@map("reviewer_id")` |
| `reviewedAt` | `reviewed_at` | `DateTime?` | Có | `@map("reviewed_at")` |
| `rejectionReason` | `rejection_reason` | `String?` | Có | `@db.VarChar(1000) @map("rejection_reason")` |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |
| `updatedAt` | `updated_at` | `DateTime` | Không | `@updatedAt @map("updated_at")` |


Thuộc tính quan hệ:


- `assignment: StaffAssignment` — `@relation(fields: [assignmentId], references: [id], onDelete: Restrict)`

- `reviewer: User?` — `@relation("AttendanceReviewer", fields: [reviewerId], references: [id], onDelete: Restrict)`


Ràng buộc/chỉ mục của model:


- `@@index([workDate, status])`


### BankTransaction — `bank_transactions`

Từng chứng từ thu, mã kênh duy nhất và thông tin cần đối soát.

| Thuộc tính | Cột dữ liệu | Kiểu Prisma | Nullable | Khai báo/ràng buộc |
|---|---|---|---|---|
| `id` | `id` | `String` | Không | `@id @default(cuid())` |
| `providerReference` | `provider_reference` | `String` | Không | `@unique @map("provider_reference")` |
| `provider` | `provider` | `String` | Không | Theo kiểu mặc định của connector |
| `amount` | `amount` | `Decimal?` | Có | `@db.Decimal(14, 2)` |
| `paymentId` | `payment_id` | `String?` | Có | `@map("payment_id")` |
| `requiresReview` | `requires_review` | `Boolean` | Không | `@default(false) @map("requires_review")` |
| `reviewReason` | `review_reason` | `String?` | Có | `@db.VarChar(1000) @map("review_reason")` |
| `payload` | `payload` | `Json` | Không | Theo kiểu mặc định của connector |
| `createdAt` | `created_at` | `DateTime` | Không | `@default(now()) @map("created_at")` |


Thuộc tính quan hệ:


- `payment: ContractPayment?` — `@relation(fields: [paymentId], references: [id], onDelete: Restrict)`


Ràng buộc/chỉ mục của model:


- `@@index([requiresReview, createdAt])`


## 4. Enum theo mã nguồn

Sự tồn tại của một giá trị không chứng minh đã có đầy đủ giao diện/quy trình tương ứng. Ví dụ REFUND/REFUNDED không đồng nghĩa tự động hoàn tiền; NONE của bộ lọc chấm công không phải enum trong database.


### RoleCode

`ADMIN`, `STAFF`, `CUSTOMER`.


### UserStatus

`ACTIVE`, `INACTIVE`, `LOCKED`.


### CatalogType

`FOOD`, `SERVICE`, `DECORATION`, `EQUIPMENT`, `TRANSPORT`.


### ContractStatus

`DRAFT`, `PENDING_DEPOSIT`, `DEPOSITED`, `APPROVED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `REJECTED`.


### PaymentStatus

`PENDING`, `SUCCESS`, `PARTIAL`, `OVERPAID`, `FAILED`, `REFUNDED`.


### PaymentType

`DEPOSIT`, `REMAINING`, `REFUND`.


### AssignmentStatus

`SCHEDULED`, `CHECKED_IN`, `CHECKED_OUT`, `COMPLETED`, `CANCELLED`, `REJECTED`.


### AttendanceStatus

`PENDING`, `APPROVED`, `REJECTED`.


### PhotoType

`BEFORE_SETUP`, `AFTER_SETUP`, `DAMAGE_ISSUE`.


### DamageStatus

`PENDING`, `REVIEWING`, `APPROVED`, `REJECTED`, `RESOLVED`.


### ChatRole

`USER`, `ASSISTANT`, `SYSTEM`.


### SupportStatus

`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`.


### SiteContentType

`TEXT`, `IMAGE`, `VIDEO`.


## 5. Giải thích các quyết định dữ liệu

- Tách yêu cầu thu và chứng từ để hỗ trợ nhiều lần trả/một khoản, chống tính trùng và theo dõi khoản không khớp.
- Snapshot hạng mục/món/quyết toán giữ dữ liệu tại thời điểm giao dịch; vẫn phải kiểm tra các phần hiển thị còn tham chiếu danh mục hiện hành.
- Dùng Decimal cho số tiền lưu trong MySQL và đối soát; công thức giá ban đầu có bước làm tròn nguyên đồng trong mã TypeScript.
- Các cột Date và DateTime khác nhau về ý nghĩa; ngày phân công/giới hạn ngày được chuẩn hóa theo lịch Việt Nam.
- Attendance.assignmentId duy nhất để một ca không có hai bản ghi chấm công.
- providerReference và các mã yêu cầu thu có ràng buộc duy nhất, kết hợp transaction để ngăn xử lý lặp.
- EmailNotification dùng eventKey duy nhất và trạng thái gửi/lease, không chứa một FK hợp đồng tự suy diễn.
- Quy tắc ba tiệc và công nợ không chỉ do schema: service và khóa transaction mới là nơi áp dụng.
- Các trường legacy giữ để bảo toàn dữ liệu không mặc định là phân hệ còn mở trên UI/API.



## 6. Toàn bộ schema để đối chiếu

```prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum RoleCode {
  ADMIN
  STAFF
  CUSTOMER
}

enum UserStatus {
  ACTIVE
  INACTIVE
  LOCKED
}

enum CatalogType {
  FOOD
  SERVICE
  DECORATION
  EQUIPMENT
  TRANSPORT
}

enum ContractStatus {
  DRAFT
  PENDING_DEPOSIT
  DEPOSITED
  APPROVED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  REJECTED
}

enum PaymentStatus {
  PENDING
  SUCCESS
  PARTIAL
  OVERPAID
  FAILED
  REFUNDED
}

enum PaymentType {
  DEPOSIT
  REMAINING
  REFUND
}

enum AssignmentStatus {
  SCHEDULED
  CHECKED_IN
  CHECKED_OUT
  COMPLETED
  CANCELLED
  REJECTED
}

enum AttendanceStatus {
  PENDING
  APPROVED
  REJECTED
}

enum PhotoType {
  BEFORE_SETUP
  AFTER_SETUP
  DAMAGE_ISSUE
}

enum DamageStatus {
  PENDING
  REVIEWING
  APPROVED
  REJECTED
  RESOLVED
}

enum ChatRole {
  USER
  ASSISTANT
  SYSTEM
}

enum SupportStatus {
  OPEN
  IN_PROGRESS
  RESOLVED
  CLOSED
}

enum SiteContentType {
  TEXT
  IMAGE
  VIDEO
}

model Role {
  id          String   @id @default(cuid())
  code        RoleCode @unique
  name        String
  description String?
  users       User[]
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  @@map("roles")
}

model User {
  id              String       @id @default(cuid())
  roleId          String       @map("role_id")
  email           String       @unique
  passwordHash    String       @map("password_hash")
  tokenVersion    Int          @default(0) @map("token_version")
  fullName        String       @map("full_name")
  phone           String?
  avatarUrl       String?      @map("avatar_url")
  status          UserStatus   @default(ACTIVE)
  lastLoginAt     DateTime?    @map("last_login_at")
  role            Role         @relation(fields: [roleId], references: [id])
  contracts       WeddingContract[]
  attendanceReviews Attendance[] @relation("AttendanceReviewer")
  assignments     StaffAssignment[]
  photos          AssignmentPhoto[]
  damageReports   DamageReport[]
  conversations   ChatbotConversation[]
  notifications   Notification[]
  supportRequests SupportRequest[]
  contractSignatures ContractSignature[]
  refreshTokens   RefreshToken[]
  passwordResetTokens PasswordResetToken[]
  createdAt       DateTime     @default(now()) @map("created_at")
  updatedAt       DateTime     @updatedAt @map("updated_at")

  @@index([roleId, status])
  @@map("users")
}

model RefreshToken {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  tokenHash String   @unique @map("token_hash")
  expiresAt DateTime @map("expires_at")
  revokedAt DateTime? @map("revoked_at")
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now()) @map("created_at")

  @@index([userId, expiresAt])
  @@map("refresh_tokens")
}

model PasswordResetToken {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  tokenHash String   @unique @map("token_hash")
  kind      String   @default("LINK") @db.VarChar(20)
  attempts  Int      @default(0)
  expiresAt DateTime @map("expires_at")
  usedAt    DateTime? @map("used_at")
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now()) @map("created_at")

  @@index([userId, expiresAt])
  @@map("password_reset_tokens")
}

model EmailNotification {
  id            String    @id @default(cuid())
  eventKey      String    @unique @db.VarChar(191) @map("event_key")
  recipient     String    @db.VarChar(254)
  subject       String    @db.VarChar(191)
  text          String    @db.Text
  html          String    @db.Text
  attempts      Int       @default(0)
  nextAttemptAt DateTime  @default(now()) @map("next_attempt_at")
  lockedUntil   DateTime? @map("locked_until")
  sentAt        DateTime? @map("sent_at")
  lastErrorCode String?   @db.VarChar(80) @map("last_error_code")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  @@index([sentAt, nextAttemptAt])
  @@map("email_notifications")
}

model WeddingPackage {
  id            String               @id @default(cuid())
  name          String
  slug          String               @unique
  style         String
  description   String               @db.Text
  imageUrl      String?              @map("image_url")
  basePrice     Decimal              @db.Decimal(14, 2) @map("base_price")
  standardTables Int                 @map("standard_tables")
  isFeatured    Boolean              @default(false) @map("is_featured")
  isActive      Boolean              @default(true) @map("is_active")
  packageItems  PackageCatalogItem[]
  images        PackageImage[]
  contracts     WeddingContract[]
  createdAt     DateTime             @default(now()) @map("created_at")
  updatedAt     DateTime             @updatedAt @map("updated_at")

  @@index([isActive, isFeatured])
  @@map("wedding_packages")
}

model PackageImage {
  id             String         @id @default(cuid())
  packageId      String         @map("package_id")
  url            String         @db.VarChar(500)
  altText        String?        @db.VarChar(255) @map("alt_text")
  sortOrder      Int            @default(0) @map("sort_order")
  isCover        Boolean        @default(false) @map("is_cover")
  weddingPackage WeddingPackage @relation(fields: [packageId], references: [id], onDelete: Cascade)
  createdAt      DateTime       @default(now()) @map("created_at")
  updatedAt      DateTime       @updatedAt @map("updated_at")

  @@index([packageId, sortOrder])
  @@map("package_images")
}

model CatalogItem {
  id           String               @id @default(cuid())
  name         String
  type         CatalogType
  description  String?
  imageUrl     String?              @map("image_url")
  unit         String               @default("goi")
  unitPrice    Decimal              @db.Decimal(14, 2) @map("unit_price")
  isActive     Boolean              @default(true) @map("is_active")
  packageItems PackageCatalogItem[]
  contractItems ContractItem[]
  createdAt    DateTime             @default(now()) @map("created_at")
  updatedAt    DateTime             @updatedAt @map("updated_at")

  @@index([type, isActive])
  @@unique([name, type])
  @@map("catalog_items")
}

model PackageCatalogItem {
  id            String         @id @default(cuid())
  packageId     String         @map("package_id")
  catalogItemId String         @map("catalog_item_id")
  quantity      Int            @default(1)
  isRequired    Boolean        @default(false) @map("is_required")
  weddingPackage WeddingPackage @relation(fields: [packageId], references: [id], onDelete: Cascade)
  catalogItem   CatalogItem    @relation(fields: [catalogItemId], references: [id])

  @@unique([packageId, catalogItemId])
  @@map("package_catalog_items")
}

model WeddingContract {
  id               String         @id @default(cuid())
  contractCode     String         @unique @map("contract_code")
  customerId       String         @map("customer_id")
  packageId        String         @map("package_id")
  menuComboId      String?        @map("menu_combo_id")
  hostName         String         @map("host_name")
  hostPhone        String         @map("host_phone")
  tableCount       Int            @map("table_count")
  setupDate        DateTime       @map("setup_date")
  eventDate        DateTime       @map("event_date")
  address          String
  formattedAddress String?        @map("formatted_address")
  latitude         Decimal?       @db.Decimal(10, 7)
  longitude        Decimal?       @db.Decimal(10, 7)
  placeId          String?        @map("place_id")
  notes            String?        @db.Text
  pricingVersion   Int            @default(1) @map("pricing_version")
  subtotal         Decimal        @db.Decimal(14, 2)
  totalAmount      Decimal        @db.Decimal(14, 2) @map("total_amount")
  depositRate      Decimal        @db.Decimal(5, 2) @map("deposit_rate")
  depositAmount    Decimal        @db.Decimal(14, 2) @map("deposit_amount")
  paidAmount       Decimal        @default(0) @db.Decimal(14, 2) @map("paid_amount")
  remainingAmount  Decimal        @db.Decimal(14, 2) @map("remaining_amount")
  damageAmount     Decimal        @default(0) @db.Decimal(14, 2) @map("damage_amount")
  handedOverAt     DateTime?      @map("handed_over_at")
  settlement       Json?
  status           ContractStatus @default(PENDING_DEPOSIT)
  approvedAt       DateTime?      @map("approved_at")
  customer         User           @relation(fields: [customerId], references: [id])
  weddingPackage   WeddingPackage @relation(fields: [packageId], references: [id])
  menuCombo        MenuCombo?     @relation(fields: [menuComboId], references: [id])
  items            ContractItem[]
  menuItems        ContractMenuItem[]
  signature        ContractSignature?
  payments         ContractPayment[]
  assignments      StaffAssignment[]
  damageReports    DamageReport[]
  createdAt        DateTime       @default(now()) @map("created_at")
  updatedAt        DateTime       @updatedAt @map("updated_at")

  @@index([customerId, status])
  @@index([eventDate, status])
  @@map("wedding_contracts")
}

model MenuCombo {
  id            String             @id @default(cuid())
  code          String             @unique
  name          String
  groupName     String             @map("group_name")
  description   String?
  pricePerTable Decimal            @default(0) @db.Decimal(14, 2) @map("price_per_table")
  sortOrder     Int                @default(0) @map("sort_order")
  isActive      Boolean            @default(true) @map("is_active")
  dishes        MenuDish[]
  contracts     WeddingContract[]
  createdAt     DateTime           @default(now()) @map("created_at")
  updatedAt     DateTime           @updatedAt @map("updated_at")

  @@index([isActive, sortOrder])
  @@map("menu_combos")
}

model MenuDish {
  id           String             @id @default(cuid())
  comboId      String             @map("combo_id")
  name         String
  referenceUrl String?            @db.VarChar(500) @map("reference_url")
  imageUrl     String?            @db.VarChar(500) @map("image_url")
  description  String?
  sortOrder    Int                @default(0) @map("sort_order")
  isActive     Boolean            @default(true) @map("is_active")
  combo        MenuCombo          @relation(fields: [comboId], references: [id], onDelete: Cascade)
  contractItems ContractMenuItem[]
  createdAt    DateTime           @default(now()) @map("created_at")
  updatedAt    DateTime           @updatedAt @map("updated_at")

  @@index([comboId, isActive, sortOrder])
  @@map("menu_dishes")
}

model ContractMenuItem {
  id               String          @id @default(cuid())
  contractId       String          @map("contract_id")
  sourceDishId     String?         @map("source_dish_id")
  originalDishName String          @map("original_dish_name")
  selectedDishName String          @map("selected_dish_name")
  referenceUrl     String?         @db.VarChar(500) @map("reference_url")
  imageUrl         String?         @db.VarChar(500) @map("image_url")
  isReplacement    Boolean         @default(false) @map("is_replacement")
  sortOrder        Int             @default(0) @map("sort_order")
  contract         WeddingContract @relation(fields: [contractId], references: [id], onDelete: Cascade)
  sourceDish       MenuDish?       @relation(fields: [sourceDishId], references: [id], onDelete: SetNull)

  @@index([contractId, sortOrder])
  @@map("contract_menu_items")
}

model ContractSignature {
  id              String          @id @default(cuid())
  contractId      String          @unique @map("contract_id")
  signerId        String          @map("signer_id")
  signerName      String          @map("signer_name")
  signatureUrl    String          @db.VarChar(500) @map("signature_url")
  documentHash    String          @db.VarChar(64) @map("document_hash")
  consentVersion  String          @default("green-wedding-contract-v1") @map("consent_version")
  ipAddress       String?         @map("ip_address")
  userAgent       String?         @db.Text @map("user_agent")
  signedAt        DateTime        @default(now()) @map("signed_at")
  contract        WeddingContract @relation(fields: [contractId], references: [id], onDelete: Restrict)
  signer          User            @relation(fields: [signerId], references: [id], onDelete: Restrict)

  @@map("contract_signatures")
}

model ContractItem {
  id            String          @id @default(cuid())
  contractId    String          @map("contract_id")
  catalogItemId String          @map("catalog_item_id")
  itemName      String          @map("item_name")
  itemType      CatalogType     @map("item_type")
  unitPrice     Decimal         @db.Decimal(14, 2) @map("unit_price")
  quantity      Int
  lineTotal     Decimal         @db.Decimal(14, 2) @map("line_total")
  contract      WeddingContract @relation(fields: [contractId], references: [id], onDelete: Cascade)
  catalogItem   CatalogItem     @relation(fields: [catalogItemId], references: [id])

  @@index([contractId])
  @@map("contract_items")
}

model ContractPayment {
  id                String          @id @default(cuid())
  contractId        String          @map("contract_id")
  transactionCode   String          @unique @map("transaction_code")
  transferContent   String          @unique @map("transfer_content")
  type              PaymentType
  expectedAmount    Decimal         @db.Decimal(14, 2) @map("expected_amount")
  receivedAmount    Decimal         @default(0) @db.Decimal(14, 2) @map("received_amount")
  status            PaymentStatus   @default(PENDING)
  externalReference String?         @unique @map("external_reference")
  paidAt            DateTime?       @map("paid_at")
  metadata          Json?
  contract          WeddingContract @relation(fields: [contractId], references: [id], onDelete: Cascade)
  bankTransactions BankTransaction[]
  createdAt         DateTime        @default(now()) @map("created_at")
  updatedAt         DateTime        @updatedAt @map("updated_at")

  @@index([contractId, status])
  @@map("contract_payments")
}

model DailyCapacity {
  id        String   @id @default(cuid())
  date      DateTime @unique @db.Date
  maxEvents Int      @map("max_events")
  notes     String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("daily_capacities")
}

model StaffRate {
  id          String            @id @default(cuid())
  jobName     String            @unique @map("job_name")
  description String?
  amount      Decimal           @db.Decimal(14, 2)
  isActive    Boolean           @default(true) @map("is_active")
  assignments StaffAssignment[]
  createdAt   DateTime          @default(now()) @map("created_at")
  updatedAt   DateTime          @updatedAt @map("updated_at")

  @@map("staff_rates")
}

model StaffAssignment {
  id              String           @id @default(cuid())
  contractId      String           @map("contract_id")
  staffId         String           @map("staff_id")
  staffRateId     String           @map("staff_rate_id")
  title           String
  startTime       DateTime         @map("start_time")
  endTime         DateTime         @map("end_time")
  wageAmount      Decimal          @db.Decimal(14, 2) @map("wage_amount")
  status          AssignmentStatus @default(SCHEDULED)
  actualCheckin   DateTime?        @map("actual_checkin")
  actualCheckout  DateTime?        @map("actual_checkout")
  completionNotes String?          @map("completion_notes")
  paidAt          DateTime?        @map("paid_at")
  paidById        String?          @map("paid_by_id")
  contract        WeddingContract  @relation(fields: [contractId], references: [id])
  staff           User             @relation(fields: [staffId], references: [id])
  staffRate       StaffRate        @relation(fields: [staffRateId], references: [id])
  attendance      Attendance?
  photos          AssignmentPhoto[]
  damageReports   DamageReport[]
  createdAt       DateTime         @default(now()) @map("created_at")
  updatedAt       DateTime         @updatedAt @map("updated_at")

  @@index([staffId, startTime, endTime, status])
  @@index([contractId])
  @@map("staff_assignments")
}

model AssignmentPhoto {
  id           String          @id @default(cuid())
  assignmentId String          @map("assignment_id")
  uploaderId   String          @map("uploader_id")
  type         PhotoType
  url          String
  thumbnailUrl String?         @map("thumbnail_url")
  note         String?
  assignment   StaffAssignment @relation(fields: [assignmentId], references: [id], onDelete: Cascade)
  uploader     User            @relation(fields: [uploaderId], references: [id])
  createdAt    DateTime        @default(now()) @map("created_at")

  @@index([assignmentId, type])
  @@map("assignment_photos")
}

model DamageReport {
  id             String          @id @default(cuid())
  contractId     String          @map("contract_id")
  assignmentId   String          @map("assignment_id")
  reporterId     String          @map("reporter_id")
  description    String          @db.Text
  quantity       Int             @default(1)
  estimatedCost  Decimal?        @db.Decimal(14, 2) @map("estimated_cost")
  approvedCost   Decimal?        @db.Decimal(14, 2) @map("approved_cost")
  status         DamageStatus    @default(PENDING)
  reviewNote     String?         @map("review_note")
  contract       WeddingContract @relation(fields: [contractId], references: [id])
  assignment     StaffAssignment @relation(fields: [assignmentId], references: [id])
  reporter       User            @relation(fields: [reporterId], references: [id])
  costItems      DamageCostItem[]
  createdAt      DateTime        @default(now()) @map("created_at")
  updatedAt      DateTime        @updatedAt @map("updated_at")

  @@index([status, createdAt])
  @@map("damage_reports")
}

model DamageCostItem {
  id             String       @id @default(cuid())
  damageReportId String       @map("damage_report_id")
  description    String
  amount         Decimal      @db.Decimal(14, 2)
  damageReport   DamageReport @relation(fields: [damageReportId], references: [id], onDelete: Cascade)

  @@map("damage_cost_items")
}

model CassoWebhookEvent {
  id              String   @id @default(cuid())
  externalEventId String   @unique @map("external_event_id")
  payload         Json
  signatureValid  Boolean  @map("signature_valid")
  processed       Boolean  @default(false)
  errorMessage    String?  @map("error_message")
  createdAt       DateTime @default(now()) @map("created_at")
  processedAt     DateTime? @map("processed_at")

  @@map("casso_webhook_events")
}

model ChatbotConversation {
  id        String           @id @default(cuid())
  userId    String?          @map("user_id")
  title     String           @default("Cuoc tro chuyen moi")
  user      User?            @relation(fields: [userId], references: [id], onDelete: SetNull)
  messages  ChatbotMessage[]
  createdAt DateTime         @default(now()) @map("created_at")
  updatedAt DateTime         @updatedAt @map("updated_at")

  @@index([userId, updatedAt])
  @@map("chatbot_conversations")
}

model ChatbotMessage {
  id             String              @id @default(cuid())
  conversationId String              @map("conversation_id")
  role           ChatRole
  content        String              @db.Text
  media          Json?
  clientRequestId String?            @map("client_request_id") @db.VarChar(64)
  conversation   ChatbotConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  createdAt      DateTime            @default(now()) @map("created_at")

  @@index([conversationId, createdAt])
  @@unique([conversationId, clientRequestId, role])
  @@map("chatbot_messages")
}

model WebsiteFaq {
  id        String   @id @default(cuid())
  question  String   @db.VarChar(500)
  answer    String   @db.Text
  isActive  Boolean  @default(true) @map("is_active")
  sortOrder Int      @default(0) @map("sort_order")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@index([isActive, sortOrder])
  @@map("website_faqs")
}

model ChatbotFaq {
  id        String   @id @default(cuid())
  question  String
  answer    String   @db.Text
  keywords  String
  isActive  Boolean  @default(true) @map("is_active")
  source    String?  @db.VarChar(500)
  approvedAt DateTime? @map("approved_at")
  effectiveFrom DateTime? @map("effective_from")
  effectiveUntil DateTime? @map("effective_until")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@index([isActive])
  @@map("chatbot_faqs")
}

model Notification {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  title     String
  message   String
  type      String
  link      String?
  readAt    DateTime? @map("read_at")
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now()) @map("created_at")

  @@index([userId, readAt, createdAt])
  @@map("notifications")
}

model AuditLog {
  id         String   @id @default(cuid())
  userId     String?  @map("user_id")
  action     String
  entityType String   @map("entity_type")
  entityId   String?  @map("entity_id")
  oldData    Json?    @map("old_data")
  newData    Json?    @map("new_data")
  ipAddress  String?  @map("ip_address")
  userAgent  String?  @map("user_agent")
  createdAt  DateTime @default(now()) @map("created_at")

  @@index([entityType, entityId])
  @@index([userId, createdAt])
  @@map("audit_logs")
}

model SupportRequest {
  id        String        @id @default(cuid())
  userId    String?       @map("user_id")
  name      String
  email     String
  phone     String?
  message   String        @db.Text
  status    SupportStatus @default(OPEN)
  adminNote String?       @db.Text @map("admin_note")
  user      User?         @relation(fields: [userId], references: [id], onDelete: SetNull)
  createdAt DateTime      @default(now()) @map("created_at")
  updatedAt DateTime      @updatedAt @map("updated_at")

  @@index([status, createdAt])
  @@index([userId, createdAt])
  @@map("support_requests")
}

model SiteContent {
  id        String          @id @default(cuid())
  key       String          @unique
  section   String
  label     String
  type      SiteContentType @default(TEXT)
  value     String          @db.Text
  altText   String?         @map("alt_text")
  sortOrder Int             @default(0) @map("sort_order")
  isActive  Boolean         @default(true) @map("is_active")
  createdAt DateTime        @default(now()) @map("created_at")
  updatedAt DateTime        @updatedAt @map("updated_at")

  @@index([section, isActive, sortOrder])
  @@map("site_contents")
}

model Attendance {
  id              String @id @default(cuid())
  assignmentId    String @unique @map("assignment_id")
  workDate        DateTime @db.Date @map("work_date")
  status          AttendanceStatus @default(PENDING)
  reviewerId      String? @map("reviewer_id")
  reviewedAt      DateTime? @map("reviewed_at")
  rejectionReason String? @db.VarChar(1000) @map("rejection_reason")
  assignment      StaffAssignment @relation(fields: [assignmentId], references: [id], onDelete: Restrict)
  reviewer        User? @relation("AttendanceReviewer", fields: [reviewerId], references: [id], onDelete: Restrict)
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  @@index([workDate, status])
  @@map("attendances")
}

model BankTransaction {
  id                String @id @default(cuid())
  providerReference String @unique @map("provider_reference")
  provider          String
  amount            Decimal? @db.Decimal(14, 2)
  paymentId         String? @map("payment_id")
  requiresReview    Boolean @default(false) @map("requires_review")
  reviewReason      String? @db.VarChar(1000) @map("review_reason")
  payload           Json
  payment           ContractPayment? @relation(fields: [paymentId], references: [id], onDelete: Restrict)
  createdAt         DateTime @default(now()) @map("created_at")
  @@index([requiresReview, createdAt])
  @@map("bank_transactions")
}

```


---

# Use case, sơ đồ và kế hoạch minh chứng Green Wedding

Tài liệu ngày 01/12/2026. Use case mô tả hành vi của mã hiện tại; sơ đồ trạng thái thể hiện luồng chính, không thay thế toàn bộ kiểm tra quyền/điều kiện trong API. Các test case có kết quả lịch sử được chỉ rõ; kế hoạch bổ sung không được tự ghi thành Đạt.

## 1. Danh sách use case

| Mã | Use case | Tác nhân chính |
|---|---|---|
| UC01 | Đăng ký và đăng nhập | Khách/ba vai trò |
| UC02 | Đặt lại mật khẩu qua OTP | Chủ tài khoản |
| UC03 | Xem và quản lý hồ sơ/ảnh đại diện | Người dùng; Admin với tài khoản được phép |
| UC04 | Xem gói, gallery và thực đơn | Khách truy cập/khách hàng |
| UC05 | Tạo hợp đồng | Customer; Admin khi tạo cho khách |
| UC06 | Ký và tải PDF | Customer sở hữu; Admin xem/tải theo quyền |
| UC07 | Thanh toán qua QR/link payOS | Customer, payOS |
| UC08 | Ghi nhận tiền mặt | Admin |
| UC09 | Kiểm tra và đối soát giao dịch | Customer với khoản của mình; Admin |
| UC10 | Phân công/điều chỉnh ca | Admin |
| UC11 | Tải ảnh và check-in/check-out | Staff được phân công |
| UC12 | Gửi và duyệt chấm công | Staff, Admin |
| UC13 | Báo hư hại và duyệt chi phí | Staff, Admin |
| UC14 | Chốt bàn giao/quyết toán | Admin; Customer xem/thu phần còn lại |
| UC15 | Hội thoại chatbot | Người dùng đã xác thực |
| UC16 | Quản lý gói, món/combo | Admin |
| UC17 | Quản lý nội dung, FAQ web, kiến thức chatbot | Admin, mỗi nguồn riêng |
| UC18 | Xử lý hỗ trợ, thông báo và xem nhật ký | Người dùng theo quyền; Admin |

## 2. Ma trận quyền tóm tắt

| Thao tác | Khách chưa đăng nhập | CUSTOMER | STAFF | ADMIN |
|---|---|---|---|---|
| Xem nội dung/gói/FAQ công khai | Có | Có | Qua trang công khai | Có |
| Tạo hợp đồng cho bản thân | Cần đăng nhập | Có, qua kiểm tra công nợ/lịch | Không phải luồng Staff | Có luồng tạo cho khách |
| Đọc hợp đồng | Không | Của mình | Theo ca/phạm vi backend cho phép | Theo quyền quản trị |
| Ký hợp đồng phía khách | Không | Hợp đồng của mình đang cho ký | Không | Không ký thay khách qua endpoint ký |
| Xem/kiểm tra khoản thanh toán | Không | Thuộc hợp đồng của mình | Không | Có |
| Xác nhận đã thu tiền mặt | Không | Không | Không | Có phiếu thu và kiểm tra |
| Gửi ảnh/check-in/out | Không | Không | Ca được giao | Quản lý ảnh theo API; check-in/out vẫn có kiểm tra Staff |
| Gửi Attendance | Không | Không | Của mình đúng ngày | Sử dụng thao tác review riêng |
| Duyệt Attendance/hư hại/bàn giao | Không | Không | Không | Có điều kiện |
| Sửa FAQ website/kiến thức chatbot | Không | Không | Không | Có, nguồn riêng |
| Đọc hội thoại | Không qua API hội thoại riêng tư | Hội thoại thuộc tài khoản | Hội thoại thuộc tài khoản | Có quản trị theo API riêng; không mặc định được sửa dữ liệu khách bằng AI |

Ma trận là bản tóm tắt; endpoint và kiểm tra quyền đối tượng trong source là căn cứ cuối cùng. Không suy diễn rằng một vai trò có tất cả quyền chỉ vì cùng sử dụng một layout.

## 3. Đặc tả use case trọng tâm

### UC02 Đặt lại mật khẩu

- **Tác nhân:** chủ tài khoản, SMTP.
- **Tiền điều kiện:** có email đăng ký và tài khoản hoạt động để nhận mã; người gọi chưa cần đăng nhập.
- **Kích hoạt:** chọn Quên mật khẩu.
- **Luồng chính:** nhập email; backend kiểm tra giới hạn gửi lại, vô hiệu mã cũ và lưu challenge hash; gửi OTP; người dùng nhập email/mã/mật khẩu mới; backend kiểm tra mã, cập nhật hash mật khẩu, tăng tokenVersion và thu hồi refresh token; thông báo thành công.
- **Ngoại lệ:** email không tồn tại trả thông báo chung; yêu cầu lặp trong 60 giây không gửi mã mới; mã sai tăng lần thử; hết hạn hoặc dùng rồi bị từ chối; năm lần sai khóa mã; SMTP lỗi không công khai mã để thay thế.
- **Hậu điều kiện:** mã dùng thành công không thể tái sử dụng, phiên cũ bị vô hiệu theo cơ chế hệ thống.

### UC05 Tạo hợp đồng

- **Tác nhân:** Customer hoặc Admin thực hiện cho khách.
- **Tiền điều kiện:** tài khoản hợp lệ; gói/combo đang phục vụ; combo có món; số bàn và thời gian hợp lệ; không còn hợp đồng cũ chưa đủ tiền; ngày chưa đủ ba tiệc.
- **Kích hoạt:** xác nhận biểu mẫu tạo hợp đồng.
- **Luồng chính:** chọn gói/combo/số bàn/hạng mục; nhập gia chủ, điện thoại, ngày và địa điểm; API chuẩn hóa và đọc dữ liệu; tính lại giá; khóa tài khoản và ngày trong transaction; kiểm tra lại công nợ/suất; tạo hợp đồng, snapshot và yêu cầu thu cọc.
- **Ngoại lệ:** 422 khi trường sai/combo rỗng/hạng mục không hợp lệ/tổng không dương; 409 khi còn nợ/ngày full hoặc xung đột; không tạo dở hợp đồng nếu transaction thất bại.
- **Hậu điều kiện:** có hợp đồng chờ ký/đặt cọc cùng yêu cầu thu, chưa tự xác nhận có tiền.

### UC06 Ký và tải hợp đồng

- **Tác nhân:** Customer sở hữu hợp đồng.
- **Tiền điều kiện:** hợp đồng chờ cọc, chưa ký và chưa có tiền; thông tin được người dùng xem và đồng ý.
- **Kích hoạt:** ký trên khung và xác nhận điều khoản.
- **Luồng chính:** gửi file multipart và tên người ký; backend kiểm tra lại hợp đồng trong transaction; tạo hash nội dung hiện tại, lưu chữ ký và mục email; trả kết quả. Người có quyền gọi API PDF để tải hợp đồng.
- **Ngoại lệ:** không có file hoặc thiếu đồng ý bị chặn; khác chủ hợp đồng bị từ chối; nội dung/trạng thái vừa thay đổi cần tải lại; không ký lần hai.
- **Hậu điều kiện:** chữ ký được ghi nhận, sửa trực tiếp nội dung bị chặn. Email có thể ở hàng đợi, không bắt buộc người nhận đã đọc thư mới coi thao tác ký thành công.

### UC07 Thanh toán QR/link payOS

- **Tác nhân:** Customer, payOS, ứng dụng ngân hàng của khách.
- **Tiền điều kiện:** khoản thu đang chờ/thiếu, hợp đồng còn cho phép nhận; cọc cần chữ ký; cấu hình payOS hợp lệ.
- **Kích hoạt:** mở thanh toán và tạo QR/link.
- **Luồng chính:** backend kiểm tra quyền và số tiền; lấy dữ liệu checkout; frontend hiện QR/link; khách xác nhận trên ngân hàng; backend nhận webhook xác thực hoặc chủ động lấy giao dịch từ payOS; lưu chứng từ và cập nhật số dư; thông báo kết quả theo database.
- **Ngoại lệ:** chưa ký, không đúng chủ, hợp đồng đóng, khoản đã đủ, nhà cung cấp lỗi, webhook sai chữ ký, giao dịch thiếu/dư/không khớp. Chuyển hướng trình duyệt về trang success không tự tạo chứng từ thu tiền.
- **Hậu điều kiện:** chỉ tiền được đối soát hợp lệ mới cập nhật công nợ; sự kiện gửi lại không cộng tiền lần hai.

### UC08 Thu tiền mặt

- **Tác nhân:** Admin.
- **Tiền điều kiện:** có khoản đang thu, đã kiểm tra thực nhận tiền và số cần thu.
- **Kích hoạt:** Admin xác nhận phiếu thu.
- **Luồng chính:** nhập số tiền, số phiếu, ghi chú; backend kiểm tra giới hạn và trạng thái; tạo chứng từ provider cash duy nhất; cập nhật khoản thu/hợp đồng/thông báo/audit/email.
- **Ngoại lệ:** khách tự gọi API bị chặn; thiếu số phiếu/ghi chú hoặc số tiền sai bị từ chối; trùng phiếu không cộng lại; vượt số còn phải thu bị chặn.
- **Hậu điều kiện:** có chứng từ và người thao tác, số dư cập nhật cùng transaction.

### UC10 Phân công nhân viên

- **Tác nhân:** Admin; Staff nhận thông báo.
- **Tiền điều kiện:** nhân viên hoạt động; hợp đồng có chữ ký, đủ cọc và chưa bàn giao; công việc đang dùng.
- **Kích hoạt:** tạo hoặc điều chỉnh ca.
- **Luồng chính:** nhập hợp đồng/nhân viên/công việc/giờ; kiểm tra thời gian và xung đột có khoảng đệm; tạo ca và thông báo. Điều chỉnh lịch chỉ áp dụng ở trạng thái cho phép.
- **Ngoại lệ:** sai nhân viên/công việc, chưa đủ cọc, giờ sai, trùng lịch, ca có chấm công hoặc đã thực hiện làm thao tác bị chặn.
- **Hậu điều kiện:** ca gắn nhân viên và hợp đồng; không tự tạo xác nhận chấm công hay thanh toán lương.

### UC11 Hiện trường

- **Tác nhân:** Staff được giao.
- **Tiền điều kiện:** ca/hợp đồng chưa đóng hoặc bàn giao, đúng ngày khi check-in.
- **Kích hoạt:** tải ảnh và chọn check-in/check-out.
- **Luồng chính:** tải ảnh BEFORE_SETUP; check-in chuyển SCHEDULED sang CHECKED_IN; sau công việc tải AFTER_SETUP; check-out sang CHECKED_OUT; Admin nghiệm thu ca sau đó.
- **Ngoại lệ:** không phải nhân viên được phân công, thiếu ảnh, checkout trước check-in, thao tác lặp hoặc trạng thái thay đổi thì bị từ chối.
- **Hậu điều kiện:** lưu thời điểm và audit, ảnh bằng chứng chịu quy tắc khóa xóa.

### UC12 Chấm công

- **Tác nhân:** Staff và Admin.
- **Tiền điều kiện:** ca hợp lệ, chưa có bản chấm công đã quyết định; Staff đúng ngày phân công.
- **Kích hoạt:** Staff gửi yêu cầu hoặc Admin xác nhận ca đã đến ngày.
- **Luồng chính:** tạo PENDING; Admin xem và quyết định APPROVED/REJECTED; ghi người duyệt, thời gian, lý do khi từ chối và thông báo.
- **Ngoại lệ:** gửi cho người khác, ca tương lai, gửi hai lần, ghi đè bản đã quyết định hoặc từ chối không lý do bị chặn.
- **Hậu điều kiện:** tối đa một Attendance/ca; không tự biến thành xác nhận hoàn tất công việc hay trả lương.

### UC13 Hư hại

- **Tác nhân:** Staff báo; Admin đánh giá.
- **Tiền điều kiện:** có ca/hợp đồng được phép thao tác và bằng chứng liên quan.
- **Luồng chính:** gửi mô tả, ảnh DAMAGE_ISSUE và dự toán; Admin kiểm tra, ghi nhận tổng được duyệt hoặc từ chối; khách xem thông tin phù hợp khi quyết toán.
- **Ngoại lệ:** thiếu quyền, ảnh/báo cáo đã khóa sau bàn giao, tổng phí sai hoặc trạng thái không phù hợp.
- **Hậu điều kiện:** khoản được duyệt sẵn sàng để chốt; báo cáo chờ/từ chối chưa tự cộng vào nợ.

### UC14 Bàn giao và quyết toán

- **Tác nhân:** Admin, Customer thanh toán số còn thiếu.
- **Tiền điều kiện:** hợp đồng đã ký/đang thực hiện/đã đến giờ; có ca hoàn tất; mọi ca còn lại hoàn tất hoặc hủy; mọi hư hại đã quyết định.
- **Kích hoạt:** Admin xác nhận và nhập ghi chú bàn giao.
- **Luồng chính:** tổng hợp chi phí duyệt; tính tổng phải thu trừ đã nhận; lưu biên bản snapshot và handedOverAt; đóng yêu cầu thu cũ theo quy tắc; tạo khoản thu cuối nếu còn thiếu; khách trả phần còn lại; Admin hoàn thành khi hết nợ.
- **Ngoại lệ:** chưa nghiệm thu, báo cáo còn chờ hoặc chi phí không hợp lệ bị chặn. Chốt lại trả biên bản cũ. Chuyển dư cần xử lý riêng, không tự hoàn tiền.
- **Hậu điều kiện:** có bảng quyết toán nhất quán; không sửa totalAmount đã ký hoặc tính cùng hư hại hai lần.

### UC15 Tư vấn chatbot

- **Tác nhân:** người dùng đã xác thực.
- **Tiền điều kiện:** hội thoại thuộc tài khoản; câu hỏi hợp lệ và dữ liệu cần tư vấn có thể truy xuất.
- **Luồng chính:** nhận câu; chuẩn hóa/phân loại; trích nhu cầu và lấy lịch sử giới hạn; tìm dữ liệu; trả trực tiếp dữ kiện quan trọng hoặc gọi AI trong phạm vi; lưu phản hồi và ảnh khi có.
- **Ngoại lệ:** câu hỏi mơ hồ yêu cầu làm rõ; không tìm được món nói rõ thiếu; thiếu chính sách không tự đặt mức hoàn; thiếu thành phần không cam kết dị ứng; mất AI chuyển nhánh dự phòng; tra dữ liệu người khác bị từ chối.
- **Hậu điều kiện:** không tự tạo/hủy hợp đồng, ghi tiền, giữ ngày hoặc giảm giá. requestId giúp xử lý gửi lại an toàn.

## 4. Bộ sơ đồ chi tiết theo cách trình bày tài liệu Word mẫu

Bộ hình được xây dựng riêng cho Green Wedding, tham khảo hình thức từ `NguyenNhuY_2251220147.docx`: use case có tác nhân hình người và chức năng hình elip; tuần tự có đường sống, thanh kích hoạt, thông điệp đánh số và khung điều kiện; hoạt động có làn trách nhiệm, điểm bắt đầu/kết thúc và nút quyết định. ERD trình bày dạng bảng có trường và đầu nối quan hệ. Không sao chép chức năng đặt/trả phòng hoặc dữ liệu cá nhân từ mẫu.

Hình dùng nền trắng, nét đen và chữ rõ để đưa vào báo cáo. Mỗi mục có ảnh SVG có thể phóng to, mã PlantUML đầy đủ để dựng lại, thuyết minh và nguồn mã đối chiếu. Khi tải tài liệu vào ChatGPT, các khối PlantUML vẫn giữ toàn bộ nội dung hình dù không tải kèm thư mục ảnh. Để xem hình ngay trong Markdown hoặc chèn ảnh vào Word, giữ thư mục `so-do-bao-cao` cạnh tài liệu.

Quy ước UML: đường liền actor–use case biểu thị tương tác; `<<include>>` đi từ chức năng sử dụng đến chức năng bắt buộc được sử dụng; `<<extend>>` đi từ nhánh mở rộng đến chức năng gốc và kèm điều kiện. Đăng nhập là tiền điều kiện của các chức năng riêng tư, không vẽ include đăng nhập từ mọi use case. Nhánh lỗi và ràng buộc trong hình phải đọc cùng phần đặc tả use case và source.

Số hình dưới đây là nhãn tạm của bộ thiết kế. Khi dàn trang Word theo mẫu trường, dùng Caption tự động theo chương và tạo danh mục hình; không gõ cố định số trang tham chiếu.

| Hình | Loại | Nội dung |
|---|---|---|
| Hình SĐ-01 | Use case | Use case tổng quát hệ thống Green Wedding |
| Hình SĐ-02 | Use case | Use case tài khoản và khôi phục mật khẩu |
| Hình SĐ-03 | Use case | Use case lập, ký và theo dõi hợp đồng |
| Hình SĐ-04 | Use case | Use case thanh toán và quyết toán |
| Hình SĐ-05 | Use case | Use case điều phối, hiện trường và chấm công |
| Hình SĐ-06 | Use case | Use case tư vấn chatbot dựa trên dữ liệu |
| Hình SĐ-07 | Use case | Use case quản trị dịch vụ và nội dung |
| Hình SĐ-08 | Tuần tự | Tuần tự đăng nhập và phân quyền |
| Hình SĐ-09 | Tuần tự | Tuần tự đăng ký tài khoản khách hàng |
| Hình SĐ-10 | Tuần tự | Tuần tự gửi OTP và đặt lại mật khẩu |
| Hình SĐ-11 | Tuần tự | Tuần tự tạo hợp đồng và kiểm soát đặt đồng thời |
| Hình SĐ-12 | Tuần tự | Tuần tự ký hợp đồng và xếp email thông báo |
| Hình SĐ-13 | Tuần tự | Tuần tự tải hợp đồng PDF |
| Hình SĐ-14 | Tuần tự | Tuần tự QR, webhook payOS và đối soát |
| Hình SĐ-15 | Tuần tự | Tuần tự xác nhận tiền mặt |
| Hình SĐ-16 | Tuần tự | Tuần tự phân công và kiểm tra xung đột ca |
| Hình SĐ-17 | Tuần tự | Tuần tự ảnh hiện trường, check-in và check-out |
| Hình SĐ-18 | Tuần tự | Tuần tự bàn giao, hư hại và tạo khoản còn lại |
| Hình SĐ-19 | Tuần tự | Tuần tự chatbot hiểu nhu cầu và truy xuất dữ liệu |
| Hình SĐ-20 | Tuần tự | Tuần tự email outbox và thử gửi lại |
| Hình SĐ-21 | Hoạt động | Hoạt động đặt tiệc theo làn khách hàng và hệ thống |
| Hình SĐ-22 | Hoạt động | Hoạt động ghi nhận đủ, thiếu, dư và giao dịch trùng |
| Hình SĐ-23 | Hoạt động | Hoạt động nghiệm thu và quyết toán cuối |
| Hình SĐ-24 | Hoạt động | Hoạt động kiểm tra OTP và đổi mật khẩu |
| Hình SĐ-25 | Hoạt động | Hoạt động phân luồng câu hỏi chatbot |
| Hình SĐ-26 | Hoạt động | Hoạt động thực hiện ca và báo cáo hư hại |
| Hình SĐ-27 | Hoạt động | Hoạt động gửi và duyệt chấm công độc lập |
| Hình SĐ-28 | ERD | ERD tài khoản, phiên và email |
| Hình SĐ-29 | ERD | ERD gói cưới, hạng mục và thực đơn |
| Hình SĐ-30 | ERD | ERD hợp đồng, chữ ký và lựa chọn tại thời điểm đặt |
| Hình SĐ-31 | ERD | ERD khoản thu, chứng từ và dữ liệu nhận tiệc |
| Hình SĐ-32 | ERD | ERD ca làm, ảnh, chấm công và hư hại |
| Hình SĐ-33 | ERD | ERD hội thoại, kiến thức, FAQ và nội dung |
| Hình SĐ-34 | Kiến trúc | Kiến trúc thành phần ứng dụng |
| Hình SĐ-35 | Triển khai | Triển khai Docker trên VPS và các kết nối ngoài |
| Hình SĐ-36 | Trạng thái | Trạng thái hợp đồng và điều kiện chuyển |

### 4.1. Use case tổng quát hệ thống Green Wedding

![Hình SĐ-01. Use case tổng quát hệ thống Green Wedding](so-do-bao-cao/uc-tong-quat.svg)

*Hình SĐ-01. Use case tổng quát hệ thống Green Wedding.*

**Thuyết minh:** Tác nhân được đặt ngoài biên hệ thống; các chức năng chính nằm trong hình elip. Khách truy cập chỉ dùng nội dung công khai và chức năng tài khoản. Chatbot trong mã hiện hành cần đăng nhập. Các dịch vụ payOS, SMTP và AI là tác nhân hỗ trợ, không có quyền quản trị hệ thống.

**Nguồn đối chiếu:** frontend/src/App.tsx; backend/src/routes/chatbot.routes.ts; backend/src/middlewares/auth.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
left to right direction
actor "Khách truy cập" as Guest
actor "Khách hàng" as Customer
actor "Nhân viên" as Staff
actor "Quản trị viên" as Admin
actor "payOS" as PayOS
actor "Máy chủ email" as Mail
actor "API AI" as AI
rectangle "HỆ THỐNG GREEN WEDDING" {
 usecase "Xem gói cưới,\nthực đơn và nội dung" as View
 usecase "Đăng ký, đăng nhập,\nkhôi phục mật khẩu" as Auth
 usecase "Lập và theo dõi\nhợp đồng của mình" as Contract
 usecase "Ký và tải\nhợp đồng PDF" as Sign
 usecase "Thanh toán và\nxem công nợ" as Pay
 usecase "Tư vấn chatbot" as Chat
 usecase "Thực hiện ca, ảnh\nvà báo cáo hư hại" as Field
 usecase "Gửi yêu cầu\nchấm công" as Attendance
 usecase "Quản lý dịch vụ,\nnội dung, tài khoản" as Manage
 usecase "Duyệt hợp đồng,\nphân ca và chấm công" as Operate
 usecase "Đối soát, thu tiền,\nbàn giao và quyết toán" as Settle
 usecase "Gửi OTP và\nthông báo email" as Email
}
Guest -- View
Guest -- Auth
Customer -- View
Customer -- Contract
Customer -- Sign
Customer -- Pay
Customer -- Chat
Field -- Staff
Attendance -- Staff
Manage -- Admin
Operate -- Admin
Settle -- Admin
Pay -- PayOS
Email -- Mail
Chat -- AI


View -[hidden]right-> Field
Auth -[hidden]right-> Attendance
Contract -[hidden]right-> Manage
Sign -[hidden]right-> Operate
Pay -[hidden]right-> Settle
Chat -[hidden]right-> Email
@enduml
```

### 4.2. Use case tài khoản và khôi phục mật khẩu

![Hình SĐ-02. Use case tài khoản và khôi phục mật khẩu](so-do-bao-cao/uc-tai-khoan.svg)

*Hình SĐ-02. Use case tài khoản và khôi phục mật khẩu.*

**Thuyết minh:** Không vẽ quan hệ include từ mọi chức năng đến đăng nhập: đăng nhập là tiền điều kiện phiên làm việc. Gửi email chỉ xảy ra khi tài khoản hoạt động và vượt qua giới hạn gửi lại; API trả thông báo chung để hạn chế dò tài khoản.

**Nguồn đối chiếu:** backend/src/routes/auth.routes.ts; backend/src/services/password-otp.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
left to right direction
actor "Người sử dụng" as User
actor "Máy chủ SMTP" as SMTP
rectangle "Tài khoản Green Wedding" {
 usecase "Đăng ký khách hàng" as Register
 usecase "Đăng nhập" as Login
 usecase "Yêu cầu OTP" as Request
 usecase "Đặt lại mật khẩu" as Reset
 usecase "Kiểm tra OTP còn hạn,\nchưa dùng, chưa quá số lần thử" as Verify
 usecase "Vô hiệu phiên cũ" as Revoke
 usecase "Gửi mã về email\nđã đăng ký" as Send
 usecase "Cập nhật hồ sơ\nvà ảnh đại diện" as Profile
}
User -- Register
User -- Login
User -- Request
User -- Reset
User -- Profile
Reset ..> Verify : <<include>>
Reset ..> Revoke : <<include>>
Send ..> Request : <<extend>>\n[email hợp lệ, được phép gửi]
SMTP -- Send
note bottom of Request
  OTP: 6 chữ số, hạn 10 phút;
  tối đa 5 lần thử, gửi lại sau 60 giây.
end note
@enduml
```

### 4.3. Use case lập, ký và theo dõi hợp đồng

![Hình SĐ-03. Use case lập, ký và theo dõi hợp đồng](so-do-bao-cao/uc-hop-dong.svg)

*Hình SĐ-03. Use case lập, ký và theo dõi hợp đồng.*

**Thuyết minh:** Kiểm tra lịch và nợ được thực hiện phía máy chủ trong quá trình tạo hợp đồng. Việc xem lịch hoặc hỏi chatbot không giữ chỗ. Hủy phía khách là nhánh riêng với điều kiện chưa ký và chưa có khoản thu; quyền quản trị vẫn chịu các kiểm tra trạng thái.

**Nguồn đối chiếu:** backend/src/services/contract.service.ts; backend/src/routes/contracts.routes.ts; backend/src/domain/pricing.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
left to right direction
actor "Khách hàng" as C
actor "Quản trị viên" as A
rectangle "Quản lý hợp đồng" {
 usecase "Tạo hợp đồng" as Create
 usecase "Kiểm tra công nợ\nhợp đồng trước" as Debt
 usecase "Kiểm tra tối đa\n3 tiệc trong ngày" as Capacity
 usecase "Tính lại giá và\nlưu lựa chọn tại thời điểm đặt" as Price
 usecase "Chọn combo, đổi món\ntrong danh sách hợp lệ" as Menu
 usecase "Ký hợp đồng" as Sign
 usecase "Lưu ảnh chữ ký\nvà hash nội dung" as Hash
 usecase "Tải PDF" as Pdf
 usecase "Xem hợp đồng\ncủa mình" as View
 usecase "Hủy trước ký\nvà chưa thu tiền" as Cancel
 usecase "Duyệt và cập nhật\ntrạng thái hợp đồng" as Approve
}
C -- Create
C -- Menu
C -- Sign
C -- Pdf
C -- View
C -- Cancel
A -- Approve
A -- Pdf
Create ..> Debt : <<include>>
Create ..> Capacity : <<include>>
Create ..> Price : <<include>>
Sign ..> Hash : <<include>>
note bottom of Price
  Một combo, âm thanh và ánh sáng
  đã nằm trong giá gói.
end note
@enduml
```

### 4.4. Use case thanh toán và quyết toán

![Hình SĐ-04. Use case thanh toán và quyết toán](so-do-bao-cao/uc-thanh-toan.svg)

*Hình SĐ-04. Use case thanh toán và quyết toán.*

**Thuyết minh:** QR hỗ trợ khách chuyển tiền; webhook có chữ ký hoặc dữ liệu từ API nhà cung cấp mới là nguồn đối soát. Giao dịch gửi lại không cộng tiền lần hai. Khách không tự xác nhận tiền mặt; quản trị viên ghi nhận khi đã nhận tiền thực tế.

**Nguồn đối chiếu:** backend/src/routes/payments.routes.ts; backend/src/services/payment.service.ts; backend/src/services/settlement.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
left to right direction
actor "Khách hàng" as C
actor "Quản trị viên" as A
actor "payOS" as P
rectangle "Thanh toán Green Wedding" {
 usecase "Xem công nợ\nvà lịch sử thu" as Debt
 usecase "Tạo QR / link payOS" as QR
 usecase "Đồng bộ trạng thái\ntừ API payOS" as Sync
 usecase "Tiếp nhận webhook" as Hook
 usecase "Xác thực thông báo" as Verify
 usecase "Ghi nhận khoản thu\nkhông trùng lặp" as Receive
 usecase "Xác nhận thu tiền mặt" as Cash
 usecase "Xử lý giao dịch\ncần đối chiếu" as Review
 usecase "Chốt bàn giao\nvà khoản còn lại" as Settle
 usecase "Thông báo kết quả\ncho khách" as Notice
}
C -- Debt
C -- QR
C -- Sync
P -- QR
P -- Sync
P -- Hook
A -- Cash
A -- Review
A -- Settle
Hook ..> Verify : <<include>>
Hook ..> Receive : <<include>>
Sync ..> Receive : <<include>>
Cash ..> Receive : <<include>>
Receive ..> Notice : <<include>>
note bottom of Receive
  Tiền điều kiện: thông tin giao dịch hợp lệ.
  Giao dịch lỗi được lưu để đối chiếu,
  chưa được cộng vào công nợ.
end note
@enduml
```

### 4.5. Use case điều phối, hiện trường và chấm công

![Hình SĐ-05. Use case điều phối, hiện trường và chấm công](so-do-bao-cao/uc-nhan-vien.svg)

*Hình SĐ-05. Use case điều phối, hiện trường và chấm công.*

**Thuyết minh:** Nhân viên chỉ đọc và thao tác ca của mình. Check-in cần ảnh trước thi công, check-out cần ảnh sau bàn giao. Nghiệm thu ca là thao tác quản trị, khác với việc nhân viên báo đã kết thúc ca.

**Nguồn đối chiếu:** backend/src/routes/assignments.routes.ts; backend/src/services/assignment-check.service.ts; backend/src/routes/attendance.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
left to right direction
actor "Nhân viên" as S
actor "Quản trị viên" as A
rectangle "Điều phối và hiện trường" {
 usecase "Phân công / sửa ca" as Assign
 usecase "Kiểm tra nhân viên,\nkhung giờ và xung đột" as Check
 usecase "Xem ca được giao" as View
 usecase "Tải ảnh từ thiết bị" as Upload
 usecase "Check-in / check-out" as InOut
 usecase "Kiểm tra ảnh và\ntrạng thái ca" as PhotoCheck
 usecase "Báo cáo hư hại\nkèm ảnh nếu có" as Damage
 usecase "Duyệt chi phí hư hại" as Review
 usecase "Nghiệm thu ca" as Complete
 usecase "Gửi yêu cầu chấm công" as Attend
 usecase "Duyệt / từ chối\nyêu cầu chấm công" as AttendReview
}
A -- Assign
A -- Review
A -- Complete
A -- AttendReview
S -- View
S -- Upload
S -- InOut
S -- Damage
S -- Attend
Assign ..> Check : <<include>>
InOut ..> PhotoCheck : <<include>>
note bottom of Attend
  Chấm công độc lập với check-in/out.
  Không mô tả thành hệ thống trả lương.
end note
@enduml
```

### 4.6. Use case tư vấn chatbot dựa trên dữ liệu

![Hình SĐ-06. Use case tư vấn chatbot dựa trên dữ liệu](so-do-bao-cao/uc-chatbot.svg)

*Hình SĐ-06. Use case tư vấn chatbot dựa trên dữ liệu.*

**Thuyết minh:** Các nhánh mở rộng được kích hoạt theo ý định câu hỏi và có thể kết hợp trong một câu. Dữ liệu FAQ website độc lập với kiến thức chatbot. Chatbot không có chức năng tự thu tiền, tự giữ lịch hoặc tự cam kết ưu đãi.

**Nguồn đối chiếu:** backend/src/routes/chatbot.routes.ts; backend/src/services/chatbot.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
left to right direction
actor "Người dùng\nđã đăng nhập" as U
actor "Quản trị viên" as A
actor "API AI" as AI
rectangle "Trợ lý Green Wedding" {
 usecase "Gửi câu hỏi\ntrong hội thoại của mình" as Ask
 usecase "Nhận diện nhu cầu\nvà chuẩn hóa tiếng Việt" as Understand
 usecase "Tìm gói theo ngân sách" as Package
 usecase "Tìm combo có món\nhoặc nguyên liệu khách hỏi" as Menu
 usecase "Kiểm tra lịch nhận tiệc" as Date
 usecase "Hướng dẫn hợp đồng,\nOTP và thanh toán" as Guide
 usecase "Tra cứu dữ liệu\nđúng phạm vi tài khoản" as Private
 usecase "Bổ sung diễn đạt\nbằng AI khi phù hợp" as Advice
 usecase "Quản lý kiến thức\nvà ví dụ tư vấn" as Knowledge
}
U -- Ask
A -- Knowledge
Ask ..> Understand : <<include>>
Package ..> Ask : <<extend>>\n[hỏi gói hoặc giá]
Menu ..> Ask : <<extend>>\n[hỏi thực đơn hoặc món]
Date ..> Ask : <<extend>>\n[hỏi ngày tổ chức]
Guide ..> Ask : <<extend>>\n[hỏi quy trình]
Private ..> Ask : <<extend>>\n[hỏi dữ liệu cá nhân]
Advice ..> Ask : <<extend>>\n[cần tư vấn mở]
AI -- Advice
@enduml
```

### 4.7. Use case quản trị dịch vụ và nội dung

![Hình SĐ-07. Use case quản trị dịch vụ và nội dung](so-do-bao-cao/uc-quan-tri.svg)

*Hình SĐ-07. Use case quản trị dịch vụ và nội dung.*

**Thuyết minh:** Nội dung trang khách được sửa trong Admin. Không thêm luồng nhập Excel đã loại bỏ; không thêm màn hình sức chứa tùy chỉnh vì hạn mức hiện tại cố định ba tiệc/ngày. Hạng mục vẫn được lưu nội bộ để cấu thành gói.

**Nguồn đối chiếu:** frontend/src/layouts/DashboardLayout.tsx; backend/src/routes/site-content.routes.ts; backend/src/routes/packages.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
left to right direction
actor "Quản trị viên" as A
rectangle "Quản trị Green Wedding" {
 usecase "Quản lý tài khoản,\nvai trò và trạng thái" as User
 usecase "Quản lý gói cưới\nvà hạng mục trong gói" as Package
 usecase "Quản lý combo\nvà món ăn" as Menu
 usecase "Tải ảnh từ\nmáy tính / điện thoại" as Upload
 usecase "Chỉnh nội dung\ntrang khách" as Content
 usecase "Quản lý FAQ website" as Faq
 usecase "Quản lý kiến thức\nchatbot" as Chat
 usecase "Xử lý yêu cầu hỗ trợ" as Support
 usecase "Xem tiền thu\nvà nhật ký thao tác" as Report
 usecase "Xem thông tin\ndoanh nghiệp" as Business
}
A -- User
A -- Package
A -- Menu
A -- Upload
A -- Content
A -- Faq
A -- Chat
A -- Support
A -- Report
A -- Business
note bottom of Business
  Ẩn trạng thái tích hợp kỹ thuật.
  Không có màn hình sửa secret.
end note
@enduml
```

### 4.8. Tuần tự đăng nhập và phân quyền

![Hình SĐ-08. Tuần tự đăng nhập và phân quyền](so-do-bao-cao/tt-dang-nhap.svg)

*Hình SĐ-08. Tuần tự đăng nhập và phân quyền.*

**Thuyết minh:** Sơ đồ tách người dùng, giao diện, bộ điều khiển và dữ liệu như mẫu. Mật khẩu được so sánh với hash; dữ liệu trả về không bao gồm passwordHash. Mỗi API nghiệp vụ tiếp tục kiểm tra quyền, không chỉ dựa vào menu giao diện.

**Nguồn đối chiếu:** backend/src/routes/auth.routes.ts; backend/src/middlewares/auth.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Người sử dụng" as U
boundary "Giao diện đăng nhập" as F
control "Auth API" as A
database "MySQL" as D
U -> F : Nhập email và mật khẩu
F -> A : POST /api/auth/login
activate A
A -> A : Kiểm tra định dạng dữ liệu
A -> D : Tìm tài khoản và vai trò theo email
D --> A : Tài khoản hoặc không tìm thấy
A -> A : So khớp bcrypt và trạng thái tài khoản
alt Sai thông tin
 A --> F : 401, thông báo đăng nhập không hợp lệ
 F --> U : Hiển thị lỗi
else Tài khoản không hoạt động
 A --> F : 403, tài khoản bị khóa / ngừng hoạt động
else Hợp lệ
 A -> D : Lưu hash refresh token, cập nhật lastLoginAt, audit
 A --> F : User an toàn, access token và refresh token
 F -> F : Cập nhật phiên và chọn giao diện theo vai trò
 F --> U : Mở trang khách / nhân viên / quản trị
end
deactivate A
@enduml
```

### 4.9. Tuần tự đăng ký tài khoản khách hàng

![Hình SĐ-09. Tuần tự đăng ký tài khoản khách hàng](so-do-bao-cao/tt-dang-ky.svg)

*Hình SĐ-09. Tuần tự đăng ký tài khoản khách hàng.*

**Thuyết minh:** Đăng ký công khai luôn cấp vai trò khách hàng; người dùng không được tự chọn quyền quản trị. Đây không phải luồng xác thực email khi đăng ký: mã OTP hiện được triển khai cho khôi phục mật khẩu.

**Nguồn đối chiếu:** backend/src/routes/auth.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Khách truy cập" as U
boundary "Giao diện đăng ký" as F
control "Auth API" as A
database "MySQL" as D
U -> F : Nhập họ tên, email, điện thoại, mật khẩu
F -> A : POST /api/auth/register
activate A
A -> A : Kiểm tra độ dài, định dạng email / điện thoại
A -> D : Tìm email đã sử dụng và vai trò CUSTOMER
alt Email trùng
 A --> F : 409, email đã được sử dụng
else Thiếu vai trò khởi tạo
 A --> F : 503, hệ thống chưa sẵn sàng
else Dữ liệu hợp lệ
 A -> A : Hash mật khẩu với bcrypt
 A -> D : Tạo User với vai trò CUSTOMER
 A -> D : Lưu hash refresh token
 A --> F : 201, tài khoản và phiên đăng nhập
 F --> U : Chuyển tới khu vực khách hàng
end
deactivate A
@enduml
```

### 4.10. Tuần tự gửi OTP và đặt lại mật khẩu

![Hình SĐ-10. Tuần tự gửi OTP và đặt lại mật khẩu](so-do-bao-cao/tt-otp.svg)

*Hình SĐ-10. Tuần tự gửi OTP và đặt lại mật khẩu.*

**Thuyết minh:** OTP không được lưu dạng rõ trong cơ sở dữ liệu. Email gửi thất bại làm mã tương ứng mất hiệu lực. Việc đổi mật khẩu và thu hồi phiên cũ cùng thuộc giao dịch dữ liệu.

**Nguồn đối chiếu:** backend/src/services/password-otp.service.ts; backend/src/routes/auth.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Người sử dụng" as U
boundary "Giao diện quên mật khẩu" as F
control "Auth / OTP service" as A
database "MySQL" as D
participant "SMTP" as M
U -> F : Nhập email đã đăng ký
F -> A : POST /api/auth/forgot-password
activate A
A -> D : Tìm tài khoản hoạt động
opt Có tài khoản, đủ khoảng cách gửi lại 60 giây
 A -> A : Sinh OTP 6 số và HMAC theo challengeId
 A -> D : Khóa người dùng, hủy mã cũ, lưu hash và hạn 10 phút
 A -> M : Gửi OTP tới email tài khoản
 alt Gửi lỗi
  A -> D : Vô hiệu mã vừa tạo
 else SMTP chấp nhận
  M --> U : Email mã OTP
 end
end
A --> F : Thông báo chung, không tiết lộ tài khoản tồn tại
deactivate A
U -> F : Nhập email, OTP, mật khẩu mới
F -> A : POST /api/auth/reset-password
activate A
A -> D : Khóa tài khoản, đọc mã chưa dùng gần nhất
alt Sai mã, quá hạn hoặc quá 5 lần thử
 A -> D : Tăng số lần sai khi áp dụng
 A --> F : 422, yêu cầu kiểm tra / xin mã mới
else OTP đúng và còn hạn
 A -> D : Transaction: thay hash mật khẩu, vô hiệu OTP
 A -> D : Tăng tokenVersion, thu hồi refresh token, audit
 A --> F : Đặt lại thành công
 F --> U : Yêu cầu đăng nhập bằng mật khẩu mới
end
deactivate A
@enduml
```

### 4.11. Tuần tự tạo hợp đồng và kiểm soát đặt đồng thời

![Hình SĐ-11. Tuần tự tạo hợp đồng và kiểm soát đặt đồng thời](so-do-bao-cao/tt-tao-hop-dong.svg)

*Hình SĐ-11. Tuần tự tạo hợp đồng và kiểm soát đặt đồng thời.*

**Thuyết minh:** Kiểm tra trên giao diện chỉ hỗ trợ nhập liệu. Transaction phía máy chủ là nơi quyết định nhận tiệc; vì vậy hai yêu cầu đồng thời không được cùng vượt qua kiểm tra nợ hoặc suất cuối. Hợp đồng trước thanh toán đủ cho phép đặt ngay.

**Nguồn đối chiếu:** backend/src/services/contract.service.ts; backend/src/domain/booking-policy.ts; backend/src/domain/pricing.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Khách hàng" as C
boundary "Form đặt tiệc" as F
control "Contracts API / service" as A
database "MySQL" as D
C -> F : Chọn gói, combo, số bàn, ngày, địa điểm
F -> A : POST /api/contracts
activate A
A -> A : Xác thực người dùng, dữ liệu và thời gian
A -> D : Đọc gói, combo, món và hạng mục đang hoạt động
A -> A : Kiểm tra thay món; tính lại giá phía máy chủ
alt Dữ liệu sai, gói / combo không hợp lệ
 A --> F : 4xx và lý do
else Hợp lệ
 group Transaction Serializable, có thử lại khi xung đột
  A -> D : Khóa dòng khách hàng FOR UPDATE
  A -> D : Tìm hợp đồng trước còn nợ
  A -> D : Upsert ngày nhận tiệc, hạn mức 3
  A -> D : Đếm hợp đồng giữ suất trong ngày
  alt Còn nợ hoặc đã đủ 3 tiệc
   A -> D : Hủy transaction
   A --> F : 409, nêu lý do / yêu cầu chọn ngày khác
  else Đủ điều kiện
   A -> D : Lưu hợp đồng, snapshot hạng mục và món
   A -> D : Tạo yêu cầu cọc và thông báo / nhật ký
   A -> D : Commit
   A --> F : 201, hợp đồng chờ ký và đặt cọc
   F --> C : Mở trang hợp đồng
  end
 end
end
deactivate A
@enduml
```

### 4.12. Tuần tự ký hợp đồng và xếp email thông báo

![Hình SĐ-12. Tuần tự ký hợp đồng và xếp email thông báo](so-do-bao-cao/tt-ky-hop-dong.svg)

*Hình SĐ-12. Tuần tự ký hợp đồng và xếp email thông báo.*

**Thuyết minh:** Ký ảnh và lưu hash hỗ trợ đối chiếu nội dung đã chấp thuận; không gọi đây là chữ ký số dùng chứng thư. Email được lưu vào outbox trong transaction ký, nên giao dịch ký không phụ thuộc việc SMTP phản hồi ngay.

**Nguồn đối chiếu:** backend/src/routes/contracts.routes.ts; backend/src/services/email.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Khách hàng" as C
boundary "Màn hình ký" as F
control "Contracts API" as A
database "MySQL" as D
collections "Volume uploads" as V
participant "Email worker" as W
participant "SMTP" as M
C -> F : Xem nội dung, vẽ chữ ký, chấp thuận
F -> A : POST /api/contracts/{id}/signature (multipart)
activate A
A -> D : Kiểm tra chính chủ, trạng thái và chữ ký hiện có
alt Không đủ điều kiện
 A --> F : 4xx, không chấp nhận ký
else Có thể ký
 A -> V : Lưu ảnh chữ ký hợp lệ
 A -> A : Tạo snapshot nội dung và hash
 group Transaction
  A -> D : Lưu ContractSignature và thời điểm ký
  A -> D : Upsert email outbox theo mã hợp đồng
 end
 A --> F : Hợp đồng đã ký
 F --> C : Hiển thị chữ ký và bước thanh toán
end
deactivate A
W -> D : Nhận job đến hạn
W -> M : Gửi email hợp đồng đã ký
M --> C : Thư xác nhận
W -> D : Cập nhật gửi thành công / lịch thử lại
@enduml
```

### 4.13. Tuần tự tải hợp đồng PDF

![Hình SĐ-13. Tuần tự tải hợp đồng PDF](so-do-bao-cao/tt-pdf.svg)

*Hình SĐ-13. Tuần tự tải hợp đồng PDF.*

**Thuyết minh:** PDF lấy dữ liệu tại thời điểm yêu cầu nhưng phần hạng mục và món sử dụng snapshot hợp đồng. Giá gói trong danh mục đổi về sau không được tự thay nội dung đã ký.

**Nguồn đối chiếu:** backend/src/routes/contracts.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Khách hàng / quản trị viên" as U
boundary "Trang hợp đồng" as F
control "Contracts PDF API" as A
database "MySQL" as D
collections "Ảnh chữ ký / font" as V
U -> F : Chọn Tải PDF
F -> A : Yêu cầu PDF kèm phiên đăng nhập
activate A
A -> D : Đọc hợp đồng, snapshot, chữ ký, quyết toán
alt Không phải chính chủ và không có quyền quản trị
 A --> F : 403 / 404 theo kiểm tra truy cập
else Được phép
 A -> V : Đọc font tiếng Việt và ảnh chữ ký nếu có
 A -> A : Dựng PDF theo dữ liệu hợp đồng
 opt Đã bàn giao
  A -> A : Thêm thông tin quyết toán và khoản còn lại
 end
 A --> F : File application/pdf
 F --> U : Tải hoặc mở để in
end
deactivate A
@enduml
```

### 4.14. Tuần tự QR, webhook payOS và đối soát

![Hình SĐ-14. Tuần tự QR, webhook payOS và đối soát](so-do-bao-cao/tt-payos.svg)

*Hình SĐ-14. Tuần tự QR, webhook payOS và đối soát.*

**Thuyết minh:** Chuyển hướng trình duyệt về website không chứng minh đã nhận tiền. Các kết quả SUCCESS, PARTIAL và OVERPAID phụ thuộc tổng thực thu so với số phải thu; giao dịch không nhận diện được được giữ để quản trị viên đối chiếu.

**Nguồn đối chiếu:** backend/src/routes/payments.routes.ts; backend/src/services/payment.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Khách hàng" as C
boundary "Trang thanh toán" as F
control "Payments API" as A
participant "payOS" as P
database "MySQL" as D
C -> F : Mở khoản cọc / khoản quyết toán
F -> A : Yêu cầu QR / link cho khoản thu hợp lệ
A -> D : Kiểm tra chính chủ, chữ ký, số còn thiếu
A -> P : Tạo hoặc lấy payment link
P --> A : Mã QR, số tiền và checkoutUrl
A --> F : Dữ liệu để hiển thị
F --> C : QR và thông tin chuyển khoản
C -> P : Thực hiện thanh toán qua ngân hàng
P -> A : POST /api/payments/payos/webhook
activate A
A -> A : Xác thực chữ ký và nội dung
alt Thông báo không hợp lệ
 A --> P : Từ chối theo kiểm tra
else Đã xác thực
 A -> D : Tìm providerReference
 alt Chứng từ đã có
  A --> P : Xác nhận, không cộng tiền lần hai
 else Giao dịch mới
  group Transaction đối soát
   A -> D : Ghi BankTransaction
   A -> D : Cập nhật khoản thu, tổng đã thu và còn thiếu
   A -> D : Cập nhật đủ cọc khi đã ký; notification, audit, email outbox
  end
  A --> P : Xác nhận tiếp nhận
 end
end
deactivate A
opt Khách chọn kiểm tra trạng thái
 F -> A : Yêu cầu đồng bộ khoản thu
 A -> P : Lấy dữ liệu trực tiếp từ API payOS
 P --> A : Trạng thái và các giao dịch
 A -> D : Đối soát qua cùng service chống trùng
 A --> F : Số tiền và trạng thái mới
end
@enduml
```

### 4.15. Tuần tự xác nhận tiền mặt

![Hình SĐ-15. Tuần tự xác nhận tiền mặt](so-do-bao-cao/tt-tien-mat.svg)

*Hình SĐ-15. Tuần tự xác nhận tiền mặt.*

**Thuyết minh:** Dùng cùng service ghi tiền giúp kênh tiền mặt và kênh chuyển khoản có quy tắc công nợ nhất quán. Chứng từ phải gắn người thao tác và tham chiếu để truy vết, không cho khách tự đánh dấu đã trả.

**Nguồn đối chiếu:** backend/src/routes/payments.routes.ts; backend/src/services/payment.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Khách hàng" as C
actor "Quản trị viên" as U
boundary "Màn hình khoản thu" as F
control "Payments API / service" as A
database "MySQL" as D
C -> U : Giao tiền mặt thực tế
U -> F : Chọn khoản thu, nhập số tiền và thông tin phiếu thu
F -> A : Yêu cầu ghi nhận tiền mặt
activate A
A -> A : Kiểm tra quyền ADMIN và số tiền hợp lệ
A -> D : Kiểm tra khoản thu, hợp đồng và tham chiếu chứng từ
alt Chứng từ trùng
 A --> F : Kết quả cũ, không cộng tiền lần hai
else Có điều kiện không hợp lệ
 A --> F : Từ chối / yêu cầu đối chiếu
else Hợp lệ
 group Transaction
  A -> D : BankTransaction với provider cash
  A -> D : Cập nhật receivedAmount, paidAmount, remainingAmount
  A -> D : Audit người xác nhận, notification, email outbox
 end
 A --> F : Kết quả ghi nhận
 F --> U : Số đã thu và còn thiếu
end
deactivate A
note over C,D
  Chỉ xác nhận sau khi nhận tiền thực tế.
  Không tạo giao dịch ngân hàng từ phiếu thu tiền mặt.
end note
@enduml
```

### 4.16. Tuần tự phân công và kiểm tra xung đột ca

![Hình SĐ-16. Tuần tự phân công và kiểm tra xung đột ca](so-do-bao-cao/tt-phan-ca.svg)

*Hình SĐ-16. Tuần tự phân công và kiểm tra xung đột ca.*

**Thuyết minh:** Một nhân viên không được phân hai ca xung đột theo khung giờ và khoảng đệm cấu hình. Việc phân ca không được suy diễn thành tự động điều xe hoặc tự động tính lương.

**Nguồn đối chiếu:** backend/src/services/assignment.service.ts; backend/src/routes/assignments.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Quản trị viên" as U
boundary "Màn hình điều phối" as F
control "Assignment service" as A
database "MySQL" as D
U -> F : Chọn hợp đồng, nhân viên, công việc, giờ bắt đầu / kết thúc
F -> A : POST /api/assignments
activate A
A -> A : Kiểm tra quyền và đầu vào
A -> D : Đọc hợp đồng, nhân viên, công việc
A -> D : Tìm ca còn hiệu lực và khoảng đệm
A -> A : Kiểm tra khung giờ, vai trò, trạng thái và lịch chồng
alt Không hợp lệ hoặc trùng lịch
 A --> F : 4xx, lý do không thể phân công
 F --> U : Hiển thị để chọn lại người / giờ
else Hợp lệ
 A -> D : Lưu ca, thông báo và nhật ký theo service
 A --> F : 201, ca đã tạo
 F --> U : Lịch phân công mới
end
deactivate A
@enduml
```

### 4.17. Tuần tự ảnh hiện trường, check-in và check-out

![Hình SĐ-17. Tuần tự ảnh hiện trường, check-in và check-out](so-do-bao-cao/tt-hien-truong.svg)

*Hình SĐ-17. Tuần tự ảnh hiện trường, check-in và check-out.*

**Thuyết minh:** Ảnh được tải từ máy tính hoặc điện thoại và lưu vào volume. Những điều kiện của check-out vẫn có thể khiến yêu cầu bị từ chối; sơ đồ minh họa nhánh thành công sau khi đủ ảnh và đúng trạng thái.

**Nguồn đối chiếu:** backend/src/routes/photos.routes.ts; backend/src/services/assignment-check.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Nhân viên" as S
boundary "Giao diện ca làm" as F
control "Photos / Assignments API" as A
database "MySQL" as D
collections "Volume uploads" as V
S -> F : Chọn ảnh trước thi công từ thiết bị
F -> A : Tải ảnh BEFORE_SETUP gắn ca
A -> A : Kiểm tra quyền, định dạng và kích thước
A -> V : Lưu ảnh
A -> D : Lưu AssignmentPhoto
S -> F : Chọn check-in
F -> A : POST /api/assignments/{id}/check-in
A -> D : Kiểm tra chính chủ, ngày, trạng thái, ảnh trước
alt Thiếu ảnh hoặc sai điều kiện
 A --> F : 4xx và hướng dẫn
else Hợp lệ
 A -> D : Đổi SCHEDULED -> CHECKED_IN, actualCheckin, audit
 A --> F : Check-in thành công
end
S -> F : Tải ảnh sau bàn giao AFTER_SETUP
F -> A : Upload ảnh hợp lệ
A -> V : Lưu ảnh
A -> D : Lưu bản ghi
S -> F : Chọn check-out
F -> A : POST /api/assignments/{id}/check-out
A -> D : Kiểm tra CHECKED_IN và ảnh sau bàn giao
A -> D : Đổi CHECKED_IN -> CHECKED_OUT, actualCheckout, audit
A --> F : Đã check-out, chờ nghiệm thu
note over S,D
  Check-out không tự duyệt chấm công
  và không tự hoàn thành hợp đồng.
end note
@enduml
```

### 4.18. Tuần tự bàn giao, hư hại và tạo khoản còn lại

![Hình SĐ-18. Tuần tự bàn giao, hư hại và tạo khoản còn lại](so-do-bao-cao/tt-quyet-toan.svg)

*Hình SĐ-18. Tuần tự bàn giao, hư hại và tạo khoản còn lại.*

**Thuyết minh:** Phần hư hại được duyệt mới được cộng vào số phải thu khi chốt bàn giao. Việc gọi lại endpoint trả biên bản cũ. Khoản thu quyết toán tách khỏi giá trị hợp đồng gốc, giúp đối chiếu trước và sau tiệc.

**Nguồn đối chiếu:** backend/src/services/settlement.service.ts; backend/src/routes/contracts.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Quản trị viên" as U
boundary "Chi tiết hợp đồng" as F
control "Settlement service" as A
database "MySQL" as D
U -> F : Duyệt / từ chối báo cáo hư hại, nghiệm thu ca
U -> F : Chọn chốt bàn giao và nhập ghi chú
F -> A : POST /api/contracts/{id}/settlement
activate A
group Transaction Serializable
 A -> D : Đọc chữ ký, ca và toàn bộ báo cáo hư hại
 alt Đã chốt trước đó
  D --> A : Biên bản cũ
  A --> F : Trả kết quả cũ, không tạo khoản thu mới
 else Chưa chốt
  A -> A : Kiểm tra IN_PROGRESS, có chữ ký, đã đến thời gian tiệc
  A -> A : Có ca COMPLETED, mọi ca COMPLETED / CANCELLED
  A -> A : Không báo cáo PENDING / REVIEWING; chi phí nguyên đồng
  alt Thiếu điều kiện
   A --> F : 409 / 422 và lý do
  else Hợp lệ
   A -> A : Tổng thu = giá đã ký + hư hại được duyệt
   A -> A : Còn nợ = max(0, tổng thu - thực thu)
   A -> D : Đóng yêu cầu REMAINING cũ chưa kết thúc
   opt Còn nợ lớn hơn 0
    A -> D : Tạo khoản REMAINING với purpose FINAL_SETTLEMENT
   end
   A -> D : Lưu damageAmount, remainingAmount, handedOverAt, snapshot
   A -> D : Audit và thông báo cho khách
   A --> F : Biên bản và công nợ mới
  end
 end
end
deactivate A
note over F,D
  totalAmount đã ký được giữ nguyên.
  Chỉ hoàn thành hợp đồng sau bàn giao và hết nợ.
end note
@enduml
```

### 4.19. Tuần tự chatbot hiểu nhu cầu và truy xuất dữ liệu

![Hình SĐ-19. Tuần tự chatbot hiểu nhu cầu và truy xuất dữ liệu](so-do-bao-cao/tt-chatbot.svg)

*Hình SĐ-19. Tuần tự chatbot hiểu nhu cầu và truy xuất dữ liệu.*

**Thuyết minh:** “Gói 50k” được hiểu là ngân sách tối đa 50.000 đồng khi không có từ chỉ cận dưới. “50k trở lên” có ý nghĩa khác. Hỏi món phải tìm dữ liệu combo/món; kết quả không thay thế xác nhận thành phần dị ứng. Sơ đồ không khẳng định đã fine-tune mô hình.

**Nguồn đối chiếu:** backend/src/routes/chatbot.routes.ts; backend/src/services/chatbot.service.ts; backend/src/domain/chatbot-language.ts; backend/src/domain/chatbot-menu-search.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
actor "Người dùng đăng nhập" as U
boundary "Cửa sổ chatbot" as F
control "Chatbot route / service" as A
database "MySQL" as D
participant "API AI ngoài VPS" as AI
U -> F : Hỏi gói 50k / menu có gà, tôm / ngày tổ chức
F -> A : Gửi message và requestId trong hội thoại
activate A
A -> D : Kiểm tra hội thoại thuộc người dùng và requestId
alt Có câu trả lời cho requestId
 D --> A : Câu trả lời đã lưu
 A --> F : Trả lại, không sinh câu trả lời lần hai
else Câu hỏi mới
 A -> D : Lưu câu hỏi USER
 A -> A : Đọc ngữ cảnh, nhận ý định và chuẩn hóa tiền / ngày / món
 alt Hỏi gói, món, lịch hoặc dữ liệu có quy tắc
  A -> D : Truy vấn dữ liệu đang hoạt động, đúng quyền
  A -> A : Lọc ngân sách, tìm món, kiểm tra lịch, tính giá
 else Câu hỏi mở phù hợp
  A -> D : Lấy kiến thức / ví dụ liên quan
  A -> AI : Câu hỏi, ngữ cảnh đã chọn và giới hạn trả lời
  alt API lỗi hoặc không có kết quả
   A -> A : Dùng câu trả lời dự phòng dựa trên dữ liệu
  else Có kết quả
   AI --> A : Nội dung tư vấn
  end
 end
 A -> D : Lưu câu trả lời ASSISTANT và media
 A --> F : Nội dung, ảnh / thẻ phù hợp và chế độ trả lời
 F --> U : Hiển thị tư vấn và hỏi bổ sung khi thiếu dữ kiện
end
deactivate A
@enduml
```

### 4.20. Tuần tự email outbox và thử gửi lại

![Hình SĐ-20. Tuần tự email outbox và thử gửi lại](so-do-bao-cao/tt-email.svg)

*Hình SĐ-20. Tuần tự email outbox và thử gửi lại.*

**Thuyết minh:** Dữ liệu hàng đợi nằm trong MySQL nên việc tiến trình ứng dụng khởi động lại không xóa job. Điều này không bảo đảm email luôn vào hộp thư chính. Cần phân biệt email được SMTP chấp nhận, người nhận xác nhận đã nhận và sự kiện ký/thu thật đã chạy xuyên suốt.

**Nguồn đối chiếu:** backend/src/services/email.service.ts; backend/src/server.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
autonumber
control "Nghiệp vụ ký / thu tiền" as A
database "MySQL EmailNotification" as D
control "Email worker" as W
participant "SMTP" as M
actor "Khách hàng" as C
group Cùng transaction nghiệp vụ
 A -> D : Upsert eventKey duy nhất, nội dung thư, thời điểm gửi
end
loop Khi worker chạy, chu kỳ 30 giây
 W -> D : Lấy tối đa 5 job đến hạn, chưa gửi, còn lượt thử
 W -> D : Nhận quyền xử lý có thời hạn 120 giây
 W -> M : Gửi email
 alt SMTP chấp nhận
  M --> C : Chuyển thư tới hộp thư người nhận
  W -> D : Đánh dấu đã gửi, giải phóng quyền xử lý
 else Lỗi gửi
  W -> D : Tăng số lần thử, đặt lịch lùi, giới hạn 5 lần
 end
end
note over W,M
  SMTP chấp nhận và người dùng nhận thư
  là hai mức bằng chứng khác nhau.
end note
@enduml
```

### 4.21. Hoạt động đặt tiệc theo làn khách hàng và hệ thống

![Hình SĐ-21. Hoạt động đặt tiệc theo làn khách hàng và hệ thống](so-do-bao-cao/hd-dat-tiec.svg)

*Hình SĐ-21. Hoạt động đặt tiệc theo làn khách hàng và hệ thống.*

**Thuyết minh:** Nhánh từ chối không tạo hợp đồng. Biểu đồ mô tả rõ trách nhiệm nhập lựa chọn ở phía khách và trách nhiệm kiểm tra giá, nợ, lịch ở phía máy chủ.

**Nguồn đối chiếu:** backend/src/services/contract.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
!pragma useVerticalIf on
|Khách hàng|
start
:Chọn gói, combo, số bàn;\nnhập lịch và địa điểm;
|Hệ thống|
:Kiểm tra đăng nhập, đầu vào,\ngói / combo / món và thời gian;
if (Dữ liệu hợp lệ?) then (Có)
 :Tính lại giá gói theo số bàn;\nkhông cộng thêm combo, âm thanh, ánh sáng;
 :Mở transaction;\nkhóa tài khoản khách;
 if (Còn nợ hợp đồng trước?) then (Có)
  :Từ chối, yêu cầu thanh toán đủ;
  stop
 else (Không)
  :Kiểm tra số hợp đồng giữ suất trong ngày;
  if (Đã đủ 3 tiệc?) then (Có)
   :Báo ngày đã full show;
   stop
  else (Chưa)
   :Lưu hợp đồng, snapshot và khoản cọc;\ncommit transaction;
  endif
 endif
else (Không)
 :Trả lỗi kèm lý do;
 stop
endif
|Khách hàng|
:Xem hợp đồng, thực hiện ký và đặt cọc;
stop
@enduml
```

### 4.22. Hoạt động ghi nhận đủ, thiếu, dư và giao dịch trùng

![Hình SĐ-22. Hoạt động ghi nhận đủ, thiếu, dư và giao dịch trùng](so-do-bao-cao/hd-thanh-toan.svg)

*Hình SĐ-22. Hoạt động ghi nhận đủ, thiếu, dư và giao dịch trùng.*

**Thuyết minh:** Thanh toán một phần vẫn được ghi nhận. Tiền dư được đánh dấu để đối soát chứ không tự hoàn về ngân hàng. Một thông báo nhận lại không tạo khoản thu lần hai.

**Nguồn đối chiếu:** backend/src/services/payment.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
!pragma useVerticalIf on
|Nguồn giao dịch|
start
:Webhook đã xác thực / API payOS\nhoặc phiếu thu tiền mặt của Admin;
|Hệ thống|
:Chuẩn hóa tham chiếu, số tiền\nvà khoản thu liên quan;
if (Tham chiếu đã tồn tại?) then (Có)
 :Trả kết quả đã lưu; không cộng lại tiền;
 stop
else (Chưa)
 if (Dữ liệu và khoản thu hợp lệ?) then (Không)
  :Lưu giao dịch cần đối chiếu;\nchưa cộng công nợ;
  |Quản trị viên|
  :Kiểm tra chứng từ trước khi xử lý;
  stop
 else (Có)
  |Hệ thống|
  :Cộng thực thu vào khoản thanh toán;
  if (Thực thu < phải thu?) then (Có)
   :Trạng thái PARTIAL;
  else (Không)
   if (Thực thu = phải thu?) then (Có)
    :Trạng thái SUCCESS;
   else (Dư)
    :Trạng thái OVERPAID;\nđánh dấu phần dư cần đối soát;
   endif
  endif
  :Tính lại tổng đã thu và số còn thiếu;\nkiểm tra chuyển DEPOSITED nếu đủ điều kiện;
  :Lưu thông báo, audit, email outbox;\ncommit;
 endif
endif
|Khách hàng|
:Xem số tiền đã ghi nhận và còn thiếu;
stop
@enduml
```

### 4.23. Hoạt động nghiệm thu và quyết toán cuối

![Hình SĐ-23. Hoạt động nghiệm thu và quyết toán cuối](so-do-bao-cao/hd-quyet-toan.svg)

*Hình SĐ-23. Hoạt động nghiệm thu và quyết toán cuối.*

**Thuyết minh:** Quyết toán không ghi đè giá trị hợp đồng đã ký. Các trạng thái đã ký, đủ cọc, đang thực hiện và đã bàn giao biểu thị những điều kiện khác nhau; không gộp thành một bước “đã thanh toán”.

**Nguồn đối chiếu:** backend/src/services/settlement.service.ts; backend/src/routes/contracts.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
!pragma useVerticalIf on
|Quản trị viên|
start
:Nghiệm thu ca;\nduyệt hoặc từ chối báo cáo hư hại;
:Yêu cầu chốt bàn giao;
|Hệ thống|
if (Đã chốt trước đó?) then (Có)
 :Trả biên bản cũ;
 stop
else (Chưa)
 if (Đã ký, IN_PROGRESS,\nđã đến thời gian tiệc?) then (Có)
  if (Có ca hoàn tất,\nkhông ca chưa nghiệm thu?) then (Có)
   if (Hư hại đã xử lý hết,\nchi phí duyệt hợp lệ?) then (Có)
    :Tổng quyết toán = giá đã ký +\ntổng hư hại được duyệt;
    :Còn phải trả = max(0, tổng quyết toán - đã thu);
    :Lưu snapshot và handedOverAt;\nđóng khoản còn lại cũ;
    if (Còn tiền phải trả?) then (Có)
     :Tạo yêu cầu FINAL_SETTLEMENT;
     |Khách hàng|
     :Thanh toán khoản còn lại;
     |Hệ thống|
     :Ghi nhận giao dịch hợp lệ;
    endif
   else (Không)
    :Từ chối chốt, nêu lỗi hư hại;
    stop
   endif
  else (Không)
   :Từ chối chốt, yêu cầu hoàn tất ca;
   stop
  endif
 else (Không)
  :Từ chối chốt, nêu điều kiện hợp đồng;
  stop
 endif
endif
|Quản trị viên|
:Yêu cầu hoàn thành hợp đồng;
|Hệ thống|
if (Đã bàn giao và hết nợ?) then (Có)
 :Chuyển COMPLETED;
else (Không)
 :Giữ trạng thái, thông báo còn nghĩa vụ;
endif
stop
@enduml
```

### 4.24. Hoạt động kiểm tra OTP và đổi mật khẩu

![Hình SĐ-24. Hoạt động kiểm tra OTP và đổi mật khẩu](so-do-bao-cao/hd-otp.svg)

*Hình SĐ-24. Hoạt động kiểm tra OTP và đổi mật khẩu.*

**Thuyết minh:** Kết quả phản hồi công khai không tiết lộ tài khoản có tồn tại hay không. Không đưa mã OTP thật vào báo cáo hoặc ảnh minh chứng.

**Nguồn đối chiếu:** backend/src/services/password-otp.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
!pragma useVerticalIf on
|Người sử dụng|
start
:Yêu cầu OTP bằng email tài khoản;
|Hệ thống|
:Trả thông báo chung;\nchỉ gửi mã nếu tài khoản / tần suất hợp lệ;
|Người sử dụng|
:Nhập OTP và mật khẩu mới;
|Hệ thống|
:Khóa tài khoản, tìm mã chưa dùng gần nhất;
if (Có mã, còn hạn,\nchưa quá 5 lần thử?) then (Có)
 if (Hash OTP khớp?) then (Có)
  :Lưu hash mật khẩu mới;\nvô hiệu mã, tăng tokenVersion;
  :Thu hồi refresh token, ghi audit;\ncommit;
  |Người sử dụng|
  :Đăng nhập bằng mật khẩu mới;
 else (Không)
  |Hệ thống|
  :Tăng lượt sai;\nvô hiệu mã khi chạm giới hạn;
  :Thông báo mã không hợp lệ;
 endif
else (Không)
 :Thông báo hết hạn / không hợp lệ;\nyêu cầu mã mới;
endif
stop
@enduml
```

### 4.25. Hoạt động phân luồng câu hỏi chatbot

![Hình SĐ-25. Hoạt động phân luồng câu hỏi chatbot](so-do-bao-cao/hd-chatbot.svg)

*Hình SĐ-25. Hoạt động phân luồng câu hỏi chatbot.*

**Thuyết minh:** Biểu đồ là phân rã khái niệm, không khẳng định các ý định loại trừ nhau: một câu có thể vừa hỏi giá vừa hỏi ngày. Cần ưu tiên trả lời điều khách vừa hỏi, không lặp toàn bộ danh sách gói ở mọi lượt.

**Nguồn đối chiếu:** backend/src/services/chatbot.service.ts; backend/src/routes/chatbot.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
!pragma useVerticalIf on
|Người dùng|
start
:Gửi câu hỏi tiếng Việt;
|Chatbot|
:Kiểm tra hội thoại chính chủ và requestId;
if (Đã có câu trả lời cho lần gửi?) then (Có)
 :Trả câu trả lời đã lưu;
 stop
else (Chưa)
 :Chuẩn hóa cách viết tiền, ngày, số bàn, tên món;\nđọc ngữ cảnh và ý định hiện tại;
 if (Hỏi món / combo?) then (Có)
  |Cơ sở dữ liệu|
  :Tìm món và combo đang hoạt động;
  |Chatbot|
  :Trả đúng món / combo tìm được;\nnói rõ khi không có dữ liệu;
 elseif (Hỏi lịch tổ chức?) then (Có)
  |Cơ sở dữ liệu|
  :Đếm suất nhận tiệc theo ngày;
  |Chatbot|
  :Trả tình trạng lịch, không tự giữ chỗ;
 elseif (Hỏi gói / ngân sách?) then (Có)
  :Phân biệt tối đa và tối thiểu;\nlọc gói, tính giá theo dữ liệu;
 elseif (Hỏi nghiệp vụ / dữ liệu tài khoản?) then (Có)
  :Dùng quy tắc đã có và dữ liệu đúng quyền;
 else (Tư vấn mở)
  :Chọn kiến thức và ví dụ liên quan;\ngọi API AI khi phù hợp;
  if (API lỗi / thiếu thông tin?) then (Có)
   :Trả dự phòng hoặc hỏi làm rõ;
  else (Không)
   :Dùng nội dung tư vấn từ API;
  endif
 endif
 :Lưu phản hồi và media;
endif
|Người dùng|
:Xem tư vấn và trả lời câu hỏi bổ sung nếu có;
stop
@enduml
```

### 4.26. Hoạt động thực hiện ca và báo cáo hư hại

![Hình SĐ-26. Hoạt động thực hiện ca và báo cáo hư hại](so-do-bao-cao/hd-hien-truong.svg)

*Hình SĐ-26. Hoạt động thực hiện ca và báo cáo hư hại.*

**Thuyết minh:** Khâu nghiệm thu của quản trị viên không bị thay thế bởi thao tác check-out. Hư hại mới ghi nhận chưa làm tăng công nợ ngay; phải được duyệt và đưa vào bàn giao.

**Nguồn đối chiếu:** backend/src/services/assignment-check.service.ts; backend/src/routes/damages.routes.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
!pragma useVerticalIf on
|Nhân viên|
start
:Mở ca được giao;\ntải ảnh trước thi công;
:Yêu cầu check-in;
|Hệ thống|
if (Chính chủ, đúng ngày,\nSCHEDULED, có ảnh trước?) then (Có)
 :Ghi CHECKED_IN và thời điểm thực tế;
else (Không)
 :Thông báo điều kiện chưa đạt;
 stop
endif
|Nhân viên|
:Thực hiện công việc;
if (Phát hiện hư hại?) then (Có)
 :Tạo báo cáo, mô tả và ảnh nếu có;
endif
:Tải ảnh sau bàn giao;\nyêu cầu check-out;
|Hệ thống|
if (CHECKED_IN và có ảnh sau?) then (Có)
 :Ghi CHECKED_OUT và thời điểm thực tế;
else (Không)
 :Từ chối check-out, nêu lý do;
 stop
endif
|Quản trị viên|
:Đối chiếu ảnh, công việc và báo cáo;
:Nghiệm thu hoặc yêu cầu xử lý;
stop
@enduml
```

### 4.27. Hoạt động gửi và duyệt chấm công độc lập

![Hình SĐ-27. Hoạt động gửi và duyệt chấm công độc lập](so-do-bao-cao/hd-cham-cong.svg)

*Hình SĐ-27. Hoạt động gửi và duyệt chấm công độc lập.*

**Thuyết minh:** Chấm công có bản ghi và người duyệt riêng. Sơ đồ không nối trực tiếp check-out sang APPROVED và không thêm bước trả lương vì phạm vi hiện tại chưa có quy trình tính/trả lương hoàn chỉnh.

**Nguồn đối chiếu:** backend/src/routes/attendance.routes.ts; backend/src/services/attendance.service.ts.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
!pragma useVerticalIf on
|Nhân viên|
start
:Mở danh sách ca theo tháng;
:Chọn ca của mình và gửi yêu cầu chấm công;
|Hệ thống|
:Kiểm tra quyền, ngày và điều kiện ca\ntheo attendance service;
if (Được ghi nhận?) then (Có)
 :Lưu yêu cầu chờ duyệt;
else (Không)
 :Thông báo lý do;
 stop
endif
|Quản trị viên|
:Xem ca và bằng chứng liên quan;
if (Đồng ý?) then (Có)
 :Phê duyệt;
 |Hệ thống|
 :Lưu APPROVED và người / thời điểm duyệt;
else (Không)
 |Quản trị viên|
 :Từ chối và ghi lý do;
 |Hệ thống|
 :Lưu REJECTED và thông tin xét duyệt;
endif
|Nhân viên|
:Xem kết quả chấm công;
stop
@enduml
```

### 4.28. ERD tài khoản, phiên và email

![Hình SĐ-28. ERD tài khoản, phiên và email](so-do-bao-cao/erd-tai-khoan.svg)

*Hình SĐ-28. ERD tài khoản, phiên và email.*

**Thuyết minh:** Tên bảng, trường, khóa chính và quan hệ lấy từ schema Prisma. PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất ở mức trường; các ràng buộc ghép xem từ điển dữ liệu. Đầu nối biểu thị tùy chọn/bắt buộc và một/nhiều. Bảng tham chiếu có thể chỉ hiển thị khóa để giảm độ rộng. AuditLog.userId, EmailNotification.eventKey, DailyCapacity.date và payload webhook không được tự vẽ thành khóa ngoại khi schema không khai báo. Các bảng hạ tầng/di sản còn tồn tại không chứng minh có màn hình quản trị tương ứng.

**Nguồn đối chiếu:** backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
skinparam nodesep 45
skinparam ranksep 50
hide circle
hide methods
skinparam linetype ortho
left to right direction
entity "Role\nroles" as Role {
  id : String <<PK>>
  code : RoleCode <<UQ>>
  name : String
  description : String?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "User\nusers" as User {
  id : String <<PK>>
  roleId : String <<FK>>
  email : String <<UQ>>
  passwordHash : String
  tokenVersion : Int
  fullName : String
  phone : String?
  avatarUrl : String?
  status : UserStatus
  lastLoginAt : DateTime?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "RefreshToken\nrefresh_tokens" as RefreshToken {
  id : String <<PK>>
  userId : String <<FK>>
  tokenHash : String <<UQ>>
  expiresAt : DateTime
  revokedAt : DateTime?
  createdAt : DateTime
}
entity "PasswordResetToken\npassword_reset_tokens" as PasswordResetToken {
  id : String <<PK>>
  userId : String <<FK>>
  tokenHash : String <<UQ>>
  kind : String
  attempts : Int
  expiresAt : DateTime
  usedAt : DateTime?
  createdAt : DateTime
}
entity "EmailNotification\nemail_notifications" as EmailNotification {
  id : String <<PK>>
  eventKey : String <<UQ>>
  recipient : String
  subject : String
  text : String
  html : String
  attempts : Int
  nextAttemptAt : DateTime
  lockedUntil : DateTime?
  sentAt : DateTime?
  lastErrorCode : String?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "Notification\nnotifications" as Notification {
  id : String <<PK>>
  userId : String <<FK>>
  title : String
  message : String
  type : String
  link : String?
  readAt : DateTime?
  createdAt : DateTime
}
entity "AuditLog\naudit_logs" as AuditLog {
  id : String <<PK>>
  userId : String?
  action : String
  entityType : String
  entityId : String?
  oldData : Json?
  newData : Json?
  ipAddress : String?
  userAgent : String?
  createdAt : DateTime
}
Role ||--o{ User
User ||--o{ RefreshToken
User ||--o{ PasswordResetToken
User ||--o{ Notification
@enduml
```

### 4.29. ERD gói cưới, hạng mục và thực đơn

![Hình SĐ-29. ERD gói cưới, hạng mục và thực đơn](so-do-bao-cao/erd-dich-vu.svg)

*Hình SĐ-29. ERD gói cưới, hạng mục và thực đơn.*

**Thuyết minh:** Tên bảng, trường, khóa chính và quan hệ lấy từ schema Prisma. PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất ở mức trường; các ràng buộc ghép xem từ điển dữ liệu. Đầu nối biểu thị tùy chọn/bắt buộc và một/nhiều. Bảng tham chiếu có thể chỉ hiển thị khóa để giảm độ rộng. AuditLog.userId, EmailNotification.eventKey, DailyCapacity.date và payload webhook không được tự vẽ thành khóa ngoại khi schema không khai báo. Các bảng hạ tầng/di sản còn tồn tại không chứng minh có màn hình quản trị tương ứng.

**Nguồn đối chiếu:** backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
skinparam nodesep 45
skinparam ranksep 50
hide circle
hide methods
skinparam linetype ortho
left to right direction
entity "WeddingPackage\nwedding_packages" as WeddingPackage {
  id : String <<PK>>
  name : String
  slug : String <<UQ>>
  style : String
  description : String
  imageUrl : String?
  basePrice : Decimal
  standardTables : Int
  isFeatured : Boolean
  isActive : Boolean
  createdAt : DateTime
  updatedAt : DateTime
}
entity "PackageImage\npackage_images" as PackageImage {
  id : String <<PK>>
  packageId : String <<FK>>
  url : String
  altText : String?
  sortOrder : Int
  isCover : Boolean
  createdAt : DateTime
  updatedAt : DateTime
}
entity "CatalogItem\ncatalog_items" as CatalogItem {
  id : String <<PK>>
  name : String
  type : CatalogType
  description : String?
  imageUrl : String?
  unit : String
  unitPrice : Decimal
  isActive : Boolean
  createdAt : DateTime
  updatedAt : DateTime
}
entity "PackageCatalogItem\npackage_catalog_items" as PackageCatalogItem {
  id : String <<PK>>
  packageId : String <<FK>>
  catalogItemId : String <<FK>>
  quantity : Int
  isRequired : Boolean
}
entity "MenuCombo\nmenu_combos" as MenuCombo {
  id : String <<PK>>
  code : String <<UQ>>
  name : String
  groupName : String
  description : String?
  pricePerTable : Decimal
  sortOrder : Int
  isActive : Boolean
  createdAt : DateTime
  updatedAt : DateTime
}
entity "MenuDish\nmenu_dishes" as MenuDish {
  id : String <<PK>>
  comboId : String <<FK>>
  name : String
  referenceUrl : String?
  imageUrl : String?
  description : String?
  sortOrder : Int
  isActive : Boolean
  createdAt : DateTime
  updatedAt : DateTime
}
WeddingPackage ||--o{ PackageImage
WeddingPackage ||--o{ PackageCatalogItem
CatalogItem ||--o{ PackageCatalogItem
MenuCombo ||--o{ MenuDish
@enduml
```

### 4.30. ERD hợp đồng, chữ ký và lựa chọn tại thời điểm đặt

![Hình SĐ-30. ERD hợp đồng, chữ ký và lựa chọn tại thời điểm đặt](so-do-bao-cao/erd-hop-dong.svg)

*Hình SĐ-30. ERD hợp đồng, chữ ký và lựa chọn tại thời điểm đặt.*

**Thuyết minh:** Tên bảng, trường, khóa chính và quan hệ lấy từ schema Prisma. PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất ở mức trường; các ràng buộc ghép xem từ điển dữ liệu. Đầu nối biểu thị tùy chọn/bắt buộc và một/nhiều. Bảng tham chiếu có thể chỉ hiển thị khóa để giảm độ rộng. AuditLog.userId, EmailNotification.eventKey, DailyCapacity.date và payload webhook không được tự vẽ thành khóa ngoại khi schema không khai báo. Các bảng hạ tầng/di sản còn tồn tại không chứng minh có màn hình quản trị tương ứng.

**Nguồn đối chiếu:** backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
skinparam nodesep 45
skinparam ranksep 50
hide circle
hide methods
skinparam linetype ortho
left to right direction
entity "User\nusers" as User {
  id : String <<PK>>
  roleId : String <<FK>>
  email : String <<UQ>>
}
entity "WeddingPackage\nwedding_packages" as WeddingPackage {
  id : String <<PK>>
  slug : String <<UQ>>
}
entity "MenuCombo\nmenu_combos" as MenuCombo {
  id : String <<PK>>
  code : String <<UQ>>
}
entity "MenuDish\nmenu_dishes" as MenuDish {
  id : String <<PK>>
  comboId : String <<FK>>
}
entity "CatalogItem\ncatalog_items" as CatalogItem {
  id : String <<PK>>
}
entity "WeddingContract\nwedding_contracts" as WeddingContract {
  id : String <<PK>>
  contractCode : String <<UQ>>
  customerId : String <<FK>>
  packageId : String <<FK>>
  menuComboId : String? <<FK>>
  hostName : String
  hostPhone : String
  tableCount : Int
  setupDate : DateTime
  eventDate : DateTime
  address : String
  formattedAddress : String?
  latitude : Decimal?
  longitude : Decimal?
  placeId : String?
  notes : String?
  pricingVersion : Int
  subtotal : Decimal
  totalAmount : Decimal
  depositRate : Decimal
  depositAmount : Decimal
  paidAmount : Decimal
  remainingAmount : Decimal
  damageAmount : Decimal
  handedOverAt : DateTime?
  settlement : Json?
  status : ContractStatus
  approvedAt : DateTime?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "ContractItem\ncontract_items" as ContractItem {
  id : String <<PK>>
  contractId : String <<FK>>
  catalogItemId : String <<FK>>
  itemName : String
  itemType : CatalogType
  unitPrice : Decimal
  quantity : Int
  lineTotal : Decimal
}
entity "ContractMenuItem\ncontract_menu_items" as ContractMenuItem {
  id : String <<PK>>
  contractId : String <<FK>>
  sourceDishId : String? <<FK>>
  originalDishName : String
  selectedDishName : String
  referenceUrl : String?
  imageUrl : String?
  isReplacement : Boolean
  sortOrder : Int
}
entity "ContractSignature\ncontract_signatures" as ContractSignature {
  id : String <<PK>>
  contractId : String <<UQ, FK>>
  signerId : String <<FK>>
  signerName : String
  signatureUrl : String
  documentHash : String
  consentVersion : String
  ipAddress : String?
  userAgent : String?
  signedAt : DateTime
}
MenuCombo ||--o{ MenuDish
User ||--o{ WeddingContract
WeddingPackage ||--o{ WeddingContract
MenuCombo |o--o{ WeddingContract
WeddingContract ||--o{ ContractItem
CatalogItem ||--o{ ContractItem
WeddingContract ||--o{ ContractMenuItem
MenuDish |o--o{ ContractMenuItem
WeddingContract ||--o| ContractSignature
User ||--o{ ContractSignature
@enduml
```

### 4.31. ERD khoản thu, chứng từ và dữ liệu nhận tiệc

![Hình SĐ-31. ERD khoản thu, chứng từ và dữ liệu nhận tiệc](so-do-bao-cao/erd-thanh-toan.svg)

*Hình SĐ-31. ERD khoản thu, chứng từ và dữ liệu nhận tiệc.*

**Thuyết minh:** Tên bảng, trường, khóa chính và quan hệ lấy từ schema Prisma. PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất ở mức trường; các ràng buộc ghép xem từ điển dữ liệu. Đầu nối biểu thị tùy chọn/bắt buộc và một/nhiều. Bảng tham chiếu có thể chỉ hiển thị khóa để giảm độ rộng. AuditLog.userId, EmailNotification.eventKey, DailyCapacity.date và payload webhook không được tự vẽ thành khóa ngoại khi schema không khai báo. Các bảng hạ tầng/di sản còn tồn tại không chứng minh có màn hình quản trị tương ứng.

**Nguồn đối chiếu:** backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
skinparam nodesep 45
skinparam ranksep 50
hide circle
hide methods
skinparam linetype ortho
left to right direction
entity "User\nusers" as User {
  id : String <<PK>>
  roleId : String <<FK>>
  email : String <<UQ>>
}
entity "WeddingContract\nwedding_contracts" as WeddingContract {
  id : String <<PK>>
  contractCode : String <<UQ>>
  customerId : String <<FK>>
  packageId : String <<FK>>
  menuComboId : String? <<FK>>
}
entity "ContractPayment\ncontract_payments" as ContractPayment {
  id : String <<PK>>
  contractId : String <<FK>>
  transactionCode : String <<UQ>>
  transferContent : String <<UQ>>
  type : PaymentType
  expectedAmount : Decimal
  receivedAmount : Decimal
  status : PaymentStatus
  externalReference : String? <<UQ>>
  paidAt : DateTime?
  metadata : Json?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "BankTransaction\nbank_transactions" as BankTransaction {
  id : String <<PK>>
  providerReference : String <<UQ>>
  provider : String
  amount : Decimal?
  paymentId : String? <<FK>>
  requiresReview : Boolean
  reviewReason : String?
  payload : Json
  createdAt : DateTime
}
entity "DailyCapacity\ndaily_capacities" as DailyCapacity {
  id : String <<PK>>
  date : DateTime <<UQ>>
  maxEvents : Int
  notes : String?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "CassoWebhookEvent\ncasso_webhook_events" as CassoWebhookEvent {
  id : String <<PK>>
  externalEventId : String <<UQ>>
  payload : Json
  signatureValid : Boolean
  processed : Boolean
  errorMessage : String?
  createdAt : DateTime
  processedAt : DateTime?
}
User ||--o{ WeddingContract
WeddingContract ||--o{ ContractPayment
ContractPayment |o--o{ BankTransaction
@enduml
```

### 4.32. ERD ca làm, ảnh, chấm công và hư hại

![Hình SĐ-32. ERD ca làm, ảnh, chấm công và hư hại](so-do-bao-cao/erd-hien-truong.svg)

*Hình SĐ-32. ERD ca làm, ảnh, chấm công và hư hại.*

**Thuyết minh:** Tên bảng, trường, khóa chính và quan hệ lấy từ schema Prisma. PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất ở mức trường; các ràng buộc ghép xem từ điển dữ liệu. Đầu nối biểu thị tùy chọn/bắt buộc và một/nhiều. Bảng tham chiếu có thể chỉ hiển thị khóa để giảm độ rộng. AuditLog.userId, EmailNotification.eventKey, DailyCapacity.date và payload webhook không được tự vẽ thành khóa ngoại khi schema không khai báo. Các bảng hạ tầng/di sản còn tồn tại không chứng minh có màn hình quản trị tương ứng.

**Nguồn đối chiếu:** backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
skinparam nodesep 45
skinparam ranksep 50
hide circle
hide methods
skinparam linetype ortho
left to right direction
entity "User\nusers" as User {
  id : String <<PK>>
  roleId : String <<FK>>
  email : String <<UQ>>
}
entity "WeddingContract\nwedding_contracts" as WeddingContract {
  id : String <<PK>>
  contractCode : String <<UQ>>
  customerId : String <<FK>>
  packageId : String <<FK>>
  menuComboId : String? <<FK>>
}
entity "StaffRate\nstaff_rates" as StaffRate {
  id : String <<PK>>
  jobName : String <<UQ>>
  description : String?
  amount : Decimal
  isActive : Boolean
  createdAt : DateTime
  updatedAt : DateTime
}
entity "StaffAssignment\nstaff_assignments" as StaffAssignment {
  id : String <<PK>>
  contractId : String <<FK>>
  staffId : String <<FK>>
  staffRateId : String <<FK>>
  title : String
  startTime : DateTime
  endTime : DateTime
  wageAmount : Decimal
  status : AssignmentStatus
  actualCheckin : DateTime?
  actualCheckout : DateTime?
  completionNotes : String?
  paidAt : DateTime?
  paidById : String?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "AssignmentPhoto\nassignment_photos" as AssignmentPhoto {
  id : String <<PK>>
  assignmentId : String <<FK>>
  uploaderId : String <<FK>>
  type : PhotoType
  url : String
  thumbnailUrl : String?
  note : String?
  createdAt : DateTime
}
entity "Attendance\nattendances" as Attendance {
  id : String <<PK>>
  assignmentId : String <<UQ, FK>>
  workDate : DateTime
  status : AttendanceStatus
  reviewerId : String? <<FK>>
  reviewedAt : DateTime?
  rejectionReason : String?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "DamageReport\ndamage_reports" as DamageReport {
  id : String <<PK>>
  contractId : String <<FK>>
  assignmentId : String <<FK>>
  reporterId : String <<FK>>
  description : String
  quantity : Int
  estimatedCost : Decimal?
  approvedCost : Decimal?
  status : DamageStatus
  reviewNote : String?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "DamageCostItem\ndamage_cost_items" as DamageCostItem {
  id : String <<PK>>
  damageReportId : String <<FK>>
  description : String
  amount : Decimal
}
User ||--o{ WeddingContract
WeddingContract ||--o{ StaffAssignment
User ||--o{ StaffAssignment
StaffRate ||--o{ StaffAssignment
StaffAssignment ||--o{ AssignmentPhoto
User ||--o{ AssignmentPhoto
StaffAssignment ||--o| Attendance
User |o--o{ Attendance
WeddingContract ||--o{ DamageReport
StaffAssignment ||--o{ DamageReport
User ||--o{ DamageReport
DamageReport ||--o{ DamageCostItem
@enduml
```

### 4.33. ERD hội thoại, kiến thức, FAQ và nội dung

![Hình SĐ-33. ERD hội thoại, kiến thức, FAQ và nội dung](so-do-bao-cao/erd-noi-dung.svg)

*Hình SĐ-33. ERD hội thoại, kiến thức, FAQ và nội dung.*

**Thuyết minh:** Tên bảng, trường, khóa chính và quan hệ lấy từ schema Prisma. PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất ở mức trường; các ràng buộc ghép xem từ điển dữ liệu. Đầu nối biểu thị tùy chọn/bắt buộc và một/nhiều. Bảng tham chiếu có thể chỉ hiển thị khóa để giảm độ rộng. AuditLog.userId, EmailNotification.eventKey, DailyCapacity.date và payload webhook không được tự vẽ thành khóa ngoại khi schema không khai báo. Các bảng hạ tầng/di sản còn tồn tại không chứng minh có màn hình quản trị tương ứng.

**Nguồn đối chiếu:** backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
skinparam nodesep 45
skinparam ranksep 50
hide circle
hide methods
skinparam linetype ortho
left to right direction
entity "User\nusers" as User {
  id : String <<PK>>
  roleId : String <<FK>>
  email : String <<UQ>>
  passwordHash : String
  tokenVersion : Int
  fullName : String
  phone : String?
  avatarUrl : String?
  status : UserStatus
  lastLoginAt : DateTime?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "ChatbotConversation\nchatbot_conversations" as ChatbotConversation {
  id : String <<PK>>
  userId : String? <<FK>>
  title : String
  createdAt : DateTime
  updatedAt : DateTime
}
entity "ChatbotMessage\nchatbot_messages" as ChatbotMessage {
  id : String <<PK>>
  conversationId : String <<FK>>
  role : ChatRole
  content : String
  media : Json?
  clientRequestId : String?
  createdAt : DateTime
}
entity "ChatbotFaq\nchatbot_faqs" as ChatbotFaq {
  id : String <<PK>>
  question : String
  answer : String
  keywords : String
  isActive : Boolean
  source : String?
  approvedAt : DateTime?
  effectiveFrom : DateTime?
  effectiveUntil : DateTime?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "WebsiteFaq\nwebsite_faqs" as WebsiteFaq {
  id : String <<PK>>
  question : String
  answer : String
  isActive : Boolean
  sortOrder : Int
  createdAt : DateTime
  updatedAt : DateTime
}
entity "SupportRequest\nsupport_requests" as SupportRequest {
  id : String <<PK>>
  userId : String? <<FK>>
  name : String
  email : String
  phone : String?
  message : String
  status : SupportStatus
  adminNote : String?
  createdAt : DateTime
  updatedAt : DateTime
}
entity "SiteContent\nsite_contents" as SiteContent {
  id : String <<PK>>
  key : String <<UQ>>
  section : String
  label : String
  type : SiteContentType
  value : String
  altText : String?
  sortOrder : Int
  isActive : Boolean
  createdAt : DateTime
  updatedAt : DateTime
}
User |o--o{ ChatbotConversation
ChatbotConversation ||--o{ ChatbotMessage
User |o--o{ SupportRequest
@enduml
```

### 4.34. Kiến trúc thành phần ứng dụng

![Hình SĐ-34. Kiến trúc thành phần ứng dụng](so-do-bao-cao/kt-thanh-phan.svg)

*Hình SĐ-34. Kiến trúc thành phần ứng dụng.*

**Thuyết minh:** Kiến trúc tách giao diện, API, xử lý nghiệp vụ và lưu trữ. Sơ đồ gộp lớp xử lý để dễ thuyết minh, không khẳng định mỗi hộp là một microservice độc lập. Ứng dụng backend hiện chạy trong một container.

**Nguồn đối chiếu:** frontend/src/App.tsx; backend/src/app.ts; backend/src/services; backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
top to bottom direction
package "Frontend React + TypeScript" {
 [Trang công khai] as Public
 [Khu vực khách hàng] as Customer
 [Khu vực nhân viên] as Staff
 [Khu vực quản trị] as Admin
 [API client và phiên đăng nhập] as Client
 Public --> Client
 Customer --> Client
 Staff --> Client
 Admin --> Client
}
package "Backend Express + TypeScript" {
 [REST routes] as Routes
 [Xác thực, phân quyền, kiểm tra dữ liệu] as Guards
 [Dịch vụ hợp đồng và tính giá] as Contract
 [Dịch vụ thanh toán và quyết toán] as Payment
 [Dịch vụ nhân sự và hiện trường] as Field
 [Dịch vụ tư vấn chatbot] as Chat
 [Dịch vụ email và OTP] as Email
 [Prisma ORM] as ORM
 Routes --> Guards
 Guards --> Contract
 Guards --> Payment
 Guards --> Field
 Guards --> Chat
 Guards --> Email
 Contract --> ORM
 Payment --> ORM
 Field --> ORM
 Chat --> ORM
 Email --> ORM
}
database "MySQL" as DB
folder "Uploads" as Upload
cloud "payOS / SMTP / AI / Maps" as External
Client --> Routes : HTTPS / JSON / multipart
ORM --> DB
Field --> Upload
Email --> External
Payment --> External
Chat --> External
@enduml
```

### 4.35. Triển khai Docker trên VPS và các kết nối ngoài

![Hình SĐ-35. Triển khai Docker trên VPS và các kết nối ngoài](so-do-bao-cao/kt-trien-khai.svg)

*Hình SĐ-35. Triển khai Docker trên VPS và các kết nối ngoài.*

**Thuyết minh:** Sơ đồ mô tả phương án đã thống nhất và các vai trò kết nối; không thay thế bằng chứng cấu hình origin hoặc đo tải. Frontend, backend và MySQL cùng VPS; không đưa Vercel, Aiven, Render hay Cloudinary vào kiến trúc vận hành. Đường SSH biểu diễn vận hành VPS.

**Nguồn đối chiếu:** docker-compose.yml; nginx/nginx.conf; frontend/Dockerfile; backend/Dockerfile.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
top to bottom direction
actor "Khách / nhân viên / quản trị" as U
node "Thiết bị\nMáy tính / điện thoại" as Device {
 artifact "Trình duyệt web" as Browser
}
cloud "Cloudflare\nDNS và HTTPS" as CF
node "VPS Ubuntu Server 24.04 LTS\n2 vCPU, RAM 4 GB, SSD từ 30 GB" as VPS {
 node "Docker Compose" {
  node "Nginx reverse proxy" as Proxy
  node "Frontend Nginx\nReact build tĩnh" as Front
  node "Backend Node.js\nExpress REST API + email worker" as Back
  database "MySQL 8.4" as DB
  folder "mysql_data" as Data
  folder "uploads_data" as Upload
 }
 Proxy --> Front : Trang và tài nguyên tĩnh
 Proxy --> Back : /api và /uploads
 Back --> DB : Prisma / mạng Docker
 DB --> Data : Dữ liệu bền vững
 Back --> Upload : Ảnh và chữ ký
}
cloud "payOS" as Pay
cloud "SMTP" as SMTP
cloud "API AI bên ngoài" as AI
cloud "Google Maps API" as Maps
actor "Người vận hành\nTermius" as Ops
U --> Browser
Browser --> CF : HTTPS greenwedding.ap.vn
CF --> Proxy : Kết nối tới origin
Back --> Pay : Tạo link / đồng bộ
Pay --> CF : Webhook HTTPS có chữ ký
Back --> SMTP : Gửi email
Back --> AI : Yêu cầu tư vấn
Browser --> Maps : Tính năng bản đồ khi cấu hình
Ops --> VPS : SSH / SFTP\n(vận hành máy chủ)
note bottom of DB
  MySQL không công khai ra Internet.
  Sao lưu cả database và uploads.
end note
@enduml
```

### 4.36. Trạng thái hợp đồng và điều kiện chuyển

![Hình SĐ-36. Trạng thái hợp đồng và điều kiện chuyển](so-do-bao-cao/tt-trang-thai-hop-dong.svg)

*Hình SĐ-36. Trạng thái hợp đồng và điều kiện chuyển.*

**Thuyết minh:** Trạng thái phản ánh các điều kiện được kiểm tra trong source. Đủ cọc chưa đồng nghĩa trả hết hợp đồng. Nhánh hủy có tiền không được mô tả thành cơ chế tự hoàn cọc; đây là giới hạn phải trình bày rõ khi bảo vệ.

**Nguồn đối chiếu:** backend/src/routes/contracts.routes.ts; backend/src/services/payment.service.ts; backend/prisma/schema.prisma.

**Mã PlantUML để dựng và chỉnh sửa hình:**

```plantuml
@startuml
skinparam monochrome true
skinparam shadowing false
skinparam backgroundColor white
skinparam defaultFontName Arial
skinparam defaultFontSize 14
skinparam ArrowColor black
skinparam roundcorner 8
skinparam dpi 150
skinparam maxMessageSize 230
skinparam sequenceMessageAlign center
hide footbox
hide empty description
[*] --> PENDING_DEPOSIT : Tạo hợp đồng theo luồng khách
PENDING_DEPOSIT --> DEPOSITED : Đã ký và đủ cọc\n[đối soát hoặc thao tác hợp lệ]
DEPOSITED --> APPROVED : Quản trị viên duyệt
APPROVED --> IN_PROGRESS : Quản trị viên cho thực hiện
IN_PROGRESS --> IN_PROGRESS : Chốt bàn giao, lưu snapshot\nvà tạo khoản còn lại nếu còn nợ
IN_PROGRESS --> COMPLETED : Quản trị viên hoàn thành\n[đã bàn giao và hết nợ]
PENDING_DEPOSIT --> CANCELLED : Khách hủy [chưa ký, chưa thu]\nhoặc quản trị theo kiểm tra
PENDING_DEPOSIT --> REJECTED : Quản trị viên từ chối
DEPOSITED --> CANCELLED : Quản trị viên hủy\n[qua kiểm tra nghiệp vụ]
DEPOSITED --> REJECTED : Quản trị viên từ chối\n[qua kiểm tra nghiệp vụ]
APPROVED --> CANCELLED : Quản trị viên hủy\n[chưa chốt bàn giao]
IN_PROGRESS --> CANCELLED : Quản trị viên hủy\n[chưa chốt bàn giao]
COMPLETED --> [*]
CANCELLED --> [*]
REJECTED --> [*]
note right of IN_PROGRESS
  Bàn giao là handedOverAt + settlement,
  không phải enum HANDED_OVER.
end note
note bottom of CANCELLED
  Hủy / từ chối không tự thực hiện hoàn tiền.
  DRAFT tồn tại trong schema nhưng không phải
  điểm bắt đầu của luồng khách hiện hành.
end note
@enduml
```

### 4.37. Quy cách đưa hình vào báo cáo Word

Đặt hình ngay sau đoạn văn giới thiệu chức năng tương ứng; căn giữa và thêm chú thích bên dưới. Với use case tổng quát, sơ đồ triển khai và ERD nhiều trường, dùng một trang A4 ngang khi cần. Không thu cả sơ đồ nhiều bảng xuống một hình nhỏ làm mất khả năng đọc tên trường. Tách ERD theo sáu nhóm ở trên; sơ đồ Mermaid toàn bộ quan hệ ở phần cơ sở dữ liệu chỉ dùng để kiểm tra tổng thể.

Use case chi tiết cần đặt cạnh đặc tả gồm: mã và tên; mục tiêu; tác nhân chính/phụ; tiền điều kiện; kích hoạt; luồng chính; luồng thay thế và ngoại lệ; hậu điều kiện; quy tắc nghiệp vụ. Biểu đồ tuần tự phải giữ thứ tự gọi, điều kiện alt/opt và ranh giới transaction khi có. Biểu đồ hoạt động cần giữ đúng làn trách nhiệm để không nhầm việc khách đề nghị với việc máy chủ xác nhận.

Đối với ảnh giao diện, chụp màn hình phiên bản đang chạy và che thông tin nhạy cảm. Không dùng ảnh của ứng dụng khách sạn trong Word mẫu làm bằng chứng Green Wedding. Sơ đồ thiết kế, ảnh giao diện và ảnh minh chứng kiểm thử là ba loại hình khác nhau; không dùng sơ đồ để kết luận đã giao dịch ngân hàng hoặc đo tải thành công.

## 5. Các API tiêu biểu để phân tích trong báo cáo

| Nghiệp vụ | API | Điểm cần giải thích |
|---|---|---|
| Đăng nhập | POST `/api/auth/login` | Hash mật khẩu, trạng thái, phát hành phiên |
| Refresh | POST `/api/auth/refresh` | Thu hồi có điều kiện và phát hành token mới |
| OTP | POST `/api/auth/forgot-password`, `/api/auth/reset-password` | Thông báo chung, hash, hết hạn và số lần thử |
| Hồ sơ | Nhóm `/api/auth/me` theo khai báo nguồn | Xác thực danh tính và sửa hồ sơ/ảnh |
| Gói | GET `/api/packages` và API quản trị cùng nhóm | Phạm vi public/admin, hạng mục và gallery |
| Menu | GET `/api/menu-combos` | Chỉ combo active có món phục vụ |
| Lập hợp đồng | POST `/api/contracts` | Giá backend, khóa công nợ/ngày, snapshot |
| Hợp đồng cá nhân | GET `/api/contracts/me`, GET `/api/contracts/:id` | Quyền sở hữu |
| Ký/PDF | POST `.../:id/signature`, GET `.../:id/pdf` | Multipart, hash, quyền tải |
| Yêu cầu thu | Nhóm `/api/contracts/:id/payments` | Cọc/phần còn lại, trạng thái và số cần thu |
| QR/link | POST `/api/payments/:id/payos-link` | Chữ ký trước cọc, điều kiện nhận tiền |
| Đồng bộ | POST `/api/payments/:id/payos-sync` | Lấy giao dịch từ provider, không tin lời khách |
| Webhook | POST `/api/payments/payos/webhook` | Xác thực chữ ký, lặp an toàn |
| Tiền mặt | POST `/api/payments/:id/cash` | Admin, số phiếu, số tiền và ghi chú |
| Bàn giao | POST `/api/contracts/:id/settlement` | confirmed, note và kiểm tra toàn bộ nghiệp vụ |
| Phân ca | Nhóm `/api/assignments` | Trùng giờ và khoảng đệm |
| Ảnh ca | Nhóm `/api/assignments/:id/photos` | File từ thiết bị, quyền và khóa bằng chứng |
| Chấm công | `/api/attendance` và submit/review theo assignmentId | Tách gửi yêu cầu và duyệt |
| Chatbot | `/api/chatbot/conversations/:id/messages` | Hội thoại chính chủ, requestId và ngữ cảnh |
| FAQ website | `/api/faqs` | Nguồn trang công khai riêng |
| Kiến thức chatbot | `/api/chatbot/faqs` | Phê duyệt, nguồn và hiệu lực |

Phụ lục 05 kiểm kê khai báo cụ thể của tất cả file route được mount, có số dòng để tra. Các suffix `...` trong bảng này là cách viết rút gọn, không phải endpoint để sao chép gọi trực tiếp.

## 6. Bảng test case trọng tâm

“Đạt trong kiểm thử” bên dưới nói đến bộ test/log đã lưu, không phải một lần chạy mới ngày soạn tài liệu. Tên file là bằng chứng có thể kiểm tra trong repository. Những case dịch vụ thật chưa có kết quả được tách ở cuối.

| Mã | Tình huống | Kết quả mong đợi | Bằng chứng/kết quả đã có |
|---|---|---|---|
| TC01 | Customer đọc hợp đồng người khác | 403/404 theo phạm vi API | Kiểm thử quyền backend |
| TC02 | Chưa đăng nhập gọi API riêng tư | 401 | api-permissions/optional-auth |
| TC03 | Admin lưu cùng role/status | Không tăng tokenVersion, giữ phiên | review-fixes và QA tách biệt đạt |
| TC04 | Phone tùy chọn gửi null | Không bị từ chối vì null | review-fixes đạt |
| TC05 | Điện thoại toàn chữ | 422/validator từ chối | phone input/review-fixes đạt |
| TC06 | Ngày không tồn tại/quá khứ/đảo thứ tự | Chặn tạo | date-input và contract-validation |
| TC07 | Chọn combo active không có món | Không lập hợp đồng | package-bundle đạt |
| TC08 | Admin tạo combo mới | Lưu nháp | review-fixes và QA đạt |
| TC09 | Bật combo rỗng | 422 | QA đạt |
| TC10 | PATCH riêng isActive | Không reset giá/thứ tự | review-fixes và QA đạt |
| TC11 | Đổi menu trong gói mới | Không cộng giá/bàn menu | package-bundle đạt |
| TC12 | Âm thanh/ánh sáng có giá danh mục | Phụ thu vẫn bằng 0 khi đã bao gồm | package-bundle đạt |
| TC13 | Chọn tùy chọn khác | Cộng đúng đơn giá × lượng | pricing/package-bundle đạt |
| TC14 | Đặt tiệc thứ tư cùng ngày | 409 ngày full show | Unit và kịch bản MySQL trước đã lưu |
| TC15 | Còn nợ hợp đồng trước | Không tạo mới | package-bundle và QA đạt |
| TC16 | Trả đủ rồi tạo mới ngay | Tạo thành công, không chờ ngày | QA 32 bước đạt |
| TC17 | Thu cọc khi chưa ký | 409 | payment và QA đạt |
| TC18 | Ký/thu theo chủ hợp đồng | Thành công đúng quyền | QA đạt |
| TC19 | Tự hủy sau ký/đã có tiền | 409 và hướng dẫn hỗ trợ | review-fixes/QA đạt |
| TC20 | Customer gọi xác nhận tiền mặt | Không đủ quyền | payment-routes đạt |
| TC21 | Thu cash thiếu số phiếu/ghi chú | 422 | payment-routes đạt |
| TC22 | Gửi cùng phiếu cash hai lần | Có một chứng từ, không cộng lại | QA đạt |
| TC23 | Nhận nhiều lần còn thiếu | PARTIAL, tổng nhận đúng | payment tests đạt |
| TC24 | Giao dịch dư | Ghi nhận phần dư và requiresReview | payment/payment-routes đạt; hoàn tiền chưa hoàn chỉnh |
| TC25 | Provider lỗi khi sync | 502 có thông báo | payment-routes đạt |
| TC26 | Provider báo tiền nhưng chưa có chi tiết | Không báo đã đối soát hoàn tất | payment-routes đạt |
| TC27 | Giao dịch cần rà soát | Không trả synchronized=true sai | payment-routes đạt |
| TC28 | Phân công trùng/thiếu khoảng đệm | 409 | assignment-conflict/service tests |
| TC29 | Staff thao tác ca người khác | Bị chặn | assignment/photo/attendance permissions |
| TC30 | Check-in thiếu ảnh trước | 422 | assignment-check đạt |
| TC31 | Check-out trước check-in | 409 | assignment-check đạt |
| TC32 | Gửi Attendance sai ngày/trùng | Bị chặn, chỉ một bản/ca | attendance đạt |
| TC33 | Admin từ chối công không lý do | 422 | attendance đạt |
| TC34 | Bàn giao không có ca hoàn tất | 409 | settlement/review QA đạt |
| TC35 | Bàn giao còn hư hại chờ | 409 | settlement đạt |
| TC36 | Hư hại duyệt và bị từ chối cùng tồn tại | Chỉ cộng chi phí được duyệt | settlement và QA đạt |
| TC37 | Gọi chốt bàn giao lần hai | Không cộng/khởi tạo khoản thu lặp | settlement và QA đạt |
| TC38 | Còn nợ nhưng hoàn thành hợp đồng | Chặn theo điều kiện trạng thái | contract/payment tests |
| TC39 | OTP hết hạn/sai/dùng lại | Không đổi mật khẩu | password-otp và QA đạt |
| TC40 | Nhập OTP sai lần thứ năm | Khóa mã | password-otp đạt |
| TC41 | OTP đúng | Đổi hash, vô hiệu mã, phiên cũ 401 | QA đạt |
| TC42 | Gửi lại trong 60 giây | Không tạo/gửi mã mới | password-otp và QA đạt |
| TC43 | SMTP thông báo lỗi | Job giữ để thử lại, không sentAt sai | email-queue đạt |
| TC44 | Hai lần thu khác nhau/cùng chứng từ lặp | Hai event khác nhau; một chứng từ không tạo job lặp | email-queue đạt |
| TC45 | Đổi/sửa dữ liệu FAQ web | Không dùng chung kho kiến thức chatbot | website-faqs và API tách biệt |
| TC46 | 50k/50 nghìn/50 ngàn/50 củ | Nhận giá trị đúng | vietnamese-money đạt |
| TC47 | 50k mỗi bàn, tổng 20 bàn | Tổng ngân sách 1 triệu | vietnamese-money đạt |
| TC48 | Gói50k/trở lên/đúng50k | MAX/MIN/EXACT khác nhau | chatbot-advice và MySQL đạt |
| TC49 | Gà hoặc tôm/cả gà và tôm | OR/AND đúng dữ liệu và ảnh | chatbot-menu-search, kiểm tra MySQL |
| TC50 | Đổi từ hỏi gói sang hỏi ngày | Trả lịch, không lặp báo giá | chatbot-advice/ngữ cảnh đã kiểm tra |
| TC51 | Hỏi hoàn cọc bảy ngày | Không trả hướng dẫn đóng cọc, không bịa tỷ lệ | chatbot-advice đạt |
| TC52 | Hỏi phủ định âm thanh/ánh sáng | Trả quyền lợi ngắn, không báo giá dài | chatbot-advice đạt |
| TC53 | Hỏi an toàn dị ứng | Không bảo đảm khi thiếu thành phần | chatbot-advice/menu tests |
| TC54 | Đường dẫn file giả/đi ra ngoài uploads | Không đọc/xóa tài nguyên ngoài | storage-ownership đạt |
| TC55 | Form OTP chưa có token URL | Vẫn nhập/xác nhận được; mật khẩu lệch bị chặn | AuthPages.test.tsx đạt |

Tên test có thể chứa nhiều tình huống, do đó 55 dòng này là cách nhóm để trình bày; không coi đây là bộ test mới đã chạy thêm 55 ca độc lập.

## 7. Các phép thử còn phải thực hiện thực tế

| Mã kế hoạch | Phép thử | Dữ liệu phải lưu sau khi thực hiện | Trạng thái theo hồ sơ |
|---|---|---|---|
| NT01 | Một chuyển khoản thật mới qua domain HTTPS | Mốc thời gian, đơn/khoản/chứng từ đã ẩn mã nhạy cảm, webhook và số dư trước/sau | Chưa xác nhận |
| NT02 | Khởi động lại server khi có đơn chờ | Tình trạng trước/sau, sự kiện gửi lại và kết quả sync | Chưa có kết quả đầy đủ |
| NT03 | QR/link hết hạn hoặc hủy rồi khách thử lại | Hành vi UI/API/provider và hướng xử lý | Cần kiểm chứng |
| NT04 | OTP và thư giao dịch trên các hộp thư | SMTP accept, Inbox/Spam, thời gian nhận và trạng thái thử lại | Chưa có thống kê nhiều người nhận |
| NT05 | Điện thoại thực và nhiều trình duyệt | Thiết bị/phiên bản, ảnh màn hình, form/upload/QR | Chưa có bộ kết quả đầy đủ |
| NT06 | Phục hồi backup lên môi trường riêng | SQL/uploads trước/sau, checksum, bản ghi/ảnh mẫu và bước xác nhận | Chưa chứng minh phục hồi hoàn chỉnh |
| NT07 | Tải đồng thời theo kế hoạch | Cấu hình máy, kịch bản, số người, p50/p95, lỗi và thời lượng | Chưa có số liệu |
| NT08 | Đánh giá chatbot ngoài tập phát triển | Tập gắn nhãn, tiêu chí đúng, người đánh giá và kết quả từng nhóm | Chưa có precision/recall/F1 đáng báo cáo |
| NT09 | Quyền truy cập chữ ký/file nội bộ | Ma trận quyền, link trực tiếp, kết quả chưa đăng nhập | Đã biết hạn chế public uploads, cần cải thiện |

## 8. Danh sách ảnh chụp để bổ sung vào báo cáo

| Hình đề xuất | Màn hình | Ý cần minh họa |
|---|---|---|
| H1 | Trang chủ và danh sách gói | Nội dung và điều hướng khách |
| H2 | Chi tiết gói/gallery | Hình ảnh, quyền lợi và giá chuẩn |
| H3 | Chọn combo/món | Thực đơn trong gói, ảnh và thay món |
| H4 | Biểu mẫu lập hợp đồng | Ngày, bàn, địa điểm và tóm tắt giá |
| H5 | Lỗi ngày full show/còn nợ | Validation nghiệp vụ có thông báo rõ |
| H6 | Hợp đồng và khung ký | Nội dung, thao tác ký, trạng thái |
| H7 | Tệp PDF thật | Tiếng Việt và thông tin hợp đồng |
| H8 | QR/link payOS | QR, số cần thu và nút kiểm tra |
| H9 | Phiếu thu tiền mặt Admin | Vai trò, số phiếu, tiền và ghi chú |
| H10 | Phân công nhân viên | Lịch, nhân viên và trạng thái |
| H11 | Ảnh trước/sau/check-in/out | Bằng chứng hiện trường |
| H12 | Chấm công Staff/Admin | Gửi, lọc và duyệt riêng |
| H13 | Hư hại và ảnh | Chi phí duyệt và bằng chứng |
| H14 | Bảng quyết toán sau tiệc | Hư hại, đã thu và còn thiếu |
| H15 | Chatbot tìm gà/tôm | Kết quả từ database và ảnh món |
| H16 | Chatbot ngân sách/lịch | Câu trả lời đúng trọng tâm, nhiều lượt |
| H17 | FAQ web và màn kiến thức chatbot | Hai nguồn quản trị khác nhau |
| H18 | OTP trên giao diện/email QA | Luồng người dùng, che mã đang còn hiệu lực |
| H19 | Tổng quan tiền thu và nhật ký | Sổ chứng từ và vận hành |
| H20 | Docker Compose healthy | Môi trường thật được dùng để demo |

Chụp bằng tài khoản và dữ liệu QA. Che API key, mật khẩu, token, OTP còn hạn, số tài khoản, email/điện thoại và dữ liệu khách thật. Ảnh phải được gắn đúng lần thử; ảnh mockup không được chú thích là màn hình sản phẩm thật.

## 9. Kịch bản demo đề xuất

1. Giới thiệu vai trò và xem gói/ảnh/thực đơn.
2. Hỏi chatbot về quyền lợi, ngân sách và tìm món cụ thể.
3. Tạo hợp đồng với dữ liệu demo, chỉ ra cách tính giá và điều kiện ngày.
4. Ký, tải PDF và mở thanh toán. Phân biệt QR hiện ra với tiền đã được đối soát.
5. Nếu demo tiền mặt, dùng môi trường QA và nói rõ phiếu mô phỏng; không tạo chứng từ giả trong database vận hành.
6. Đăng nhập Staff để xem ca/ảnh/check-in/out và chấm công; giải thích hai luồng độc lập.
7. Admin xem hư hại, nghiệm thu và chốt bàn giao bằng dữ liệu QA đã chuẩn bị đúng ngày/trạng thái.
8. Hiển thị quyết toán, thu nốt mô phỏng và điều kiện hoàn thành/đặt tiếp.
9. Kết thúc bằng kết quả kiểm thử có bằng chứng và các giới hạn còn lại.

Không cần chuyển tiền thật trong buổi demo để chứng minh mọi thao tác UI. Nếu chọn dùng tiền thật, phải có kế hoạch được chủ tài khoản đồng ý, endpoint HTTPS hoạt động và kịch bản đối soát/khôi phục phù hợp.

## 10. Câu hỏi phản biện và hướng trả lời

| Câu hỏi | Ý trả lời dựa trên dự án |
|---|---|
| Vì sao không chỉ lưu paidAmount trong hợp đồng? | Cần từng chứng từ, nhiều lần thu, kênh và chống lặp; paidAmount là tổng được cập nhật có kiểm soát |
| Hai khách cùng đặt suất thứ ba thì sao? | Kiểm tra lại sau khóa ngày trong transaction, không chỉ đếm ở frontend |
| Vì sao khóa cả khách lẫn ngày? | Một ràng buộc là công nợ theo khách, ràng buộc kia là suất theo ngày |
| Menu có giá/bàn sao không cộng? | Cột còn phục vụ dữ liệu nội bộ; quy tắc hiện hành đã bao gồm combo, service quyết định cách tính |
| Chữ ký ảnh có phải chữ ký số CA không? | Không; hệ thống ghi ảnh và hash, chưa tích hợp chứng thư CA |
| Hash bảo vệ được toàn bộ hợp đồng chưa? | Bảo vệ tập dữ liệu chuẩn hóa đã đưa vào hash; một số tên danh mục hiển thị còn cần hoàn thiện snapshot |
| Trang trả về payOS success có được tính tiền ngay? | Không; cần webhook xác thực hoặc giao dịch lấy qua API |
| Casso và payOS có phải cùng bộ cấu hình? | Không dùng khóa thay thế lẫn nhau; hiện payOS bật, Casso riêng chưa đủ cấu hình |
| Mất webhook có mất tiền trong sổ không? | Có nút sync payOS; vẫn cần kiểm chứng gián đoạn và quy trình vận hành, không bảo đảm mọi sự cố đã tự xử lý |
| Thu lặp một phiếu/giao dịch thì sao? | providerReference unique và transaction trả chứng từ cũ, không cộng lại |
| Chấm công có bắt buộc ảnh checkout? | Hiện không; Attendance và thao tác hiện trường là hai luồng độc lập |
| Hư hại có đổi giá hợp đồng đã ký? | Không đổi totalAmount; lưu damageAmount/snapshot rồi tính phần phải thu |
| Có tự hủy và hoàn cọc không? | Tự hủy giới hạn bản chưa ký/chưa thu; hợp đồng có tiền và hoàn cọc cần quy trình/chính sách riêng |
| Chatbot đã được train như thế nào? | Ví dụ nhận ý định, chuẩn hóa, kho kiến thức/prompt và dữ liệu truy vấn; không fine-tune trọng số |
| Có chắc menu không chứa chất gây dị ứng? | Không cam kết khi thiếu thành phần/chế biến được bếp xác nhận |
| 595 test có nghĩa không còn lỗi? | Không; là kết quả các ca được thiết kế, còn nhiều phép thử thực tế/tải chưa có bằng chứng |
| Tại sao không triển khai nhiều máy? | Phù hợp quy mô và cấu hình đề tài; một VPS có giới hạn/single point of failure, chưa được gọi là HA |
| File ở đâu và mất container có mất ảnh không? | File ở volume, tách vòng đời container; mất ổ/máy vẫn cần backup ngoài VPS |


---

# Phụ lục khai báo API từ mã nguồn

Sinh ngày 01/12/2026 từ app.ts và những file route được mount. Đây là bản kiểm kê khai báo để tra source, không phải OpenAPI đầy đủ. Với file có nhiều router, cần ghép đúng biến router với prefix. Không coi các route trong file không được mount là tính năng đang sử dụng.

## 1. Prefix và file xử lý

| Prefix | Router | File nguồn |
|---|---|---|
| `/api/auth` | `authRouter` | `backend/src/routes/auth.routes.ts` |
| `/api/config` | `systemRouter` | `backend/src/routes/system.routes.ts` |
| `/api/site-content` | `siteContentRouter` | `backend/src/routes/site-content.routes.ts` |
| `/api/support-requests` | `supportRouter` | `backend/src/routes/support.routes.ts` |
| `/api/packages` | `packagesRouter` | `backend/src/routes/packages.routes.ts` |
| `/api/menu-combos` | `menuRouter` | `backend/src/routes/menu.routes.ts` |
| `/api/catalog-items` | `catalogRouter` | `backend/src/routes/catalog.routes.ts` |
| `/api/users` | `usersRouter` | `backend/src/routes/users.routes.ts` |
| `/api/contracts/:id/payments` | `contractPaymentsRouter` | `backend/src/routes/payments.routes.ts` |
| `/api/contracts` | `contractsRouter` | `backend/src/routes/contracts.routes.ts` |
| `/api/payments` | `paymentsRouter` | `backend/src/routes/payments.routes.ts` |
| `/api/capacity` | `capacityRouter` | `backend/src/routes/capacity.routes.ts` |
| `/api/assignments/:id/photos` | `assignmentPhotosRouter` | `backend/src/routes/photos.routes.ts` |
| `/api/assignments/:id/damages` | `assignmentDamagesRouter` | `backend/src/routes/damages.routes.ts` |
| `/api/assignments` | `assignmentsRouter` | `backend/src/routes/assignments.routes.ts` |
| `/api/staff/me/assignments` | `staffAssignmentsRouter` | `backend/src/routes/assignments.routes.ts` |
| `/api/photos` | `photosRouter` | `backend/src/routes/photos.routes.ts` |
| `/api/damages` | `damagesRouter` | `backend/src/routes/damages.routes.ts` |
| `/api/staff-rates` | `staffRatesRouter` | `backend/src/routes/staff-rates.routes.ts` |
| `/api/chatbot/faqs` | `faqsRouter` | `backend/src/routes/faqs.routes.ts` |
| `/api/faqs` | `websiteFaqsRouter` | `backend/src/routes/website-faqs.routes.ts` |
| `/api/chatbot` | `chatbotRouter` | `backend/src/routes/chatbot.routes.ts` |
| `/api/attendance` | `attendanceRouter` | `backend/src/routes/attendance.routes.ts` |
| `/api/notifications` | `notificationsRouter` | `backend/src/routes/notifications.routes.ts` |
| `/api/audit-logs` | `auditRouter` | `backend/src/routes/audit.routes.ts` |
| `/api/maps` | `mapsRouter` | `backend/src/routes/maps.routes.ts` |
| `/api/admin/dashboard` | `dashboardRouter` | `backend/src/routes/dashboard.routes.ts` |


## 2. Phương thức và đường dẫn con

Cột đường dẫn là suffix trong file nguồn; prefix ở mục 1. Quyền, schema body và điều kiện nghiệp vụ phải xem middleware/service, không được suy ra từ phương thức HTTP.


### assignments.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 30 |
| `router` | GET | `/:id` | 34 |
| `router` | POST | `/` | 37 |
| `router` | PATCH | `/:id` | 43 |
| `router` | DELETE | `/:id` | 59 |
| `router` | POST | `/:id/check-in` | 63 |
| `router` | POST | `/:id/check-out` | 67 |
| `chuỗi Router` | GET | `/` | 74 |
| `chuỗi Router` | GET | `/today` | 78 |


### attendance.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 10 |
| `router` | POST | `/:assignmentId/submit` | 25 |
| `router` | POST | `/:assignmentId/review` | 29 |


### audit.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 9 |
| `router` | GET | `/:id` | 10 |


### auth.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | POST | `/register` | 41 |
| `router` | POST | `/login` | 64 |
| `router` | POST | `/forgot-password` | 79 |
| `router` | POST | `/reset-password` | 84 |
| `router` | POST | `/refresh` | 92 |
| `router` | POST | `/logout` | 106 |
| `router` | GET | `/me` | 114 |
| `router` | POST | `/avatar` | 120 |
| `router` | DELETE | `/avatar` | 124 |
| `router` | PATCH | `/profile` | 128 |
| `router` | PATCH | `/change-password` | 134 |


### capacity.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/check-availability` | 15 |
| `router` | GET | `/:date` | 19 |


### catalog.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 19 |
| `router` | GET | `/admin/all` | 24 |
| `router` | GET | `/:id` | 28 |
| `router` | POST | `/` | 33 |
| `router` | PATCH | `/:id` | 37 |
| `router` | DELETE | `/:id` | 41 |


### chatbot.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | POST | `/conversations` | 21 |
| `router` | GET | `/conversations` | 26 |
| `router` | GET | `/conversations/:id` | 30 |
| `router` | POST | `/conversations/:id/messages` | 33 |
| `router` | DELETE | `/conversations/:id` | 59 |


### contracts.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | POST | `/` | 44 |
| `router` | GET | `/` | 56 |
| `router` | GET | `/me` | 63 |
| `router` | GET | `/:id` | 69 |
| `router` | POST | `/:id/settlement` | 73 |
| `router` | PATCH | `/:id` | 80 |
| `router` | PATCH | `/:id/status` | 96 |
| `router` | POST | `/:id/cancel` | 117 |
| `router` | POST | `/:id/signature` | 135 |
| `router` | POST | `/:id/generate-pdf` | 173 |
| `router` | GET | `/:id/pdf` | 178 |


### damages.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `assignmentDamagesRouter` | POST | `/` | 22 |
| `router` | GET | `/` | 40 |
| `router` | GET | `/:id` | 48 |
| `router` | PATCH | `/:id` | 54 |
| `router` | PATCH | `/:id/review` | 66 |
| `router` | POST | `/:id/cost-items` | 74 |
| `router` | DELETE | `/:id/cost-items/:itemId` | 79 |


### dashboard.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/summary` | 11 |
| `router` | GET | `/overview` | 22 |
| `router` | GET | `/revenue` | 62 |
| `router` | GET | `/events` | 72 |
| `router` | GET | `/payments` | 76 |
| `router` | GET | `/attendance` | 80 |
| `router` | GET | `/damages` | 84 |
| `router` | GET | `/chatbot` | 88 |


### faqs.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 11 |
| `router` | GET | `/admin/all` | 15 |
| `router` | POST | `/` | 16 |
| `router` | PATCH | `/:id` | 22 |
| `router` | DELETE | `/:id` | 32 |


### maps.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/geocode` | 15 |
| `router` | GET | `/place-details` | 19 |
| `router` | GET | `/directions` | 23 |


### menu.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 32 |
| `router` | GET | `/dishes` | 36 |
| `router` | GET | `/admin/all` | 40 |
| `router` | GET | `/:id` | 44 |
| `router` | POST | `/` | 49 |
| `router` | PATCH | `/:id` | 53 |
| `router` | DELETE | `/:id` | 59 |
| `router` | POST | `/:id/dishes` | 63 |
| `router` | PATCH | `/:id/dishes/:dishId` | 70 |
| `router` | POST | `/:id/dishes/:dishId/image` | 77 |
| `router` | DELETE | `/:id/dishes/:dishId` | 91 |


### notifications.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 8 |
| `router` | PATCH | `/read-all` | 9 |
| `router` | PATCH | `/:id/read` | 10 |


### packages.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 31 |
| `router` | GET | `/admin/all` | 41 |
| `router` | GET | `/slug/:slug` | 49 |
| `router` | GET | `/:id` | 55 |
| `router` | POST | `/` | 61 |
| `router` | PATCH | `/:id` | 67 |
| `router` | DELETE | `/:id` | 73 |
| `router` | POST | `/:id/items` | 78 |
| `router` | DELETE | `/:id/items/:itemId` | 88 |
| `router` | POST | `/:id/images/upload` | 93 |
| `router` | POST | `/:id/images` | 113 |
| `router` | PATCH | `/:id/images/:imageId` | 128 |
| `router` | DELETE | `/:id/images/:imageId` | 141 |


### payments.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | POST | `/casso/webhook` | 42 |
| `router` | POST | `/payos/webhook` | 56 |
| `router` | GET | `/` | 119 |
| `router` | POST | `/transactions/:transactionId/reconcile` | 123 |
| `router` | GET | `/transactions` | 132 |
| `router` | GET | `/:id` | 137 |
| `router` | POST | `/:id/payos-link` | 143 |
| `router` | POST | `/:id/payos-sync` | 211 |
| `router` | POST | `/:id/confirm` | 247 |
| `router` | POST | `/:id/cash` | 253 |
| `chuỗi Router` | POST | `/` | 262 |
| `chuỗi Router` | GET | `/` | 281 |


### photos.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `assignmentPhotosRouter` | POST | `/` | 17 |
| `assignmentPhotosRouter` | GET | `/` | 42 |
| `chuỗi Router` | DELETE | `/:id` | 52 |


### site-content.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 44 |
| `router` | GET | `/admin/all` | 51 |
| `router` | PATCH | `/:id` | 55 |
| `router` | POST | `/:id/media` | 64 |
| `router` | POST | `/` | 74 |


### staff-rates.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 10 |
| `router` | POST | `/` | 11 |
| `router` | PATCH | `/:id` | 12 |
| `router` | DELETE | `/:id` | 13 |


### support.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | POST | `/` | 9 |
| `router` | GET | `/mine` | 20 |
| `router` | GET | `/` | 25 |
| `router` | PATCH | `/:id` | 30 |


### system.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/public` | 7 |


### users.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | POST | `/:id/avatar` | 17 |
| `router` | DELETE | `/:id/avatar` | 20 |
| `router` | GET | `/` | 24 |
| `router` | GET | `/:id` | 29 |
| `router` | POST | `/` | 34 |
| `router` | POST | `/staff` | 50 |
| `router` | PATCH | `/:id` | 58 |
| `router` | PATCH | `/:id/status` | 64 |
| `router` | PATCH | `/:id/role` | 77 |
| `router` | PATCH | `/:id/reset-password` | 91 |
| `router` | DELETE | `/:id` | 99 |


### website-faqs.routes.ts

| Router/chuỗi khai báo | HTTP | Suffix | Dòng nguồn |
|---|---|---|---|
| `router` | GET | `/` | 9 |
| `router` | GET | `/admin/all` | 14 |
| `router` | POST | `/` | 15 |
| `router` | PATCH | `/:id` | 16 |
| `router` | DELETE | `/:id` | 17 |


## 3. Mã phản hồi thường gặp

| Mã | Ý nghĩa trong ứng dụng |
|---|---|
| 200/201/204 | Thành công/đã tạo/đã xóa theo endpoint |
| 401 | Chưa xác thực, token hết hạn hoặc phiên bị thu hồi |
| 403 | Không đủ vai trò hoặc không có quyền đối tượng |
| 404 | Không tìm thấy hoặc không thuộc phạm vi được truy cập |
| 409 | Xung đột trạng thái, ngày đủ suất, còn nợ, thao tác trùng hoặc cạnh tranh cập nhật |
| 413/415 | Dung lượng hoặc loại file không được chấp nhận |
| 422 | Dữ liệu/schema/điều kiện đầu vào không hợp lệ |
| 502/503 | Dịch vụ ngoài lỗi hoặc tích hợp chưa được cấu hình |


---

# Hướng dẫn triển khai Green Wedding trên VPS

Nội dung vận hành được giữ trong tài liệu duy nhất khi dọn tài liệu ngày 01/12/2026. Các biến cấu hình chỉ ghi tên, không kèm khóa thật.

# Triển khai Green Wedding trên VPS

FAQ website và kiến thức chatbot đã tách bảng/API/màn hình quản trị riêng. Bản cập nhật 25/11/2026 bổ sung OTP/email và migration15; cần dùng image mới sau khi build/đóng gói xác nhận, kèm bản sao MySQL/uploads sau dọn dữ liệu. Bộ `green-wedding-2026-11-21-4` là bản cũ, chưa có các sửa đổi này. Xem các phần kết quả và giới hạn kiểm chứng trong tài liệu này.

Bản cập nhật 21/11 đã có chọn ảnh từ thiết bị và ảnh đại diện admin/nhân viên; xem hướng dẫn ảnh đại diện. Bộ Docker mới nhất được chỉ rõ trong kế hoạch triển khai bên dưới.

Hướng dẫn thao tác với Termius và bộ image đã đóng gói, cập nhật ngày 21/11/2026: kế hoạch VPSTTT → Docker → Cloudflare. Bộ mới có chọn ảnh từ thiết bị; xem hướng dẫn tải ảnh.

Cấu hình thống nhất ngày 18/11/2026: VPSTTT, Ubuntu Server 24.04 LTS, 2 vCPU, RAM 4 GB, SSD tối thiểu 30 GB; quản lý SSH/SFTP bằng Termius. Frontend, backend và MySQL chạy trên cùng VPS bằng Docker Compose. Nginx nhận HTTPS, Cloudflare quản lý DNS/chứng chỉ. Thanh toán chuyển khoản dùng Casso, tiền mặt được Admin xác nhận; chatbot gọi API bên ngoài, không chạy model trên VPS.

## 1. Cấu trúc triển khai

```text
Trình duyệt → Cloudflare HTTPS → Nginx :443
                                  ├─ /       → frontend:80 (React đã build)
                                  ├─ /api/   → backend:4000 (Express)
                                  └─ /uploads/ → backend → volume uploads_data
                                                    └─ mysql:3306 → volume mysql_data
```

Chỉ Nginx công bố cổng 80/443. MySQL và backend không có cổng host công khai. Backend dùng tài khoản MySQL ứng dụng, không dùng root. Compose có giới hạn bộ nhớ và xoay log; dữ liệu sống trong hai named volume. Không cài dịch vụ model AI trên máy này.

File chính: `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `nginx/nginx.conf`, `.env.vps.example`, `deploy/backup-vps.sh`.

## 2. Chuẩn bị Ubuntu và Docker

Trong Termius, kết nối IP máy chủ với tài khoản root hoặc sudo. Cài Docker Engine và Compose plugin từ kho chính thức theo [hướng dẫn Docker cho Ubuntu](https://docs.docker.com/engine/install/ubuntu/). Ubuntu 24.04 có tên phiên bản `noble`.

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu noble stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo docker compose version
```

Các lệnh Docker dưới đây chạy bằng root hoặc thêm `sudo`. Mở cổng 80/443 ở firewall và bảng điều khiển nhà cung cấp; giữ cổng SSH đang dùng trong Termius. Không cần mở 3306/4000.

## 3. Chép mã nguồn và cấu hình riêng

Đưa thư mục `wedding-management-system` vào `/opt/green-wedding` bằng Git hoặc Termius SFTP. Không chép `node_modules`, `dist` hay `.env` phát triển. Nếu dùng dữ liệu đang có, chép riêng bản backup MySQL và ảnh tải lên theo mục 5.

```bash
cd /opt/green-wedding
cp -n .env.vps.example .env.vps
chmod 600 .env.vps
openssl rand -hex 24
openssl rand -hex 24
openssl rand -hex 32
openssl rand -hex 32
```

Dùng bốn giá trị khác nhau lần lượt cho `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`, `JWT_SECRET`, `JWT_REFRESH_SECRET`; điền bằng trình soạn thảo của bạn, không gửi vào chat hoặc commit. Mật khẩu MySQL dạng hex tránh lỗi ký tự đặc biệt trong URL kết nối. `MYSQL_USER` mặc định `wedding_app`, `MYSQL_DATABASE` mặc định `wedding_management`.

Điền thêm:

- `CLIENT_URL=https://ten-mien-cua-ban`: domain frontend thực, không có `/api`.
- payOS: `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`; đặt `PAYMENT_WEBHOOK_URL=https://ten-mien-cua-ban/api/payments/payos/webhook`. Đây là bộ khóa payOS, không dùng thay webhook secret Casso. Casso là kênh riêng, chỉ điền nếu thực sự sử dụng.
- AI: giữ `OPENAI_MODEL` và provider đã thống nhất; điền khóa vào `OPENAI_API_KEY`, endpoint tương thích vào `OPENAI_BASE_URL` nếu có. Nếu để endpoint rỗng, SDK dùng mặc định.
- SMTP: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`. Hệ thống gửi OTP quên mật khẩu và thông báo ký hợp đồng/nhận tiền. Email thông báo được lưu MySQL để gửi lại nếu SMTP tạm lỗi. Google Maps browser key phải giới hạn theo domain thực; bật bản đồ thì điền thêm server key tương ứng.

`DATABASE_URL` được Compose dựng để kết nối service `mysql` trên cùng VPS. Compose đã truyền khóa payOS và SMTP vào backend. Ảnh tải mới lưu trong volume `uploads_data`, cần sao lưu cùng MySQL. Không cần dịch vụ lưu ảnh bên ngoài.

Tệp `.env.vps` riêng trên máy đã chuẩn bị các khóa tích hợp và mật khẩu cơ sở dữ liệu; `CLIENT_URL` hiện dùng `https://greenwedding.ap.vn`, còn `PAYMENT_WEBHOOK_URL` dùng `https://greenwedding.ap.vn/api/payments/payos/webhook`. Chuyển tệp này bằng SFTP riêng, đặt quyền 600 và không đưa vào Git, image hoặc bộ ZIP cấu hình công khai. Không tạo lại mật khẩu khi dùng volume MySQL đã có dữ liệu.

Sau khi domain HTTPS hoạt động, đăng ký webhook:

```bash
docker compose --env-file .env.vps exec backend node dist/scripts/register-payos-webhook.js
```

Chỉ đăng ký khi `https://ten-mien-cua-ban/api/health` trả ứng dụng đúng. Tunnel tạm thay địa chỉ sau khi chạy lại; ngày 25/11/2026 địa chỉ tunnel cũ không còn truy cập được. Bạn vẫn có thể tạo liên kết payOS và bấm kiểm tra trạng thái để đối soát qua API khi thử local; nhận webhook tự động cần endpoint HTTPS đang hoạt động. Chưa có VPS không ngăn việc thử thanh toán local, nhưng không dùng tunnel tạm làm địa chỉ vận hành lâu dài.

## 4. Domain và HTTPS

1. Đưa domain vào Cloudflare, cập nhật nameserver theo tài khoản của bạn.
2. Tạo bản ghi A cho domain trỏ đến IPv4 VPS; bật proxy Cloudflare. Chỉ tạo bản ghi AAAA nếu VPS đã cấu hình IPv6 đúng.
3. Trong SSL/TLS → Origin Server, tạo Origin Certificate bao phủ domain sử dụng. Theo [hướng dẫn Origin CA của Cloudflare](https://developers.cloudflare.com/ssl/origin-configuration/origin-ca/), lưu chứng chỉ và khóa riêng trên origin.
4. Lưu trên VPS thành `deploy/certs/origin.pem` và `deploy/certs/origin.key`, khớp tên trong Nginx. Đặt quyền khóa riêng 600, chỉ người quản trị đọc; không commit. Cần có cả hai file trước khi khởi động Nginx.
5. Đặt chế độ SSL/TLS thành [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/). Nginx cổng 80 chuyển sang HTTPS.

Origin CA dành cho kết nối Cloudflare tới VPS; trình duyệt truy cập thẳng IP origin có thể không tin chứng chỉ đó. Kiểm tra website qua domain đã bật proxy. Chưa có domain/chứng chỉ của bạn thì chưa thể xác nhận HTTPS thực tế.

## 5. Build và chuẩn bị MySQL

```bash
cd /opt/green-wedding
docker compose --env-file .env.vps config --quiet
docker compose --env-file .env.vps build backend
docker compose --env-file .env.vps build frontend
docker compose --env-file .env.vps up -d mysql
docker compose --env-file .env.vps ps
```

Build từng image giúp giảm áp lực RAM khi chỉ có 4 GB. Đợi MySQL healthy. Compose sử dụng [điều kiện healthcheck của dependency](https://docs.docker.com/compose/how-tos/startup-order/) để backend không chạy trước database.

### Dùng database đang có

Trước khi backend chạy lần đầu, nhập bản dump đã kiểm tra vào database VPS còn trống. Bản dump nên có `_prisma_migrations` từ database local đã nâng cấp; không nhập lại dữ liệu mẫu lên dữ liệu thật.

```bash
docker compose --env-file .env.vps exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot "$MYSQL_DATABASE"' < /duong-dan/backup-local.sql
```

Lệnh trên dành cho lần chuyển vào database mới/trống. Dùng bản SQL riêng mới xuất **sau** khi dọn dữ liệu ngày 25/11/2026, không dùng lại SQL mẫu cũ để nhập các hợp đồng đã xóa. Với database đã có dữ liệu, sao lưu và lập kế hoạch khôi phục riêng, không nhập chồng tùy tiện. Nếu chỉ có SQL không kèm lịch sử migration, cần kiểm tra/baseline schema trước khi chạy migrate; không tự đánh dấu mọi migration đã áp dụng.

Sau đó:

```bash
docker compose --env-file .env.vps up -d
docker compose --env-file .env.vps ps
docker compose --env-file .env.vps logs --tail=100 backend nginx
```

Backend tự chạy `prisma migrate deploy` khi khởi động, rồi mở Express. Chuyển cả `backend/uploads` cũ sang volume `uploads_data` nếu có ảnh/chữ ký đang được tham chiếu. Có thể chép thư mục qua Termius rồi dùng `docker compose cp` vào `/app/backend/uploads/`; đảm bảo user `node` trong container có quyền đọc/ghi các tệp. Chỉ nhập SQL mà quên ảnh sẽ làm mất hiển thị ảnh/chữ ký cũ.

Ví dụ đã chép ảnh cũ vào `/opt/import-uploads` trên VPS:

```bash
docker compose --env-file .env.vps cp /opt/import-uploads/. backend:/app/backend/uploads/
docker compose --env-file .env.vps exec -u root backend chown -R node:node /app/backend/uploads
```

### Database hoàn toàn mới

Không nhập dump, để backend áp dụng migration rồi tạo Admin đầu tiên:

```bash
read -r -p "Email Admin: " BOOTSTRAP_ADMIN_EMAIL
read -r -s -p "Mật khẩu Admin (ít nhất 12 ký tự): " BOOTSTRAP_ADMIN_PASSWORD
printf '\n'
export BOOTSTRAP_ADMIN_EMAIL BOOTSTRAP_ADMIN_PASSWORD
docker compose --env-file .env.vps exec -e BOOTSTRAP_ADMIN_EMAIL -e BOOTSTRAP_ADMIN_PASSWORD backend node dist/scripts/bootstrap-admin.js
unset BOOTSTRAP_ADMIN_EMAIL BOOTSTRAP_ADMIN_PASSWORD
```

Script tạo ba vai trò và một Admin; không đặt lại tài khoản đã tồn tại. Admin thêm gói cưới/hạng mục, combo thực đơn, công việc, nội dung trang khách và FAQ đã duyệt trên giao diện. Không chạy seed demo để khởi tạo production vì seed có thể cập nhật tài khoản/dữ liệu mẫu.

## 6. Casso và tiền mặt

URL webhook: `https://ten-mien-cua-ban/api/payments/casso/webhook`. Cấu hình secret và phiên bản trong tài khoản Casso trùng `.env.vps`. Với legacy, backend xác minh header `secure-token`; với v2, backend kiểm chữ ký theo cấu hình tương ứng, xem [tài liệu sự kiện webhook Casso](https://developer.casso.vn/webhook/gia-lap-giao-dich-den). Không gửi secret cho người dùng cuối.

Khách ký hợp đồng trước khi thanh toán. Với chuyển khoản, dùng QR/nội dung đúng khoản thu để Casso đối soát. Với tiền mặt, khách nộp trực tiếp và nhận phiếu thu; Admin vào Thanh toán chọn Tiền mặt trực tiếp, nhập số thực nhận, số phiếu duy nhất và ghi chú. Customer/Staff không được tự xác nhận. Tiền cọc và phần còn lại có khoản thu riêng; số dư hợp đồng được cập nhật theo chứng từ, không theo thao tác chọn phương thức ở trang khách.

Chưa thực hiện chuyển tiền thật/Casso webhook trên domain VPS trong vòng sửa mã này. Chỉ kiểm tra domain và tài khoản ngân hàng của chính bạn sau triển khai, không kết luận hoạt động chỉ từ build.

## 7. Sao lưu, cập nhật và khôi phục

```bash
cd /opt/green-wedding
sh deploy/backup-vps.sh
```

Script lưu SQL và ảnh vào `backups/<thoi-diem>/`. Chép bản sao ra máy riêng bằng Termius SFTP; backup cùng ổ VPS không bảo vệ khỏi mất ổ. Nếu cần bản chụp nhất quán với thao tác xóa ảnh đang diễn ra, tạm ngưng cập nhật nội dung/ảnh trong lúc sao lưu.

Trước mỗi cập nhật: backup, cập nhật mã, build lần lượt hai image, rồi `docker compose --env-file .env.vps up -d`. Các volume giữ dữ liệu khi thay container; không dùng thao tác xóa volume cho cập nhật thường kỳ. Kiểm tra `df -h`, dung lượng backup/uploads và log định kỳ.

Khôi phục nên thử trên môi trường trống trước: nhập SQL, khôi phục archive uploads, kiểm tra quyền thư mục và chạy các migration còn thiếu. Không khôi phục đè database đang nhận giao dịch khi chưa có kế hoạch đối chiếu phần phát sinh.

## 8. Kiểm tra sau triển khai

- Domain mở được, HTTPS hợp lệ qua Cloudflare, refresh trực tiếp đường dẫn React không 404.
- `https://ten-mien-cua-ban/api/health` trả thành công; đăng nhập và một API đọc MySQL hoạt động.
- Gói cưới đã gồm combo, âm thanh/ánh sáng; đổi combo không tăng tiền.
- Khách còn nợ bị chặn đặt tiếp; đủ tiền đặt tiếp ngay. Tiệc thứ tư trong ngày bị báo full show.
- Ảnh hư hại hiển thị; upload ảnh/video và PDF chữ ký hoạt động sau khi thay container.
- Phiếu thu tiền mặt có người thu/mã duy nhất; replay không cộng tiền lần hai; chuyển khoản thật được Casso cập nhật đúng.
- Chatbot gọi provider bên ngoài hoặc dự phòng rõ ràng; không chạy model trên VPS.

Đã kiểm chứng local: build image backend/frontend, test ứng dụng và MySQL theo báo cáo `THAY_DOI_VPS_2026_11_18.md`. Việc cấu hình tài khoản VPSTTT, Termius, DNS, chứng chỉ, firewall và webhook thật chưa được thực hiện thay người dùng vì chưa có quyền truy cập/tên miền cụ thể.
