import { normalizeChat } from "./chatbot-language.js";
import { vietnameseCustomerExamples } from "./chatbot-customer-examples.js";

// Dữ liệu vận hành: ví dụ nhận ý định và hướng xử lý; không chứa giá/lịch/số dư cố định.
export const baseChatbotExamples = [
  { topic: "MENU_SEARCH", intent: "MENU", guidance: "Tìm món theo tên/nguyên liệu trong mọi combo active; trả tên món, combo và ảnh thực; phân biệt hay/hoặc với và/cả hai, không bịa khi không tìm thấy.", questions: [
    "Menu có món gà không?", "Thực đơn nào có tôm?", "Menu có gà hay tôm không?", "Có combo nào có cả gà và tôm không?", "Mình thích ăn tôm, bên mình có món nào?", "Cho tôi xem món gà", "Có món gà nướng không?", "Gửi ảnh các món gà trong thực đơn",
  ] },
  { topic: "INCLUSIONS", intent: "PACKAGE", guidance: "Nêu combo, âm thanh và ánh sáng đã gồm; chỉ tùy chọn khác được chọn mới cộng tiền.", questions: [
    "Gói đã có đồ ăn chưa?", "Giá này tính cả ăn uống rồi hả?", "Có phải trả riêng tiền menu không?", "Tiền loa đèn có trong gói chưa?", "Có thu thêm tiền âm thanh không?", "Ánh sáng đã tính vào giá chưa?", "Chọn combo khác có bị tính tiền không?", "Gói trọn gói gồm ăn uống với loa đèn chưa?",
  ] },
  { topic: "DEPOSIT", intent: "PAYMENT", guidance: "Dùng tỷ lệ cọc cấu hình, ký trước khi thanh toán; không cần tra hợp đồng chỉ để biết quy trình.", questions: [
    "Cần cọc trước bao nhiêu?", "Cọc mấy phần trăm vậy?", "Ký trước hay chuyển cọc trước?", "Phải đóng trước bao nhiêu phần trăm?", "Cọc bao nhiêu là được?", "Bao giờ phải nộp tiền cọc?", "Chưa ký có chuyển cọc được không?", "Tiền cọc tính như thế nào?",
  ] },
  { topic: "FINAL_PAYMENT", intent: "PAYMENT", guidance: "Giải thích chốt bàn giao, hư hại đã duyệt và công thức tiền còn phải thu.", questions: [
    "Cưới xong thì trả nốt ở đâu?", "Tiền còn thiếu đóng lúc nào?", "Sau đám cưới có phải trả thêm không?", "Đã cọc rồi thì trả nốt như thế nào?", "Hư bàn ghế thì cộng tiền ra sao?", "Không hỏng gì thì có mất tiền bồi thường không?", "Phần tiền sau tiệc xem ở đâu?", "Bàn giao rồi muốn trả hết tiền thì làm sao?",
  ] },
  { topic: "CASH", intent: "PAYMENT", guidance: "Hỗ trợ tiền mặt; chỉ Admin ghi nhận sau khi nhận tiền thực tế và có phiếu thu.", questions: [
    "Có nhận tiền mặt không?", "Mình không chuyển khoản được thì sao?", "Tôi nộp tiền trực tiếp được không?", "Trả bằng tiền mặt được chứ?", "Ai xác nhận tiền mặt cho tôi?", "Chọn tiền mặt là đã trả tiền chưa?", "Nộp tiền tại cửa hàng có được không?", "Tôi cần phiếu thu khi đóng tiền mặt không?",
  ] },
  { topic: "MENU_CHANGE", intent: "MENU", guidance: "Đổi combo đang hoạt động không phụ thu; món thay thế phải là lựa chọn hợp lệ trong form.", questions: [
    "Không thích combo hiện tại thì đổi được không?", "Có đổi món trong menu được không?", "Muốn thay một món thì làm sao?", "Tôi muốn đổi combo khác", "Menu có cho chọn lại không?", "Có thể tự chọn món thay thế không?", "Món thay phải chọn ở đâu?", "Chọn menu khác có làm đổi tiền gói không?",
  ] },
  { topic: "DIETARY", intent: "MENU", guidance: "Ghi nhận yêu cầu ăn uống; cần nhân viên xác minh thành phần, không cam kết an toàn dị ứng.", questions: [
    "Nhà tôi có người ăn chay", "Có món dành cho người kiêng hải sản không?", "Khách bị dị ứng tôm thì sao?", "Tôi cần đồ ăn chay cho khách", "Có bảo đảm không lẫn hải sản không?", "Menu có hợp người dị ứng không?", "Nhà có người không ăn thịt", "Tôi cần kiểm tra thành phần món ăn",
  ] },
  { topic: "BOOKING_RULES", intent: "CONTRACT", guidance: "Tối đa tiệc theo cấu hình nghiệp vụ; đủ tiền hợp đồng trước được đặt tiếp ngay.", questions: [
    "Một người đặt hai đám cưới được không?", "Khách cũ muốn đặt thêm tiệc thì sao?", "Còn nợ tiệc trước có đặt thêm được không?", "Trả hết tiền rồi có cần chờ mới đặt tiếp không?", "Một ngày bên mình làm được mấy đám?", "Nếu trùng ngày nhiều người đặt thì sao?", "Ngày đủ ba tiệc rồi có nhận nữa không?", "Đặt thêm hợp đồng cần điều kiện gì?",
  ] },
  { topic: "AVAILABILITY", intent: "AVAILABILITY", guidance: "Có ngày cụ thể thì truy vấn lịch thật; thiếu ngày/năm thì hỏi lại, không giữ chỗ bằng lời.", questions: [
    "Bên mình còn ngày trống không?", "Kiểm tra giúp lịch cưới với", "Muốn biết ngày cưới còn chỗ không", "Xem giúp tôi lịch còn nhận đám không", "Hôm đó đã kín lịch chưa?", "Ngày đó full show chưa?", "Có nhận tiệc vào ngày tôi chọn không?", "Tôi muốn hỏi lịch còn trống",
  ] },
  { topic: "PACKAGE", intent: "PACKAGE", guidance: "Dùng gói đang hoạt động và giá database; hỏi số bàn khi thiếu.", questions: [
    "Bên mình có những gói nào?", "Tư vấn giúp mình chọn gói", "Tôi chưa biết chọn gói nào", "Giới thiệu các phương án tiệc cưới", "Mình muốn xem các gói đang có", "Tiệc ít khách nên chọn gói nào?", "Có gói cho tiệc nhỏ không?", "Gợi ý dịch vụ cưới phù hợp giúp tôi",
  ] },
  { topic: "COMPARE", intent: "PACKAGE", guidance: "So sánh các gói được nhắc bằng dữ liệu thật, không chỉ trả gói rẻ nhất.", questions: [
    "Các gói khác nhau chỗ nào?", "So sánh giúp tôi các gói", "Khác biệt giữa các phương án là gì?", "Gói rẻ và gói cao cấp khác nhau ra sao?", "Tôi muốn đối chiếu quyền lợi giữa các gói", "Nên chọn gói nào trong các lựa chọn này?",
  ] },
  { topic: "CHEAPER", intent: "PACKAGE", guidance: "Giữ nhu cầu cũ, tìm phương án thấp hơn; không tự bỏ hạng mục hoặc giảm giá.", questions: [
    "Có cách nào tiết kiệm hơn không?", "Có phương án nhẹ tiền hơn không?", "Tôi muốn giảm chi phí một chút", "Gói này hơi đắt với tôi", "Có lựa chọn mềm giá hơn không?", "Đổi qua gói ít tiền hơn giúp tôi",
  ] },
  { topic: "MENU", intent: "MENU", guidance: "Liệt kê combo/món đang hoạt động; không cộng giá combo vào giá gói.", questions: [
    "Cho mình xem menu", "Có những món gì để chọn?", "Danh sách combo hiện có là gì?", "Tôi muốn xem các bộ thực đơn", "Trong combo có những món nào?", "Cho tôi tham khảo món khai vị và món chính",
  ] },
  { topic: "SIGNING", intent: "CONTRACT", guidance: "Hướng dẫn mở hợp đồng, đọc nội dung, ký và đồng ý điều khoản; không tự ký thay khách.", questions: [
    "Ký tên trên điện thoại được không?", "Tôi ký hợp đồng ở chỗ nào?", "Không biết ký điện tử như thế nào", "Tôi phải ký bằng cách nào?", "Có cần đọc điều khoản trước khi ký không?", "Tôi muốn ký để đặt cọc",
  ] },
  { topic: "DOWNLOAD", intent: "CONTRACT", guidance: "Hướng dẫn mở hợp đồng chính chủ và nút tải PDF; không gửi tài liệu người khác.", questions: [
    "Tải bản hợp đồng về máy thế nào?", "Tôi muốn lưu hợp đồng dạng PDF", "Có thể tải hợp đồng xuống không?", "File hợp đồng tải ở đâu?", "Muốn in hợp đồng thì làm sao?", "Xem bản hợp đồng đã ký ở đâu?",
  ] },
  { topic: "PAYMENT_DELAY", intent: "PAYMENT", guidance: "Không xác nhận tiền từ lời nhắn; xem trạng thái dữ liệu, kiểm tra nội dung và chứng từ với Admin.", questions: [
    "Tôi chuyển rồi mà vẫn báo chưa trả", "Đã chuyển tiền nhưng chưa cập nhật", "Ngân hàng trừ tiền rồi mà vẫn còn nợ", "Tôi trả tiền rồi sao chưa thấy?", "Chuyển khoản xong hệ thống chưa nhận", "Tiền vào rồi sao trạng thái vẫn chờ?", "Tôi đã thanh toán nhưng chưa thành công", "Chuyển tiền bị treo thì làm sao?",
  ] },
  { topic: "TRANSFER_HELP", intent: "PAYMENT", guidance: "Dùng đúng QR/số tiền/nội dung của khoản đang mở; không xin OTP hay thông tin thẻ.", questions: [
    "Tôi chuyển khoản theo nội dung nào?", "Lấy mã QR ở đâu?", "Quét mã thanh toán thế nào?", "Tôi cần thông tin chuyển khoản", "Chuyển sai nội dung thì phải làm gì?", "Quên ghi mã hợp đồng khi chuyển thì sao?",
  ] },
  { topic: "CANCEL_POLICY", intent: "POLICY", guidance: "Chỉ dùng FAQ/chính sách đã duyệt còn hiệu lực; không bịa phí hay hoàn tiền.", questions: [
    "Tôi muốn hủy đám thì xử lý ra sao?", "Không cưới nữa có được lấy cọc lại không?", "Có trả lại tiền khi hủy không?", "Đổi ý không tổ chức nữa thì sao?", "Hủy sau khi cọc có bị phạt không?", "Muốn xin hoàn tiền cọc có được không?",
  ] },
  { topic: "RESCHEDULE", intent: "POLICY", guidance: "Tra chính sách đã duyệt; ngày mới vẫn cần kiểm tra lịch, không tự đổi hợp đồng.", questions: [
    "Tôi dời đám cưới sang ngày khác được không?", "Lùi ngày cưới có tính phí không?", "Tôi muốn thay ngày đã đặt", "Dời lịch đã cọc có được không?", "Có thể chuyển tiệc sang hôm khác không?", "Đám cưới bị hoãn thì phải làm sao?",
  ] },
  { topic: "EXTRA_POLICY", intent: "POLICY", guidance: "Phí phát sinh ngoài quyền lợi đã gồm chỉ theo chính sách/cấu hình được duyệt.", questions: [
    "Tổ chức ở xa có thu thêm không?", "Bên mình có đi tỉnh không?", "Trời mưa thì có phương án gì?", "Phí vận chuyển tính ra sao?", "Lắp dựng và tháo dỡ ai phụ trách?", "Có phát sinh ngoài giá ban đầu không?",
  ] },
  { topic: "PROCESS", intent: "PROCESS", guidance: "Trả thứ tự đặt tiệc và quyết toán ngắn, chỉ hỏi thông tin còn thiếu.", questions: [
    "Muốn thuê dịch vụ thì bắt đầu từ đâu?", "Tôi đặt tiệc bằng cách nào?", "Hướng dẫn các bước đặt giúp tôi", "Lần đầu đặt cưới cần làm gì?", "Chọn xong rồi làm gì nữa?", "Tôi đã chọn gói, bước sau là gì?", "Tôi cần chuẩn bị những thông tin gì?", "Đăng ký tổ chức tiệc thế nào?",
  ] },
  { topic: "CONTACT", intent: "CONTACT", guidance: "Lấy thông tin doanh nghiệp được cấu hình, không tự tạo hotline/địa chỉ.", questions: [
    "Tôi muốn nói chuyện với người thật", "Có ai tư vấn trực tiếp không?", "Gặp nhân viên bằng cách nào?", "Cho tôi xin số hotline", "Cửa hàng nằm ở đâu?", "Liên lạc với Green Wedding thế nào?",
  ] },
] as const;

