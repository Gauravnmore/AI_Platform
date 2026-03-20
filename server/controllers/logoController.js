const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─────────────────────────────────────────
// Industry-specific icon shapes for logos
// ─────────────────────────────────────────
const getIconForIndustry = (industry) => {
  const icons = {
    'Technology':  '<!-- Circuit dots --><circle cx="40" cy="50" r="6" fill="${primary}"/><circle cx="70" cy="50" r="6" fill="${primary}"/><circle cx="55" cy="30" r="6" fill="${secondary}"/><line x1="40" y1="50" x2="55" y2="30" stroke="${primary}" stroke-width="3"/><line x1="70" y1="50" x2="55" y2="30" stroke="${primary}" stroke-width="3"/><line x1="40" y1="50" x2="70" y2="50" stroke="${secondary}" stroke-width="2"/>',
    'Healthcare':  '<!-- Medical cross --><rect x="42" y="28" width="12" height="36" rx="3" fill="${primary}"/><rect x="28" y="42" width="36" height="12" rx="3" fill="${primary}"/>',
    'Education':   '<!-- Book --><rect x="28" y="28" width="36" height="44" rx="3" fill="${primary}"/><rect x="30" y="30" width="16" height="40" rx="2" fill="${secondary}"/><line x1="46" y1="30" x2="46" y2="70" stroke="${primary}" stroke-width="2"/>',
    'Finance':     '<!-- Chart bars --><rect x="28" y="55" width="10" height="17" rx="2" fill="${primary}"/><rect x="42" y="42" width="10" height="30" rx="2" fill="${secondary}"/><rect x="56" y="32" width="10" height="40" rx="2" fill="${primary}"/>',
    'Retail':      '<!-- Shopping bag --><path d="M35 35 h26 l-5 32 H40 Z" fill="${primary}" rx="3"/><path d="M42 35 c0-8 12-8 12 0" fill="none" stroke="${secondary}" stroke-width="3" stroke-linecap="round"/>',
    'Restaurant':  '<!-- Fork and knife --><line x1="38" y1="26" x2="38" y2="74" stroke="${primary}" stroke-width="4" stroke-linecap="round"/><line x1="34" y1="26" x2="34" y2="42" stroke="${primary}" stroke-width="3" stroke-linecap="round"/><line x1="42" y1="26" x2="42" y2="42" stroke="${primary}" stroke-width="3" stroke-linecap="round"/><path d="M57 26 c8 0 8 20 0 20 v28" fill="none" stroke="${secondary}" stroke-width="4" stroke-linecap="round"/>',
    'Real Estate': '<!-- House --><polygon points="50,24 24,48 76,48" fill="${primary}"/><rect x="32" y="48" width="36" height="28" fill="${secondary}"/><rect x="44" y="58" width="12" height="18" fill="${primary}"/>',
    'SaaS':        '<!-- Cloud --><ellipse cx="50" cy="52" rx="26" ry="16" fill="${primary}"/><ellipse cx="38" cy="48" rx="14" ry="14" fill="${primary}"/><ellipse cx="62" cy="46" rx="12" ry="12" fill="${primary}"/>',
    'Marketing':   '<!-- Megaphone --><polygon points="30,42 30,58 48,62 48,38" fill="${primary}"/><rect x="22" y="44" width="10" height="12" rx="2" fill="${secondary}"/><path d="M48 50 c8-4 18-10 22-20" fill="none" stroke="${primary}" stroke-width="3" stroke-linecap="round"/>',
    'Legal':       '<!-- Scale --><line x1="50" y1="24" x2="50" y2="74" stroke="${primary}" stroke-width="4" stroke-linecap="round"/><line x1="28" y1="38" x2="72" y2="38" stroke="${primary}" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="52" rx="10" ry="6" fill="${secondary}"/><ellipse cx="68" cy="52" rx="10" ry="6" fill="${secondary}"/><line x1="32" y1="38" x2="32" y2="46" stroke="${primary}" stroke-width="2"/><line x1="68" y1="38" x2="68" y2="46" stroke="${primary}" stroke-width="2"/>',
    'Fitness':     '<!-- Dumbbell --><rect x="22" y="44" width="12" height="12" rx="3" fill="${primary}"/><rect x="62" y="44" width="12" height="12" rx="3" fill="${primary}"/><rect x="34" y="47" width="28" height="6" rx="2" fill="${secondary}"/>',
    'Travel':      '<!-- Airplane --><path d="M50 28 L58 50 L76 46 L68 52 L76 58 L58 54 L50 72 L42 54 L24 58 L32 52 L24 46 L42 50 Z" fill="${primary}"/>',
  };

  return icons[industry] || `<circle cx="50" cy="50" r="26" fill="\${primary}"/><text x="50" y="56" font-family="Arial" font-size="20" font-weight="bold" text-anchor="middle" fill="white">${industry[0]}</text>`;
};

