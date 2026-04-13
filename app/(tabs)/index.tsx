import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const COLORS = {
  purple: "#7C3AED",
  purpleLight: "#EDE9FE",
  purpleMid: "#C4B5FD",
  green: "#059669",
  greenLight: "#D1FAE5",
  amber: "#D97706",
  coral: "#E11D48",
  teal: "#0891B2",
  bg: "#0F0F13",
  surface: "#18181F",
  surface2: "#22222D",
  border: "rgba(255,255,255,0.08)",
  border2: "rgba(255,255,255,0.14)",
  text: "#F5F4FF",
  muted: "#8B8AA0",
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Sat"];
const TIMES = ["9am", "1pm", "5pm", "7pm"];

const MEMBER_COLORS = [
  { color: "#7C3AED", bg: "#2D1B69" },
  { color: "#059669", bg: "#064E3B" },
  { color: "#D97706", bg: "#451A03" },
  { color: "#E11D48", bg: "#4C0519" },
  { color: "#0891B2", bg: "#0C4A6E" },
];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${COLORS.bg}; color: ${COLORS.text}; font-family: 'DM Sans', sans-serif; min-height: 100vh; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100%{ opacity:1; } 50%{ opacity:0.5; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  .tab-btn { background: transparent; border: 1px solid ${COLORS.border}; border-radius: 999px; padding: 7px 18px; color: ${COLORS.muted}; font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
  .tab-btn:hover { border-color: ${COLORS.border2}; color: ${COLORS.text}; }
  .tab-btn.active { background: ${COLORS.purple}; border-color: ${COLORS.purple}; color: white; }
  input, textarea { background: ${COLORS.surface2}; border: 1px solid ${COLORS.border2}; border-radius: 10px; color: ${COLORS.text}; font-family: 'DM Sans', sans-serif; font-size: 15px; padding: 12px 14px; width: 100%; outline: none; }
  input:focus, textarea:focus { border-color: ${COLORS.purple}; }
  .spinner { width: 20px; height: 20px; border: 2px solid ${COLORS.border2}; border-top-color: ${COLORS.purple}; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }
`;

function Avatar({ name, size = 36, index = 0, ring = false }) {
  const initials = name ? name.slice(0, 2).toUpperCase() : "??";
  const c = MEMBER_COLORS[index % MEMBER_COLORS.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: c.bg, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.33, fontWeight: 600, color: c.color, fontFamily: "'DM Sans', sans-serif",
      border: ring ? `2px solid ${c.color}` : `1.5px solid rgba(255,255,255,0.1)`,
      flexShrink: 0,
    }}>{initials}</div>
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

function PrimaryButton({ children, onClick, disabled, loading }) {
  return (
    <button onClick={onClick} disabled={disabled || loading} style={{
      width: "100%", padding: 14, borderRadius: 12, border: "none", cursor: disabled || loading ? "default" : "pointer",
      background: disabled || loading ? COLORS.surface2 : `linear-gradient(135deg,#7C3AED,#4F46E5)`,
      color: disabled || loading ? COLORS.muted : "white",
      fontSize: 15, fontWeight: 600, fontFamily: "'Syne',sans-serif", transition: "all 0.2s",
      display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    }}>
      {loading && <span className="spinner" />}
      {children}
    </button>
  );
}

