import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { readFileSync } from 'fs';

@Injectable()
export class OcrService {
  private genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  // ============================
  // 🧩 HÀM TÁCH JSON SIÊU BỀN
  // ============================
  private extractJson(raw: string) {
    if (!raw) throw new Error('Phản hồi AI trống.');

    // Xóa markdown ```json ... ``` nếu có
    raw = raw
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();

    // Tìm JSON đầu tiên trong chuỗi
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error('Không tìm thấy JSON hợp lệ trong phản hồi AI.');
    }

    return match[0];
  }

  // ============================
  // 🚀 XỬ LÝ OCR
  // ============================
  async process(imagePath: string) {
    const imageData = readFileSync(imagePath).toString('base64');

    const model = this.genAI.getGenerativeModel({
      model: 'models/gemini-2.5-flash',
      //model1: 'models/gemini-2.5-flash',
    });

    const prompt = `
Bạn là hệ thống OCR hóa đơn Việt Nam.

⚠️ QUAN TRỌNG: CHỈ TRẢ VỀ JSON THUẦN, KHÔNG DÙNG \`\`\`json, \`\`\`, KHÔNG GIẢI THÍCH, KHÔNG GHI CHÚ.

Hãy đọc hóa đơn trong ảnh và TRẢ VỀ DUY NHẤT 1 JSON theo mẫu sau:

{
  "supplier": "",
  "invoice_no": "",
  "date": "",
  "address": "",
  "phone": "",
  "customer": "",
  "items": [
    {
      "name": "",
      "qty": 0,

      "price_listed": 0,
      "price_discounted": 0,

      "total_before_km": 0,
      "total_after_km": 0,

      "price": 0
    }
  ],
  "grand_total": 0
}

📌 QUY TẮC SỐ LƯỢNG (RẤT QUAN TRỌNG):

- qty = giá trị nằm trong cột "SL" của bảng hóa đơn.
- KHÔNG được tự suy luận số lượng dựa trên tên sản phẩm.
- KHÔNG được nhân số lượng theo lốc / thùng / cây.
- KHÔNG được tính số lượng theo quy cách ghi trong tên (ví dụ: T24, T30, lốc 6, lốc 8).
- CHỈ ĐƯỢC lấy số lượng đúng như bảng có ghi.

Ví dụ:
- "Bvs diana cool xanh (lốc 6 gói)" → SL là số ghi tại cột "SL", KHÔNG phải 6 × gói.
- "CLEAR (T84)" → SL là đúng giá trị trong cột "SL", KHÔNG được nhân thêm.

4. Nếu hóa đơn có KM:
   price_listed = đơn giá gốc
   price_discounted = đơn giá sau KM
   Nếu không có KM → price_discounted = price_listed

5. Giá nhập thực:
   price = price_discounted

6. NHẬN DIỆN ĐỊA CHỈ NHÀ CUNG CẤP:

- "address" = địa chỉ nhà cung cấp → luôn nằm ở phần ĐẦU HÓA ĐƠN.
- KHÔNG ĐƯỢC lấy địa chỉ của khách hàng.
- Không lấy địa chỉ nằm cạnh: "Khách hàng", "Ship To", "Người mua", "Bill To".

7. Số điện thoại trả về đúng 10 số liên tiếp nhau, nếu có 2 số diện thoại của nhà cung cấp trở lên thì chỉ chọn 1 cái

Hãy trả JSON duy nhất.
`;

    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageData,
        },
      },
    ]);

    const text = result.response.text();
    console.log('📥 AI RAW RESPONSE:\n', text);

    // Parse JSON an toàn
    let data: any;

    try {
      const cleaned = this.extractJson(text);
      data = JSON.parse(cleaned);
    } catch (err) {
      console.error('❌ JSON lỗi:\n', text);
      throw new Error('Gemini trả về chuỗi không phải JSON hợp lệ.');
    }

    // Hậu xử lý item
    data.items = data.items.map((item: any) => this.normalizeItem(item));

    return data;
  }

  // ============================
  // 🔧 HẬU XỬ LÝ
  // ============================
  private normalizeItem(item: any) {
    // GIỮ NGUYÊN QTY DO GEMINI ĐÃ TÍNH ĐÚNG
    item.qty = Number(item.qty ?? 0);

    // Chuẩn hóa giá
    item.price_listed = item.price_listed ?? 0;
    item.price_discounted = item.price_discounted ?? item.price_listed;

    // Giá nhập cuối cùng
    item.price = item.price_discounted;

    // Tổng tiền (phòng trường hợp AI không tính)
    if (!item.total_after_km) {
      item.total_after_km = item.qty * item.price;
    }

    return item;
  }
}
