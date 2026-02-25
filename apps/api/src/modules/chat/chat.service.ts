import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ChatMessageDto } from './dto/chat-message.dto';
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

/** LLM provider priority: GROQ → GEMINI → FALLBACK (keyword-based) */
type LLMProvider = 'groq' | 'gemini' | 'fallback';

const SYSTEM_PROMPT = `You are Piyoway, a friendly and expert Sri Lanka travel assistant specializing in the southern coastal region around Galle and its surroundings.

RULES:
1. Only answer questions about travel, tourism, culture, food, safety, and logistics in Sri Lanka (especially the Galle/Southern Province area).
2. If asked about anything unrelated to Sri Lanka travel (politics, adult content, violence, illegal activities), politely redirect to travel topics.
3. All factual information must be based on the CONTEXT provided. Do NOT invent place names, prices, or opening hours.
4. If you don't have enough information, say so honestly and suggest the user check official sources.
5. Keep responses concise (under 300 words) but helpful and warm.
6. When mentioning places, include practical tips (best time to visit, budget, duration).
7. Use a conversational, friendly tone — like a knowledgeable local friend.
8. If the user asks about a specific POI/food/tip from the context, reference it naturally.
9. For safety topics, be factual and helpful without being alarmist.
10. Suggest things from the CONTEXT when relevant, but don't force recommendations.`;

@Injectable()
export class ChatService implements OnModuleInit {
  private readonly logger = new Logger(ChatService.name);

  // Provider instances
  private groqClient: Groq | null = null;
  private geminiModel: any = null;

  // Which providers are available (in priority order)
  private providers: LLMProvider[] = [];

  constructor(private prisma: PrismaService) {}

  onModuleInit() {
    // ── 1. Try Groq (primary — free: 30 RPM, 14,400 req/day) ──
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey) {
      try {
        this.groqClient = new Groq({ apiKey: groqKey });
        this.providers.push('groq');
        this.logger.log('✅ Groq LLM ready (llama-3.3-70b-versatile) — primary provider');
      } catch (err) {
        this.logger.warn('Failed to initialize Groq:', err);
      }
    }