// ── ONBOARDING ────────────────────────────────────────────────────────────
function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [groupName, setGroupName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState("");

  const handleSignUp = async () => {
    setLoading(true);
    setError("");
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
      if (signUpError) throw signUpError;
      if (data.user) {
        setUserId(data.user.id);
        await supabase.from("profiles").upsert({ id: data.user.id, name });
        setStep(2);
      } else {
        setError("Please check your email to confirm your account.");
      }
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const handleCreateGroup = async () => {
    setLoading(true);
    setError("");
    try {
      if (!userId) throw new Error("User not found. Please sign up again.");
      const { data: group, error: groupError } = await supabase
        .from("groups").insert({ name: groupName, created_by: userId }).select().single();
      if (groupError) throw groupError;
      await supabase.from("group_members").insert({ group_id: group.id, user_id: userId, role: "admin" });
      onDone(group);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", background: COLORS.bg }}>
      <div style={{ width: "100%", maxWidth: 380, animation: "fadeUp 0.4s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 16 }}>Step {step + 1} of 3</div>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 24 }}>
            {[0,1,2].map(i => <div key={i} style={{ height: 3, width: 40, borderRadius: 2, background: i <= step ? COLORS.purple : COLORS.border }} />)}
          </div>
        </div>

        {step === 0 && (
          <>
            <div style={{ fontSize: 26, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: COLORS.text, marginBottom: 8, textAlign: "center" }}>Welcome to Find Time</div>
            <div style={{ fontSize: 14, color: COLORS.muted, lineHeight: 1.6, textAlign: "center", marginBottom: 28 }}>Stop the endless 'when are you free?' texts.</div>
            <PrimaryButton onClick={() => setStep(1)}>Get started</PrimaryButton>
          </>
        )}

        {step === 1 && (
          <>
            <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: COLORS.text, marginBottom: 6 }}>Create your account</div>
            <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 20 }}>Your friends will see your name in groups.</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
              <input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
              <input placeholder="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} />
              <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            {error && <div style={{ fontSize: 12, color: COLORS.coral, marginBottom: 12 }}>{error}</div>}
            <PrimaryButton onClick={handleSignUp} disabled={!name || !email || !password} loading={loading}>Create account</PrimaryButton>
            <button onClick={() => setStep(0)} style={{ width: "100%", marginTop: 10, padding: 10, background: "transparent", border: "none", color: COLORS.muted, fontSize: 14, cursor: "pointer" }}>← Back</button>
          </>
        )}

        {step === 2 && (
          <>
            <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: COLORS.text, marginBottom: 6 }}>Create your first group</div>
            <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 20 }}>Name your squad — you can invite friends after.</div>
            <input placeholder="e.g. Weekend Squad, Uni Friends..." value={groupName} onChange={e => setGroupName(e.target.value)} style={{ marginBottom: 16 }} />
            {error && <div style={{ fontSize: 12, color: COLORS.coral, marginBottom: 12 }}>{error}</div>}
            <PrimaryButton onClick={handleCreateGroup} disabled={!groupName} loading={loading}>Create group →</PrimaryButton>
          </>
        )}
      </div>
    </div>
  );
}

// ── GROUP TAB ──────────────────────────────────────────────────────────────
function GroupTab({ group, members, currentUser }) {
  const [copied, setCopied] = useState(false);

  const copyInvite = () => {
    const link = `${window.location.origin}?invite=${group.invite_code}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, animation: "fadeUp 0.3s ease" }}>
      <Card glow>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>👥</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, fontFamily: "'Syne',sans-serif", color: COLORS.text }}>{group.name}</div>
            <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 1 }}>{members.length} member{members.length !== 1 ? "s" : ""}</div>
          </div>
        </div>
        <Label>Members</Label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {members.map((m, i) => (
            <div key={m.user_id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <Avatar name={m.profiles?.name || "?"} size={42} index={i} ring={m.user_id === currentUser?.id} />
              <span style={{ fontSize: 10, color: m.user_id === currentUser?.id ? COLORS.purple : COLORS.muted }}>
                {m.user_id === currentUser?.id ? "You" : m.profiles?.name}
              </span>
            </div>
          ))}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <div onClick={copyInvite} style={{ width: 42, height: 42, borderRadius: "50%", border: `1.5px dashed ${COLORS.border2}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: COLORS.muted, fontSize: 20 }}>+</div>
            <span style={{ fontSize: 10, color: COLORS.muted }}>Invite</span>
          </div>
        </div>
        {copied && <div style={{ marginTop: 10, fontSize: 12, color: COLORS.green, background: COLORS.greenLight + "22", borderRadius: 8, padding: "6px 12px" }}>✓ Invite link copied!</div>}
      </Card>

      <Card>
        <Label>Your invite code</Label>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: COLORS.surface2, borderRadius: 10, padding: "10px 14px" }}>
          <span style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Syne',sans-serif", letterSpacing: "0.1em", color: COLORS.purple }}>{group.invite_code}</span>
          <button onClick={copyInvite} style={{ background: COLORS.purple, border: "none", borderRadius: 8, padding: "6px 14px", color: "white", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Copy link</button>
        </div>
        <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 8 }}>Share this code with friends so they can join your group.</div>
      </Card>
    </div>
  );
}

