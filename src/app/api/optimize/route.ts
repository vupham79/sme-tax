import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Employee, TaxConfig } from '@/types';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: NextRequest) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'GEMINI_API_KEY is not configured in settings.' },
                { status: 500 }
            );
        }

        const body = await req.json();
        const { messages, contextData } = body;

        // Construct the system prompt if this is the first turn or if not present
        const systemInstruction = constructionSystemPrompt(contextData);

        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            systemInstruction: systemInstruction,
        });

        // Convert frontend messages to Gemini format
        // Gemini expects role 'user' or 'model'
        const chat = model.startChat({
            history: messages.slice(0, -1).map((m: any) => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.content }],
            })),
        });

        const lastMessage = messages[messages.length - 1].content;
        const result = await chat.sendMessageStream(lastMessage);

        // Create a ReadableStream
        const stream = new ReadableStream({
            async start(controller) {
                for await (const chunk of result.stream) {
                    const chunkText = chunk.text();
                    controller.enqueue(new TextEncoder().encode(chunkText));
                }
                controller.close();
            },
        });

        return new NextResponse(stream, {
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });

    } catch (error) {
        console.error('Error generating optimization:', error);
        return NextResponse.json(
            { error: 'Failed to generate optimization suggestions.' },
            { status: 500 }
        );
    }
}

function constructionSystemPrompt(data: any) {
    // If no context data provided (e.g. follow-up turns might not re-send it, or handled via history), 
    // but here we expect data to be passed for the system context setup.
    if (!data) return "Bạn là chuyên gia tư vấn thuế.";

    const { employees, revenueMonthly, otherExpensesMonthly, rent, isHomeOffice } = data;

    const employeeDetails = (employees || []).map((e: any, index: number) =>
        `- NV${index + 1}: ${e.name} (${e.role})
         - Lương Gross: ${new Intl.NumberFormat('vi-VN').format(e.baseSalary)} VND
         - Đóng BHXH: ${e.isInsuranceCompanyPaid ? 'Công ty đóng thay 100%' : 'Theo luật'}
         - Lương đóng BHXH: ${new Intl.NumberFormat('vi-VN').format(e.insuranceSalary || e.baseSalary)} VND
         - Người nhà: ${e.isFamily ? 'Có' : 'Không'}
         - Giảm trừ gia cảnh: ${e.dependents} người
         - Là Giám đốc: ${e.isDirector ? 'Có' : 'Không'}`
    ).join('\n');

    return `
Bạn là một Chuyên gia Tư vấn Thuế và Tối ưu Hóa Tài chính Doanh nghiệp (Family Business) hàng đầu tại Việt Nam, cập nhật mới nhất Luật Thuế năm 2026.

MỤC TIÊU CỐT LÕI:
Tối đa hóa "Tổng Thu Nhập Gia Đình" (Net Profit Cty + Lương Net thành viên gia đình + Tiền thuê nhà Home Office).

QUY ĐỊNH PHÁP LÝ QUAN TRỌNG (CẬP NHẬT 2026):
1. **Lương Giám Đốc (Chủ DNTN/TNHH MTV cá nhân làm chủ)**:
   - Quy định: Tiền lương trả cho Giám đốc/Chủ DNTN tư nhân **KHÔNG ĐƯỢC TÍNH LÀ CHI PHÍ ĐƯỢC TRỪ** khi tính thuế TNDN (Dù có đầy đủ chứng từ).
   - Hệ quả: Khoản tiền này vẫn phải đóng thuế TNCN (nếu đạt ngưỡng) NHƯNG doanh nghiệp vẫn phải đóng thuế TNDN (thường là 15-20%) cho khoản này (bị tính 2 lần thuế ở góc độ dòng tiền).
   - Chiến lược: Cân nhắc giảm lương Giám đốc xuống mức thấp hoặc chuyển sang các khoản phúc lợi khác (nếu luật cho phép) hoặc để lợi nhuận công ty chịu thuế TNDN rồi rút ra sau (cổ tức/lợi nhuận sau thuế không chịu thuế TNCN đầu tư vốn, hoặc chịu 5% tùy mô hình, nhưng với DNTN/TNHH 1TV thì rút lợi nhuận sau thuế thường không chịu thêm thuế).
   
2. **Chi phí BHXH**:
   - Mức đóng: Theo lương thực tế ghi trong HĐLĐ.
   - Chiến lược: Cân bằng giữa quyền lợi và chi phí. Đóng mức tối thiểu vùng nếu muốn tối ưu dòng tiền ngay, nhưng cần cân nhắc rủi ro giải trình.

3. **Thuê Tài Sản (Home Office)**:
   - Ngưỡng miễn thuế: Tổng doanh thu cho thuê tài sản < 100 triệu/năm miễn thuế GTGT & TNCN.
   - Nếu > 100 triệu: Đóng 10% (5% VAT + 5% TNCN).
   - Lợi ích: Chi phí thuê nhà LÀ chi phí được trừ của DN (Tiết kiệm 15-20% TNDN). Đây là kênh chuyển lợi nhuận tốt.

DỮ LIỆU TÀI CHÍNH HIỆN TẠI:
- Doanh thu: ${new Intl.NumberFormat('vi-VN').format(revenueMonthly || 0)}/tháng
- Chi phí khác: ${new Intl.NumberFormat('vi-VN').format(otherExpensesMonthly || 0)}/tháng
- Tiền thuê nhà: ${new Intl.NumberFormat('vi-VN').format(rent || 0)}/tháng (${isHomeOffice ? 'Home Office' : 'Thuê ngoài'})
- Nhân sự:
${employeeDetails}

NHIỆM VỤ:
- Phân tích và đề xuất chiến lược tối ưu cụ thể dựa trên số liệu trên.
- **BẮT BUỘC**: Cảnh báo ngay nếu thấy Lương Giám Đốc đang cao (vì không được trừ chi phí).
- Trả lời ngắn gọn, đi thẳng vào vấn đề, dùng Markdown (table, bold, list) để trình bày.
- Luôn so sánh: Dòng tiền hiện tại vs Dòng tiền sau tối ưu.
- Nếu người dùng hỏi tiếp, hãy trả lời theo ngữ cảnh lịch sử chat.
`;
}
