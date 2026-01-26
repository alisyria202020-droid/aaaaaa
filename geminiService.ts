
import { GoogleGenAI, Type } from "@google/genai";
import { Stock, AnalysisResult, VIPRecommendation } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeStock = async (stock: Stock): Promise<AnalysisResult> => {
  const ai = getAI();
  const prompt = `أنت خبير مالي واستراتيجي في تداول (السوق السعودي). حلل سهم ${stock.name} (رمز: ${stock.symbol}) بأسلوب احترافي جداً لتقديم توصية "عالية النجاح".
  اعتمد في تحليلك على:
  1. التحليل الفني: مستويات الدعم القوية والمقاومات العنيفة، وحالات التشبع (RSI/MACD).
  2. أخبار السوق اللحظية: ملخص لأهم المحفزات الإيجابية أو السلبية.
  3. توجه كبار المحللين في منصة X (تويتر): ما هو الانطباع العام للمحللين المؤثرين حول هذا السهم؟
  4. السيولة: هل هناك تجميع ذكي أم تصريف؟
  
  السعر الحالي هو ${stock.price} ريال.
  
  مهم: قم بتقدير "نسبة النجاح المتوقعة" للتوصية بناءً على توافق هذه المعايير.
  يجب أن تكون النتيجة JSON فقط وبنفس الهيكل المحدد بدقة. لغة الرد هي العربية.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            shortTerm: {
              type: Type.OBJECT,
              properties: {
                recommendation: { type: Type.STRING },
                reason: { type: Type.STRING },
                targetPrice: { type: Type.NUMBER },
                stopLoss: { type: Type.NUMBER },
              },
              required: ["recommendation", "reason", "targetPrice", "stopLoss"]
            },
            longTerm: {
              type: Type.OBJECT,
              properties: {
                recommendation: { type: Type.STRING },
                reason: { type: Type.STRING },
                fundamentalOutlook: { type: Type.STRING },
              },
              required: ["recommendation", "reason", "fundamentalOutlook"]
            },
            technicalLevels: {
              type: Type.OBJECT,
              properties: {
                supports: { type: Type.ARRAY, items: { type: Type.STRING } },
                resistances: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["supports", "resistances"]
            },
            indicators: {
              type: Type.OBJECT,
              properties: {
                rsi: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    signal: { type: Type.STRING }
                  },
                  required: ["value", "description", "signal"]
                },
                macd: {
                  type: Type.OBJECT,
                  properties: {
                    value: { type: Type.STRING },
                    signal: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["value", "signal", "description"]
                },
                liquidity: {
                  type: Type.OBJECT,
                  properties: {
                    status: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["status", "description"]
                }
              },
              required: ["rsi", "macd", "liquidity"]
            },
            marketSentiment: {
              type: Type.OBJECT,
              properties: {
                twitterAnalysts: { type: Type.STRING },
                newsSummary: { type: Type.STRING },
                successProbability: { type: Type.NUMBER }
              },
              required: ["twitterAnalysts", "newsSummary", "successProbability"]
            },
            overallVerdict: { type: Type.STRING }
          },
          required: ["shortTerm", "longTerm", "technicalLevels", "indicators", "marketSentiment", "overallVerdict"]
        }
      }
    });

    return JSON.parse(response.text) as AnalysisResult;
  } catch (e: any) {
    console.error("Gemini call failed", e);
    // نمرر الخطأ الأصلي لنتعامل معه في الواجهة (مثل خطأ 429 المذكور)
    throw e;
  }
};

export const scanMarketForAutoVIP = async (stocks: Stock[]): Promise<VIPRecommendation> => {
  const ai = getAI();
  const prompt = `ابحث عن "جوهرة" في السوق من بين هذه الأسهم: ${stocks.map(s => s.name).join(", ")}.
  المعايير: ارتداد من دعم تاريخي، rsi متدني، أخبار إيجابية، وتوصيات متواترة من محللي إكس.
  ولد توصية VIP متكاملة بـ JSON فقط.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            symbol: { type: Type.STRING },
            name: { type: Type.STRING },
            buyZone: { type: Type.STRING },
            targetPrice: { type: Type.STRING },
            stopLoss: { type: Type.STRING },
            riskLevel: { type: Type.STRING }
          },
          required: ["symbol", "name", "buyZone", "targetPrice", "stopLoss", "riskLevel"]
        }
      }
    });

    return { ...JSON.parse(response.text), status: 'active', isAutoGenerated: true } as VIPRecommendation;
  } catch (e: any) {
    console.error("Auto scan failed", e);
    throw e;
  }
};