// ── AVAILABILITY TAB ───────────────────────────────────────────────────────
function AvailabilityTab({ group, currentUser }) {
  const [mySlots, setMySlots] = useState(new Set());
  const [allSlots, setAllSlots] = useState({});
  const [memberCount, setMemberCount] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSlots();
  }, [group]);

  const loadSlots = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("availability_slots")
      .select("user_id, slot_start")
      .eq("group_id", group.id);

    const mine = new Set();
    const all = {};

    if (data) {
      data.forEach(s => {
        const key = new Date(s.slot_start).toISOString();
        if (!all[key]) all[key] = [];
        all[key].push(s.user_id);
        if (s.user_id === currentUser.id) mine.add(key);
      });
    }

    const { count } = await supabase
      .from("group_members")
      .select("*", { count: "exact" })
      .eq("group_id", group.id);

    setMySlots(mine);
    setAllSlots(all);
    setMemberCount(count || 1);
    setLoading(false);
  };

  const getSlotDate = (dayIndex, timeIndex) => {
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - now.getDay() + 1);
    const dayOffsets = [0, 1, 2, 3, 5];
    const hours = [9, 13, 17, 19];
    const d = new Date(monday);
    d.setDate(monday.getDate() + dayOffsets[dayIndex]);
    d.setHours(hours[timeIndex], 0, 0, 0);
    return d;
  };

  const toggleSlot = async (dayIndex, timeIndex) => {
    const date = getSlotDate(dayIndex, timeIndex);
    const key = date.toISOString();
    const slotEnd = new Date(date);
    slotEnd.setHours(slotEnd.getHours() + 4);

    if (mySlots.has(key)) {
      await supabase.from("availability_slots")
        .delete()
        .eq("group_id", group.id)
        .eq("user_id", currentUser.id)
        .eq("slot_start", key);
      setMySlots(prev => { const n = new Set(prev); n.delete(key); return n; });
      setAllSlots(prev => ({ ...prev, [key]: (prev[key] || []).filter(id => id !== currentUser.id) }));
    } else {
      await supabase.from("availability_slots")
        .upsert({ group_id: group.id, user_id: currentUser.id, slot_start: key, slot_end: slotEnd.toISOString() });
      setMySlots(prev => new Set([...prev, key]));
      setAllSlots(prev => ({ ...prev, [key]: [...(prev[key] || []), currentUser.id] }));
    }
  };

  if (loading) return <div style={{ textAlign: "center", padding: "3rem", color: COLORS.muted }}><span className="spinner" /></div>;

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
        <div style={{ display: "grid", gridTemplateColumns: `40px repeat(${DAYS.length}, 1fr)`, gap: 3 }}>
          <div />
          {DAYS.map(d => <div key={d} style={{ fontSize: 11, fontWeight: 600, textAlign: "center", color: COLORS.muted, fontFamily: "'Syne',sans-serif", paddingBottom: 4 }}>{d}</div>)}
          {TIMES.map((t, ti) => (
            <>
              <div key={t} style={{ fontSize: 10, color: COLORS.muted, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 4 }}>{t}</div>
              {DAYS.map((d, di) => {
                const date = getSlotDate(di, ti);
                const key = date.toISOString();
                const count = (allSlots[key] || []).length;
                const isMine = mySlots.has(key);
                const isAll = count >= memberCount && memberCount > 1;
                const isGood = count >= Math.ceil(memberCount * 0.75) && count > 1;
                return (
                  <div key={`${d}-${t}`} onClick={() => toggleSlot(di, ti)} style={{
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
        <div style={{ marginTop: 12, fontSize: 12, color: COLORS.muted }}>Tap a cell to mark yourself free. Numbers = members available.</div>
      </Card>
    </div>
  );
}

// ── VOTE TAB ───────────────────────────────────────────────────────────────
function VoteTab({ group, currentUser, memberCount }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPlan, setNewPlan] = useState("");
  const [adding, setAdding] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    loadPlans();
    const sub = supabase.channel("votes-channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, loadPlans)
      .subscribe();
    return () => supabase.removeChannel(sub);
  }, [group]);

  const loadPlans = async () => {
    const { data: plansData } = await supabase
      .from("plans").select("*").eq("group_id", group.id).order("created_at");
    const { data: votesData } = await supabase
      .from("votes").select("plan_id, user_id")
      .in("plan_id", (plansData || []).map(p => p.id));

    const voteMap = {};
    (votesData || []).forEach(v => {
      if (!voteMap[v.plan_id]) voteMap[v.plan_id] = [];
      voteMap[v.plan_id].push(v.user_id);
    });

    setPlans((plansData || []).map(p => ({ ...p, votes: voteMap[p.id] || [] })));
    const confirmedPlan = (plansData || []).find(p => p.confirmed);
    if (confirmedPlan) setConfirmed(confirmedPlan);
    setLoading(false);
  };

  const addPlan = async () => {
    if (!newPlan.trim()) return;
    setAdding(true);
    await supabase.from("plans").insert({
      group_id: group.id, title: newPlan.trim(),
      created_by: currentUser.id, emoji: "📌"
    });
    setNewPlan("");
    await loadPlans();
    setAdding(false);
  };

  const toggleVote = async (planId) => {
    if (confirmed) return;
    const plan = plans.find(p => p.id === planId);
    const hasVoted = plan.votes.includes(currentUser.id);
    if (hasVoted) {
      await supabase.from("votes").delete().eq("plan_id", planId).eq("user_id", currentUser.id);
    } else {
      await supabase.from("votes").upsert({ plan_id: planId, user_id: currentUser.id });
    }
    await loadPlans();
  };

  const confirmPlan = async (planId) => {
    await supabase.from("plans").update({ confirmed: true }).eq("id", planId);
    await loadPlans();
  };

  if (loading) return <div style={{ textAlign: "center", padding: "3rem", color: COLORS.muted }}><span className="spinner" /></div>;

  const topPlan = [...plans].sort((a, b) => b.votes.length - a.votes.length)[0];

  return (
    <div style={{ animation: "fadeUp 0.3s ease", display: "flex", flexDirection: "column", gap: 12 }}>
      {confirmed && (
        <div style={{ background: COLORS.greenLight + "18", border: `1px solid ${COLORS.green}44`, borderRadius: 12, padding: "14px 16px" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.green, fontFamily: "'Syne',sans-serif", marginBottom: 4 }}>🎉 Plan confirmed!</div>
          <div style={{ fontSize: 13, color: COLORS.muted }}><b style={{ color: COLORS.text }}>{confirmed.title}</b> is the plan. Notifications sent to all members.</div>
        </div>
      )}

      <Card>
        <div style={{ fontSize: 15, fontWeight: 600, fontFamily: "'Syne',sans-serif", marginBottom: 14 }}>Suggested plans</div>
        {plans.length === 0 && <div style={{ fontSize: 13, color: COLORS.muted, textAlign: "center", padding: "1rem" }}>No plans yet — add one below!</div>}
        {plans.map((plan) => {
          const hasVoted = plan.votes.includes(currentUser.id);
          const pct = memberCount > 0 ? Math.round((plan.votes.length / memberCount) * 100) : 0;
          const isTop = topPlan && plan.id === topPlan.id && plan.votes.length > 0;
          const planColors = [COLORS.purple, COLORS.teal, COLORS.amber, COLORS.coral, COLORS.green];
          const planColor = planColors[plans.indexOf(plan) % planColors.length];
          return (
            <div key={plan.id} onClick={() => toggleVote(plan.id)} style={{
              border: `1px solid ${hasVoted ? planColor + "66" : COLORS.border}`,
              borderRadius: 12, padding: "12px 14px", marginBottom: 8, cursor: confirmed ? "default" : "pointer",
              background: hasVoted ? planColor + "11" : "transparent", transition: "all 0.2s", position: "relative",
            }}>
              {isTop && !confirmed && <div style={{ position: "absolute", top: 8, right: 10, fontSize: 10, fontWeight: 600, color: planColor, background: planColor + "22", borderRadius: 999, padding: "2px 8px" }}>Leading</div>}
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 22 }}>{plan.emoji || "📌"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text, fontFamily: "'Syne',sans-serif" }}>{plan.title}</div>
                  {plan.venue && <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{plan.venue}</div>}
                </div>
              </div>
              <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={e => { e.stopPropagation(); toggleVote(plan.id); }} style={{
                  padding: "4px 12px", borderRadius: 999, fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all 0.15s",
                  border: `1px solid ${hasVoted ? planColor : COLORS.border2}`,
                  background: hasVoted ? planColor : "transparent", color: hasVoted ? "white" : COLORS.muted,
                  fontFamily: "'DM Sans',sans-serif",
                }}>{hasVoted ? "✓ Voted" : "Vote"}</button>
                <div style={{ flex: 1, height: 4, borderRadius: 2, background: COLORS.border, overflow: "hidden" }}>
                  <div style={{ width: pct + "%", height: "100%", background: planColor, borderRadius: 2, transition: "width 0.4s ease" }} />
                </div>
                <span style={{ fontSize: 11, color: COLORS.muted, minWidth: 28 }}>{plan.votes.length}/{memberCount}</span>
              </div>
              {isTop && !confirmed && (
                <button onClick={e => { e.stopPropagation(); confirmPlan(plan.id); }} style={{
                  marginTop: 10, width: "100%", padding: "8px", borderRadius: 8, border: "none",
                  background: `linear-gradient(135deg,#7C3AED,#4F46E5)`, color: "white",
                  fontSize: 13, fontWeight: 600, fontFamily: "'Syne',sans-serif", cursor: "pointer",
                }}>Confirm this plan for everyone</button>
              )}
            </div>
          );
        })}
      </Card>

      <Card>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Add a plan</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input placeholder="e.g. Bowling night, Rooftop bar..." value={newPlan} onChange={e => setNewPlan(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addPlan()}
            style={{ flex: 1, padding: "10px 12px", fontSize: 13 }} />
          <button onClick={addPlan} disabled={adding || !newPlan.trim()} style={{
            padding: "10px 16px", borderRadius: 10, border: "none", background: COLORS.purple,
            color: "white", fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
          }}>
            {adding ? "..." : "Add"}
          </button>
        </div>
      </Card>
    </div>
  );
}

// ── JOIN GROUP ────────────────────────────────────────────────────────────
function JoinGroup({ currentUser, onJoin }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const join = async () => {
    setLoading(true);
    setError("");
    const { data: group } = await supabase.from("groups").select("*").eq("invite_code", code.trim().toLowerCase()).maybeSingle();
    if (!group) { setError("Group not found. Check the code and try again."); setLoading(false); return; }
    await supabase.from("group_members").upsert({ group_id: group.id, user_id: currentUser.id });
    onJoin(group);
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", background: COLORS.bg }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: COLORS.text, marginBottom: 6 }}>Join a group</div>
        <div style={{ fontSize: 13, color: COLORS.muted, marginBottom: 20 }}>Enter the invite code shared with you.</div>
        <input placeholder="Enter invite code" value={code} onChange={e => setCode(e.target.value)} style={{ marginBottom: 12 }} />
        {error && <div style={{ fontSize: 12, color: COLORS.coral, marginBottom: 12 }}>{error}</div>}
        <PrimaryButton onClick={join} disabled={!code} loading={loading}>Join group</PrimaryButton>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────
export default function FindTime() {
  const [currentUser, setCurrentUser] = useState(null);
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [tab, setTab] = useState("group");
  const [loading, setLoading] = useState(true);
  const [showJoin, setShowJoin] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) loadUserData(session.user);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session && onboardingDone) loadUserData(session.user);
    });

    return () => subscription.unsubscribe();
  }, [onboardingDone]);

  const loadUserData = async (user) => {
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setCurrentUser(profile || user);
    const { data: memberOf } = await supabase.from("group_members").select("group_id, groups(*)").eq("user_id", user.id).limit(1).maybeSingle();
    if (memberOf?.groups) {
      setGroup(memberOf.groups);
      loadMembers(memberOf.groups.id);
    }
    setLoading(false);
  };

  const loadMembers = async (groupId) => {
    const { data } = await supabase.from("group_members").select("*, profiles(name)").eq("group_id", groupId);
    setMembers(data || []);
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  );

  if (!onboardingDone && !group) return <><style>{css}</style><Onboarding onDone={(g) => { setOnboardingDone(true); setGroup(g); loadMembers(g.id); }} /></>;
  if (showJoin) return <><style>{css}</style><JoinGroup currentUser={currentUser} onJoin={(g) => { setGroup(g); loadMembers(g.id); setShowJoin(false); }} /></>;
  if (!group) return (
    <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}>
      <style>{css}</style>
      <div style={{ width: "100%", maxWidth: 380, textAlign: "center" }}>
        <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: COLORS.text, marginBottom: 20 }}>You're not in a group yet</div>
        <PrimaryButton onClick={() => setShowJoin(true)}>Join a group with invite code</PrimaryButton>
      </div>
    </div>
  );

  const TABS = [
    { id: "group", label: "Group", icon: "👥" },
    { id: "availability", label: "Availability", icon: "📅" },
    { id: "vote", label: "Vote", icon: "🗳️" },
  ];

  return (
    <>
      <style>{css}</style>
      <div style={{ minHeight: "100vh", background: COLORS.bg, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "1rem 1.25rem 0", borderBottom: `1px solid ${COLORS.border}`, background: COLORS.surface + "cc", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⏰</div>
              <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 17, color: COLORS.text }}>find time</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: 12, color: COLORS.muted }}>{members.length} members</span>
              <button onClick={() => supabase.auth.signOut()} style={{ background: "transparent", border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: "4px 10px", color: COLORS.muted, fontSize: 11, cursor: "pointer" }}>Sign out</button>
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

        <div style={{ flex: 1, padding: "1rem 1.25rem 5rem", maxWidth: 480, width: "100%", margin: "0 auto" }}>
          {tab === "group" && <GroupTab group={group} members={members} currentUser={currentUser} />}
          {tab === "availability" && <AvailabilityTab group={group} currentUser={currentUser} />}
          {tab === "vote" && <VoteTab group={group} currentUser={currentUser} memberCount={members.length} />}
        </div>

        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: COLORS.surface + "ee", backdropFilter: "blur(16px)", borderTop: `1px solid ${COLORS.border}`, display: "flex", padding: "8px 0" }}>
          {TABS.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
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