type SourceExample = typeof baseChatbotExamples[number] | typeof vietnameseCustomerExamples[number];
const byTopic = new Map<SourceExample["topic"], { topic: SourceExample["topic"]; intent: SourceExample["intent"]; guidance: string; questions: string[] }>();
const usedQuestions = new Set<string>();
for (const source of [...baseChatbotExamples, ...vietnameseCustomerExamples]) {
  const group = byTopic.get(source.topic) ?? { topic: source.topic, intent: source.intent, guidance: source.guidance, questions: [] };
  if (!group.guidance.includes(source.guidance)) group.guidance += ` ${source.guidance}`;
  for (const question of source.questions) {
    const key = normalizeChat(question);
    if (!usedQuestions.has(key)) { group.questions.push(question); usedQuestions.add(key); }
  }
  byTopic.set(source.topic, group);
}
export const chatbotExamples = [...byTopic.values()];

export type ChatbotExample = typeof chatbotExamples[number];
const byQuestion = new Map(chatbotExamples.flatMap((example) => example.questions.map((question) => [normalizeChat(question), example] as const)));
export const matchChatbotExample = (question: string): ChatbotExample | undefined => byQuestion.get(normalizeChat(question));

// Gợi ý few-shot cho nhánh AI; chỉ lấy các ví dụ có từ nội dung chung, không dùng để đoán giá/lịch.
export const relevantChatbotExamples = (question: string) => {
  const ignored = new Set(["toi", "minh", "ban", "co", "khong", "la", "thi", "gi", "nao", "duoc", "cho", "voi", "muon", "can", "the", "sao", "nhu", "mot"]);
  const words = new Set(normalizeChat(question).split(" ").filter((w) => w.length > 1 && !ignored.has(w)));
  return chatbotExamples.map((example) => ({ example, score: Math.max(...example.questions.map((q) => [...new Set(normalizeChat(q).split(" "))].filter((w) => words.has(w)).length)) }))
    .filter(({ score }) => score >= 2).sort((a, b) => b.score - a.score).slice(0, 3).map(({ example }) => ({ examples: example.questions.slice(0, 2), handling: example.guidance }));
};
