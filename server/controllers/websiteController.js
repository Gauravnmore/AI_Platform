const OpenAI = require('openai');
const User   = require('../models/User');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─────────────────────────────────────────
// Fetch relevant image from Pexels API
// Falls back to picsum if Pexels fails
// ─────────────────────────────────────────
const fetchPexelsImage = async (query, width = 800, height = 500) => {
  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape`,
      { headers: { Authorization: process.env.PEXELS_API_KEY } }
    );
    const data = await res.json();
    if (data.photos && data.photos.length > 0) {
      const photo = data.photos[Math.floor(Math.random() * data.photos.length)];
      return photo.src.large || photo.src.original;
    }
  } catch (e) {
    console.warn('Pexels fetch failed for:', query, e.message);
  }
  return `https://picsum.photos/seed/${query.replace(/\s/g, '')}/${width}/${height}`;
};

// ─────────────────────────────────────────
// Industry-specific image search keywords
// ─────────────────────────────────────────
const getKeywords = (industry) => {
  const map = {
    'Technology':  { hero: 'technology workspace',     about: 'tech team office',      s1: 'software development', s2: 'cloud computing',     s3: 'artificial intelligence' },
    'Healthcare':  { hero: 'modern hospital',          about: 'medical team doctors',  s1: 'doctor patient care',  s2: 'medical equipment',   s3: 'healthcare wellness'     },
    'Education':   { hero: 'students learning campus', about: 'teachers classroom',    s1: 'online learning',      s2: 'library books study', s3: 'graduation university'   },
    'Finance':     { hero: 'finance business growth',  about: 'financial team office', s1: 'investment banking',   s2: 'financial analytics', s3: 'business consulting'     },
    'Retail':      { hero: 'retail shopping store',    about: 'retail team shop',      s1: 'fashion clothing',     s2: 'product display',     s3: 'ecommerce delivery'      },
    'Restaurant':  { hero: 'restaurant fine dining',   about: 'chef cooking kitchen',  s1: 'gourmet food meal',    s2: 'dessert cake bakery', s3: 'cocktail drinks bar'      },
    'Real Estate': { hero: 'luxury house property',    about: 'real estate agent',     s1: 'modern home interior', s2: 'apartment building',  s3: 'office commercial space' },
    'SaaS':        { hero: 'saas dashboard software',  about: 'startup team working',  s1: 'data analytics chart', s2: 'automation workflow', s3: 'api integration tech'    },
    'Marketing':   { hero: 'digital marketing agency', about: 'creative team meeting', s1: 'social media phone',   s2: 'seo content writing', s3: 'branding design logo'    },
    'Legal':       { hero: 'law office professional',  about: 'lawyer attorney team',  s1: 'legal contract papers',s2: 'courthouse justice',  s3: 'legal consultation'      },
    'Fitness':     { hero: 'gym fitness workout',      about: 'personal trainer gym',  s1: 'yoga meditation',      s2: 'running marathon',    s3: 'healthy nutrition food'  },
    'Travel':      { hero: 'travel adventure beach',   about: 'travel guide tourism',  s1: 'tropical beach resort',s2: 'mountain hiking',     s3: 'city travel explore'     },
  };
  return map[industry] || {
    hero:  `${industry} business professional`,
    about: `${industry} team office`,
    s1: `${industry} service`, s2: `${industry} work`, s3: `${industry} success`,
  };
};

