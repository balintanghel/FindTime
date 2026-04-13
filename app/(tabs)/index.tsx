import { useState } from "react";

const COLORS = {
  purple: "#7C3AED",
  purpleLight: "#EDE9FE",
  purpleMid: "#C4B5FD",
  green: "#059669",
  greenLight: "#D1FAE5",
  amber: "#D97706",
  amberLight: "#FEF3C7",
  coral: "#E11D48",
  coralLight: "#FFE4E6",
  teal: "#0891B2",
  tealLight: "#CFFAFE",
  bg: "#0F0F13",
  surface: "#18181F",
  surface2: "#22222D",
  border: "rgba(255,255,255,0.08)",
  border2: "rgba(255,255,255,0.14)",
  text: "#F5F4FF",
  muted: "#8B8AA0",
};

const MEMBERS = [
  { id: 1, name: "You", initials: "AX", color: "#7C3AED", bg: "#2D1B69" },
  { id: 2, name: "Sam", initials: "SA", color: "#059669", bg: "#064E3B" },
  { id: 3, name: "Jordan", initials: "JO", color: "#D97706", bg: "#451A03" },
  { id: 4, name: "Casey", initials: "CA", color: "#E11D48", bg: "#4C0519" },
  { id: 5, name: "Riley", initials: "RI", color: "#0891B2", bg: "#0C4A6E" },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Sat"];
const TIMES = ["9am", "1pm", "5pm", "7pm"];

const INITIAL_SLOTS = {
  "Mon-9am": [2,3], "Mon-1pm": [1,2], "Mon-5pm": [3,4,5],
  "Tue-9am": [1,2,3], "Tue-1pm": [1,2,4], "Tue-5pm": [2,4,5], "Tue-7pm": [1,3,4,5],
  "Wed-9am": [2,4,5], "Wed-5pm": [1,3,5], "Wed-7pm": [1,2,4,5],
  "Thu-9am": [1,3,4], "Thu-1pm": [3,4,5], "Thu-7pm": [1,2,5],
  "Sat-9am": [1,2,3,4,5], "Sat-1pm": [1,2,3,4,5], "Sat-5pm": [1,2,3,4,5], "Sat-7pm": [1,2,4,5],
};

const PLANS = [
  { id: 1, emoji: "🎳", title: "Bowling + pizza night", venue: "Strike Zone", dist: "2.1km", price: "~€40/person", votes: [1,2,3], color: COLORS.purple },
  { id: 2, emoji: "🌅", title: "Rooftop bar & sunset", venue: "Sky Lounge", dist: "0.8km", price: "~€20/person", votes: [4], color: COLORS.amber },
  { id: 3, emoji: "🎲", title: "Board game café", venue: "Meeple House", dist: "1.4km", price: "~€12/person", votes: [1,3], color: COLORS.teal },
  { id: 4, emoji: "🍜", title: "Ramen & karaoke", venue: "Noodle Bar", dist: "1.9km", price: "~€25/person", votes: [2,4,5], color: COLORS.coral },
];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${COLORS.bg}; color: ${COLORS.text}; font-family: 'DM Sans', sans-serif; min-height: 100vh; }
  ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: ${COLORS.border2}; border-radius: 2px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100%{ opacity:1; } 50%{ opacity:0.5; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  .fade-up { animation: fadeUp 0.35s ease forwards; }
  .tab-btn { background: transparent; border: 1px solid ${COLORS.border}; border-radius: 999px; padding: 7px 18px; color: ${COLORS.muted}; font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
  .tab-btn:hover { border-color: ${COLORS.border2}; color: ${COLORS.text}; }
  .tab-btn.active { background: ${COLORS.purple}; border-color: ${COLORS.purple}; color: white; }
  .pill { display: inline-flex; align-items: center; gap: 4px; border-radius: 999px; padding: 3px 10px; font-size: 11px; font-weight: 500; }
`;

function Avatar({ member, size = 36, ring = false }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: member.bg, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.33, fontWeight: 600, color: member.color, fontFamily: "'DM Sans', sans-serif",
      border: ring ? `2px solid ${member.color}` : `1.5px solid ${COLORS.border2}`,
      flexShrink: 0,
    }}>{member.initials}</div>
  );
}

function Card({ children, style = {}, glow = false }) {
  return (
    <div style={{
      background: COLORS.surface, border: `1px solid ${COLORS.border}`,
      borderRadius: 16, padding: "1.25rem",
      boxShadow: glow ? `0 0 40px rgba(124,58,237,0.15)` : "none",
      ...style
    }}>{children}</div>
  );
}

function Label({ children }) {
  return <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: COLORS.muted, marginBottom: 10, fontFamily: "'Syne', sans-serif" }}>{children}</div>;
}

// ── GROUP TAB ──────────────────────────────────────────────────────────────
function GroupTab() {
  const [copied, setCopied] = useState(false);
  const copy = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, animation: "fadeUp 0.3s ease" }}>
      <Card glow>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>👥</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, fontFamily: "'Syne',sans-serif", color: COLORS.text }}>Weekend Squad</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 1 }}>5 members · created by you</div>
          </div>
        </div>
        <Label>Members</Label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {MEMBERS.map(m => (
            <div key={m.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <Avatar member={m} size={42} ring={m.id === 1} />
              <span style={{ fontSize: 10, color: m.id === 1 ? COLORS.purple : COLORS.muted }}>{m.name}</span>
            </div>
          ))}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <div onClick={copy} style={{ width: 42, height: 42, borderRadius: "50%", border: `1.5px dashed ${COLORS.border2}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: COLORS.muted, fontSize: 20, transition: "all 0.2s" }}>+</div>
            <span style={{ fontSize: 10, color: COLORS.muted }}>Invite</span>
          </div>
        </div>
        {copied && <div style={{ marginTop: 10, fontSize: 12, color: COLORS.green, background: COLORS.greenLight + "22", borderRadius: 8, padding: "6px 12px" }}>✓ Invite link copied to clipboard</div>}
      </Card>

      <Card>
        <Label>Best overlap found</Label>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, fontFamily: "'Syne',sans-serif", color: COLORS.text }}>Saturday, 3pm – 7pm</div>
            <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 3 }}>4 of 5 members free · 4 hour window</div>
          </div>
          <div style={{ background: COLORS.greenLight + "22", border: `1px solid ${COLORS.green}44`, borderRadius: 10, padding: "6px 12px", fontSize: 12, color: COLORS.green, fontWeight: 600 }}>Best slot</div>
        </div>
        <div style={{ marginTop: 14, display: "flex", gap: 6 }}>
          {MEMBERS.slice(0, 4).map(m => <Avatar key={m.id} member={m} size={28} />)}
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: COLORS.surface2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: COLORS.muted }}>–RI</div>
        </div>
      </Card>

      <Card>
        <Label>Activity</Label>
        {[
          { m: MEMBERS[1], action: "marked 3 slots free", time: "2m ago" },
          { m: MEMBERS[2], action: "voted for bowling", time: "15m ago" },
          { m: MEMBERS[3], action: "joined the group", time: "1h ago" },
        ].map((a, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < 2 ? `1px solid ${COLORS.border}` : "none" }}>
            <Avatar member={a.m} size={30} />
            <div style={{ flex: 1 }}>
              <span style={{ fontSize: 13, color: COLORS.text }}>{a.m.name} </span>
              <span style={{ fontSize: 13, color: COLORS.muted }}>{a.action}</span>
            </div>
            <span style={{ fontSize: 11, color: COLORS.muted }}>{a.time}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ── AVAILABILITY TAB ───────────────────────────────────────────────────────
function AvailabilityTab() {
  const [slots, setSlots] = useState(INITIAL_SLOTS);
  const toggle = (key) => {
    setSlots(prev => {
      const cur = prev[key] || [];
      const has = cur.includes(1);
      return { ...prev, [key]: has ? cur.filter(x => x !== 1) : [...cur, 1] };
    });
  };
  const getOverlap = (key) => (slots[key] || []).length;

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      <Card>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "'Syne',sans-serif" }}>This week</div>
          <div style={{ display: "flex", gap: 8, fontSize: 11, color: COLORS.muted }}>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: COLORS.purple, display: "inline-block" }} />You</span>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 10, height: 10, borderRadius: 2, background: "#FFD700", display: "inline-block" }} />All free</span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: `50px repeat(${DAYS.length}, 1fr)`, gap: 3 }}>
          <div />
          {DAYS.map(d => <div key={d} style={{ fontSize: 11, fontWeight: 600, textAlign: "center", color: COLORS.muted, fontFamily: "'Syne',sans-serif", paddingBottom: 4 }}>{d}</div>)}
          {TIMES.map(t => (
            <>
              <div key={t} style={{ fontSize: 10, color: COLORS.muted, display: "flex", alignItems: "center", paddingRight: 4, justifyContent: "flex-end" }}>{t}</div>
              {DAYS.map(d => {
                const key = `${d}-${t}`;
                const count = getOverlap(key);
                const isMine = (slots[key] || []).includes(1);
                const isAll = count >= 5;
                const isGood = count >= 4;
                return (
                  <div key={key} onClick={() => toggle(key)} style={{
                    height: 32, borderRadius: 6, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, fontWeight: 600, transition: "all 0.15s",
                    background: isAll ? "#FFD700" : isGood ? COLORS.purple + "99" : isMine ? COLORS.purple + "44" : COLORS.surface2,
                    border: `1px solid ${isAll ? "#FFD70066" : isMine ? COLORS.purple + "66" : COLORS.border}`,
                    color: isAll ? "#1a1a00" : isMine ? COLORS.purpleMid : COLORS.muted,
                  }}>
                    {count > 0 ? count : ""}
                  </div>
                );
              })}
            </>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: COLORS.muted }}>Tap a cell to toggle your availability. Numbers show how many members are free.</div>
      </Card>
    </div>
  );
}

