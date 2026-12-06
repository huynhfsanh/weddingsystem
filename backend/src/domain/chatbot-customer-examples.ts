// Cách hỏi đã chốt với chủ dự án. Giá, lịch và tình trạng tiền luôn đọc từ dữ liệu hiện hành.
export const vietnameseCustomerExamples = [
  { topic: "PACKAGE", intent: "PACKAGE", guidance: "Giữ gói, số bàn và yêu cầu món; chỉ đề xuất gói khác khi khách yêu cầu.", questions: [
    "Bên mình có những gói cưới nào vậy?", "Em mới tìm hiểu, chưa biết chọn gói nào, tư vấn giúp em với.",
    "Cho chị gói tiết kiệm, làm khoảng 100 bàn nha.", "toi muon dat goi cuoi tiet kiem 100 ban.",
    "Em chọn gói tiết kiệm 100 bàn, menu phải có bò với tôm.", "Anh cần 50 bàn, kiểu trang trí đơn giản, thực đơn có gà, giá mềm chút.",
    "Tầm 50k đổ lại thì có gói nào?", "Em có 50 ngàn thôi, làm được gói nào vậy?", "Cho chị xem gói từ 50k trở lên.",
    "Khoảng 2 triệu một bàn, 30 bàn thì tổng hết nhiêu?", "Ngân sách cả tiệc 100 triệu, chứ không phải một bàn nha.",
    "Báo giúp em tổng luôn nha, gồm ăn uống, loa đèn rồi đó.", "Thôi chị chọn gói tiết kiệm, 100 bàn.",
    "Báo tổng với tiền cọc giúp chị.", "Cho em gói truyền thống 30 bàn.", "À đổi sang tiết kiệm nha.", "Số bàn vẫn vậy.",
  ] },
  { topic: "PRICE_BASIS", intent: "PACKAGE", guidance: "Phân biệt giá niêm yết cho số bàn chuẩn với dự toán; dùng hàm giá hợp đồng, không học thuộc con số trong câu hỏi.", questions: [
    "Giá ghi trên web là cho một bàn hay nguyên gói vậy?", "Gói 10k mà đặt 100 bàn thì sao thành hơn 66k?",
  ] },
  { topic: "COMPARE", intent: "PACKAGE", guidance: "Chỉ so sánh những gói được hỏi bằng dữ liệu danh mục.", questions: ["Gói tiết kiệm với truyền thống khác nhau cái gì?"] },
  { topic: "CHEAPER", intent: "PACKAGE", guidance: "Giữ số bàn; không tự bỏ dịch vụ, giảm số bàn hoặc tạo ưu đãi.", questions: [
    "Gói này hơi chát, có phương án nào mềm hơn không?", "Giữ nguyên 100 bàn, đừng giảm bàn, có cách nào bớt tiền không?",
  ] },
  { topic: "MENU_SEARCH", intent: "MENU", guidance: "Tìm đúng tên món, phân biệt cả hai với một trong hai; yêu cầu thêm nguyên liệu giữ điều kiện trước, đổi món thay điều kiện cũ.", questions: [
    "Có menu nào có bò né không em?", "Menu có cả gà bó xôi với tôm hấp không?", "Gà hoặc vịt đều được, có combo nào vậy?",
    "Menu phải có bò nha.", "Có cả tôm nữa thì càng tốt.", "Có hình món đó không, gửi em coi với.", "Gửi hình những món phù hợp.",
  ] },
  { topic: "MENU", intent: "MENU", guidance: "Đọc đầy đủ các món đúng combo được nhắc, không mặc định combo đầu tiên.", questions: ["Cho chị coi hết các món trong thực đơn số 3."] },
  { topic: "MENU_CHANGE", intent: "MENU", guidance: "Món thay thế phải có trong danh mục; hợp đồng đã ký cần nhân viên kiểm tra, chatbot không tự sửa.", questions: [
    "Em không thích món này, đổi sang cá hấp được không?", "Đổi nguyên combo khác có bù tiền không?", "Chị ký hợp đồng rồi, giờ đổi món còn được không?",
  ] },
  { topic: "DIETARY", intent: "MENU", guidance: "Ghi nhận nguyên liệu cần tránh; không bảo đảm dị ứng dựa trên tên món. Nếu khách vừa kiêng vừa chọn món khác, tìm lựa chọn theo tên và nêu giới hạn.", questions: [
    "Nhà em có mấy người ăn chay, bên mình sắp xếp sao?", "Khách nhà chị dị ứng tôm, menu nào tránh được?", "Đừng có bò nha, nhà em không ăn bò.", "Không ăn bò, chọn gà hoặc cá thôi.",
  ] },
  { topic: "AVAILABILITY", intent: "AVAILABILITY", guidance: "Có ngày/năm rõ thì kiểm tra lịch; ngày đó và hôm sau dựa vào ngày đã hỏi, không tự giữ chỗ.", questions: [
    "Ngày 20/12/2026 bên mình còn nhận không?", "Bữa đó full show chưa em?", "Hôm đó kín rồi thì hôm sau còn không?", "Ngày đó em làm 50 bàn.", "20/12/2026 còn nhận tiệc không?",
  ] },
  { topic: "LOOK_ONLY", intent: "AVAILABILITY", guidance: "Khách chỉ hỏi lịch; xác nhận chưa đặt hoặc giữ chỗ, không tạo hợp đồng.", questions: ["Em hỏi lịch thôi nha, chưa chốt đặt.", "Em hỏi trước thôi, chưa đặt nha."] },
  { topic: "EXTRA_POLICY", intent: "POLICY", guidance: "Không bịa khả năng xe vào hẻm, phụ phí vận chuyển hoặc phương án mưa khi chưa có thông tin được duyệt.", questions: [
    "Nhà em trong hẻm nhỏ, xe chở đồ vô được không?", "Tổ chức ngoài trời mà mưa thì bên mình xử lý sao?", "Nhà chị xa thì có tính thêm tiền xe không?",
  ] },
  { topic: "PROCESS", intent: "PROCESS", guidance: "Hướng dẫn bước tiếp theo từ nhu cầu đã có, chưa đủ ngày/địa điểm thì hỏi thêm.", questions: ["Chốt gói này rồi giờ em làm gì tiếp?", "Nếu chốt thì cần làm gì?"] },
  { topic: "SIGNING", intent: "CONTRACT", guidance: "Hướng dẫn ký trên thiết bị, không hứa thực hiện thay khách.", questions: ["Ký bằng điện thoại được không hay phải ra tận nơi?"] },
  { topic: "DOWNLOAD", intent: "CONTRACT", guidance: "Chỉ dẫn tải PDF hợp đồng thuộc tài khoản.", questions: ["Cho anh tải hợp đồng về để in được không?"] },
  { topic: "DEPOSIT", intent: "PAYMENT", guidance: "Nêu tỷ lệ cọc cấu hình, ký trước cọc và quyết toán sau bàn giao.", questions: ["Cọc bao nhiêu vậy em, còn lại trả lúc nào?", "Ký trước hay chuyển cọc trước?"] },
  { topic: "CASH", intent: "PAYMENT", guidance: "Chỉ quản trị ghi nhận sau khi nhận tiền và lập phiếu thu.", questions: ["Chị đưa tiền mặt được không?"] },
  { topic: "PAYMENT_DELAY", intent: "PAYMENT", guidance: "Không xác nhận tiền từ lời kể, giữ biên lai và kiểm tra trạng thái, không chuyển lặp.", questions: ["Em chuyển rồi, ngân hàng trừ rồi mà bên mình chưa thấy cập nhật."] },
  { topic: "TRANSFER_HELP", intent: "PAYMENT", guidance: "Giữ chứng từ chuyển sai nội dung và liên hệ đối soát, không yêu cầu OTP.", questions: ["Lỡ quên ghi nội dung chuyển khoản thì giờ sao?"] },
  { topic: "QR_ERROR", intent: "PAYMENT", guidance: "Hướng dẫn tạo lại/mở trang payOS; đã trừ tiền thì đối soát trước, không chuyển lại ngay.", questions: ["QR không lên, có phải chuyển lại không?"] },
  { topic: "OVERPAYMENT", intent: "PAYMENT", guidance: "Chuyển dư cần đối soát chứng từ; không tự cam kết hoàn tiền hoặc tự ghi nhận tiền.", questions: ["Em lỡ chuyển dư rồi, kiểm tra giúp em."] },
  { topic: "FINAL_PAYMENT", intent: "PAYMENT", guidance: "Tách chi phí dự kiến và khoản đã chốt; chỉ cộng hư hại được duyệt khi bàn giao.", questions: [
    "Cọc rồi thì sau tiệc còn phải trả bao nhiêu?", "Có hư bàn ghế thì tính sao, cho chị xem ảnh với.", "Phí hư hại này mới dự kiến hay chốt rồi em?",
  ] },
  { topic: "RESCHEDULE", intent: "POLICY", guidance: "Dùng chính sách đã duyệt và kiểm tra ngày mới; không tự đổi hợp đồng.", questions: ["Nhà có việc nên phải dời ngày, giờ làm sao?"] },
  { topic: "CANCEL_POLICY", intent: "POLICY", guidance: "Không bịa mức phạt hay phần trăm hoàn cọc.", questions: ["Em hủy thì tiền cọc xử lý thế nào?"] },
  { topic: "BOOKING_RULES", intent: "CONTRACT", guidance: "Còn nợ chưa được đặt thêm; trả đủ được đặt ngay nếu ngày còn suất.", questions: ["Tiệc trước còn nợ chút, chị đặt thêm tiệc nữa được không?", "Anh trả đủ rồi, giờ đặt tiếp luôn được chưa?"] },
  { topic: "CONTACT", intent: "CONTACT", guidance: "Dùng thông tin liên hệ doanh nghiệp, không bịa số điện thoại.", questions: ["Cho chị gặp người thật tư vấn được không?"] },
] as const;

export const vietnameseCustomerConversations = [
  { name: "Chọn gói sau ngân sách, thêm món và hỏi tổng", turns: ["Có gói nào 50k đổ lại không?", "Thôi chị chọn gói tiết kiệm, 100 bàn.", "Menu phải có bò nha.", "Có cả tôm nữa thì càng tốt.", "Báo tổng với tiền cọc giúp chị."] },
  { name: "Đổi gói, giữ bàn, tránh bò và xin ảnh", turns: ["Cho em gói truyền thống 30 bàn.", "À đổi sang tiết kiệm nha.", "Số bàn vẫn vậy.", "Không ăn bò, chọn gà hoặc cá thôi.", "Gửi hình những món phù hợp."] },
  { name: "Hỏi lịch, thêm số bàn nhưng chưa đặt", turns: ["20/12/2026 còn nhận tiệc không?", "Ngày đó em làm 50 bàn.", "Em hỏi trước thôi, chưa đặt nha.", "Nếu chốt thì cần làm gì?"] },
] as const;
