import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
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

    constructor(private readonly prisma: PrismaService) { }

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
- Object 1: id="visa", title="Visa & Entry", icon="FileText". Provide exact ETA visa costs, passport requirements, and registration links specific to ${country} passport holders.
- Object 2: id="currency", title="Currency & Payments", icon="Banknote". Provide the current approximate exchange rate from ${country}'s currency to LKR, ATM/card acceptance info, and a real-world cost reference (e.g. price of a local meal).
- Object 3: id="best-time", title="Best Time to Visit", icon="Sun". Provide the best seasons to visit different parts of Sri Lanka, monsoon info, and any travel timing advice relevant to ${country}'s holidays or weather patterns.
- Object 4: id="transport", title="Getting Around", icon="Train". Provide local transport options (trains, tuk-tuks, buses, ride-hailing apps), tips for getting around, and any driving/license info relevant to ${country} travelers.
- Object 5: id="safety", title="Safety Tips", icon="ShieldCheck". Provide general safety advice, common scams to watch for, health precautions, and any specific advisories relevant to ${country} nationals.
- Object 6: id="connectivity", title="SIM & WiFi", icon="Wifi". Provide tourist SIM card options, 4G/5G coverage info, WiFi availability, and specific phone roaming advice for major carriers from ${country}.

Each object must have:
- "id": the exact unique string specified above.
- "title": the exact title specified above.
- "icon": the exact icon string specified above.
- "summary": 1-2 sentences summarizing the point.
- "details": An array of exactly 3 short bullet points (strings).

Return ONLY the raw JSON array, with no markdown formatting like \`\`\`json.`;

        // Try Gemini first
        if (this.geminiModel) {
            try {
                this.logger.log(`Calling Gemini for country: ${country}`);
                const result = await this.geminiModel.generateContent(prompt);
                const text = result.response.text();
                this.logger.log(`Gemini raw response length: ${text.length}`);
                const parsed = JSON.parse(text);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    this.logger.log(`Gemini returned ${parsed.length} essentials`);
                    return parsed;
                }
                // Handle case where Gemini wraps in an object
                if (parsed && typeof parsed === 'object') {
                    const arr = Object.values(parsed).find(v => Array.isArray(v));
                    if (arr && (arr as any[]).length > 0) {
                        this.logger.log(`Gemini returned wrapped array with ${(arr as any[]).length} essentials`);
                        return arr as TravelEssential[];
                    }
                }
                this.logger.warn('Gemini returned unexpected format, falling back to Groq');
            } catch (error) {
                this.logger.error(`Gemini error for ${country}: ${error instanceof Error ? error.message : error}`);
            }
        } else {
            this.logger.warn('Gemini model not initialized (missing GEMINI_API_KEY or @google/generative-ai package)');
        }

        // Fallback to Groq
        if (this.groqClient) {
            try {
                this.logger.log(`Calling Groq for country: ${country}`);
                const completion = await this.groqClient.chat.completions.create({
                    model: 'llama-3.3-70b-versatile',
                    messages: [{ role: 'system', content: prompt }],
                    temperature: 0.1,
                    response_format: { type: 'json_object' }
                });

                const reply = completion.choices[0]?.message?.content || '[]';
                this.logger.log(`Groq raw response length: ${reply.length}`);
                const parsed = JSON.parse(reply);
                if (Array.isArray(parsed)) return parsed;
                if (parsed.essentials && Array.isArray(parsed.essentials)) return parsed.essentials;
                const values = Object.values(parsed).find(v => Array.isArray(v));
                if (values) return values as TravelEssential[];
                this.logger.warn('Groq returned unexpected format');
                return [];
            } catch (error) {
                this.logger.error(`Groq error for ${country}: ${error instanceof Error ? error.message : error}`);
            }
        } else {
            this.logger.warn('Groq client not initialized (missing GROQ_API_KEY)');
        }

        throw new Error("No AI providers available or all providers failed. Check GEMINI_API_KEY and GROQ_API_KEY in .env");
    }

    async getEmergencyContacts() {
        return this.prisma.emergencyContact.findMany({
            orderBy: { name: 'asc' }
        });
    }

    async getKeyLocations() {
        return this.prisma.keyLocation.findMany({
            orderBy: { category: 'asc' }
        });
    }

    async getPhraseSets() {
        return this.prisma.phraseSet.findMany({
            include: { phrases: true },
            orderBy: { name: 'asc' }
        });
    }
}
