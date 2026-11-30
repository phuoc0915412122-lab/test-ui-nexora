/**
 * =============================================================================
 * CẤU HÌNH API KEY DEEPSEEK (MẶC ĐỊNH TRỐNG ĐỂ BẢO MẬT PHÍA CLIENT)
 * =============================================================================
 * Không gắn cứng API Key bí mật trực tiếp trong mã nguồn phía trình duyệt.
 * - Phía người dùng (Client): Tự nhập DeepSeek API Key (sk-...) ngay ở thanh
 *   đầu trang web (lưu cục bộ an toàn trong localStorage của trình duyệt).
 * - Phía máy chủ (Vercel Serverless): Cấu hình biến môi trường DEEPSEEK_API_KEY.
 */
export const HARDCODED_DEEPSEEK_API_KEY = '';
