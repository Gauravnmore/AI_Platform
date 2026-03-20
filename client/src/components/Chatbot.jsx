import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Chatbot.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ICP_FIELDS = [
  { key: 'industry',     icon: '🏭', label: 'Industry'      },
  { key: 'companySize',  icon: '👥', label: 'Company Size'  },
  { key: 'geography',    icon: '🌍', label: 'Geography'     },
  { key: 'fundingStage', icon: '💰', label: 'Funding Stage' },
  { key: 'hiringIntent', icon: '📋', label: 'Hiring Intent' },
  { key: 'aiRelevance',  icon: '🤖', label: 'AI Relevance'  },
  { key: 'techStack',    icon: '⚙️',  label: 'Tech Stack'   },
  { key: 'painPoints',   icon: '🎯', label: 'Pain Points'   },
];

const Chatbot = () => {
  const [messages,    setMessages]    = useState([]);
  const [input,       setInput]       = useState('');
  const [typing,      setTyping]      = useState(false);
  const [icp,         setIcp]         = useState(null);
  const [companies,   setCompanies]   = useState([]);
  const [discovering, setDiscovering] = useState(false);
  const [started,     setStarted]     = useState(false);

  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // ── Start chat ────────────────────────────────────
  const startChat = async () => {
    setStarted(true);
    setTyping(true);

    const initial = [{ role: 'user', content: 'Hello, I want to define my ICP.' }];

    try {
      const { data } = await axios.post(`${API}/chatbot/chat`, {
        messages: initial,
        icpData:  {},
      });

      if (data.success) {
        setMessages([
          ...initial,
          { role: 'assistant', content: data.reply },
        ]);
      }
    } catch {
      const fallback = "Hi! I'm your ICP Discovery Agent. Let's define your Ideal Customer Profile. What industry are you targeting?";
      setMessages([
        { role: 'user', content: 'Hello, I want to define my ICP.' },
        { role: 'assistant', content: fallback },
      ]);
    } finally {
      setTyping(false);
      inputRef.current?.focus();
    }
  };

  // ── Send message ──────────────────────────────────
  const sendMessage = async () => {
    const text = input.trim();
    if (!text || typing) return;

    const userMsg     = { role: 'user', content: text };
    const updatedMsgs = [...messages, userMsg];

    setInput('');
    setMessages(updatedMsgs);
    setTyping(true);

    try {
      const { data } = await axios.post(`${API}/chatbot/chat`, {
        messages: updatedMsgs,
        icpData:  icp,
      });

      if (data.success) {
        setMessages([
          ...updatedMsgs,
          { role: 'assistant', content: data.reply },
        ]);

        // ── ICP Complete check ──
        if (data.extractedICP) {
          // Server ne successfully extract kela
          setIcp(data.extractedICP);
          toast.success('ICP Profile complete! 🎯');
        } else if (data.reply && data.reply.includes('ICP_COMPLETE')) {
          // Fallback: client side madhe JSON extract kara
          const match = data.reply.match(/```json\n?([\s\S]*?)\n?```/);
          if (match) {
            try {
              const parsed = JSON.parse(match[1].trim());
              setIcp(parsed);
              toast.success('ICP Profile complete! 🎯');
            } catch (e) {
              console.error('Client JSON parse failed:', e);
            }
          }
        }
      }
    } catch (err) {
      toast.error('Message send failed. Backend check kara.');
      setMessages(updatedMsgs);
    } finally {
      setTyping(false);
      inputRef.current?.focus();
    }
  };

  // ── Reset ─────────────────────────────────────────
  const resetChat = () => {
    setMessages([]);
    setIcp(null);
    setCompanies([]);
    setStarted(false);
  };

  // ── Discover Companies ────────────────────────────
  const discoverCompanies = async () => {
    if (!icp) return toast.error('Aadhi ICP complete kara');
    setDiscovering(true);
    setCompanies([]);
    try {
      const { data } = await axios.post(`${API}/chatbot/discover`, { icp });
      if (data.success) {
        setCompanies(data.companies);
        toast.success(`${data.companies.length} companies found!`);
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Discovery failed');
    } finally {
      setDiscovering(false);
    }
  };

  // Clean display text — ICP_COMPLETE prefix aani JSON block remove kara
  const cleanText = (content) => {
    return content
      .replace(/ICP_COMPLETE/g, '')
      .replace(/```json[\s\S]*?```/g, '')
      .replace(/^\s*\n/gm, '')
      .trim();
  };

  return (
    <div className="icp-layout">

      {/* ── Left: Chat Panel ── */}
      <div className="chat-panel">

        {/* Chat Header */}
        <div className="chat-header">
          <div className="bot-av">🤖</div>
          <div className="chat-header-info">
            <h3>ICP Discovery Agent</h3>
            <span className={started ? 'status-on' : 'status-off'}>
              {started ? '● Active' : '○ Ready'}
            </span>
          </div>
          {started && (
            <button className="btn-reset" onClick={resetChat}>↩ Reset</button>
          )}
        </div>

        {/* Messages Area */}
        <div className="messages-area">

          {/* Start screen */}
          {!started && (
            <div className="start-screen">
              <div className="start-icon">🎯</div>
              <h3>ICP &amp; Account Discovery</h3>
              <p>
                Ideal Customer Profile define karnya sathi AI shat bola.
                Sagale 8 criteria collect zhale ki matching companies shodhu.
              </p>
              <div className="criteria-chips">
                {ICP_FIELDS.map((f) => (
                  <span key={f.key} className="criteria-chip">
                    {f.icon} {f.label}
                  </span>
                ))}
              </div>
              <button className="btn-start" onClick={startChat}>
                Start ICP Interview →
              </button>
            </div>
          )}

          {/* Chat messages */}
          {started && messages.map((msg, i) => {
            if (msg.role === 'user') {
              // User message — ICP_COMPLETE text hide kara
              const userText = msg.content.replace(/ICP_COMPLETE/g, '').trim();
              if (!userText) return null;
              return (
                <div key={i} className="msg msg-user fade-up">
                  <div className="bubble">{userText}</div>
                </div>
              );
            }

            const display = cleanText(msg.content);
            if (!display) return null;

            return (
              <div key={i} className="msg msg-bot fade-up">
                <div className="msg-av">🤖</div>
                <div
                  className="bubble"
                  dangerouslySetInnerHTML={{
                    __html: display
                      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/\n/g, '<br/>'),
                  }}
                />
              </div>
            );
          })}

          {/* Typing indicator */}
          {typing && (
            <div className="msg msg-bot fade-up">
              <div className="msg-av">🤖</div>
              <div className="typing-dots">
                <span /><span /><span />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Row */}
        {started && (
          <div className="chat-input-row">
            <input
              ref={inputRef}
              className="chat-input"
              type="text"
              placeholder={icp ? 'ICP complete! Follow-up kara…' : 'Tumche answer type kara…'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              disabled={typing}
            />
            <button
              className="btn-send"
              onClick={sendMessage}
              disabled={typing || !input.trim()}
            >
              {typing ? <span className="spinner-sm" /> : '→'}
            </button>
          </div>
        )}
      </div>

      {/* ── Right: Results Panel ── */}
      <div className="results-panel">

        {/* ICP Profile Card */}
        {icp ? (
          <div className="icp-card fade-up">
            <div className="icp-card-top">
              <h3>✅ Your ICP Profile</h3>
              <span className="badge-done">Complete</span>
            </div>

            <div className="icp-fields-grid">
              {ICP_FIELDS.map((f) => (
                <div key={f.key} className="icp-field-item">
                  <span className="icp-field-icon">{f.icon}</span>
                  <div>
                    <p className="icp-field-label">{f.label}</p>
                    <p className="icp-field-val">
                      {Array.isArray(icp[f.key])
                        ? icp[f.key].join(', ')
                        : (icp[f.key] || '—')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="btn-discover"
              onClick={discoverCompanies}
              disabled={discovering}
            >
              {discovering
                ? <><span className="spinner-sm" /> Searching…</>
                : '🔍 Find Matching Companies'}
            </button>
          </div>
        ) : (
          <div className="results-empty">
            <div className="empty-ico">📋</div>
            <p>ICP profile yethey disel</p>
            <span>Chat interview complete kara</span>
          </div>
        )}

        {/* Discovering loader */}
        {discovering && (
          <div className="discovering fade-up">
            <div className="spinner" />
            <p>Matching accounts shodhat aahe…</p>
          </div>
        )}

        {/* Companies Grid */}
        {companies.length > 0 && (
          <div className="companies-section fade-up">
            <div className="companies-top">
              <h3>🏢 Matching Companies</h3>
              <span className="count-badge">{companies.length} found</span>
            </div>
            <div className="companies-grid">
              {companies.map((c, i) => (
                <CompanyCard key={i} company={c} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

/* ── Company Card ─────────────────────────────────── */
const CompanyCard = ({ company: c }) => {
  const scoreClass =
    c.matchScore >= 85 ? 'score-high'
    : c.matchScore >= 70 ? 'score-mid'
    : 'score-low';

  const tech  = Array.isArray(c.techStack)  ? c.techStack.join(', ')  : c.techStack;
  const pains = Array.isArray(c.painPoints) ? c.painPoints            : [c.painPoints];

  return (
    <div className="company-card fade-up">
      <div className="cc-top">
        <div>
          <h4 className="cc-name">{c.name}</h4>
          <p className="cc-industry">{c.industry}</p>
        </div>
        <div className={`match-badge ${scoreClass}`}>{c.matchScore}%</div>
      </div>

      <div className="cc-meta">
        <span>👥 {c.size}</span>
        <span>📍 {c.location}</span>
        <span>💰 {c.fundingStage}</span>
      </div>

      <p className="cc-tech">⚙️ {tech}</p>

      <div className="cc-pains">
        {pains.slice(0, 2).map((p, i) => (
          <span key={i} className="pain-chip">{p}</span>
        ))}
      </div>

      <p className="cc-why">💡 {c.why}</p>
    </div>
  );
};

export default Chatbot;