// ─────────────────────────────────────────
// Build complete SVG logo directly
// Instead of asking AI to write SVG (which causes text cut issues)
// AI only generates tagline and font style
// ─────────────────────────────────────────
const buildDirectSVG = ({ businessName, industry, style, primaryColor, secondaryColor }) => {
  // Font settings based on style
  const fontSettings = {
    'Minimal':  { weight: '300', size: '28', family: 'Georgia, serif',          letterSpacing: '4' },
    'Modern':   { weight: '700', size: '30', family: 'Arial, sans-serif',        letterSpacing: '1' },
    'Bold':     { weight: '900', size: '34', family: 'Impact, sans-serif',       letterSpacing: '2' },
    'Playful':  { weight: '700', size: '28', family: '"Comic Sans MS", cursive', letterSpacing: '1' },
  };

  const font   = fontSettings[style] || fontSettings['Modern'];
  const iconSvg = getIconForIndustry(industry)
    .replace(/\${primary}/g,   primaryColor)
    .replace(/\${secondary}/g, secondaryColor);

  // Calculate text position based on name length
  const nameLength = businessName.length;
  const fontSize   = nameLength > 15 ? 22 : nameLength > 10 ? 26 : font.size;

  // Build complete SVG
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" width="400" height="120">
  <!-- Background -->
  <rect width="400" height="120" fill="transparent"/>
  
  <!-- Icon Area (left side) -->
  <g transform="translate(10, 10) scale(0.833)">
    ${iconSvg}
  </g>
  
  <!-- Business Name Text -->
  <text 
    x="120" 
    y="58" 
    font-family="${font.family}"
    font-size="${fontSize}"
    font-weight="${font.weight}"
    letter-spacing="${font.letterSpacing}"
    fill="${primaryColor}"
  >${businessName}</text>
  
  <!-- Industry Tagline -->
  <text 
    x="120" 
    y="82" 
    font-family="Arial, sans-serif"
    font-size="13"
    font-weight="400"
    letter-spacing="2"
    fill="${secondaryColor}"
    opacity="0.85"
  >${industry.toUpperCase()}</text>
  
  <!-- Decorative accent line -->
  <line 
    x1="120" y1="90" 
    x2="${120 + Math.min(businessName.length * 14, 250)}" y2="90" 
    stroke="${secondaryColor}" 
    stroke-width="2" 
    opacity="0.5"
  />
</svg>`;

  return svg;
};

// ─────────────────────────────────────────
// @POST /api/logo/generate
// Generate SVG logo — direct + AI variant
// ─────────────────────────────────────────
const generateLogo = async (req, res) => {
  try {
    const {
      businessName,
      industry,
      style          = 'Modern',
      primaryColor   = '#5c6bff',
      secondaryColor = '#00d4aa',
    } = req.body;

    // Validate required fields
    if (!businessName || !industry) {
      return res.status(400).json({
        success: false,
        message: 'Business name and industry are required',
      });
    }

    console.log(`🎨 Generating logo: ${businessName} | ${industry} | ${style}`);

    // Generate logo directly using SVG templates
    // This ensures full business name is always shown
    const svg = buildDirectSVG({
      businessName,
      industry,
      style,
      primaryColor,
      secondaryColor,
    });

    console.log('✅ Logo generated successfully');

    res.json({
      success: true,
      svg,
      metadata: {
        businessName,
        industry,
        style,
        primaryColor,
        secondaryColor,
        generatedAt: new Date().toISOString(),
      },
    });

  } catch (error) {
    console.error('❌ Logo generation error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { generateLogo };