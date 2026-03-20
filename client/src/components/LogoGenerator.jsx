import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './LogoGenerator.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Available industry options
const INDUSTRIES = [
  'Technology', 'Healthcare', 'Education', 'Finance',
  'Retail', 'Restaurant', 'Real Estate', 'SaaS',
  'Marketing', 'Legal', 'Fitness', 'Travel',
];

// Logo style options
const STYLES = ['Minimal', 'Modern', 'Bold', 'Playful'];

const LogoGenerator = () => {
  // ─────────────────────────────────────────
  // State — form fields, loading, generated logo
  // ─────────────────────────────────────────
  const [form, setForm] = useState({
    businessName:   '',
    industry:       '',
    style:          'Modern',
    primaryColor:   '#5c6bff',
    secondaryColor: '#00d4aa',
  });

  const [loading,      setLoading]      = useState(false);
  const [generatedSVG, setGeneratedSVG] = useState('');

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ─────────────────────────────────────────
  // Generate logo via OpenAI API
  // ─────────────────────────────────────────
  const handleGenerate = async () => {
    // Validate required fields
    if (!form.businessName || !form.industry) {
      toast.error('Please enter business name and select industry');
      return;
    }

    setLoading(true);
    setGeneratedSVG('');

    try {
      const { data } = await axios.post(`${API}/logo/generate`, form);

      if (data.success) {
        setGeneratedSVG(data.svg);
        toast.success('Logo generated! 🎨');
      } else {
        toast.error(data.message || 'Logo generation failed');
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || 'Server error. Is the backend running?'
      );
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────
  // Download logo as SVG file
  // ─────────────────────────────────────────
  const handleDownloadSVG = () => {
    if (!generatedSVG) return toast.error('Please generate a logo first');
    const blob = new Blob([generatedSVG], { type: 'image/svg+xml' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `${form.businessName.replace(/\s+/g, '-').toLowerCase()}-logo.svg`;
    a.click();
    toast.success('SVG downloaded!');
  };

  // ─────────────────────────────────────────
  // Download logo as PNG file
  // Converts SVG to canvas then to PNG
  // ─────────────────────────────────────────
  const handleDownloadPNG = () => {
    if (!generatedSVG) return toast.error('Please generate a logo first');

    const canvas = document.createElement('canvas');
    canvas.width  = 800;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');

    // Draw white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Convert SVG to image and draw on canvas
    const img = new Image();
    const svgBlob = new Blob([generatedSVG], { type: 'image/svg+xml;charset=utf-8' });
    const url     = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);

      // Download as PNG
      const a    = document.createElement('a');
      a.download = `${form.businessName.replace(/\s+/g, '-').toLowerCase()}-logo.png`;
      a.href     = canvas.toDataURL('image/png');
      a.click();
      toast.success('PNG downloaded!');
    };

    img.src = url;
  };

  // ─────────────────────────────────────────
  // Copy SVG code to clipboard
  // ─────────────────────────────────────────
  const handleCopySVG = () => {
    if (!generatedSVG) return toast.error('Please generate a logo first');
    navigator.clipboard.writeText(generatedSVG);
    toast.success('SVG code copied!');
  };

  // ─────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────
  return (
    <div className="logo-layout">

      {/* ── Left: Logo Form ── */}
      <div className="logo-form-panel">
        <div className="panel-head">
          <h2>🎨 Logo Generator</h2>
          <p>Create a professional AI-generated logo</p>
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

          {/* Logo Style */}
          <div className="field">
            <label>Logo Style</label>
            <div className="style-grid">
              {STYLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`style-btn ${form.style === s ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, style: s })}
                >
                  {s === 'Minimal'  && '◻ '}
                  {s === 'Modern'   && '◆ '}
                  {s === 'Bold'     && '■ '}
                  {s === 'Playful'  && '● '}
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Color */}
          <div className="field">
            <label>Primary Color</label>
            <div className="color-row">
              <input
                type="color"
                name="primaryColor"
                value={form.primaryColor}
                onChange={handleChange}
                className="color-picker"
              />
              <span className="color-hex">{form.primaryColor}</span>
            </div>
          </div>

          {/* Secondary Color */}
          <div className="field">
            <label>Secondary Color</label>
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

        {/* Generate Button */}
        <button className="btn-generate" onClick={handleGenerate} disabled={loading}>
          {loading
            ? <><span className="spinner-sm" /> Generating…</>
            : '✨ Generate Logo'}
        </button>

        {loading && <p className="gen-hint">AI is designing your logo…</p>}
      </div>

      {/* ── Right: Logo Preview ── */}
      <div className="logo-output-panel">

        {/* Header with download actions */}
        <div className="output-topbar">
          <h2>👁 Logo Preview</h2>

          {/* Action buttons — only shown after generation */}
          {generatedSVG && (
            <div className="output-actions">
              <button className="btn-act" onClick={handleCopySVG}>📋 Copy SVG</button>
              <button className="btn-act" onClick={handleDownloadSVG}>⬇ SVG</button>
              <button className="btn-act" onClick={handleDownloadPNG}>⬇ PNG</button>
            </div>
          )}
        </div>

        {/* Preview Area */}
        <div className="logo-preview-area">

          {/* Loading state */}
          {loading && (
            <div className="out-loading">
              <div className="spinner" />
              <p>AI is designing your logo…</p>
              <span>This may take 10–20 seconds</span>
            </div>
          )}

          {/* Generated SVG preview */}
          {!loading && generatedSVG && (
            <div className="logo-result fade-up">

              {/* Light background preview */}
              <div className="logo-preview-box light">
                <p className="preview-label">Light Background</p>
                <div
                  className="svg-container"
                  dangerouslySetInnerHTML={{ __html: generatedSVG }}
                />
              </div>

              {/* Dark background preview */}
              <div className="logo-preview-box dark">
                <p className="preview-label">Dark Background</p>
                <div
                  className="svg-container"
                  dangerouslySetInnerHTML={{ __html: generatedSVG }}
                />
              </div>

            </div>
          )}

          {/* Empty state */}
          {!loading && !generatedSVG && (
            <div className="out-empty">
              <div className="empty-ico">🎨</div>
              <p>Your logo will appear here</p>
              <span>Fill in the form and click Generate</span>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default LogoGenerator;