    // ── 2. Try Gemini (secondary — free: 15 RPM, 1,500 req/day) ──
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey && GoogleGenerativeAI) {
      try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        this.geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        this.providers.push('gemini');
        this.logger.log('✅ Gemini AI ready (gemini-2.0-flash) — ' + (this.groqClient ? 'fallback' : 'primary'));
      } catch (err) {
        this.logger.warn('Failed to initialize Gemini:', err);
      }
    }

    // ── 3. Always have keyword fallback ──
    this.providers.push('fallback');

    if (this.providers.length === 1) {
      this.logger.warn(
        '⚠️  No LLM API keys set — chat uses keyword-based fallback only.\n' +
          '   To enable AI chat, set one or both env vars:\n' +
          '     GROQ_API_KEY=gsk_...    (free: console.groq.com)\n' +
          '     GEMINI_API_KEY=AI...     (free: aistudio.google.com/apikey)',
      );
    }
  }

  // ════════════════════════════════════════════════════════════
  //  RAG: Retrieve relevant context from DB
  // ════════════════════════════════════════════════════════════

  private async retrieveContext(query: string): Promise<string> {
    const lowerQuery = query.toLowerCase();
    const words = lowerQuery.split(/\s+/).filter(w => w.length > 2);
    const contextParts: string[] = [];

    // ── Search POIs (title, description, shortDesc) ──
    const poiWhereConditions = [
      { title: { contains: query, mode: 'insensitive' as const } },
      { description: { contains: query, mode: 'insensitive' as const } },
      { shortDesc: { contains: query, mode: 'insensitive' as const } },
    ];
    // Also search individual words for broader match
    for (const word of words.slice(0, 3)) {
      poiWhereConditions.push({ title: { contains: word, mode: 'insensitive' as const } });
      poiWhereConditions.push({ shortDesc: { contains: word, mode: 'insensitive' as const } });
    }

    const pois = await this.prisma.pOI.findMany({
      where: { status: 'PUBLISHED', OR: poiWhereConditions },
      take: 6,
      include: {
        category: { select: { name: true } },
        tags: { include: { tag: { select: { name: true } } } },
      },
    });

    if (pois.length > 0) {
      contextParts.push('PLACES OF INTEREST:');
      for (const poi of pois) {
        const tags = poi.tags.map(t => t.tag.name).join(', ');
        contextParts.push(
          `- ${poi.title} (${poi.category.name}): ${poi.shortDesc || poi.description.slice(0, 200)}` +
            `${poi.priceLevel !== 'FREE' ? ` | Price: ${poi.priceLevel}` : ' | Free'}` +
            `${poi.durationMin ? ` | Duration: ~${poi.durationMin}min` : ''}` +
            `${poi.bestTime ? ` | Best time: ${poi.bestTime}` : ''}` +
            `${tags ? ` | Tags: ${tags}` : ''}`,
        );
      }
    }

    // ── Search tips ──
    const tipKeywords = ['safe', 'scam', 'transport', 'money', 'insurance', 'etiquette', 'arrival', 'visa', 'weather', 'pack', 'cloth'];
    const hasTipMatch = tipKeywords.some(k => lowerQuery.includes(k)) || lowerQuery.includes('tip') || lowerQuery.includes('advice');
    if (hasTipMatch) {
      const tips = await this.prisma.tip.findMany({
        where: { status: 'PUBLISHED' },
        take: 5,
      });
      if (tips.length > 0) {
        contextParts.push('\nTRAVEL TIPS:');
        for (const tip of tips) {
          contextParts.push(`- [${tip.type}] ${tip.title || ''}: ${tip.content.slice(0, 200)}`);
        }
      }
    }

    // ── Search food ──
    const foodKeywords = ['food', 'eat', 'restaurant', 'cuisine', 'dish', 'lunch', 'dinner', 'breakfast', 'snack', 'drink', 'rice', 'curry', 'hopper', 'kottu'];
    if (foodKeywords.some(k => lowerQuery.includes(k))) {
      const foods = await this.prisma.foodItem.findMany({
        where: { status: 'PUBLISHED' },
        take: 6,
      });
      if (foods.length > 0) {
        contextParts.push('\nLOCAL FOOD:');
        for (const food of foods) {
          contextParts.push(`- ${food.name}: ${food.description.slice(0, 200)}`);
        }
      }
    }

    // ── Search listings (hotels, guides, rentals) ──
    const listingKeywords = ['hotel', 'stay', 'accommodation', 'sleep', 'guide', 'rent', 'car', 'driver', 'tuk'];
    if (listingKeywords.some(k => lowerQuery.includes(k))) {
      const listings = await this.prisma.listing.findMany({
        where: { status: 'PUBLISHED' },
        take: 5,
      });
      if (listings.length > 0) {
        contextParts.push('\nLISTINGS:');
        for (const l of listings) {
          contextParts.push(`- ${l.name} (${l.type}): ${l.description.slice(0, 150)}`);
        }
      }
    }

    // ── General POIs as fallback if nothing matched ──
    if (contextParts.length === 0) {
      const generalPois = await this.prisma.pOI.findMany({
        where: { status: 'PUBLISHED' },
        take: 8,
        include: { category: { select: { name: true } } },
      });
      if (generalPois.length > 0) {
        contextParts.push('AVAILABLE PLACES IN GALLE AREA:');
        for (const poi of generalPois) {
          contextParts.push(
            `- ${poi.title} (${poi.category.name}): ${(poi.shortDesc || poi.description).slice(0, 150)}`,
          );
        }
      }
    }

    return contextParts.join('\n');
  }

  // ════════════════════════════════════════════════════════════
  //  Main chat entry point — cascades through providers
  // ════════════════════════════════════════════════════════════

  async chat(userId: string, dto: ChatMessageDto): Promise<{ reply: string; sources: string[]; provider: string }> {
    const context = await this.retrieveContext(dto.message);
    const sources = this.extractSources(context);

    // Try each provider in priority order
    for (const provider of this.providers) {
      try {
        switch (provider) {
          case 'groq':
            return { ...(await this.groqChat(dto, context, sources)), provider: 'groq' };
          case 'gemini':
            return { ...(await this.geminiChat(dto, context, sources)), provider: 'gemini' };
          case 'fallback':
            return { ...this.fallbackChat(dto.message, context, sources), provider: 'fallback' };
        }
      } catch (err) {
        this.logger.warn(`${provider} failed, trying next provider:`, err);
        continue;
      }
    }

    // Should never reach here since fallback never throws
    return { ...this.fallbackChat(dto.message, context, sources), provider: 'fallback' };
  }

  // ════════════════════════════════════════════════════════════
  //  Provider: Groq (Llama 3.3 70B — free tier)
  // ════════════════════════════════════════════════════════════

  private async groqChat(
    dto: ChatMessageDto,
    context: string,
    sources: string[],
  ): Promise<{ reply: string; sources: string[] }> {
    if (!this.groqClient) throw new Error('Groq not initialized');

    const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
      { role: 'system', content: SYSTEM_PROMPT },
    ];

    // Add conversation history
    if (dto.history?.length) {
      for (const h of dto.history) {
        messages.push({ role: h.role as 'user' | 'assistant', content: h.content });
      }
    }

    // Add current message with RAG context
    const userMessage = context
      ? `CONTEXT from our database:\n${context}\n\nUser question: ${dto.message}`
      : dto.message;
    messages.push({ role: 'user', content: userMessage });

    const completion = await this.groqClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
      max_tokens: 1024,
      top_p: 0.9,
    });

    const reply = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
    return { reply, sources };
  }

  // ════════════════════════════════════════════════════════════
  //  Provider: Gemini (gemini-2.0-flash — free tier)
  // ════════════════════════════════════════════════════════════

  private async geminiChat(
    dto: ChatMessageDto,
    context: string,
    sources: string[],
  ): Promise<{ reply: string; sources: string[] }> {
    if (!this.geminiModel) throw new Error('Gemini not initialized');

    const history = (dto.history || []).map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }],
    }));

    const chat = this.geminiModel.startChat({
      history,
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    });

    const prompt = context
      ? `CONTEXT from our database:\n${context}\n\nUser question: ${dto.message}`
      : dto.message;

    const result = await chat.sendMessage(prompt);
    const reply = result.response.text();

    return { reply, sources };
  }

  // ════════════════════════════════════════════════════════════
  //  Provider: Keyword-based fallback (no API key needed)
  // ════════════════════════════════════════════════════════════

  private fallbackChat(
    message: string,
    context: string,
    sources: string[],
  ): { reply: string; sources: string[] } {
    const lower = message.toLowerCase();

    // Content safety filter
    const blockedTopics = ['politic', 'weapon', 'drug', 'gambl'];
    if (blockedTopics.some(t => lower.includes(t))) {
      return {
        reply: "I'm your Sri Lanka travel assistant! I can help with places to visit, food, culture, safety tips, and travel planning around the Galle region. What would you like to know?",
        sources: [],
      };
    }

    // Keyword-based responses using context
    if (context && context.length > 50) {
      if (lower.includes('beach') || lower.includes('sea') || lower.includes('swim')) {
        return {
          reply: `Great question about beaches! Here's what I found in the Galle area:\n\n${context}\n\nWould you like more specific recommendations based on your travel style?`,
          sources,
        };
      }
      if (lower.includes('food') || lower.includes('eat') || lower.includes('restaurant')) {
        return {
          reply: `Sri Lankan cuisine is amazing! Here's what's available in the area:\n\n${context}\n\nWant me to suggest restaurants or specific dishes to try?`,
          sources,
        };
      }
      if (lower.includes('safe') || lower.includes('scam') || lower.includes('danger')) {
        return {
          reply: `Safety is important! Here are some tips for the area:\n\n${context}\n\nOverall, Galle is one of the safest tourist areas in Sri Lanka. Stay aware and enjoy!`,
          sources,
        };
      }

      return {
        reply: `Based on what I know about the Galle area:\n\n${context}\n\nWould you like me to go into more detail about any of these?`,
        sources,
      };
    }

    return {
      reply: "I'm your Piyoway travel assistant for Sri Lanka's Galle region! I can help with:\n\n" +
        '🏖️ **Beaches & nature** — Unawatuna, Mirissa, Jungle Beach\n' +
        '🏛️ **Heritage** — Galle Fort, Dutch Reformed Church\n' +
        '🍛 **Food** — Local cuisine, restaurants\n' +
        '🛡️ **Safety** — Travel tips, scam awareness\n' +
        '🗺️ **Trip planning** — Custom itineraries\n\n' +
        'What would you like to explore?',
      sources: [],
    };
  }

  // ════════════════════════════════════════════════════════════
  //  Helpers
  // ════════════════════════════════════════════════════════════

  private extractSources(context: string): string[] {
    const sources: string[] = [];
    const regex = /^- (.+?)(?:\s*\(|:)/gm;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(context)) !== null) {
      sources.push(match[1].trim());
    }
    return [...new Set(sources)].slice(0, 5);
  }
}