// ─────────────────────────────────────────
// Industry-specific SVG icon for logo
// ─────────────────────────────────────────
const getIconSVG = (industry, primary, secondary) => {
  const icons = {
    'Technology':  `<circle cx="40" cy="50" r="6" fill="${primary}"/><circle cx="70" cy="50" r="6" fill="${primary}"/><circle cx="55" cy="30" r="6" fill="${secondary}"/><line x1="40" y1="50" x2="55" y2="30" stroke="${primary}" stroke-width="3"/><line x1="70" y1="50" x2="55" y2="30" stroke="${primary}" stroke-width="3"/><line x1="40" y1="50" x2="70" y2="50" stroke="${secondary}" stroke-width="2"/>`,
    'Healthcare':  `<rect x="42" y="28" width="12" height="36" rx="3" fill="${primary}"/><rect x="28" y="42" width="36" height="12" rx="3" fill="${primary}"/>`,
    'Education':   `<rect x="28" y="28" width="36" height="44" rx="3" fill="${primary}"/><rect x="30" y="30" width="16" height="40" rx="2" fill="${secondary}"/><line x1="46" y1="30" x2="46" y2="70" stroke="${primary}" stroke-width="2"/>`,
    'Finance':     `<rect x="28" y="55" width="10" height="17" rx="2" fill="${primary}"/><rect x="42" y="42" width="10" height="30" rx="2" fill="${secondary}"/><rect x="56" y="32" width="10" height="40" rx="2" fill="${primary}"/>`,
    'Retail':      `<path d="M35 35 h26 l-5 32 H40 Z" fill="${primary}"/><path d="M42 35 c0-8 12-8 12 0" fill="none" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/>`,
    'Restaurant':  `<line x1="38" y1="26" x2="38" y2="74" stroke="${primary}" stroke-width="4" stroke-linecap="round"/><line x1="34" y1="26" x2="34" y2="42" stroke="${primary}" stroke-width="3" stroke-linecap="round"/><line x1="42" y1="26" x2="42" y2="42" stroke="${primary}" stroke-width="3" stroke-linecap="round"/><path d="M57 26 c8 0 8 20 0 20 v28" fill="none" stroke="${secondary}" stroke-width="4" stroke-linecap="round"/>`,
    'Real Estate': `<polygon points="50,24 24,48 76,48" fill="${primary}"/><rect x="32" y="48" width="36" height="28" fill="${secondary}"/><rect x="44" y="58" width="12" height="18" fill="${primary}"/>`,
    'SaaS':        `<ellipse cx="50" cy="52" rx="26" ry="16" fill="${primary}"/><ellipse cx="38" cy="48" rx="14" ry="14" fill="${primary}"/><ellipse cx="62" cy="46" rx="12" ry="12" fill="${primary}"/>`,
    'Marketing':   `<polygon points="30,42 30,58 48,62 48,38" fill="${primary}"/><rect x="22" y="44" width="10" height="12" rx="2" fill="${secondary}"/><path d="M48 50 c8-4 18-10 22-20" fill="none" stroke="${primary}" stroke-width="3" stroke-linecap="round"/>`,
    'Legal':       `<line x1="50" y1="24" x2="50" y2="74" stroke="${primary}" stroke-width="4" stroke-linecap="round"/><line x1="28" y1="38" x2="72" y2="38" stroke="${primary}" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="52" rx="10" ry="6" fill="${secondary}"/><ellipse cx="68" cy="52" rx="10" ry="6" fill="${secondary}"/><line x1="32" y1="38" x2="32" y2="46" stroke="${primary}" stroke-width="2"/><line x1="68" y1="38" x2="68" y2="46" stroke="${primary}" stroke-width="2"/>`,
    'Fitness':     `<rect x="22" y="44" width="12" height="12" rx="3" fill="${primary}"/><rect x="62" y="44" width="12" height="12" rx="3" fill="${primary}"/><rect x="34" y="47" width="28" height="6" rx="2" fill="${secondary}"/>`,
    'Travel':      `<path d="M50 28 L58 50 L76 46 L68 52 L76 58 L58 54 L50 72 L42 54 L24 58 L32 52 L24 46 L42 50 Z" fill="${primary}"/>`,
  };
  return icons[industry] || `<circle cx="50" cy="50" r="26" fill="${primary}"/>`;
};