// ── VOTE TAB ───────────────────────────────────────────────────────────────
function VoteTab() {
  const [votes, setVotes] = useState(() => PLANS.map(p => ({ ...p })));
  const [confirmed, setConfirmed] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggle = (id) => {
    if (confirmed) return;
    setVotes(prev => prev.map(p => {
      if (p.id !== id) return p;
      const hasVoted = p.votes.includes(1);
      return { ...p, votes: hasVoted ? p.votes.filter(v => v !== 1) : [...p.votes, 1] };
    }));
  };

  const confirm = () => {
    const top = [...votes].sort((a, b) => b.votes.length - a.votes.length)[0];
    setLoading(true);
    setTimeout(() => { setLoading(false); setConfirmed(top); }, 1200);
  };

  const topVotes = Math.max(...votes.map(p => p.votes.length));

  return (
    <div style={{ animation: "fadeUp 0.3s ease", display: "flex", flexDirection: "column", gap: 12 }}>
      <Card>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "'Syne',sans-serif" }}>Saturday 3–7pm</div>
          <div style={{ background: COLORS.purpleLight + "22", border: `1px solid ${COLORS.purple}44`, borderRadius: 8, padding: "3px 10px", fontSize: 11, color: COLORS.purple, fontWeight: 600 }}>4 of 5 free</div>
        </div>
        <div style={{ fontSize: 12, color: COLORS.muted, marginBottom: 14 }}>AI-suggested activities near your group</div>

        {votes.map((plan, i) => {
          const hasVoted = plan.votes.includes(1);
          const pct = Math.round((plan.votes.length / 5) * 100);
          const isTop = plan.votes.length === topVotes && plan.votes.length > 0;
          return (
            <div key={plan.id} onClick={() => toggle(plan.id)} style={{
              border: `1px solid ${hasVoted ? plan.color + "66" : COLORS.border}`,
              borderRadius: 12, padding: "12px 14px", marginBottom: 8, cursor: confirmed ? "default" : "pointer",
              background: hasVoted ? plan.color + "11" : "transparent", transition: "all 0.2s",
              position: "relative", overflow: "hidden",
            }}>
              {isTop && !confirmed && <div style={{ position: "absolute", top: 8, right: 10, fontSize: 10, fontWeight: 600, color: plan.color, background: plan.color + "22", borderRadius: 999, padding: "2px 8px" }}>Leading</div>}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ fontSize: 26 }}>{plan.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, fontFamily: "'Syne',sans-serif" }}>{plan.title}</div>
                  <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{plan.venue} · {plan.dist} · {plan.price}</div>
                </div>
              </div>
              <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={e => { e.stopPropagation(); toggle(plan.id); }} style={{
                  padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all 0.15s",
                  border: `1px solid ${hasVoted ? plan.color : COLORS.border2}`,
                  background: hasVoted ? plan.color : "transparent", color: hasVoted ? "white" : COLORS.muted,
                  fontFamily: "'DM Sans',sans-serif",
                }}>{hasVoted ? "✓ Voted" : "Vote"}</button>
                <div style={{ flex: 1, height: 4, borderRadius: 2, background: COLORS.border, overflow: "hidden" }}>
                  <div style={{ width: pct + "%", height: "100%", background: plan.color, borderRadius: 2, transition: "width 0.4s ease" }} />
                </div>
                <span style={{ fontSize: 11, color: COLORS.muted, minWidth: 28 }}>{plan.votes.length}/5</span>
              </div>
            </div>
          );
        })}

        {!confirmed ? (
          <button onClick={confirm} disabled={loading} style={{
            width: "100%", padding: "12px", borderRadius: 12, border: "none", cursor: "pointer",
            background: "linear-gradient(135deg,#7C3AED,#4F46E5)", color: "white",
            fontSize: 14, fontWeight: 600, fontFamily: "'Syne',sans-serif", marginTop: 4,
            opacity: loading ? 0.7 : 1, transition: "opacity 0.2s",
          }}>
            {loading ? "Notifying members..." : "Confirm top pick for group"}
          </button>
        ) : (
          <div style={{ background: COLORS.greenLight + "18", border: `1px solid ${COLORS.green}44`, borderRadius: 12, padding: "14px 16px", marginTop: 4, animation: "fadeUp 0.4s ease" }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.green, fontFamily: "'Syne',sans-serif", marginBottom: 4 }}>🎉 Plan confirmed!</div>
            <div style={{ fontSize: 13, color: COLORS.muted }}><b style={{ color: COLORS.text }}>{confirmed.title}</b> at {confirmed.venue} on Saturday 3pm. All 4 available members have been notified.</div>
          </div>
        )}
      </Card>
    </div>
  );
}

