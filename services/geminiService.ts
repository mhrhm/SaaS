import { GoogleGenAI } from "@google/genai";
import { Order } from "../types";

// Initialize Gemini AI
// NOTE: In a real production app, calls should go through a backend proxy to protect the key.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSalesReport = async (orders: Order[], period: 'DAILY' | 'WEEKLY'): Promise<string> => {
  try {
    // Filter orders to only include relevant data to save tokens and privacy
    const ordersData = orders.map(o => ({
      type: o.type,
      weight: o.weight,
      total: o.totalPrice,
      date: o.createdAt,
      deliveryFee: o.deliveryFee || 0
    }));

    const prompt = `
      شما یک دستیار هوشمند تحلیل کسب و کار برای یک قنادی هستید.
      لطفا با توجه به داده‌های زیر، یک گزارش مدیریتی کوتاه و مفید به زبان فارسی بنویسید.
      
      دوره زمانی: ${period === 'DAILY' ? 'روزانه' : 'هفتگی'}
      داده سفارشات: ${JSON.stringify(ordersData)}
      
      لطفا موارد زیر را تحلیل کنید:
      1. مجموع فروش کل
      2. محبوب‌ترین نوع سفارش (کیک یا شیرینی)
      3. پیشنهاد برای بهبود فروش
      
      پاسخ را با فرمت متن ساده و خوانا بنویسید.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "خطا در تولید گزارش.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "متاسفانه سرویس هوشمند در حال حاضر در دسترس نیست. لطفا بعدا تلاش کنید.";
  }
};

export const suggestCakeIdeas = async (description: string): Promise<string> => {
  try {
    const prompt = `
      مشتری یک کیک با توصیفات زیر می‌خواهد: "${description}"
      لطفا 3 پیشنهاد خلاقانه برای طراحی و طعم این کیک ارائه دهید تا مشتری بتواند انتخاب بهتری داشته باشد.
      پاسخ کوتاه و جذاب و به زبان فارسی باشد.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "پیشنهادی یافت نشد.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "خطا در دریافت پیشنهادات.";
  }
}