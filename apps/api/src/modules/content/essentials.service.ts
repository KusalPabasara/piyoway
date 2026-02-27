import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import Groq from 'groq-sdk';

// Conditional Gemini import — works even without the package
let GoogleGenerativeAI: any;
try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const genAi = require('@google/generative-ai');
    GoogleGenerativeAI = genAi.GoogleGenerativeAI;
} catch {
    GoogleGenerativeAI = null;
}

export interface TravelEssential {
    id: string;
    title: string;
    icon: string;
    summary: string;
    details: string[];
}

@Injectable()
export class EssentialsService implements OnModuleInit {
    private readonly logger = new Logger(EssentialsService.name);

    // Provider instances
    private groqClient: Groq | null = null;
    private geminiModel: any = null;

    onModuleInit() {
        const groqKey = process.env.GROQ_API_KEY;
        if (groqKey) {
            try {
                this.groqClient = new Groq({ apiKey: groqKey });
                this.logger.log('✅ Groq LLM ready for Essentials');
            } catch (err) {
                this.logger.warn('Failed to initialize Groq:', err);
            }
        }

        const geminiKey = process.env.GEMINI_API_KEY;
        if (geminiKey && GoogleGenerativeAI) {
            try {
                const genAI = new GoogleGenerativeAI(geminiKey);
                this.geminiModel = genAI.getGenerativeModel({
                    model: 'gemini-2.0-flash',
                    generationConfig: {
                        responseMimeType: "application/json"
                    }
                });
                this.logger.log('✅ Gemini AI ready for Essentials');
            } catch (err) {
                this.logger.warn('Failed to initialize Gemini:', err);
            }
        }
    }

    async getEssentials(country: string): Promise<TravelEssential[]> {
        const prompt = `You are an expert Sri Lankan travel guide. Given a tourist's home country "${country}", return exactly 6 essential travel tips tailored specifically for travelers from this country, in a strict JSON array format.
The array should contain 6 objects with the following rules:
- Object 1: id="visa", title="Visa & Entry Rules", icon="FileText". Provide exact ETA visa costs and registration links for this passport.
- Object 2: id="flights", title="Flights & Travel routes", icon="Train". Provide average flight time to CMB, direct flight availability, and major airlines from ${country}.
- Object 3: id="currency", title="Currency & Costs", icon="Banknote". Provide approx exchange rate to LKR and a real-world cost reference (e.g. price of a basic local meal in their currency).
- Object 4: id="embassy", title="Embassy / Assistance", icon="ShieldCheck". Provide the location/contact info of their embassy/consulate in Sri Lanka.
- Object 5: id="culture", title="Culture & Etiquette", icon="Sun". Provide tipping expectations and cultural norms specific to ${country}'s travelers.
- Object 6: id="safety", title="Safety & Connectivity", icon="Wifi". Provide general safety + specific phone roaming advice for their major carriers.

Each object must have:
- "id": the unique string requested above.
- "title": the title requested above.
- "icon": the exact icon string requested above.
- "summary": 1-2 sentences summarizing the point.
- "details": An array of exactly 3 short bullet points (strings).

Return ONLY the raw JSON array, with no markdown formatting like \`\`\`json.`;

        if (this.geminiModel) {
            try {
                const result = await this.geminiModel.generateContent(prompt);
                const text = result.response.text();
                return JSON.parse(text);
            } catch (error) {
                this.logger.error('Gemini error:', error);
            }
        }

        if (this.groqClient) {
            try {
                const completion = await this.groqClient.chat.completions.create({
                    model: 'llama-3.3-70b-versatile',
                    messages: [{ role: 'system', content: prompt }],
                    temperature: 0.1,
                    response_format: { type: 'json_object' }
                });

                let reply = completion.choices[0]?.message?.content || '[]';
                // Groq response format for json_object requires an object, so we might need to handle { "essentials": [...] }
                try {
                    const parsed = JSON.parse(reply);
                    if (Array.isArray(parsed)) return parsed;
                    if (parsed.essentials && Array.isArray(parsed.essentials)) return parsed.essentials;
                    // Attempt to find array values
                    const values = Object.values(parsed).find(v => Array.isArray(v));
                    if (values) return values as any;
                    return [];
                } catch (e) {
                    return [];
                }
            } catch (error) {
                this.logger.error('Groq error:', error);
            }
        }

        throw new Error("No AI providers available or all failed.");
    }
}