// ─────────────────────────────────────────
// Generate SVG logo — embedded in website navbar
// ─────────────────────────────────────────
const generateLogoSVG = (businessName, industry, primaryColor, secondaryColor) => {
  const iconSVG  = getIconSVG(industry, primaryColor, secondaryColor);
  const fontSize = businessName.length > 15 ? 18 : businessName.length > 10 ? 20 : 22;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 60" width="280" height="60">
  <g transform="translate(5, 5) scale(0.52)">
    ${iconSVG}
  </g>
  <text x="65" y="30" font-family="Arial,sans-serif" font-size="${fontSize}" font-weight="700" fill="${primaryColor}">${businessName}</text>
  <text x="65" y="48" font-family="Arial,sans-serif" font-size="10" font-weight="400" letter-spacing="2" fill="${secondaryColor}" opacity="0.85">${industry.toUpperCase()}</text>
  <line x1="65" y1="54" x2="${65 + Math.min(businessName.length * 11, 200)}" y2="54" stroke="${secondaryColor}" stroke-width="1.5" opacity="0.5"/>
</svg>`;
};

// ─────────────────────────────────────────
// Build prompt for LIGHT theme website
// with embedded SVG logo in navbar
// ─────────────────────────────────────────
const buildLightPrompt = ({ businessName, industry, targetAudience, colorTheme, secondaryColor, images, logoSVG }) => `
You are a senior web developer. Generate a complete LIGHT THEME website using Tailwind CSS.

Business: ${businessName} | Industry: ${industry} | Audience: ${targetAudience} | Primary: ${colorTheme}

IMAGE URLS (copy exactly):
Hero: ${images.hero} | About: ${images.about} | S1: ${images.s1} | S2: ${images.s2} | S3: ${images.s3}

LOGO SVG (embed this exactly in navbar — do not change it):
${logoSVG}

BUILD THESE 6 SECTIONS:

1. NAVBAR (class="bg-white shadow-md sticky top-0 z-50 px-8 py-3 flex justify-between items-center"):
   - LEFT SIDE: paste the LOGO SVG exactly as given above — this is the business logo
   - RIGHT SIDE: nav links Home About Services Contact in text-gray-600

2. HERO (style="background-color:${colorTheme}" class="py-24"):
   grid grid-cols-2 gap-12 items-center max-w-6xl mx-auto px-8
   Left: h1 white text-5xl font-bold, p white text-xl mt-4, CTA button bg-white style="color:${colorTheme}" px-8 py-3 rounded-xl font-bold mt-8
   Right: <img src="${images.hero}" class="rounded-2xl shadow-2xl w-full h-80 object-cover">

3. ABOUT (class="bg-white py-20"):
   max-w-6xl mx-auto px-8 grid grid-cols-2 gap-12 items-center
   Left: <img src="${images.about}" class="rounded-2xl shadow-xl w-full h-72 object-cover">
   Right: h2 text-4xl font-bold text-gray-900, 2 paragraphs text-gray-600

4. SERVICES (class="bg-gray-50 py-20"):
   max-w-6xl mx-auto px-8
   h2 text-4xl font-bold text-center text-gray-900 mb-12
   grid grid-cols-3 gap-8 — each card: bg-white rounded-2xl shadow-md overflow-hidden
   <img> h-48 object-cover, then p-6 with title and description

5. CONTACT (class="bg-white py-20"):
   max-w-2xl mx-auto px-8 text-center
   Form: name, email, textarea inputs — border rounded-xl p-3 w-full mb-4
   Button: style="background-color:${colorTheme}" text-white px-8 py-3 rounded-xl font-bold w-full

6. FOOTER (class="bg-gray-900 text-white py-10 text-center"):
   Business name, tagline, copyright 2025

RULES:
- Use class= not className= (plain HTML only)
- Embed the LOGO SVG exactly as given in navbar
- All images need object-cover + fixed height
- Return ONLY HTML starting with <div> — no markdown
`.trim();

// ─────────────────────────────────────────
// Build prompt for DARK theme website
// with embedded SVG logo in navbar
// ─────────────────────────────────────────
const buildDarkPrompt = ({ businessName, industry, targetAudience, colorTheme, secondaryColor, images, logoSVG }) => `
You are a senior web developer. Generate a complete DARK THEME website using Tailwind CSS.

Business: ${businessName} | Industry: ${industry} | Audience: ${targetAudience} | Accent: ${colorTheme}

IMAGE URLS (copy exactly):
Hero: ${images.hero} | About: ${images.about} | S1: ${images.s1} | S2: ${images.s2} | S3: ${images.s3}

LOGO SVG (embed this exactly in navbar — do not change it):
${logoSVG}

DARK THEME COLORS:
Page bg: #0b0f1a | Card: #161e2e | Surface: #0f1522 | Border: #252f45
Primary text: #dde3f0 | Secondary: #aab4cc | Accent: ${colorTheme}

BUILD THESE 6 SECTIONS:

1. NAVBAR (style="background-color:#0f1522;border-bottom:1px solid #252f45" class="sticky top-0 z-50 px-8 py-3 flex justify-between items-center"):
   - LEFT SIDE: paste the LOGO SVG exactly as given above
   - RIGHT SIDE: nav links style="color:#aab4cc" Home About Services Contact

2. HERO (style="background-color:#0b0f1a;border-bottom:1px solid #252f45" class="py-24"):
   max-w-6xl mx-auto px-8 grid grid-cols-2 gap-12 items-center
   Left: h1 style="color:#dde3f0" text-5xl font-bold, p style="color:#aab4cc" text-xl mt-4
   Two buttons: style="background-color:${colorTheme}" text-white px-8 py-3 rounded-xl font-bold
   Right: <img src="${images.hero}" style="border:1px solid #252f45" class="rounded-2xl w-full h-80 object-cover">

3. ABOUT (style="background-color:#0f1522" class="py-20"):
   max-w-6xl mx-auto px-8 grid grid-cols-2 gap-12 items-center
   Left: <img src="${images.about}" class="rounded-2xl w-full h-72 object-cover">
   Right: h2 style="color:#dde3f0" text-4xl font-bold, 2 paragraphs style="color:#aab4cc"

4. SERVICES (style="background-color:#0b0f1a" class="py-20"):
   max-w-6xl mx-auto px-8
   h2 style="color:#dde3f0" text-4xl font-bold text-center mb-12
   grid grid-cols-3 gap-8 — each card style="background-color:#161e2e;border:1px solid #252f45" rounded-2xl overflow-hidden
   <img> h-48 object-cover, then p-6 with h3 style="color:#dde3f0" and p style="color:#aab4cc"

5. CONTACT (style="background-color:#0f1522;border-top:1px solid #252f45" class="py-20"):
   max-w-2xl mx-auto px-8
   div style="background-color:#161e2e;border:1px solid #252f45" class="rounded-2xl p-8"
   inputs style="background-color:#0f1522;border:1.5px solid #252f45;color:#dde3f0" rounded-xl p-3 w-full mb-4
   button style="background-color:${colorTheme}" text-white py-3 rounded-xl font-bold w-full

6. FOOTER (style="background-color:#080c14;border-top:1px solid #252f45" class="py-10 text-center"):
   Business name style="color:${colorTheme}", tagline style="color:#6b7a99", copyright

RULES:
- Use class= not className= (plain HTML only)
- Embed the LOGO SVG exactly as given in navbar
- All images need object-cover + fixed height
- Return ONLY HTML starting with <div> — no markdown
`.trim();

// ─────────────────────────────────────────
// @POST /api/website/generate
// Generates website + auto-embeds logo in navbar
// ─────────────────────────────────────────
const generateWebsite = async (req, res) => {
  try {
    const {
      businessName,
      industry,
      targetAudience,
      colorTheme,
      secondaryColor = '#00d4aa',
      theme          = 'light',
    } = req.body;

    // Validate required fields
    if (!businessName || !industry) {
      return res.status(400).json({
        success: false,
        message: 'Business name and industry are required',
      });
    }

    console.log(`🌐 Generating website: ${businessName} | ${industry} | theme: ${theme}`);

    // Step 1 — Generate SVG logo automatically
    console.log('🎨 Auto-generating logo...');
    const logoSVG = generateLogoSVG(businessName, industry, colorTheme, secondaryColor);

    // Step 2 — Fetch industry-relevant images from Pexels
    console.log('🖼️  Fetching images...');
    const kw = getKeywords(industry);
    const [heroImg, aboutImg, s1Img, s2Img, s3Img] = await Promise.all([
      fetchPexelsImage(kw.hero),
      fetchPexelsImage(kw.about, 600, 400),
      fetchPexelsImage(kw.s1,    400, 250),
      fetchPexelsImage(kw.s2,    400, 250),
      fetchPexelsImage(kw.s3,    400, 250),
    ]);

    const images = { hero: heroImg, about: aboutImg, s1: s1Img, s2: s2Img, s3: s3Img };

    // Step 3 — Choose dark or light prompt
    const promptFn = theme === 'dark' ? buildDarkPrompt : buildLightPrompt;
    const prompt   = promptFn({
      businessName,
      industry,
      targetAudience,
      colorTheme,
      secondaryColor,
      images,
      logoSVG,
    });

    // Step 4 — Generate full website HTML using OpenAI
    console.log('🤖 Generating website HTML...');
    const completion = await openai.chat.completions.create({
      model: 'gpt-4.1-nano',
      messages: [
        {
          role: 'system',
          content: `You are an expert HTML + Tailwind CSS developer.
RULES:
- Plain HTML — use class= not className=
- Embed the provided SVG logo EXACTLY in the navbar
- Use EXACT image URLs from prompt
- All images need object-cover + height class
- Return ONLY raw HTML starting with <div>`,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.6,
      max_tokens:  3500,
    });

    const raw = completion?.choices?.[0]?.message?.content;

    if (!raw) {
      return res.status(500).json({
        success: false,
        message: 'AI returned an empty response. Please try again.',
      });
    }

    // Clean markdown fences if present
    const code = raw
      .replace(/```html\n?/g, '')
      .replace(/```jsx\n?/g,  '')
      .replace(/```\n?/g,     '')
      .trim();

    // Increment user's website generation counter
    await User.findByIdAndUpdate(req.user._id, { $inc: { websitesGenerated: 1 } });

    console.log('✅ Website + Logo generated successfully!');

    res.json({
      success: true,
      code,
      logoSVG,   // Also return logo SVG separately for download
      metadata: {
        businessName,
        industry,
        theme,
        generatedAt: new Date().toISOString(),
      },
    });

  } catch (error) {
    console.error('❌ Website generation error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { generateWebsite };