// ── ONBOARDING ────────────────────────────────────────────────────────────
function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [groupName, setGroupName] = useState("");

  const steps = [
    {
      title: "Welcome to Find Time",
      sub: "Stop the endless 'when are you free?' texts. We find the perfect time for everyone.",
      cta: "Get started",
      content: (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", margin: "24px 0" }}>
          {["🎳","🌅","🎲","🍜","🎬","🏞️"].map(e => (
            <div key={e} style={{ width: 52, height: 52, borderRadius: 14, background: COLORS.surface2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, border: `1px solid ${COLORS.border}` }}>{e}</div>
          ))}
        </div>
      )
    },
    {
      title: "What's your name?",
      sub: "Your friends will see this when you're added to a group.",
      cta: "Continue",
      content: (
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" style={{
          width: "100%", padding: "14px 16px", borderRadius: 12, border: `1px solid ${COLORS.border2}`,
          background: COLORS.surface2, color: COLORS.text, fontSize: 16, fontFamily: "'DM Sans',sans-serif",
          outline: "none", margin: "20px 0",
        }} />
      )
    },
    {
      title: "Create or join a group",
      sub: "Name your squad and invite friends via link.",
      cta: "Create group →",
      content: (
        <input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="e.g. Weekend Squad, Uni Friends..." style={{
          width: "100%", padding: "14px 16px", borderRadius: 12, border: `1px solid ${COLORS.border2}`,
          background: COLORS.surface2, color: COLORS.text, fontSize: 16, fontFamily: "'DM Sans',sans-serif",
          outline: "none", margin: "20px 0",
        }} />
      )
    },
  ];

  const s = steps[step];
  const canContinue = step === 0 || (step === 1 && name.trim()) || (step === 2 && groupName.trim());

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", background: COLORS.bg }}>
      <div style={{ width: "100%", maxWidth: 380, animation: "fadeUp 0.4s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 8 }}>
          <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 20 }}>Step {step + 1} of {steps.length}</div>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 28 }}>
            {steps.map((_, i) => <div key={i} style={{ height: 3, width: 40, borderRadius: 2, background: i <= step ? COLORS.purple : COLORS.border }} />)}
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: COLORS.text, marginBottom: 8, lineHeight: 1.2 }}>{s.title}</div>
          <div style={{ fontSize: 14, color: COLORS.muted, lineHeight: 1.6 }}>{s.sub}</div>
        </div>
        {s.content}
        <button onClick={() => step < steps.length - 1 ? setStep(step + 1) : onDone()} disabled={!canContinue} style={{
          width: "100%", padding: 14, borderRadius: 12, border: "none",
          background: canContinue ? "linear-gradient(135deg,#7C3AED,#4F46E5)" : COLORS.surface2,
          color: canContinue ? "white" : COLORS.muted, fontSize: 15, fontWeight: 600,
          fontFamily: "'Syne',sans-serif", cursor: canContinue ? "pointer" : "default", transition: "all 0.2s",
        }}>{s.cta}</button>
        {step > 0 && <button onClick={() => setStep(step - 1)} style={{ width: "100%", marginTop: 10, padding: 10, borderRadius: 12, border: "none", background: "transparent", color: COLORS.muted, fontSize: 14, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>← Back</button>}
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────
export default function FindTime() {
  const [screen, setScreen] = useState("onboarding");
  const [tab, setTab] = useState("group");

  const TABS = [
    { id: "group", label: "Group", icon: "👥" },
    { id: "availability", label: "Availability", icon: "📅" },
    { id: "vote", label: "Vote", icon: "🗳️" },
  ];

  if (screen === "onboarding") return <><style>{css}</style><Onboarding onDone={() => setScreen("app")} /></>;

  return (
    <>
      <style>{css}</style>
      <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: "1rem 1.25rem 0", borderBottom: `1px solid ${COLORS.border}`, background: COLORS.surface + "cc", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⏰</div>
              <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 17, color: COLORS.text }}>find time</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 12, color: COLORS.muted }}>5 members</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, paddingBottom: "0.75rem", overflowX: "auto" }}>
            {TABS.map(t => (
              <button key={t.id} className={`tab-btn${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "1rem 1.25rem 5rem", maxWidth: 480, width: "100%", margin: "0 auto" }}>
          {tab === "group" && <GroupTab />}
          {tab === "availability" && <AvailabilityTab />}
          {tab === "vote" && <VoteTab />}
        </div>

        {/* Bottom nav */}
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: COLORS.surface + "ee", backdropFilter: "blur(16px)", borderTop: `1px solid ${COLORS.border}`, display: "flex", padding: "8px 0 max(8px,env(safe-area-inset-bottom))" }}>
          {[
            { id: "group", icon: "👥", label: "Group" },
            { id: "availability", icon: "📅", label: "Availability" },
            { id: "vote", icon: "🗳️", label: "Vote" },
            { id: "settings", icon: "⚙️", label: "Settings" },
          ].map(n => (
            <button key={n.id} onClick={() => n.id !== "settings" && setTab(n.id)} style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              background: "transparent", border: "none", cursor: "pointer", padding: "4px 0",
            }}>
              <span style={{ fontSize: 18 }}>{n.icon}</span>
              <span style={{ fontSize: 10, fontFamily: "'DM Sans',sans-serif", color: tab === n.id ? COLORS.purple : COLORS.muted, fontWeight: tab === n.id ? 600 : 400 }}>{n.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
