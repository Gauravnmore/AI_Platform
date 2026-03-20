import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Generator.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Available industry options
const INDUSTRIES = [
  'Technology', 'Healthcare', 'Education', 'Finance',
  'Retail', 'Restaurant', 'Real Estate', 'SaaS',
  'Marketing', 'Legal', 'Fitness', 'Travel',
];

const Generator = () => {
  // ─────────────────────────────────────────
  // State — form fields, loading, generated output
  // ─────────────────────────────────────────
  const [form, setForm] = useState({
    businessName:   '',
    industry:       '',
    targetAudience: '',
    colorTheme:     '#5c6bff',
    secondaryColor: '#00d4aa',
  });

  const [loading,       setLoading]       = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [generatedLogo, setGeneratedLogo] = useState(''); // Auto-generated logo SVG
  const [previewHtml,   setPreviewHtml]   = useState('');
  const [activeTab,     setActiveTab]     = useState('preview'); // 'preview' | 'code'

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ─────────────────────────────────────────
  // Convert JSX to HTML and wrap in preview page
  // Handles className → class conversion for browser
  // ─────────────────────────────────────────
  const buildPreview = (code) => {
    // Convert React JSX to plain HTML for iframe preview
    const html = code
      .replace(/className=/g, "class=")
      .replace(/style=\{\{([^}]*)\}\}/g, (match, styleContent) => {
        try {
          const styleStr = styleContent
            .replace(/(\w+):\s*['"](.*?)['"]/g, (m, prop, val) => {
              const kebab = prop.replace(/([A-Z])/g, '-').toLowerCase();
              return `${kebab}: ${val}`;
            })
            .replace(/,\s*/g, '; ');
          return `style="${styleStr}"`;
        } catch { return 'style=""'; }
      })
      .replace(/\{['"](.*?)['"]/g, '')
      .replace(/\{[`]([^`]*)[`]\}/g, '')
      .replace(/\{[^{}]*\}/g, '');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; font-family: system-ui, sans-serif; }
    img { max-width: 100%; }
  </style>
</head>
<body>
${html}
</body>
</html>`;
  };

  // ─────────────────────────────────────────
  // Generate website + auto logo via API
  // ─────────────────────────────────────────
  const handleGenerate = async () => {
    // Validate required fields
    if (!form.businessName || !form.industry || !form.targetAudience) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setGeneratedCode('');
    setGeneratedLogo('');
    setPreviewHtml('');

    try {
      const { data } = await axios.post(`${API}/website/generate`, form);

      if (data.success) {
        setGeneratedCode(data.code);
        setGeneratedLogo(data.logoSVG || '');
        setPreviewHtml(buildPreview(data.code));
        setActiveTab('preview');
        toast.success('Website + Logo generated! 🎉');
      } else {
        toast.error(data.message || 'Generation failed');
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || 'Server error. Is the backend running?'
      );
    } finally {
      setLoading(false);
    }
  };

  // Copy full HTML to clipboard
  const handleCopy = () => {
    if (!generatedCode) return toast.error('Please generate a website first');
    navigator.clipboard.writeText(buildPreview(generatedCode));
    toast.success('Code copied to clipboard!');
  };

  // Download generated website as HTML file
  const handleDownload = () => {
    if (!generatedCode) return toast.error('Please generate a website first');
    const blob = new Blob([buildPreview(generatedCode)], { type: 'text/html' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `${form.businessName.replace(/\s+/g, '-').toLowerCase()}.html`;
    a.click();
    toast.success('Website downloaded!');
  };

  // Download auto-generated logo as SVG
  const handleDownloadLogo = () => {
    if (!generatedLogo) return toast.error('Please generate a website first');
    const blob = new Blob([generatedLogo], { type: 'image/svg+xml' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `${form.businessName.replace(/\s+/g, '-').toLowerCase()}-logo.svg`;
    a.click();
    toast.success('Logo SVG downloaded!');
  };

  // Download logo as PNG
  const handleDownloadLogoPNG = () => {
    if (!generatedLogo) return toast.error('Please generate a website first');
    const canvas  = document.createElement('canvas');
    canvas.width  = 560;
    canvas.height = 120;
    const ctx     = canvas.getContext('2d');

    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const img     = new Image();
    const svgBlob = new Blob([generatedLogo], { type: 'image/svg+xml;charset=utf-8' });
    const url     = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const a    = document.createElement('a');
      a.download = `${form.businessName.replace(/\s+/g, '-').toLowerCase()}-logo.png`;
      a.href     = canvas.toDataURL('image/png');
      a.click();
      toast.success('Logo PNG downloaded!');
    };
    img.src = url;
  };

  // ─────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────
  return (
    <div className="gen-layout">

      {/* ── Left: Business Details Form ── */}
      <div className="gen-form-panel">
        <div className="panel-head">
          <h2>🏢 Business Details</h2>
          <p>Fill in the details to generate your website + logo</p>
        </div>

        <div className="form-fields">

          {/* Business Name */}
          <div className="field">
            <label>Business Name <span className="req">*</span></label>
            <input
              type="text"
              name="businessName"
              placeholder="e.g., TechFlow Solutions"
              value={form.businessName}
              onChange={handleChange}
            />
          </div>

          {/* Industry */}
          <div className="field">
            <label>Industry <span className="req">*</span></label>
            <select name="industry" value={form.industry} onChange={handleChange}>
              <option value="">Select Industry</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          {/* Target Audience */}
          <div className="field">
            <label>Target Audience <span className="req">*</span></label>
            <input
              type="text"
              name="targetAudience"
              placeholder="e.g., Small businesses, students"
              value={form.targetAudience}
              onChange={handleChange}
            />
          </div>

          {/* Primary Color */}
          <div className="field">
            <label>Primary Color</label>
            <div className="color-row">
              <input
                type="color"
                name="colorTheme"
                value={form.colorTheme}
                onChange={handleChange}
                className="color-picker"
              />
              <span className="color-hex">{form.colorTheme}</span>
            </div>
          </div>

          {/* Secondary Color — used in logo */}
          <div className="field">
            <label>Secondary Color <span className="logo-tag">Logo</span></label>
            <div className="color-row">
              <input
                type="color"
                name="secondaryColor"
                value={form.secondaryColor}
                onChange={handleChange}
                className="color-picker"
              />
              <span className="color-hex">{form.secondaryColor}</span>
            </div>
          </div>

        </div>

        {/* Auto logo notice */}
        <div className="auto-logo-notice">
          🎨 Logo auto-generates with website
        </div>

        {/* Generate Button */}
        <button className="btn-generate" onClick={handleGenerate} disabled={loading}>
          {loading
            ? <><span className="spinner-sm" /> Generating…</>
            : '✨ Generate Website + Logo'}
        </button>

        {loading && <p className="gen-hint">Generating website + logo… 15–30 seconds</p>}

        {/* Logo Download Section — shown after generation */}
        {generatedLogo && (
          <div className="logo-section fade-up">
            <p className="logo-section-title">🎨 Your Logo</p>

            {/* Logo Preview */}
            <div
              className="logo-preview-mini"
              dangerouslySetInnerHTML={{ __html: generatedLogo }}
            />

            {/* Logo Download Buttons */}
            <div className="logo-download-btns">
              <button className="btn-logo-dl" onClick={handleDownloadLogo}>
                ⬇ SVG
              </button>
              <button className="btn-logo-dl" onClick={handleDownloadLogoPNG}>
                ⬇ PNG
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Right: Preview & Code Output ── */}
      <div className="gen-output-panel">

        {/* Tab bar */}
        <div className="output-topbar">
          <div className="output-tabs">
            <button
              className={`out-tab ${activeTab === 'preview' ? 'active' : ''}`}
              onClick={() => setActiveTab('preview')}
            >
              👁 Preview
            </button>
            <button
              className={`out-tab ${activeTab === 'code' ? 'active' : ''}`}
              onClick={() => setActiveTab('code')}
            >
              {'</>'} Code
            </button>
          </div>

          {/* Action buttons */}
          {generatedCode && (
            <div className="output-actions">
              <button className="btn-act" onClick={handleCopy}>📋 Copy</button>
              <button className="btn-act" onClick={handleDownload}>⬇ Download</button>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="output-body">

          {/* Loading State */}
          {loading && (
            <div className="out-loading">
              <div className="spinner" />
              <p>AI is building your website + logo…</p>
              <span>Please wait 15–30 seconds</span>
            </div>
          )}

          {/* Preview Tab */}
          {!loading && activeTab === 'preview' && (
            previewHtml
              ? <iframe
                  title="Website Preview"
                  srcDoc={previewHtml}
                  className="preview-frame"
                  sandbox="allow-scripts allow-same-origin"
                />
              : <div className="out-empty">
                  <div className="empty-ico">🌐</div>
                  <p>Preview will appear here</p>
                  <span>Fill in the form and click Generate</span>
                </div>
          )}

          {/* Code Tab */}
          {!loading && activeTab === 'code' && (
            generatedCode
              ? <pre className="code-block">{generatedCode}</pre>
              : <div className="out-empty">
                  <div className="empty-ico">{'</>'}</div>
                  <p>Generated code will appear here</p>
                </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default Generator;