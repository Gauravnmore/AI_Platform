const OpenAI = require('openai');
const User = require('../models/User');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─────────────────────────────────────────
// @POST /api/chatbot/chat
// ─────────────────────────────────────────
const chat = async (req, res) => {
  try {
    const { messages, icpData } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        success: false,
        message: 'Messages array required',
      });
    }

    // Count how many ICP fields are already collected
    const collected = icpData ? Object.keys(icpData).filter(k => icpData[k] && icpData[k] !== '').length : 0;

    const systemPrompt = `You are an ICP (Ideal Customer Profile) discovery agent.

Collect these 8 fields ONE AT A TIME by asking one question per message:
1. industry
2. companySize  
3. geography
4. fundingStage
5. hiringIntent
6. aiRelevance
7. techStack
8. painPoints

Already collected (${collected}/8): ${JSON.stringify(icpData || {})}

STRICT RULES:
- Ask only ONE question at a time
- Keep replies under 60 words
- When user answers, save it and ask the next missing field
- If user says skip, use "Any"
- When ALL 8 fields are collected, you MUST respond with EXACTLY this format (no other text before the JSON):

ICP_COMPLETE
\`\`\`json
{
  "industry": "value here",
  "companySize": "value here",
  "geography": "value here",
  "fundingStage": "value here",
  "hiringIntent": "value here",
  "aiRelevance": "value here",
  "techStack": "value here",
  "painPoints": "value here"
}
\`\`\`
Great! Your ICP profile is ready. Click the button to find matching companies!`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4.1-nano',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      temperature: 0.5,
      max_tokens: 500,
    });

    const reply = completion?.choices?.[0]?.message?.content || '';

    console.log('🤖 Bot reply:', reply.substring(0, 100));

    // Check if ICP is complete
    const isComplete = reply.includes('ICP_COMPLETE');

    // Extract JSON from reply
    let extractedICP = null;
    const jsonMatch = reply.match(/```json\n?([\s\S]*?)\n?```/);
    if (jsonMatch) {
      try {
        extractedICP = JSON.parse(jsonMatch[1].trim());
        console.log('✅ ICP extracted:', extractedICP);
      } catch (e) {
        console.warn('❌ ICP JSON parse failed:', e.message);
        console.warn('Raw JSON string:', jsonMatch[1]);
      }
    }

    // Save ICP to MongoDB if complete
    if (isComplete && extractedICP) {
      try {
        await User.findByIdAndUpdate(req.user._id, {
          $push: { icpProfiles: { ...extractedICP, createdAt: new Date() } },
        });
        console.log('✅ ICP saved to MongoDB');
      } catch (e) {
        console.warn('MongoDB save failed:', e.message);
      }
    }

    res.json({
      success: true,
      reply,
      isComplete,
      extractedICP,
    });

  } catch (error) {
    console.error('❌ Chatbot error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────
// @POST /api/chatbot/discover
// ─────────────────────────────────────────
const discoverCompanies = async (req, res) => {
  try {
    const { icp } = req.body;

    if (!icp) {
      return res.status(400).json({
        success: false,
        message: 'ICP data required',
      });
    }

    const prompt = `You are a B2B sales intelligence AI.

Based on this ICP:
${JSON.stringify(icp, null, 2)}

Generate exactly 8 realistic fictional companies that match this profile.

Return ONLY a valid JSON array. No markdown. No explanation. Start directly with [

[
  {
    "name": "Company Name",
    "industry": "SaaS",
    "size": "50-200 employees",
    "location": "San Francisco, USA",
    "fundingStage": "Series A",
    "hiringIntent": "Hiring 10 engineers",
    "aiRelevance": "High - uses ML for core product",
    "techStack": ["React", "AWS", "Python"],
    "painPoints": ["Scaling infra", "Customer churn"],
    "matchScore": 92,
    "why": "Strong fit because they are Series A SaaS with exact pain points."
  }
]

Vary match scores between 70-97. Make names realistic but fictional.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4.1-nano',
      messages: [
        {
          role: 'system',
          content: 'Return only valid JSON arrays. No markdown. No extra text. Start with [',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 2500,
    });

    const raw = completion?.choices?.[0]?.message?.content || '[]';
    console.log('🏢 Raw companies:', raw.substring(0, 100));

    // Clean and parse
    const clean = raw
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    let companies = [];
    try {
      companies = JSON.parse(clean);
      companies.sort((a, b) => b.matchScore - a.matchScore);
    } catch (e) {
      console.error('Companies parse failed:', e.message);
      companies = [];
    }

    res.json({ success: true, companies, total: companies.length });

  } catch (error) {
    console.error('❌ Discover error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { chat, discoverCompanies };