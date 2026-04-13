"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Bell, Bot, Fuel, LayoutDashboard, RefreshCcw, Settings2, Target, TrainFront, TrendingUpDown, WalletCards, Zap } from "lucide-react";

// â”€â”€â”€ DESIGN TOKENS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const C = {
  bg: "#07101f", card: "#0d1a2e", cardBord: "#1a2e4a", cardHover: "#112039",
  accent: "#00d4aa", accentDim: "#00d4aa20",
  blue: "#3b82f6", blueDim: "#3b82f620",
  amber: "#f59e0b", amberDim: "#f59e0b20",
  danger: "#ef4444", dangerDim: "#ef444420",
  purple: "#a78bfa", purpleDim: "#a78bfa20",
  pink: "#f472b6", cyan: "#06b6d4",
  txt: "#e2e8f0", muted: "#64748b", subtle: "#1a2e48",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:${C.bg};color:${C.txt};font-family:'DM Sans',sans-serif;}
  ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:${C.card};}::-webkit-scrollbar-thumb{background:${C.cardBord};border-radius:2px;}
  .syne{font-family:'Syne',sans-serif;}
  .fade-in{animation:fadeIn 0.35s ease both;}
  @keyframes fadeIn{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}
  .btn-primary{background:${C.accent};color:#000;border:none;border-radius:10px;padding:10px 20px;font-family:'DM Sans';font-weight:600;font-size:14px;cursor:pointer;transition:opacity .2s;}
  .btn-primary:hover{opacity:.85;}
  .btn-primary:disabled{opacity:.4;cursor:not-allowed;}
  .btn-ghost{background:transparent;color:${C.txt};border:1px solid ${C.cardBord};border-radius:10px;padding:8px 16px;font-family:'DM Sans';font-size:13px;cursor:pointer;transition:border-color .2s,background .2s;}
  .btn-ghost:hover{border-color:${C.accent};background:${C.accentDim};}
  .btn-danger{background:transparent;color:${C.danger};border:1px solid ${C.danger}44;border-radius:10px;padding:7px 12px;font-family:'DM Sans';font-size:13px;cursor:pointer;transition:background .2s;}
  .btn-danger:hover{background:${C.dangerDim};}
  .txt-input{background:#060f1c;border:1px solid ${C.cardBord};border-radius:10px;color:${C.txt};font-family:'DM Sans';font-size:14px;padding:10px 14px;width:100%;outline:none;transition:border-color .2s;}
  .txt-input:focus{border-color:${C.accent};}
  .chat-input{background:${C.card};border:1px solid ${C.cardBord};border-radius:12px;color:${C.txt};font-family:'DM Sans';font-size:14px;padding:12px 16px;width:100%;outline:none;transition:border-color .2s;resize:none;}
  .chat-input:focus{border-color:${C.accent};}
  .pill{display:inline-flex;align-items:center;font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;letter-spacing:.04em;}
  .nav-item{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;cursor:pointer;font-size:14px;font-weight:500;transition:background .15s,color .15s;color:${C.muted};border:none;background:transparent;width:100%;text-align:left;}
  .nav-item:hover{background:${C.subtle};color:${C.txt};}
  .nav-item.active{background:${C.accentDim};color:${C.accent};}
  .progress-bar{height:6px;border-radius:3px;background:${C.subtle};overflow:hidden;}
  .progress-fill{height:100%;border-radius:3px;transition:width .8s ease;}
  .modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;z-index:200;padding:20px;}
  .modal-box{background:${C.card};border:1px solid ${C.cardBord};border-radius:20px;padding:28px;max-width:520px;width:100%;max-height:88vh;overflow-y:auto;}
  .user-card{background:${C.card};border:1px solid ${C.cardBord};border-radius:20px;padding:24px;cursor:pointer;transition:border-color .2s,transform .15s;text-align:left;width:100%;}
  .user-card:hover{border-color:${C.accent};transform:translateY(-2px);}
  .editable-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid ${C.subtle};}
  .editable-row:last-child{border-bottom:none;}
  .sel{background:#060f1c;border:1px solid ${C.cardBord};border-radius:10px;color:${C.txt};font-family:'DM Sans';font-size:13px;padding:8px 10px;outline:none;cursor:pointer;}
  input[type=range]{-webkit-appearance:none;width:100%;height:4px;border-radius:2px;background:${C.subtle};outline:none;}
  input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:${C.accent};cursor:pointer;}
  @keyframes bounce{0%,80%,100%{transform:scale(.7);opacity:.5}40%{transform:scale(1);opacity:1}}
`;

// â”€â”€â”€ CONSTANTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ICONS = ["ðŸ”","ðŸ›’","ðŸš—","ðŸŽ¬","âš¡","ðŸ“±","âœˆï¸","ðŸ ","ðŸ’Š","ðŸ¶","ðŸº","ðŸ‘•","ðŸ“š","ðŸŽ®","ðŸ‹ï¸","â˜•","ðŸŽ¸","ðŸŽ¨","ðŸ’ˆ","ðŸŒ¿","ðŸ’»","ðŸ”§","ðŸ“ˆ","ðŸŽ¯","ðŸ›¡ï¸"];
const CAT_COLORS = [C.accent, C.blue, C.amber, C.purple, C.pink, C.cyan, "#f97316", "#84cc16", "#14b8a6", "#e879f9"];
const ROLES = ["College Student","Gig Worker","Young Professional","Part-Time Worker","Freelancer","Other"];

const EXTERNAL_SIGNALS = [
  { id: 1, label: "Gas prices",     delta: 9, icon: "â›½", affect: "Transportation", reason: "Regional fuel price index rose following refinery disruptions." },
  { id: 2, label: "Grocery prices", delta: 6, icon: "ðŸ›’", affect: "Groceries",      reason: "CPI food-at-home sub-index increased. Eggs, produce, dairy are drivers." },
  { id: 3, label: "Utility rates",  delta: 4, icon: "âš¡", affect: "Utilities",      reason: "Seasonal peak demand and grid upgrades pushed local rates up." },
  { id: 4, label: "Transit fares",  delta: 3, icon: "ðŸšŒ", affect: "Transportation", reason: "City transit authority raised base fares and monthly pass prices." },
];

let _uid = 5000;
const uid = () => `id_${_uid++}`;

const ICON_FIXES = {
  "ðŸ”": "🍔",
  "ðŸ›’": "🛒",
  "ðŸš—": "🚗",
  "ðŸŽ¬": "🎬",
  "âš¡": "⚡",
  "ðŸ“±": "📱",
  "âœˆï¸": "✈️",
  "ðŸ ": "🏠",
  "ðŸ’Š": "💊",
  "ðŸ¶": "🐶",
  "ðŸº": "🍺",
  "ðŸ‘•": "👟",
  "ðŸ“š": "📚",
  "ðŸŽ®": "🎮",
  "ðŸ‹ï¸": "🏋️",
  "â˜•": "☕",
  "ðŸŽ¸": "🎸",
  "ðŸŽ¨": "🎨",
  "ðŸ’ˆ": "💈",
  "ðŸŒ¿": "🌿",
  "ðŸ’»": "💻",
  "ðŸ”§": "🔧",
  "ðŸ“ˆ": "📈",
  "ðŸŽ¯": "🎯",
  "ðŸ›¡ï¸": "🛡️",
  "ðŸ’³": "💳",
  "ðŸ’°": "💰",
  "ðŸ“¤": "📤",
  "ðŸšŒ": "🚌",
  "â›½": "⛽",
  "âš ï¸": "⚠️",
  "ðŸ”´": "🔴",
  "ðŸ”": "🔁",
  "ðŸ’¡": "💡",
  "ðŸ“‰": "📉",
  "ðŸ¦": "🏦",
  "âœ…": "✅",
  "ðŸ‘‹": "👋",
};

const normalizeIcon = (value) => ICON_FIXES[value] || value || "•";

function MarketSignalIcon({ signal, size = 16, color = C.txt }) {
  const label = `${signal?.label || ""} ${signal?.affect || ""}`.toLowerCase();

  if (label.includes("gas")) return <Fuel size={size} color={color} strokeWidth={2} />;
  if (label.includes("grocery")) return <WalletCards size={size} color={color} strokeWidth={2} />;
  if (label.includes("utility")) return <Zap size={size} color={color} strokeWidth={2} />;
  if (label.includes("transit")) return <TrainFront size={size} color={color} strokeWidth={2} />;
  if (label.includes("subscription")) return <Bot size={size} color={color} strokeWidth={2} />;
  return <TrendingUpDown size={size} color={color} strokeWidth={2} />;
}

// â”€â”€â”€ DEMO USERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DEMO_USERS = [
  {
    id: "alex", name: "Alex Chen", avatar: "AC", avatarColor: C.accent, role: "College Student", income: 3200,
    categories: [
      { id: "c1", name: "Food",           icon: "ðŸ”", budget: 280, color: C.accent,  spent: 38.6  },
      { id: "c2", name: "Groceries",      icon: "ðŸ›’", budget: 200, color: C.blue,    spent: 158.4 },
      { id: "c3", name: "Transportation", icon: "ðŸš—", budget: 120, color: C.amber,   spent: 69.3  },
      { id: "c4", name: "Entertainment",  icon: "ðŸŽ¬", budget: 80,  color: C.purple,  spent: 24.0  },
      { id: "c5", name: "Utilities",      icon: "âš¡", budget: 110, color: C.cyan,    spent: 89.0  },
      { id: "c6", name: "Subscriptions",  icon: "ðŸ“±", budget: 45,  color: C.pink,    spent: 43.47 },
    ],
    transactions: [
      { id:1,  date:"Apr 1",  desc:"Rent",         cat:"Rent",          amt:-1100  },
      { id:2,  date:"Apr 2",  desc:"Shell Gas",     cat:"Transportation",amt:-48.0  },
      { id:3,  date:"Apr 2",  desc:"Netflix",       cat:"Subscriptions", amt:-15.49 },
      { id:4,  date:"Apr 3",  desc:"Chipotle",      cat:"Food",          amt:-14.25 },
      { id:5,  date:"Apr 5",  desc:"Uber",          cat:"Transportation",amt:-11.8  },
      { id:6,  date:"Apr 6",  desc:"Whole Foods",   cat:"Groceries",     amt:-51.2  },
      { id:7,  date:"Apr 7",  desc:"Regal Cinemas", cat:"Entertainment", amt:-24.0  },
      { id:8,  date:"Apr 8",  desc:"Electric Bill", cat:"Utilities",     amt:-89.0  },
      { id:9,  date:"Apr 9",  desc:"Shake Shack",   cat:"Food",          amt:-17.6  },
      { id:10, date:"Apr 10", desc:"Kroger",        cat:"Groceries",     amt:-44.8  },
      { id:11, date:"Apr 11", desc:"Spotify",       cat:"Subscriptions", amt:-9.99  },
      { id:12, date:"Apr 12", desc:"Starbucks",     cat:"Food",          amt:-6.75  },
    ],
    goals: [
      { id:"g1", name:"Emergency Fund", icon:"ðŸ›¡ï¸", target:2000, current:640,  monthly:200, color:C.accent },
      { id:"g2", name:"Europe Trip",    icon:"âœˆï¸", target:1500, current:375,  monthly:125, color:C.purple },
      { id:"g3", name:"New Laptop",     icon:"ðŸ’»", target:800,  current:320,  monthly:80,  color:C.blue   },
    ],
  },
  {
    id: "jordan", name: "Jordan Rivera", avatar: "JR", avatarColor: C.purple, role: "Gig Worker", income: 2600,
    categories: [
      { id:"c1", name:"Food",           icon:"ðŸ”", budget:200, color:C.accent, spent:112.0 },
      { id:"c2", name:"Groceries",      icon:"ðŸ›’", budget:160, color:C.blue,   spent:98.0  },
      { id:"c3", name:"Transportation", icon:"ðŸš—", budget:280, color:C.amber,  spent:241.5 },
      { id:"c4", name:"Phone Bill",     icon:"ðŸ“±", budget:65,  color:C.pink,   spent:65.0  },
      { id:"c5", name:"Utilities",      icon:"âš¡", budget:95,  color:C.cyan,   spent:72.0  },
      { id:"c6", name:"Coffee",         icon:"â˜•", budget:40,  color:"#f97316",spent:38.5  },
    ],
    transactions: [
      { id:1, date:"Apr 1",  desc:"Rent",         cat:"Rent",          amt:-900  },
      { id:2, date:"Apr 2",  desc:"Shell Gas",     cat:"Transportation",amt:-62.0 },
      { id:3, date:"Apr 4",  desc:"Uber Eats",     cat:"Food",          amt:-28.4 },
      { id:4, date:"Apr 5",  desc:"Shell Gas",     cat:"Transportation",amt:-58.5 },
      { id:5, date:"Apr 6",  desc:"Starbucks",     cat:"Coffee",        amt:-12.5 },
      { id:6, date:"Apr 7",  desc:"Kroger",        cat:"Groceries",     amt:-56.0 },
      { id:7, date:"Apr 9",  desc:"Shell Gas",     cat:"Transportation",amt:-61.0 },
      { id:8, date:"Apr 10", desc:"Electric Bill", cat:"Utilities",     amt:-72.0 },
      { id:9, date:"Apr 11", desc:"DoorDash",      cat:"Food",          amt:-34.2 },
      { id:10,date:"Apr 12", desc:"Starbucks",     cat:"Coffee",        amt:-9.75 },
    ],
    goals: [
      { id:"g1", name:"Emergency Fund", icon:"ðŸ›¡ï¸", target:3000, current:420, monthly:150, color:C.accent },
      { id:"g2", name:"Car Repair",     icon:"ðŸ”§", target:600,  current:180, monthly:100, color:C.amber  },
    ],
  },
  {
    id: "sam", name: "Sam Park", avatar: "SP", avatarColor: C.blue, role: "Young Professional", income: 5800,
    categories: [
      { id:"c1", name:"Dining Out",     icon:"ðŸ”", budget:450, color:C.accent,  spent:218.0 },
      { id:"c2", name:"Groceries",      icon:"ðŸ›’", budget:300, color:C.blue,    spent:187.0 },
      { id:"c3", name:"Transportation", icon:"ðŸš—", budget:200, color:C.amber,   spent:145.0 },
      { id:"c4", name:"Entertainment",  icon:"ðŸŽ¬", budget:200, color:C.purple,  spent:168.0 },
      { id:"c5", name:"Utilities",      icon:"âš¡", budget:180, color:C.cyan,    spent:134.0 },
      { id:"c6", name:"Subscriptions",  icon:"ðŸ“±", budget:120, color:C.pink,    spent:89.47 },
      { id:"c7", name:"Fitness",        icon:"ðŸ‹ï¸", budget:80,  color:"#84cc16", spent:80.0  },
      { id:"c8", name:"Travel Fund",    icon:"âœˆï¸", budget:300, color:C.purple,  spent:0     },
    ],
    transactions: [
      { id:1, date:"Apr 1",  desc:"Rent",            cat:"Rent",          amt:-2100  },
      { id:2, date:"Apr 2",  desc:"Whole Foods",      cat:"Groceries",     amt:-89.0  },
      { id:3, date:"Apr 3",  desc:"Equinox",          cat:"Fitness",       amt:-80.0  },
      { id:4, date:"Apr 4",  desc:"Uber",             cat:"Transportation",amt:-24.5  },
      { id:5, date:"Apr 5",  desc:"Netflix+HBO",      cat:"Subscriptions", amt:-38.97 },
      { id:6, date:"Apr 6",  desc:"Nobu Restaurant",  cat:"Dining Out",    amt:-112.0 },
      { id:7, date:"Apr 8",  desc:"Concert Tickets",  cat:"Entertainment", amt:-168.0 },
      { id:8, date:"Apr 9",  desc:"Shell Gas",        cat:"Transportation",amt:-68.0  },
      { id:9, date:"Apr 10", desc:"Trader Joe's",     cat:"Groceries",     amt:-98.0  },
      { id:10,date:"Apr 11", desc:"Spotify+Apple",    cat:"Subscriptions", amt:-50.5  },
    ],
    goals: [
      { id:"g1", name:"Emergency Fund", icon:"ðŸ›¡ï¸", target:15000, current:8200, monthly:500, color:C.accent },
      { id:"g2", name:"Japan Trip",     icon:"âœˆï¸", target:4000,  current:1800, monthly:300, color:C.purple },
      { id:"g3", name:"Investments",    icon:"ðŸ“ˆ", target:10000, current:3500, monthly:400, color:C.blue   },
      { id:"g4", name:"Home Down Pmt",  icon:"ðŸ ", target:50000, current:6200, monthly:600, color:C.amber  },
    ],
  },
  {
    id: "taylor", name: "Taylor Morgan", avatar: "TM", avatarColor: C.amber, role: "Part-Time Worker", income: 1750,
    categories: [
      { id:"c1", name:"Food",           icon:"ðŸ”", budget:150, color:C.accent, spent:94.3 },
      { id:"c2", name:"Groceries",      icon:"ðŸ›’", budget:120, color:C.blue,   spent:86.4 },
      { id:"c3", name:"Transportation", icon:"ðŸš—", budget:80,  color:C.amber,  spent:71.0 },
      { id:"c4", name:"Phone",          icon:"ðŸ“±", budget:45,  color:C.pink,   spent:45.0 },
      { id:"c5", name:"Utilities",      icon:"âš¡", budget:70,  color:C.cyan,   spent:58.0 },
    ],
    transactions: [
      { id:1, date:"Apr 1",  desc:"Rent",        cat:"Rent",          amt:-650  },
      { id:2, date:"Apr 3",  desc:"Aldi",         cat:"Groceries",     amt:-42.0 },
      { id:3, date:"Apr 4",  desc:"Bus Pass",     cat:"Transportation",amt:-35.0 },
      { id:4, date:"Apr 5",  desc:"McDonald's",   cat:"Food",          amt:-9.8  },
      { id:5, date:"Apr 7",  desc:"Electric Bill",cat:"Utilities",     amt:-58.0 },
      { id:6, date:"Apr 8",  desc:"Aldi",         cat:"Groceries",     amt:-44.4 },
      { id:7, date:"Apr 9",  desc:"Gas",          cat:"Transportation",amt:-36.0 },
      { id:8, date:"Apr 10", desc:"Taco Bell",    cat:"Food",          amt:-14.5 },
      { id:9, date:"Apr 11", desc:"Phone Bill",   cat:"Phone",         amt:-45.0 },
    ],
    goals: [
      { id:"g1", name:"Emergency Fund", icon:"ðŸ›¡ï¸", target:1000, current:120, monthly:50, color:C.accent },
      { id:"g2", name:"New Laptop",     icon:"ðŸ’»", target:500,  current:75,  monthly:40, color:C.blue   },
    ],
  },
];

// â”€â”€â”€ HELPERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const Card = ({ children, style = {} }) => (
  <div style={{ background: C.card, border: `1px solid ${C.cardBord}`, borderRadius: 16, padding: "20px 22px", ...style }}>{children}</div>
);
const Metric = ({ label, value, sub, color = C.txt, icon }) => (
  <div style={{ background: "#060f1c", border: `1px solid ${C.cardBord}`, borderRadius: 14, padding: "16px 18px" }}>
    <div style={{ fontSize: 12, color: C.muted, marginBottom: 6, display: "flex", alignItems: "center", gap: 5 }}>
      {icon && <span style={{ fontSize: 13 }}>{normalizeIcon(icon)}</span>}{label}
    </div>
    <div className="syne" style={{ fontSize: 24, fontWeight: 700, color, letterSpacing: "-0.02em" }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 3 }}>{sub}</div>}
  </div>
);
const Tag = ({ children, color = C.accent }) => (
  <span className="pill" style={{ background: color + "25", color }}>{children}</span>
);
const Divider = ({ my = 14 }) => <div style={{ height: 1, background: C.cardBord, margin: `${my}px 0` }} />;
const Avatar = ({ initials, color, size = 38 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: color + "30", border: `2px solid ${color}60`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.34, fontWeight: 700, color, fontFamily: "Syne,sans-serif", flexShrink: 0 }}>
    {initials}
  </div>
);
const labelToday = () => {
  const now = new Date();
  return now.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// â”€â”€â”€ SIDEBAR â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const NAV = [
  { id: "dashboard", label: "Dashboard",   Icon: LayoutDashboard },
  { id: "budget",    label: "Auto-Budget", Icon: TrendingUpDown },
  { id: "copilot",   label: "AI Copilot",  Icon: Bot },
  { id: "goals",     label: "Goals",       Icon: Target },
  { id: "alerts",    label: "Alerts",      Icon: Bell },
  { id: "settings",  label: "My Budget",   Icon: Settings2 },
];

function Sidebar({ page, setPage, user, onSwitch, alertCount = 0 }) {
  const score = Math.min(98, Math.round(55 + user.income / 180));
  return (
    <aside style={{ width: 222, minHeight: "100vh", background: "#060f1c", borderRight: `1px solid ${C.cardBord}`, display: "flex", flexDirection: "column", padding: "20px 10px", flexShrink: 0 }}>
      <div style={{ padding: "0 6px 18px" }}>
        <div className="syne" style={{ fontSize: 14, fontWeight: 800, color: C.accent, letterSpacing: "0.03em" }}>AUTOPILOT</div>
        <div style={{ fontSize: 11, color: C.muted }}>AI Financial Copilot</div>
      </div>
      <nav style={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {NAV.map(n => (
          <button key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
            <span style={{ width: 20, display: "flex", justifyContent: "center" }}><n.Icon size={16} strokeWidth={2.1} /></span>
            {n.label}
            {n.id === "alerts" && alertCount > 0 && <span style={{ marginLeft: "auto", background: C.danger + "30", color: C.danger, borderRadius: 20, fontSize: 10, fontWeight: 700, padding: "2px 6px" }}>{alertCount > 9 ? "9+" : alertCount}</span>}
          </button>
        ))}
      </nav>
      <div style={{ marginTop: "auto", padding: "0 6px" }}>
        <div style={{ background: C.accentDim, border: `1px solid ${C.accent}30`, borderRadius: 12, padding: "10px 12px", marginBottom: 12 }}>
          <div style={{ fontSize: 11, color: C.accent, fontWeight: 600, marginBottom: 2 }}>Health Score</div>
          <div className="syne" style={{ fontSize: 26, fontWeight: 800, color: C.accent }}>{score} <span style={{ fontSize: 12, fontWeight: 400, color: C.muted }}>/ 100</span></div>
          <div className="progress-bar" style={{ marginTop: 6 }}><div className="progress-fill" style={{ width: `${score}%`, background: C.accent }} /></div>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.cardBord}`, borderRadius: 12, padding: "10px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <Avatar initials={user.avatar} color={user.avatarColor} size={32} />
            <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ fontSize: 11, color: C.muted }}>{user.role}</div>
          </div>
        </div>
          <button className="btn-ghost" style={{ width: "100%", fontSize: 12, padding: "6px 10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }} onClick={onSwitch}>
            <RefreshCcw size={14} />
            Switch Account
          </button>
        </div>
      </div>
    </aside>
  );
}

// â”€â”€â”€ LOGIN SCREEN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function LoginScreen({ users, onLogin, onCreateNew }) {
  return (
    <div className="fade-in" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }}>
      <div style={{ marginBottom: 36, textAlign: "center" }}>
        <div className="syne" style={{ fontSize: 42, fontWeight: 800, color: C.accent, letterSpacing: "-0.02em" }}>AUTOPILOT</div>
        <div style={{ fontSize: 15, color: C.muted, marginTop: 6 }}>AI Financial Copilot - Select your account</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 340px)", gap: 16, marginBottom: 20 }}>
        {users.map(u => {
          const totalSpent = u.transactions.reduce((s, t) => s + Math.abs(t.amt), 0);
          const spentPct = Math.min(Math.round(totalSpent / u.income * 100), 100);
          return (
            <button key={u.id} className="user-card" onClick={() => onLogin(u.id)}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                <Avatar initials={u.avatar} color={u.avatarColor} size={50} />
                <div style={{ textAlign: "left" }}>
                  <div className="syne" style={{ fontSize: 17, fontWeight: 700 }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: C.muted }}>{u.role}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
                {[["Income", `$${u.income.toLocaleString()}`], ["Categories", u.categories.length], ["Goals", u.goals.length]].map(([lbl, val]) => (
                  <div key={lbl} style={{ background: C.bg, borderRadius: 10, padding: "8px 10px" }}>
                    <div style={{ fontSize: 10, color: C.muted }}>{lbl}</div>
                    <div className="syne" style={{ fontSize: 16, fontWeight: 700, color: u.avatarColor }}>{val}</div>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.muted, marginBottom: 5 }}>
                  <span>Monthly budget used</span><span>{spentPct}%</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${spentPct}%`, background: u.avatarColor }} /></div>
              </div>
            </button>
          );
        })}
        <button className="user-card" style={{ border: `1px dashed ${C.cardBord}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, minHeight: 180 }} onClick={onCreateNew}>
          <div style={{ width: 48, height: 48, borderRadius: 14, border: `2px dashed ${C.muted}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, color: C.muted }}>+</div>
          <div style={{ fontSize: 14, color: C.muted, fontWeight: 500 }}>Create New Account</div>
          <div style={{ fontSize: 12, color: C.subtle, textAlign: "center", maxWidth: 200 }}>Set up a custom budget profile</div>
        </button>
      </div>
    </div>
  );
}

// â”€â”€â”€ NEW USER WIZARD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function NewUserWizard({ onDone, onCancel }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", role: "College Student", income: "", avatarColor: C.accent });
  const [cats, setCats] = useState([
    { id: uid(), name: "Food", icon: "ðŸ”", budget: "", color: C.accent },
    { id: uid(), name: "Groceries", icon: "ðŸ›’", budget: "", color: C.blue },
    { id: uid(), name: "Transportation", icon: "ðŸš—", budget: "", color: C.amber },
  ]);
  const [goals, setGoals] = useState([
    { id: uid(), name: "Emergency Fund", icon: "ðŸ›¡ï¸", target: "", current: "0", monthly: "", color: C.accent },
  ]);

  const initials = form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";
  const COLORS = [C.accent, C.blue, C.amber, C.purple, C.pink, C.cyan];

  const addCat = () => setCats(p => [...p, { id: uid(), name: "", icon: "ðŸ’³", budget: "", color: CAT_COLORS[p.length % CAT_COLORS.length] }]);
  const delCat = (id) => setCats(p => p.filter(c => c.id !== id));
  const setCatF = (id, k, v) => setCats(p => p.map(c => c.id === id ? { ...c, [k]: v } : c));

  const addGoal = () => setGoals(p => [...p, { id: uid(), name: "", icon: "ðŸŽ¯", target: "", current: "0", monthly: "", color: CAT_COLORS[p.length % CAT_COLORS.length] }]);
  const delGoal = (id) => setGoals(p => p.filter(g => g.id !== id));
  const setGoalF = (id, k, v) => setGoals(p => p.map(g => g.id === id ? { ...g, [k]: v } : g));

  const submit = () => {
    onDone({
      id: uid(), name: form.name, avatar: initials, avatarColor: form.avatarColor,
      role: form.role, income: Number(form.income),
      categories: cats.filter(c => c.name && c.budget).map(c => ({ ...c, budget: Number(c.budget), spent: 0 })),
      transactions: [],
      goals: goals.filter(g => g.name && g.target && g.monthly).map(g => ({ ...g, target: Number(g.target), current: Number(g.current || 0), monthly: Number(g.monthly) })),
    });
  };

  const steps = [
    <>
      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 18 }}>Your Profile</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 5 }}>Full Name</label>
          <input className="txt-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Jamie Smith" />
        </div>
        <div>
          <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 5 }}>Role</label>
          <select className="txt-input sel" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
            {ROLES.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 5 }}>Monthly Income ($)</label>
          <input className="txt-input" type="number" value={form.income} onChange={e => setForm(f => ({ ...f, income: e.target.value }))} placeholder="e.g. 2800" />
        </div>
        <div>
          <label style={{ fontSize: 12, color: C.muted, display: "block", marginBottom: 8 }}>Avatar Color</label>
          <div style={{ display: "flex", gap: 8 }}>
            {COLORS.map(col => <div key={col} onClick={() => setForm(f => ({ ...f, avatarColor: col }))} style={{ width: 30, height: 30, borderRadius: 8, background: col + "40", border: `2px solid ${form.avatarColor === col ? col : "transparent"}`, cursor: "pointer" }} />)}
          </div>
        </div>
        {form.name && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: C.bg, borderRadius: 12 }}>
            <Avatar initials={initials} color={form.avatarColor} size={42} />
            <div>
              <div style={{ fontWeight: 600 }}>{form.name}</div>
              <div style={{ fontSize: 12, color: C.muted }}>{form.role} - ${Number(form.income || 0).toLocaleString()}/mo</div>
            </div>
          </div>
        )}
      </div>
    </>,
    <>
      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Budget Categories</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>Set your monthly spending limits</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflowY: "auto" }}>
        {cats.map(c => (
          <div key={c.id} style={{ display: "grid", gridTemplateColumns: "36px 1fr 88px 30px", gap: 8, alignItems: "center" }}>
            <select className="sel" style={{ padding: "6px 2px", fontSize: 17, textAlign: "center" }} value={c.icon} onChange={e => setCatF(c.id, "icon", e.target.value)}>
              {ICONS.map(i => <option key={i} value={i}>{normalizeIcon(i)}</option>)}
            </select>
            <input className="txt-input" style={{ padding: "8px 10px" }} value={c.name} onChange={e => setCatF(c.id, "name", e.target.value)} placeholder="Category" />
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: C.muted, fontSize: 12 }}>$</span>
              <input className="txt-input" style={{ padding: "8px 8px 8px 20px" }} type="number" value={c.budget} onChange={e => setCatF(c.id, "budget", e.target.value)} placeholder="0" />
            </div>
            <button className="btn-danger" style={{ padding: "6px 8px", fontSize: 15, borderRadius: 8 }} onClick={() => delCat(c.id)}>×</button>
          </div>
        ))}
      </div>
      <button className="btn-ghost" style={{ width: "100%", marginTop: 12, fontSize: 13 }} onClick={addCat}>+ Add Category</button>
    </>,
    <>
      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Savings Goals</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 14 }}>What are you saving toward?</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 310, overflowY: "auto" }}>
        {goals.map(g => (
          <div key={g.id} style={{ background: C.bg, borderRadius: 11, padding: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "36px 1fr 30px", gap: 8, marginBottom: 8, alignItems: "center" }}>
              <select className="sel" style={{ padding: "6px 2px", fontSize: 17, textAlign: "center" }} value={g.icon} onChange={e => setGoalF(g.id, "icon", e.target.value)}>
              {ICONS.map(i => <option key={i} value={i}>{normalizeIcon(i)}</option>)}
              </select>
              <input className="txt-input" style={{ padding: "8px 10px" }} value={g.name} onChange={e => setGoalF(g.id, "name", e.target.value)} placeholder="Goal name" />
              <button className="btn-danger" style={{ padding: "6px 8px", fontSize: 15, borderRadius: 8 }} onClick={() => delGoal(g.id)}>×</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {[["target","Target $"],["current","Saved $"],["monthly","Monthly $"]].map(([k,lbl]) => (
                <div key={k}>
                  <div style={{ fontSize: 10, color: C.muted, marginBottom: 3 }}>{lbl}</div>
                  <input className="txt-input" style={{ padding: "7px 8px", fontSize: 13 }} type="number" value={g[k]} onChange={e => setGoalF(g.id, k, e.target.value)} placeholder="0" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button className="btn-ghost" style={{ width: "100%", marginTop: 12 }} onClick={addGoal}>+ Add Goal</button>
    </>,
  ];

  return (
    <div className="modal-bg">
      <div className="modal-box" style={{ maxWidth: 540 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div className="syne" style={{ fontSize: 18, fontWeight: 700 }}>Create Account</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Step {step + 1} of 3</div>
          </div>
          <div style={{ display: "flex", gap: 5 }}>
            {[0, 1, 2].map(i => <div key={i} style={{ width: 28, height: 4, borderRadius: 2, background: i <= step ? C.accent : C.subtle }} />)}
          </div>
        </div>
        {steps[step]}
        <div style={{ display: "flex", gap: 10, marginTop: 22, justifyContent: "space-between" }}>
          <button className="btn-ghost" onClick={step === 0 ? onCancel : () => setStep(s => s - 1)}>{step === 0 ? "Cancel" : "< Back"}</button>
          {step < 2
            ? <button className="btn-primary" onClick={() => setStep(s => s + 1)} disabled={step === 0 && (!form.name || !form.income)}>Next {"->"}</button>
            : <button className="btn-primary" onClick={submit} disabled={cats.filter(c => c.name && c.budget).length === 0}>Create Account</button>
          }
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€ DASHBOARD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const CustomTT = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.card, border: `1px solid ${C.cardBord}`, borderRadius: 10, padding: "10px 14px", fontSize: 13 }}>
      <div style={{ fontWeight: 600, marginBottom: 3 }}>{payload[0]?.payload?.day}</div>
      {payload.map((p, i) => p.value != null && <div key={i} style={{ color: p.color }}>{p.name}: ${p.value.toFixed(0)}</div>)}
    </div>
  );
};

function buildCashflow(user) {
  const totalSpent = user.transactions.reduce((s, t) => s + Math.abs(t.amt), 0);
  const dailyRate = totalSpent / 12;
  return [1, 4, 8, 12, 16, 20, 24, 28, 30].map(d => ({
    day: `Apr ${d}`,
    balance:   d <= 12 ? Math.round(user.income - dailyRate * d) : null,
    projected: Math.round(user.income - dailyRate * d),
  }));
}

function Dashboard({ user, signals, aiPlan, onOpenAddTx, onOpenPurchaseCheck }) {
  const totalSpent = user.transactions.reduce((s, t) => s + Math.abs(t.amt), 0);
  const projTotal = (totalSpent / 12) * 30;
  const projBalance = user.income - projTotal;

  return (
    <div className="fade-in" style={{ padding: "26px 30px", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 className="syne" style={{ fontSize: 22, fontWeight: 700 }}>Hey, {user.name.split(" ")[0]} {normalizeIcon("ðŸ‘‹")}</h1>
        <p style={{ color: C.muted, marginTop: 3, fontSize: 14 }}>April 12 - Your financial snapshot</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 18 }}>
        <Metric label="Monthly Income"  value={`$${user.income.toLocaleString()}`}  icon="ðŸ’°" color={C.accent} />
        <Metric label="Spent So Far"    value={`$${totalSpent.toFixed(0)}`}          icon="ðŸ“¤" color={C.amber}  sub={`${Math.round(totalSpent/user.income*100)}% of income`} />
        <Metric label="Projected Total" value={`$${projTotal.toFixed(0)}`}           icon="ðŸ“ˆ" color={C.danger} sub="by month end" />
        <Metric label="Proj. Balance"   value={`$${projBalance.toFixed(0)}`}         icon="ðŸ¦" color={projBalance > user.income * 0.15 ? C.accent : C.danger} sub={projBalance > 0 ? "On track" : "Deficit risk"} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.07em" }}>Cash Flow Projection</div>
          <ResponsiveContainer width="100%" height={185}>
            <AreaChart data={buildCashflow(user)}>
              <defs>
                <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.accent} stopOpacity={.25}/><stop offset="95%" stopColor={C.accent} stopOpacity={0}/></linearGradient>
                <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.blue} stopOpacity={.2}/><stop offset="95%" stopColor={C.blue} stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid stroke={C.cardBord} strokeDasharray="3 3" vertical={false}/>
              <XAxis dataKey="day" tick={{ fill: C.muted, fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill: C.muted, fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}`}/>
              <Tooltip content={<CustomTT/>}/>
              <Area type="monotone" dataKey="balance"   name="Actual"    stroke={C.accent} strokeWidth={2} fill="url(#gA)" connectNulls={false} dot={{ fill:C.accent, r:3 }}/>
              <Area type="monotone" dataKey="projected" name="Projected" stroke={C.blue}   strokeWidth={2} fill="url(#gB)" strokeDasharray="5 4" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", gap:16, marginTop:8 }}>
            {[["Actual",C.accent],["Projected",C.blue]].map(([l,c])=>(
              <div key={l} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:C.muted }}>
                <div style={{ width:14, height:2, background:c }}/>{l}
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.07em" }}>Spending Breakdown</div>
          <ResponsiveContainer width="100%" height={148}>
            <PieChart>
              <Pie data={user.categories.map(c=>({name:c.name,value:c.spent,color:c.color}))} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={2} dataKey="value">
                {user.categories.map((c,i)=><Cell key={i} fill={c.color}/>)}
              </Pie>
              <Tooltip formatter={v=>`$${Number(v).toFixed(2)}`} contentStyle={{ background:C.card, border:`1px solid ${C.cardBord}`, borderRadius:10 }}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", flexWrap:"wrap", gap:"4px 12px", marginTop:2 }}>
            {user.categories.map((c,i)=>(
              <div key={i} style={{ display:"flex", alignItems:"center", gap:4, fontSize:10, color:C.muted }}>
                <div style={{ width:7, height:7, borderRadius:2, background:c.color }}/>{c.name}
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 11, textTransform: "uppercase", letterSpacing: "0.07em" }}>Budget Categories</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          {user.categories.map(cat => {
            const rec = aiPlan?.recommendations?.find(r => r.categoryName === cat.name)?.recommendedBudget ?? cat.budget;
            const pct = Math.min(Math.round(cat.spent / rec * 100), 100);
            return (
              <Card key={cat.id} style={{ padding: "13px 15px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>{normalizeIcon(cat.icon)} {cat.name}</div>
                    <div style={{ fontSize:11, color:C.muted }}>${cat.spent.toFixed(0)} / ${rec}</div>
                  </div>
                  <Tag color={pct>=90?C.danger:pct>=70?C.amber:C.accent}>{pct}%</Tag>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width:`${pct}%`, background:pct>=90?C.danger:pct>=70?C.amber:cat.color }}/></div>
              </Card>
            );
          })}
        </div>
      </div>
      <Card>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em" }}>Recent Transactions</div>
          <div style={{ display:"flex", gap:8 }}>
            <button className="btn-ghost" style={{ fontSize:12, padding:"5px 10px" }} onClick={onOpenPurchaseCheck}>Should I buy this?</button>
            <button className="btn-primary" style={{ fontSize:12, padding:"5px 10px" }} onClick={onOpenAddTx}>+ Add recent transaction</button>
          </div>
        </div>
        {user.transactions.slice(0, 8).map(t => {
          const cd = user.categories.find(c => c.name === t.cat);
          return (
            <div key={t.id} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"9px 0", borderBottom:`1px solid ${C.subtle}` }}>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <div style={{ width:33, height:33, borderRadius:9, background:(cd?.color||C.muted)+"25", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>{normalizeIcon(cd?.icon||"ðŸ’³")}</div>
                <div>
                  <div style={{ fontSize:13, fontWeight:500 }}>{t.desc}</div>
                  <div style={{ fontSize:11, color:C.muted }}>{t.date} - {t.cat}</div>
                </div>
              </div>
              <div style={{ fontSize:14, fontWeight:600 }}>-${Math.abs(t.amt).toFixed(2)}</div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

// â”€â”€â”€ BUDGET PANEL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function BudgetPanel({ user, signals, setWhyModal, aiPlan, aiLoading, aiError, aiConfigured, onAcceptRecommendation, onDenyRecommendation }) {
  const recommendations = aiPlan?.recommendations || [];
  const totalIncrease = aiPlan?.totalImpact ?? 0;
  const predictions = aiPlan?.predictions || [];

  return (
    <div className="fade-in" style={{ padding: "26px 30px", maxWidth: 880, margin: "0 auto" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 className="syne" style={{ fontSize: 22, fontWeight: 700 }}>Dynamic Budget Rebalancing</h1>
        <p style={{ color: C.muted, fontSize: 14, marginTop: 3 }}>All budget changes now route through the AI API.</p>
      </div>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <div style={{ fontSize:11, fontWeight:600, color:C.muted, textTransform:"uppercase", letterSpacing:"0.07em" }}>Live Market Signals</div>
          <Tag color={C.danger}>Live</Tag>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {signals.map(s => (
            <div key={s.id} style={{ background:C.amberDim, border:`1px solid ${C.amber}30`, borderRadius:12, padding:"12px 14px", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:28, height:28, borderRadius:8, background:C.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <MarketSignalIcon signal={s} size={15} color={C.amber} />
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:600 }}>{s.label}</div>
                <div style={{ fontSize:11, color:C.muted, marginTop:1 }}>{s.reason.slice(0, 52)}...</div>
              </div>
              <div className="syne" style={{ fontSize:17, fontWeight:700, color:C.danger }}>+{s.delta}%</div>
            </div>
          ))}
        </div>
      </Card>
      {predictions.length > 0 && (
        <Card style={{ marginBottom:16, background:"#091627" }}>
          <div style={{ fontSize:11, fontWeight:600, color:C.muted, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.07em" }}>AI Predictions</div>
          <div style={{ display:"grid", gap:10 }}>
            {predictions.map((prediction, index) => (
              <div key={`${prediction.title}-${index}`} style={{ background:C.bg, borderRadius:11, border:`1px solid ${C.cardBord}`, padding:"12px 14px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", gap:10, marginBottom:4 }}>
                  <div style={{ fontSize:14, fontWeight:600 }}>{prediction.title}</div>
                  <Tag color={C.blue}>{prediction.timeframe}</Tag>
                </div>
                <div style={{ fontSize:12, color:C.muted, lineHeight:1.6 }}>{prediction.detail}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
      <div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <div style={{ fontSize:11, fontWeight:600, color:C.muted, textTransform:"uppercase", letterSpacing:"0.07em" }}>AI Recommendations</div>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {!aiConfigured && <div style={{ fontSize:12, color:C.amber }}>Add an AI key in Settings</div>}
            {aiLoading && <div style={{ fontSize:12, color:C.muted }}>Analyzing...</div>}
            {totalIncrease > 0 && <div style={{ fontSize:13, color:C.danger }}>Total impact: +${totalIncrease}/mo</div>}
          </div>
        </div>
        {aiError && <div style={{ marginBottom:10, background:C.dangerDim, border:`1px solid ${C.danger}33`, borderRadius:10, padding:"9px 12px", fontSize:12, color:C.danger }}>{aiError}</div>}
        {aiPlan?.summary && <div style={{ marginBottom:10, background:C.accentDim, border:`1px solid ${C.accent}30`, borderRadius:10, padding:"10px 12px", fontSize:13 }}>{aiPlan.summary}</div>}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {user.categories.map(cat => {
            const aiRec = recommendations.find(r => r.categoryName === cat.name);
            const rec = aiRec?.recommendedBudget ?? cat.budget;
            const diff = rec - cat.budget;
            const sig = signals.find(s => s.affect === cat.name);
            const decision = user.recommendationDecisions?.[cat.name];
            const decisionStatus = decision?.recommendedBudget === rec ? decision.status : null;
            return (
              <Card key={cat.id} style={{ padding:"15px 17px" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:38, height:38, borderRadius:10, background:cat.color+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17 }}>{normalizeIcon(cat.icon)}</div>
                    <div>
                      <div style={{ fontSize:14, fontWeight:600 }}>{cat.name}</div>
                      <div style={{ fontSize:11, color:C.muted }}>{sig ? `${sig.label} +${sig.delta}%` : "AI-adjusted recommendation"}</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                    {diff !== 0 && <>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:10, color:C.muted }}>Before</div>
                        <div className="syne" style={{ fontSize:14, fontWeight:600, color:C.muted, textDecoration:"line-through" }}>${cat.budget}</div>
                      </div>
                      <span style={{ color:C.muted }}>-&gt;</span>
                    </>}
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:10, color:C.muted }}>Recommended</div>
                      <div className="syne" style={{ fontSize:18, fontWeight:700, color:diff>0?C.danger:diff<0?C.accent:C.txt }}>${rec}</div>
                    </div>
                    <button className="btn-ghost" style={{ fontSize:11, padding:"4px 9px" }} onClick={()=>setWhyModal({signal:sig,cat,rec,reason:aiRec?.reason,tradeoff:aiRec?.tradeoff})}>Why?</button>
                  </div>
                </div>
                {aiRec?.reason && (
                  <div style={{ marginTop:9, fontSize:12, color:C.muted, lineHeight:1.6 }}>
                    {aiRec.reason}
                  </div>
                )}
                {diff !== 0 && (
                  <div style={{ marginTop:9, background:diff > 0 ? C.dangerDim : C.accentDim, borderRadius:7, padding:"7px 11px", fontSize:12, color:diff > 0 ? C.danger : C.accent }}>
                    {aiRec?.tradeoff || `The AI changed this budget by ${Math.abs(diff)} based on your live signals and spending.`}
                  </div>
                )}
                <div style={{ display:"flex", gap:8, marginTop:10, alignItems:"center" }}>
                  <button className="btn-primary" style={{ fontSize:12, padding:"6px 10px" }} onClick={()=>onAcceptRecommendation(cat.name, rec)} disabled={!aiRec || decisionStatus === "accepted" || diff === 0}>
                    {decisionStatus === "accepted" ? "Applied" : "Accept"}
                  </button>
                  <button className="btn-ghost" style={{ fontSize:12, padding:"6px 10px" }} onClick={()=>onDenyRecommendation(cat.name, rec)} disabled={!aiRec || decisionStatus === "denied"}>
                    {decisionStatus === "denied" ? "Dismissed" : "Deny"}
                  </button>
                  {decisionStatus && (
                    <div style={{ fontSize:11, color:C.muted }}>
                      {decisionStatus === "accepted" ? "This recommendation has been applied to your live budget." : "This recommendation is currently hidden from your workflow."}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
function WhyModal({ modal, onClose }) {
  if (!modal) return null;
  const { signal, cat, rec, reason, tradeoff } = modal;
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal-box" onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <div className="syne" style={{ fontSize:17, fontWeight:700 }}>Why did {cat.name} change?</div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:C.muted, fontSize:20, cursor:"pointer" }}>×</button>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
          <div style={{ background:C.bg, borderRadius:10, padding:"11px 13px" }}>
            <div style={{ fontSize:10, color:C.muted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:4 }}>External Factor</div>
            <div style={{ fontSize:14, fontWeight:600, display:"flex", alignItems:"center", gap:8 }}>
              {signal ? <MarketSignalIcon signal={signal} size={14} color={C.amber} /> : <TrendingUpDown size={14} color={C.blue} />}
              <span>{signal ? signal.label : "AI budget analysis"}</span>
            </div>
          </div>
          <div style={{ background:C.dangerDim, borderRadius:10, padding:"11px 13px", border:`1px solid ${C.danger}30` }}>
            <div style={{ fontSize:10, color:C.muted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:4 }}>Change</div>
            <div className="syne" style={{ fontSize:20, fontWeight:700, color:C.danger }}>{signal ? `+${signal.delta}%` : `$${rec - cat.budget}`}</div>
          </div>
        </div>
        <div style={{ background:C.bg, borderRadius:10, padding:"13px", marginBottom:12 }}>
          <div style={{ fontSize:10, color:C.muted, marginBottom:5 }}>Data Source</div>
          <div style={{ fontSize:13 }}>{reason || signal?.reason || "The AI reviewed your categories, recent transactions, and goals before changing this budget."}</div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center", background:C.bg, borderRadius:10, padding:"13px", marginBottom:12 }}>
          <div style={{ flex:1, textAlign:"center", background:C.subtle, borderRadius:8, padding:9 }}>
            <div style={{ fontSize:10, color:C.muted }}>Your Budget</div>
            <div className="syne" style={{ fontSize:19, fontWeight:700 }}>${cat.budget}</div>
          </div>
          <div style={{ color:C.muted, fontSize:18 }}>→</div>
          <div style={{ flex:1, textAlign:"center", background:C.dangerDim, borderRadius:8, padding:9 }}>
            <div style={{ fontSize:10, color:C.muted }}>Recommended</div>
            <div className="syne" style={{ fontSize:19, fontWeight:700, color:C.danger }}>${rec}</div>
          </div>
        </div>
        <div style={{ background:C.accentDim, border:`1px solid ${C.accent}30`, borderRadius:10, padding:"13px 15px" }}>
          <div style={{ fontSize:11, fontWeight:600, color:C.accent, marginBottom:5 }}>AI Recommendation</div>
          <div style={{ fontSize:13, lineHeight:1.6 }}>
            {reason || `${cat.name} changed from $${cat.budget} to $${rec} after the AI reviewed your cost signals and spending pattern.`}
            {" "}
            {tradeoff || "To stay on track, offset increases with lower-priority spending elsewhere."}
          </div>
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€ AI COPILOT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const buildCtx = (user, signals) => {
  const spent = user.transactions.reduce((s, t) => s + Math.abs(t.amt), 0);
  const bal = Math.round(user.income - (spent / 12) * 30);
  return `You are ${user.name.split(" ")[0]}'s AI financial copilot in the Adaptive AI Financial Autopilot app.

Profile: ${user.role} - Income: $${user.income.toLocaleString()}/mo
Spent Apr 1-12: $${spent.toFixed(0)} - Projected month-end balance: $${bal}
Categories: ${user.categories.map(c=>`${c.name} ($${c.budget} budget, $${c.spent.toFixed(0)} spent)`).join("; ")}
Goals: ${user.goals.map(g=>`${g.name} $${g.current}/$${g.target}`).join("; ")}
Market signals: ${signals.map(s=>`${s.label} +${s.delta}%`).join(", ")}

Reply in 2-4 sentences. Be direct, numbers-specific, encouraging. Sound like a smart fintech assistant.`;
};

const DEMO_QS = ["Can I afford to eat out this weekend?","Why did my transportation budget change?","What should I cut first?","Am I on track with my savings?"];

function Copilot({ user, signals, aiConfigured }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const prevId = useRef(null);

  useEffect(() => {
    if (prevId.current !== user.id) {
      prevId.current = user.id;
      const spent = user.transactions.reduce((s, t) => s + Math.abs(t.amt), 0);
      setMsgs([{ role:"assistant", content:`Hey ${user.name.split(" ")[0]}! You've spent $${spent.toFixed(0)} of $${user.income.toLocaleString()} so far. ${signals.length > 0 ? `${signals[0].label} is up ${signals[0].delta}% in your latest daily market pulse, so I have fresh context for your ${signals[0].affect} budget.` : ""} What can I help you with?` }]);
    }
  }, [user.id, user.income, user.transactions, signals]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs]);

  const send = useCallback(async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    setMsgs(p => [...p, { role:"user", content:msg }]);
    setLoading(true);
    try {
      const res = await fetch("/api/autopilot/ai/copilot", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ user, signals, messages:[...msgs.map(m=>({role:m.role,content:m.content})), {role:"user",content:msg}] })
      });
      const data = await res.json();
      const reply = data.reply || data.error || "Couldn't reach the AI service. Try again!";
      setMsgs(p => [...p, { role:"assistant", content:reply }]);
    } catch {
      setMsgs(p => [...p, { role:"assistant", content:"Connection error - please try again." }]);
    }
    setLoading(false);
  }, [input, msgs, user, signals]);

  return (
    <div className="fade-in" style={{ padding:"26px 30px", maxWidth:720, margin:"0 auto", display:"flex", flexDirection:"column", height:"calc(100vh - 40px)" }}>
      <div style={{ marginBottom:16 }}>
        <h1 className="syne" style={{ fontSize:22, fontWeight:700 }}>AI Copilot</h1>
        <p style={{ color:C.muted, fontSize:14, marginTop:3 }}>Personal finance assistant - powered by your configured AI API</p>
      </div>
      {!aiConfigured && (
        <div style={{ marginBottom:12, background:C.amberDim, border:`1px solid ${C.amber}33`, borderRadius:12, padding:"10px 14px", fontSize:13, color:C.amber }}>
          The AI budget engine is currently unavailable. Chat, recommendations, and purchase checks will return once the backend connection is restored.
        </div>
      )}
      <Card style={{ marginBottom:12, background:"#091627" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <div>
            <div style={{ fontSize:11, fontWeight:600, color:C.muted, textTransform:"uppercase", letterSpacing:"0.07em" }}>Live Market Signals</div>
            <div style={{ fontSize:12, color:C.muted, marginTop:3 }}>Signals update daily and feed your adaptive budgets, alerts, and chat guidance.</div>
          </div>
          <Tag color={C.blue}>Daily</Tag>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(2, minmax(0, 1fr))", gap:9 }}>
          {signals.slice(0, 5).map((signal) => (
            <div key={signal.id} style={{ display:"flex", alignItems:"center", gap:10, background:C.bg, borderRadius:10, padding:"10px 11px", border:`1px solid ${C.cardBord}` }}>
              <div style={{ width:30, height:30, borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", background:C.subtle }}>
                <MarketSignalIcon signal={signal} size={15} color={signal.delta >= 6 ? C.amber : C.blue} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{signal.label}</div>
                <div style={{ fontSize:11, color:C.muted, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{signal.affect} budget impact</div>
              </div>
              <div className="syne" style={{ fontSize:15, fontWeight:700, color:signal.delta >= 6 ? C.danger : C.amber }}>+{signal.delta}%</div>
            </div>
          ))}
        </div>
      </Card>
      <Card style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", padding:0, marginBottom:12 }}>
        <div style={{ flex:1, overflowY:"auto", padding:"16px 18px", display:"flex", flexDirection:"column", gap:12 }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", flexDirection:m.role==="user"?"row-reverse":"row" }}>
              {m.role==="assistant" && <div style={{ width:30, height:30, borderRadius:8, background:C.accentDim, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, flexShrink:0, border:`1px solid ${C.accent}30` }}><Bot size={14} color={C.accent} /></div>}
              {m.role==="user" && <Avatar initials={user.avatar} color={user.avatarColor} size={30}/>}
              <div style={{ maxWidth:"77%", background:m.role==="user"?C.accentDim:"#060f1c", border:`1px solid ${m.role==="user"?C.accent+"30":C.cardBord}`, borderRadius:m.role==="user"?"13px 3px 13px 13px":"3px 13px 13px 13px", padding:"10px 13px", fontSize:14, lineHeight:1.6 }}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display:"flex", gap:8 }}>
              <div style={{ width:30, height:30, borderRadius:8, background:C.accentDim, display:"flex", alignItems:"center", justifyContent:"center" }}><Bot size={14} color={C.accent} /></div>
              <div style={{ display:"flex", gap:4, padding:"10px 13px", background:"#060f1c", borderRadius:"3px 13px 13px 13px", border:`1px solid ${C.cardBord}` }}>
                {[0,1,2].map(i=><div key={i} style={{ width:6, height:6, borderRadius:"50%", background:C.accent, animation:`bounce 1.2s ease ${i*.2}s infinite` }}/>)}
              </div>
            </div>
          )}
          <div ref={endRef}/>
        </div>
      </Card>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
        {DEMO_QS.map((q,i)=><button key={i} className="btn-ghost" style={{ fontSize:12, padding:"5px 10px", borderRadius:20 }} onClick={()=>send(q)}>{q}</button>)}
      </div>
      <div style={{ display:"flex", gap:10 }}>
        <textarea className="chat-input" rows={2} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Ask about your finances..." style={{ flex:1 }}/>
        <button className="btn-primary" style={{ alignSelf:"flex-end" }} onClick={()=>send()} disabled={loading||!input.trim()}>Send</button>
      </div>
    </div>
  );
}

// â”€â”€â”€ GOALS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function GoalModal({ goal, title, onSave, onCancel }) {
  const [g, setG] = useState({ ...goal });
  return (
    <div className="modal-bg">
      <div className="modal-box" style={{ maxWidth:420 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <div className="syne" style={{ fontSize:17, fontWeight:700 }}>{title}</div>
          <button onClick={onCancel} style={{ background:"none", border:"none", color:C.muted, fontSize:20, cursor:"pointer" }}>×</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
          <div style={{ display:"grid", gridTemplateColumns:"46px 1fr", gap:9 }}>
            <select className="sel" style={{ fontSize:19, textAlign:"center", padding:"8px 3px" }} value={g.icon} onChange={e=>setG(x=>({...x,icon:e.target.value}))}>
              {ICONS.map(i=><option key={i} value={i}>{normalizeIcon(i)}</option>)}
            </select>
            <input className="txt-input" value={g.name} onChange={e=>setG(x=>({...x,name:e.target.value}))} placeholder="Goal name"/>
          </div>
          {[["target","Target amount ($)"],["current","Already saved ($)"],["monthly","Monthly contribution ($)"]].map(([k,lbl])=>(
            <div key={k}>
              <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>{lbl}</label>
              <input className="txt-input" type="number" value={g[k]} onChange={e=>setG(x=>({...x,[k]:Number(e.target.value)}))}/>
            </div>
          ))}
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:7 }}>Color</label>
            <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
              {CAT_COLORS.map(col=><div key={col} onClick={()=>setG(x=>({...x,color:col}))} style={{ width:27, height:27, borderRadius:7, background:col+"40", border:`2px solid ${g.color===col?col:"transparent"}`, cursor:"pointer" }}/>)}
            </div>
          </div>
        </div>
        <div style={{ display:"flex", gap:9, marginTop:20 }}>
          <button className="btn-ghost" style={{ flex:1 }} onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ flex:1 }} onClick={()=>onSave(g)} disabled={!g.name||!g.target||!g.monthly}>Save</button>
        </div>
      </div>
    </div>
  );
}

function Goals({ user, updateUser, aiPlan }) {
  const [editGoal, setEditGoal] = useState(null);
  const [adding, setAdding] = useState(false);
  const blank = { id:uid(), name:"", icon:"ðŸŽ¯", target:0, current:0, monthly:0, color:C.accent };

  const save = (g) => { updateUser(u=>({...u,goals:u.goals.map(gl=>gl.id===g.id?g:gl)})); setEditGoal(null); };
  const add  = (g) => { updateUser(u=>({...u,goals:[...u.goals,g]})); setAdding(false); };
  const del  = (id) => updateUser(u=>({...u,goals:u.goals.filter(g=>g.id!==id)}));

  return (
    <div className="fade-in" style={{ padding:"26px 30px", maxWidth:880, margin:"0 auto" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:20 }}>
        <div>
          <h1 className="syne" style={{ fontSize:22, fontWeight:700 }}>Savings Goals</h1>
          <p style={{ color:C.muted, fontSize:14, marginTop:3 }}>{user.goals.length} goals - ${user.goals.reduce((s,g)=>s+g.monthly,0)}/mo total</p>
        </div>
        <button className="btn-primary" onClick={()=>setAdding(true)}>+ Add Goal</button>
      </div>
      {user.goals.length === 0 ? (
        <Card style={{ textAlign:"center", padding:"50px 20px" }}>
          <div style={{ fontSize:32, marginBottom:10 }}>ðŸŽ¯</div>
          <div className="syne" style={{ fontSize:16, fontWeight:600, marginBottom:6 }}>No goals yet</div>
          <div style={{ color:C.muted, marginBottom:18 }}>Set your first savings goal to get started.</div>
          <button className="btn-primary" onClick={()=>setAdding(true)}>Create First Goal</button>
        </Card>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:15 }}>
          {user.goals.map(g => {
            const aiGoal = aiPlan?.goalAdjustments?.find(item => item.goalName === g.name);
            const pct = Math.min(Math.round(g.current/g.target*100),100);
            const mos = Math.ceil((g.target-g.current)/Math.max(g.monthly,1));
            const done = new Date(); done.setMonth(done.getMonth()+mos);
            return (
              <Card key={g.id}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:11 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                    <span style={{ fontSize:22 }}>{normalizeIcon(g.icon)}</span>
                    <div>
                      <div style={{ fontSize:14, fontWeight:600 }}>{g.name}</div>
                      <div style={{ fontSize:11, color:C.muted }}>Target: ${g.target.toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:5 }}>
                    <button className="btn-ghost" style={{ fontSize:11, padding:"3px 9px" }} onClick={()=>setEditGoal({...g})}>Edit</button>
                    <button className="btn-danger" style={{ fontSize:11, padding:"3px 8px" }} onClick={()=>del(g.id)}>×</button>
                  </div>
                </div>
                <div className="progress-bar" style={{ marginBottom:8 }}><div className="progress-fill" style={{ width:`${pct}%`, background:g.color }}/></div>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                  <div style={{ fontSize:13 }}><span className="syne" style={{ fontWeight:700, color:g.color }}>${g.current.toLocaleString()}</span><span style={{ color:C.muted }}> saved</span></div>
                  <Tag color={g.color}>{pct}%</Tag>
                </div>
                <Divider my={9}/>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:7 }}>
                  {[["Monthly",`$${g.monthly}`],["Remaining",`$${(g.target-g.current).toLocaleString()}`],["Est. Done",done.toLocaleString("default",{month:"short",year:"numeric"})]].map(([l,v])=>(
                    <div key={l}><div style={{ fontSize:10, color:C.muted }}>{l}</div><div style={{ fontSize:13, fontWeight:600 }}>{v}</div></div>
                  ))}
                </div>
                {aiGoal && (
                  <div style={{ marginTop:10, background:C.accentDim, border:`1px solid ${C.accent}30`, borderRadius:8, padding:"8px 10px", fontSize:12, color:C.txt }}>
                    AI-adjusted monthly pace: <strong style={{ color:C.accent }}>${aiGoal.recommendedMonthly}</strong>. {aiGoal.reason}
                  </div>
                )}
                {pct<30 && <div style={{ marginTop:10, background:C.amberDim, border:`1px solid ${C.amber}30`, borderRadius:8, padding:"7px 10px", fontSize:12, color:C.amber }}>⚡ Behind pace - increase monthly contribution?</div>}
                {pct>=80 && <div style={{ marginTop:10, background:C.accentDim, border:`1px solid ${C.accent}30`, borderRadius:8, padding:"7px 10px", fontSize:12, color:C.accent }}>🎯 Almost there! Keep it up.</div>}
              </Card>
            );
          })}
        </div>
      )}
      {adding   && <GoalModal goal={blank}     title="New Savings Goal" onSave={add}  onCancel={()=>setAdding(false)}    />}
      {editGoal && <GoalModal goal={editGoal}  title="Edit Goal"        onSave={save} onCancel={()=>setEditGoal(null)}   />}
    </div>
  );
}

function RecentTransactionModal({ user, onSave, onCancel }) {
  const [form, setForm] = useState({
    desc: "",
    cat: user.categories[0]?.name || "Food",
    amt: "",
    date: labelToday(),
  });

  return (
    <div className="modal-bg">
      <div className="modal-box" style={{ maxWidth:420 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <div className="syne" style={{ fontSize:17, fontWeight:700 }}>Add Recent Transaction</div>
          <button onClick={onCancel} style={{ background:"none", border:"none", color:C.muted, fontSize:20, cursor:"pointer" }}>x</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Description</label>
            <input className="txt-input" value={form.desc} onChange={e=>setForm(f=>({ ...f, desc:e.target.value }))} placeholder="e.g. Trader Joe's" />
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Category</label>
            <select className="txt-input sel" value={form.cat} onChange={e=>setForm(f=>({ ...f, cat:e.target.value }))}>
              {user.categories.map(cat => <option key={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Amount ($)</label>
            <input className="txt-input" type="number" min="0" value={form.amt} onChange={e=>setForm(f=>({ ...f, amt:e.target.value }))} placeholder="24.50" />
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Date label</label>
            <input className="txt-input" value={form.date} onChange={e=>setForm(f=>({ ...f, date:e.target.value }))} placeholder="Apr 9" />
          </div>
        </div>
        <div style={{ display:"flex", gap:9, marginTop:20 }}>
          <button className="btn-ghost" style={{ flex:1 }} onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ flex:1 }} onClick={()=>onSave({ ...form, amt:Number(form.amt) })} disabled={!form.desc || !form.amt}>Save Transaction</button>
        </div>
      </div>
    </div>
  );
}

function PurchaseAdvisorModal({ user, signals, aiConfigured, onClose }) {
  const [form, setForm] = useState({
    desc: "",
    cat: user.categories[0]?.name || "Food",
    amt: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const restrictions = buildActiveRestrictions(user, signals);
  const purchaseReviewLimit = user?.alertSettings?.purchaseReviewLimit ?? DEFAULT_ALERT_SETTINGS.purchaseReviewLimit;

  const analyze = async () => {
    if (!form.desc || !form.amt) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/autopilot/ai/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user,
          signals,
          purchase: {
            description: form.desc,
            category: form.cat,
            amount: Number(form.amt),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not evaluate purchase.");
      setResult(data);
    } catch (err) {
      setError(err.message || "Could not evaluate purchase.");
    }
    setLoading(false);
  };

  return (
    <div className="modal-bg">
      <div className="modal-box" style={{ maxWidth:470 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <div className="syne" style={{ fontSize:17, fontWeight:700 }}>Should I Buy This?</div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:C.muted, fontSize:20, cursor:"pointer" }}>x</button>
        </div>
        {!aiConfigured && (
          <div style={{ marginBottom:12, background:C.amberDim, border:`1px solid ${C.amber}33`, borderRadius:10, padding:"10px 12px", fontSize:12, color:C.amber }}>
            The AI budget engine is currently unavailable, so purchase advice is paused for now.
          </div>
        )}
        {purchaseReviewLimit > 0 && (
          <div style={{ marginBottom:12, background:C.blueDim, border:`1px solid ${C.blue}33`, borderRadius:10, padding:"10px 12px", fontSize:12, color:C.txt }}>
            Guardrail: review discretionary purchases above ${purchaseReviewLimit} with AI before buying.
          </div>
        )}
        {restrictions[0] && (
          <div style={{ marginBottom:12, background:"#081322", border:`1px solid ${C.cardBord}`, borderRadius:10, padding:"10px 12px", fontSize:12, color:C.muted }}>
            Active restriction: {restrictions[0].body}
          </div>
        )}
        <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Purchase</label>
            <input className="txt-input" value={form.desc} onChange={e=>setForm(f=>({ ...f, desc:e.target.value }))} placeholder="e.g. New headphones" />
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Category</label>
            <select className="txt-input sel" value={form.cat} onChange={e=>setForm(f=>({ ...f, cat:e.target.value }))}>
              {user.categories.map(cat => <option key={cat.id}>{cat.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Amount ($)</label>
            <input className="txt-input" type="number" min="0" value={form.amt} onChange={e=>setForm(f=>({ ...f, amt:e.target.value }))} placeholder="120" />
          </div>
        </div>
        {error && <div style={{ marginTop:12, fontSize:12, color:C.danger }}>{error}</div>}
        {result && (
          <div style={{ marginTop:14, background:result.necessary ? C.accentDim : C.dangerDim, border:`1px solid ${result.necessary ? C.accent : C.danger}33`, borderRadius:12, padding:"13px 15px" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
              <div className="syne" style={{ fontSize:16, fontWeight:700 }}>{result.verdict}</div>
              <Tag color={result.necessary ? C.accent : C.danger}>{Math.round((result.confidence || 0) * 100)}%</Tag>
            </div>
            <div style={{ fontSize:13, lineHeight:1.6, marginBottom:10 }}>{result.reason}</div>
            {result.alternatives?.length > 0 && (
              <div>
                <div style={{ fontSize:11, color:C.muted, marginBottom:6, textTransform:"uppercase", letterSpacing:"0.07em" }}>Alternatives</div>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {result.alternatives.map((alt, index) => (
                    <div key={`${alt.option}-${index}`} style={{ background:C.bg, borderRadius:9, padding:"9px 11px" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", gap:8, alignItems:"center" }}>
                        <div style={{ fontSize:13, fontWeight:600 }}>{alt.option} <span style={{ color:C.accent }}>Save about ${Math.round(alt.estimatedSavings || 0)}</span></div>
                        {alt.link && (
                          <a
                            href={alt.link}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-ghost"
                            style={{ fontSize:11, padding:"4px 9px", textDecoration:"none" }}
                          >
                            View option
                          </a>
                        )}
                      </div>
                      <div style={{ fontSize:12, color:C.muted, marginTop:2 }}>{alt.reason}</div>
                      {(alt.retailer || alt.searchQuery) && (
                        <div style={{ fontSize:11, color:C.muted, marginTop:4 }}>
                          {alt.retailer ? `Retailer: ${alt.retailer}` : ""}{alt.retailer && alt.searchQuery ? " - " : ""}{alt.searchQuery ? `Search: ${alt.searchQuery}` : ""}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <div style={{ display:"flex", gap:9, marginTop:20 }}>
          <button className="btn-ghost" style={{ flex:1 }} onClick={onClose}>Close</button>
          <button className="btn-primary" style={{ flex:1 }} onClick={analyze} disabled={loading || !aiConfigured || !form.desc || !form.amt}>{loading ? "Analyzing..." : "Check Purchase"}</button>
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€ ALERTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const DEFAULT_ALERT_SETTINGS = {
  lowBalanceFloorPct: 15,
  marketAlertThreshold: 4,
  purchaseReviewLimit: 50,
  blockDiscretionaryOnLowBalance: true,
};

function normalizeUser(user) {
  return {
    ...user,
    alertSettings: {
      ...DEFAULT_ALERT_SETTINGS,
      ...(user?.alertSettings || {}),
    },
    recommendationDecisions: user?.recommendationDecisions || {},
  };
}

function buildActiveRestrictions(user, signals) {
  const settings = { ...DEFAULT_ALERT_SETTINGS, ...(user?.alertSettings || {}) };
  const totalSpent = user.transactions.reduce((sum, txn) => sum + Math.abs(txn.amt), 0);
  const projectedBalance = Math.round(user.income - (totalSpent / 12) * 30);
  const restrictions = [];

  if (settings.blockDiscretionaryOnLowBalance && projectedBalance < user.income * (settings.lowBalanceFloorPct / 100)) {
    restrictions.push({
      id: "restriction-low-balance",
      title: "Pause discretionary spending",
      body: `Projected balance is below ${settings.lowBalanceFloorPct}% of income, so entertainment and non-essential purchases should be held for now.`,
    });
  }

  if (settings.purchaseReviewLimit > 0) {
    restrictions.push({
      id: "restriction-review-limit",
      title: "Review larger purchases with AI",
      body: `Any discretionary purchase above $${settings.purchaseReviewLimit} should go through "Should I buy this?" before you commit.`,
    });
  }

  const hotSignals = (signals || []).filter((signal) => signal.delta >= settings.marketAlertThreshold);
  if (hotSignals.length > 0) {
    restrictions.push({
      id: "restriction-market-surge",
      title: "Protect budgets hit by live market moves",
      body: `${hotSignals.map((signal) => signal.label).join(", ")} are above your alert threshold, so keep extra room in ${[...new Set(hotSignals.map((signal) => signal.affect))].join(", ")}.`,
    });
  }

  return restrictions;
}

function buildAlertItems(user, signals) {
  if (!user) return [];

  const settings = { ...DEFAULT_ALERT_SETTINGS, ...(user?.alertSettings || {}) };
  const totalSpent = user.transactions.reduce((sum, txn) => sum + Math.abs(txn.amt), 0);
  const projectedBalance = Math.round(user.income - (totalSpent / 12) * 30);
  const alerts = [];

  user.categories.forEach((category) => {
    const ratio = category.budget > 0 ? category.spent / category.budget : 0;
    if (ratio >= 1) {
      alerts.push({
        id: `over-${category.id}`,
        type: "danger",
        icon: "⚠️",
        title: `${category.name} is over budget`,
        body: `${category.name} has already exceeded its monthly limit by $${Math.round(category.spent - category.budget)}.`,
      });
    } else if (ratio >= 0.85) {
      alerts.push({
        id: `near-${category.id}`,
        type: "warning",
        icon: "⚠️",
        title: `${category.name} is nearing its limit`,
        body: `${category.name} has used ${Math.round(ratio * 100)}% of its monthly budget, so a small slowdown would help.`,
      });
    }
  });

  if (projectedBalance < user.income * (settings.lowBalanceFloorPct / 100)) {
    alerts.push({
      id: "low-balance-risk",
      type: projectedBalance < 0 ? "danger" : "warning",
      icon: "🔴",
      title: "Low balance risk at month end",
      body: `At your current pace, your projected month-end balance is $${projectedBalance}, below your ${settings.lowBalanceFloorPct}% safety floor.`,
    });
  }

  const subscriptionCategory = user.categories.find((category) => category.name.toLowerCase().includes("subscription"));
  if (subscriptionCategory && subscriptionCategory.spent >= 40) {
    alerts.push({
      id: "subscriptions",
      type: "info",
      icon: "🔁",
      title: "Recurring subscriptions detected",
      body: `Subscriptions are already at $${subscriptionCategory.spent.toFixed(2)} this month. Reviewing one or two services could free up savings.`,
    });
  }

  (signals || []).forEach((signal) => {
    if (signal.delta >= settings.marketAlertThreshold) {
      alerts.push({
        id: `signal-${signal.id}`,
        type: signal.delta >= 8 ? "danger" : "warning",
        icon: signal.delta >= 8 ? "📈" : "⚠️",
        title: `${signal.label} moved ${signal.delta}%`,
        body: `${signal.reason} ${signal.affect} budgets and savings forecasts should be monitored more closely.`,
      });
    }
  });

  return alerts.slice(0, 8);
}

function Alerts({ user, signals }) {
  const [dismissed, setDismissed] = useState([]);
  const colorMap = { warning:C.amber, info:C.blue, danger:C.danger };
  const visible = buildAlertItems(user, signals).filter(a=>!dismissed.includes(a.id));
  const restrictions = buildActiveRestrictions(user, signals);
  const totalSpent = user.transactions.reduce((s,t)=>s+Math.abs(t.amt),0);
  const insights = [
    `At your current pace, projected month-end balance is $${Math.round(user.income-(totalSpent/12)*30)}.`,
    `Your ${user.goals[0]?.name||"savings"} goal is ${Math.round((user.goals[0]?.current||0)/(user.goals[0]?.target||1)*100)}% funded.`,
    `You can accelerate savings by reducing discretionary spending by ~$${Math.round(totalSpent*0.1)}/mo.`,
    `Subscriptions represent ${Math.round((user.categories.find(c=>c.name==="Subscriptions")?.budget||0)/user.income*100)}% of income.`,
  ];
  return (
    <div className="fade-in" style={{ padding:"26px 30px", maxWidth:720, margin:"0 auto" }}>
      <div style={{ marginBottom:20 }}>
        <h1 className="syne" style={{ fontSize:22, fontWeight:700 }}>Alerts & Anomalies</h1>
        <p style={{ color:C.muted, fontSize:14, marginTop:3 }}>{visible.length} active alerts</p>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:11 }}>
        {visible.map(a=>{
          const col=colorMap[a.type];
          return (
            <Card key={a.id} style={{ borderColor:col+"40", padding:"15px 17px" }}>
              <div style={{ display:"flex", gap:11 }}>
                <div style={{ width:38, height:38, borderRadius:10, background:col+"22", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{normalizeIcon(a.icon)}</div>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:4 }}>
                    <div style={{ fontSize:14, fontWeight:600 }}>{a.title}</div>
                    <Tag color={col}>{a.type}</Tag>
                  </div>
                  <div style={{ fontSize:13, color:C.muted, lineHeight:1.5, marginBottom:9 }}>{a.body}</div>
                  <button className="btn-ghost" style={{ fontSize:11, padding:"4px 9px" }} onClick={()=>setDismissed(p=>[...p,a.id])}>Dismiss</button>
                </div>
              </div>
            </Card>
          );
        })}
        {visible.length===0 && (
          <Card style={{ textAlign:"center", padding:"48px" }}>
            <div style={{ fontSize:30, marginBottom:10 }}>✅</div>
            <div className="syne" style={{ fontSize:16, fontWeight:600 }}>All clear!</div>
            <div style={{ color:C.muted, marginTop:5 }}>No active alerts. Keep it up.</div>
          </Card>
        )}
      </div>
      <div style={{ marginTop:20 }}>
        <div style={{ fontSize:11, fontWeight:600, color:C.muted, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.07em" }}>Configured Restrictions</div>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {restrictions.map((restriction) => (
            <div key={restriction.id} style={{ display:"flex", gap:9, padding:"12px 13px", background:"#081322", borderRadius:10, border:`1px solid ${C.cardBord}`, fontSize:13, lineHeight:1.6 }}>
              <span>🛡️</span>
              <div>
                <div style={{ fontWeight:600 }}>{restriction.title}</div>
                <div style={{ color:C.muted }}>{restriction.body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop:20 }}>
        <div style={{ fontSize:11, fontWeight:600, color:C.muted, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.07em" }}>AI Insights</div>
        <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
          {insights.map((ins,i)=>(
            <div key={i} style={{ display:"flex", gap:9, padding:"11px 13px", background:C.card, borderRadius:10, border:`1px solid ${C.cardBord}`, fontSize:13, lineHeight:1.6 }}>
              <span>{["💡","🎯","📉","📱"][i]}</span><span>{ins}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€ SETTINGS / MY BUDGET â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function CatModal({ cat, title, onSave, onCancel }) {
  const [c, setC] = useState({ ...cat });
  return (
    <div className="modal-bg">
      <div className="modal-box" style={{ maxWidth:400 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <div className="syne" style={{ fontSize:17, fontWeight:700 }}>{title}</div>
          <button onClick={onCancel} style={{ background:"none", border:"none", color:C.muted, fontSize:20, cursor:"pointer" }}>×</button>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:13 }}>
          <div style={{ display:"grid", gridTemplateColumns:"46px 1fr", gap:9 }}>
            <select className="sel" style={{ fontSize:19, textAlign:"center", padding:"8px 3px" }} value={c.icon} onChange={e=>setC(x=>({...x,icon:e.target.value}))}>
              {ICONS.map(i=><option key={i} value={i}>{normalizeIcon(i)}</option>)}
            </select>
            <input className="txt-input" value={c.name} onChange={e=>setC(x=>({...x,name:e.target.value}))} placeholder="Category name"/>
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Monthly Budget ($)</label>
            <input className="txt-input" type="number" value={c.budget} onChange={e=>setC(x=>({...x,budget:Number(e.target.value)}))}/>
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Spent This Month ($)</label>
            <input className="txt-input" type="number" value={c.spent} onChange={e=>setC(x=>({...x,spent:Number(e.target.value)}))}/>
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:7 }}>Color</label>
            <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
              {CAT_COLORS.map(col=><div key={col} onClick={()=>setC(x=>({...x,color:col}))} style={{ width:27, height:27, borderRadius:7, background:col+"40", border:`2px solid ${c.color===col?col:"transparent"}`, cursor:"pointer" }}/>)}
            </div>
          </div>
        </div>
        <div style={{ display:"flex", gap:9, marginTop:20 }}>
          <button className="btn-ghost" style={{ flex:1 }} onClick={onCancel}>Cancel</button>
          <button className="btn-primary" style={{ flex:1 }} onClick={()=>onSave(c)} disabled={!c.name||!c.budget}>Save</button>
        </div>
      </div>
    </div>
  );
}

function Settings({ user, updateUser, aiConfig }) {
  const [editIncome, setEditIncome] = useState(false);
  const [incVal, setIncVal] = useState(String(user.income));
  const [editCat, setEditCat] = useState(null);
  const [adding, setAdding] = useState(false);
  const blank = { id:uid(), name:"", icon:"ðŸ’³", budget:0, spent:0, color:C.accent };
  const alertSettings = { ...DEFAULT_ALERT_SETTINGS, ...(user.alertSettings || {}) };

  const saveCat = (c) => { updateUser(u=>({...u,categories:u.categories.map(x=>x.id===c.id?c:x)})); setEditCat(null); };
  const addCat  = (c) => { updateUser(u=>({...u,categories:[...u.categories,c]})); setAdding(false); };
  const delCat  = (id) => updateUser(u=>({...u,categories:u.categories.filter(c=>c.id!==id)}));
  const updateAlertSettings = (field, value) => updateUser(u => ({ ...u, alertSettings: { ...(u.alertSettings || DEFAULT_ALERT_SETTINGS), [field]: value } }));

  const totalBud = user.categories.reduce((s,c)=>s+c.budget,0);
  const slack = user.income - totalBud;

  return (
    <div className="fade-in" style={{ padding:"26px 30px", maxWidth:800, margin:"0 auto" }}>
      <div style={{ marginBottom:20 }}>
        <h1 className="syne" style={{ fontSize:22, fontWeight:700 }}>My Budget Settings</h1>
        <p style={{ color:C.muted, fontSize:14, marginTop:3 }}>Customize your income, categories, and alert guardrails</p>
      </div>

      <Card style={{ marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:600, color:C.muted, marginBottom:14, textTransform:"uppercase", letterSpacing:"0.07em" }}>AI Budget Engine</div>
        <div style={{ display:"grid", gap:10 }}>
          <div style={{ background:C.bg, borderRadius:11, padding:"13px 15px", display:"flex", justifyContent:"space-between", alignItems:"center", gap:12 }}>
            <div>
              <div style={{ fontSize:14, fontWeight:600 }}>Adaptive recommendations are running on the backend</div>
              <div style={{ fontSize:12, color:C.muted, marginTop:4 }}>
                Provider: {aiConfig?.provider === "openai" ? "OpenAI" : "Gemini"} - Model: {aiConfig?.model || "gemini-2.5-flash"}
              </div>
            </div>
            <Tag color={aiConfig?.configured ? C.accent : C.amber}>{aiConfig?.configured ? "Connected" : "Offline"}</Tag>
          </div>
          <div style={{ fontSize:12, color:C.muted }}>
            API key management has been moved out of this screen so the settings focus on budget rules and alert behavior.
          </div>
        </div>
      </Card>

      <Card style={{ marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:600, color:C.muted, marginBottom:14, textTransform:"uppercase", letterSpacing:"0.07em" }}>Alert Guardrails</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Low-balance safety floor (%)</label>
            <input className="txt-input" type="number" min="1" max="50" value={alertSettings.lowBalanceFloorPct} onChange={e=>updateAlertSettings("lowBalanceFloorPct", Number(e.target.value) || 0)} />
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Market alert threshold (%)</label>
            <input className="txt-input" type="number" min="1" max="20" value={alertSettings.marketAlertThreshold} onChange={e=>updateAlertSettings("marketAlertThreshold", Number(e.target.value) || 0)} />
          </div>
          <div>
            <label style={{ fontSize:12, color:C.muted, display:"block", marginBottom:5 }}>Purchase review threshold ($)</label>
            <input className="txt-input" type="number" min="0" value={alertSettings.purchaseReviewLimit} onChange={e=>updateAlertSettings("purchaseReviewLimit", Number(e.target.value) || 0)} />
          </div>
          <div style={{ background:C.bg, borderRadius:11, padding:"13px 15px", display:"flex", flexDirection:"column", justifyContent:"space-between" }}>
            <label style={{ fontSize:12, color:C.muted, marginBottom:10 }}>Discretionary spending restriction</label>
            <button className={alertSettings.blockDiscretionaryOnLowBalance ? "btn-primary" : "btn-ghost"} style={{ width:"100%" }} onClick={()=>updateAlertSettings("blockDiscretionaryOnLowBalance", !alertSettings.blockDiscretionaryOnLowBalance)}>
              {alertSettings.blockDiscretionaryOnLowBalance ? "Restriction On" : "Restriction Off"}
            </button>
            <div style={{ fontSize:11, color:C.muted, marginTop:10 }}>
              When on, alerts can recommend pausing non-essential spending once the projected balance falls under your safety floor.
            </div>
          </div>
        </div>
      </Card>

      <Card style={{ marginBottom:16 }}>
        <div style={{ fontSize:11, fontWeight:600, color:C.muted, marginBottom:14, textTransform:"uppercase", letterSpacing:"0.07em" }}>Profile & Income</div>
        <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
          <Avatar initials={user.avatar} color={user.avatarColor} size={50}/>
          <div>
            <div className="syne" style={{ fontSize:17, fontWeight:700 }}>{user.name}</div>
            <div style={{ fontSize:13, color:C.muted }}>{user.role}</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", background:C.bg, borderRadius:11, padding:"13px 15px" }}>
          <div>
            <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>Monthly Income</div>
            {editIncome
              ? <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <span style={{ color:C.muted }}>$</span>
                  <input className="txt-input" type="number" value={incVal} onChange={e=>setIncVal(e.target.value)} style={{ width:110, padding:"7px 10px" }} autoFocus/>
                  <button className="btn-primary" style={{ padding:"7px 13px", fontSize:12 }} onClick={()=>{updateUser(u=>({...u,income:Number(incVal)}));setEditIncome(false);}}>Save</button>
                  <button className="btn-ghost" style={{ padding:"7px 13px", fontSize:12 }} onClick={()=>setEditIncome(false)}>Cancel</button>
                </div>
              : <div className="syne" style={{ fontSize:23, fontWeight:700, color:C.accent }}>${user.income.toLocaleString()}<span style={{ fontSize:12, color:C.muted, fontWeight:400 }}>/mo</span></div>
            }
          </div>
          {!editIncome && <button className="btn-ghost" style={{ fontSize:12 }} onClick={()=>setEditIncome(true)}>Edit Income</button>}
        </div>
      </Card>

      <Card style={{ marginBottom:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <div>
            <div style={{ fontSize:11, fontWeight:600, color:C.muted, textTransform:"uppercase", letterSpacing:"0.07em" }}>Budget Categories</div>
            <div style={{ fontSize:12, color:C.muted, marginTop:2 }}>
              Total: <strong style={{ color:C.txt }}>${totalBud}/mo</strong>
              {slack >= 0
                ? <span style={{ color:C.accent }}> - ${slack} unallocated</span>
                : <span style={{ color:C.danger }}> - ${Math.abs(slack)} over income!</span>}
            </div>
          </div>
          <button className="btn-primary" style={{ fontSize:12, padding:"6px 13px" }} onClick={()=>setAdding(true)}>+ Add</button>
        </div>
        <div style={{ marginBottom:16 }}>
          <div style={{ display:"flex", height:14, borderRadius:7, overflow:"hidden", marginBottom:6 }}>
            {user.categories.map(c=><div key={c.id} style={{ flex:c.budget, background:c.color, minWidth:2 }} title={`${c.name}: $${c.budget}`}/>)}
            {slack > 0 && <div style={{ flex:slack, background:C.subtle }} title="Unallocated"/>}
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:"4px 14px" }}>
            {user.categories.map(c=>(
              <div key={c.id} style={{ display:"flex", alignItems:"center", gap:4, fontSize:10, color:C.muted }}>
                <div style={{ width:7, height:7, borderRadius:2, background:c.color }}/>{c.name} ${c.budget}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column" }}>
          {user.categories.map(cat=>(
            <div key={cat.id} className="editable-row">
              <div style={{ width:34, height:34, borderRadius:9, background:cat.color+"25", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{normalizeIcon(cat.icon)}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:13, fontWeight:500 }}>{cat.name}</div>
                <div style={{ fontSize:11, color:C.muted }}>Spent: ${cat.spent.toFixed(0)} / ${cat.budget}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                <div style={{ width:90 }}>
                  <div className="progress-bar"><div className="progress-fill" style={{ width:`${Math.min(100,Math.round(cat.spent/cat.budget*100))}%`, background:cat.color }}/></div>
                </div>
                <div className="syne" style={{ fontSize:15, fontWeight:700, minWidth:52, textAlign:"right" }}>${cat.budget}</div>
                <button className="btn-ghost" style={{ fontSize:11, padding:"3px 9px" }} onClick={()=>setEditCat({...cat})}>Edit</button>
                <button className="btn-danger" style={{ fontSize:11, padding:"3px 7px" }} onClick={()=>delCat(cat.id)}>×</button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {adding && <CatModal cat={blank} title="New Category" onSave={addCat} onCancel={()=>setAdding(false)} />}
      {editCat && <CatModal cat={editCat} title="Edit Category" onSave={saveCat} onCancel={()=>setEditCat(null)} />}
    </div>
  );
}

// â”€â”€â”€ APP ROOT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function App() {
  const [users, setUsers] = useState(DEMO_USERS.map(normalizeUser));
  const [signals, setSignals] = useState(EXTERNAL_SIGNALS);
  const [activeId, setActiveId] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [whyModal, setWhyModal] = useState(null);
  const [showWizard, setShowWizard] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState("");
  const [showTxnModal, setShowTxnModal] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [aiConfig, setAiConfig] = useState({ configured:false, provider:"gemini", model:"gemini-2.5-flash", source:"none" });
  const [aiPlan, setAiPlan] = useState(null);
  const [aiPlanLoading, setAiPlanLoading] = useState(false);
  const [aiPlanError, setAiPlanError] = useState("");

  const user = users.find(u => u.id === activeId);
  const activeSignals = useMemo(() => signals, [signals]);
  const signalsRef = useRef(signals);

  useEffect(() => {
    signalsRef.current = signals;
  }, [signals]);

  const persistUsers = useCallback(async (nextUsers) => {
    try {
      setSaveError("");
      await fetch("/api/autopilot/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ users: nextUsers, externalSignals: signals }),
      });
    } catch {
      setSaveError("Could not save changes. Your latest edits are still visible locally.");
    }
  }, [signals]);

  const commitUsers = useCallback((updater) => {
    setUsers((current) => {
      const nextUsers = (typeof updater === "function" ? updater(current) : updater).map(normalizeUser);
      void persistUsers(nextUsers);
      return nextUsers;
    });
  }, [persistUsers]);

  const updateUser = useCallback(fn => commitUsers(p => p.map(u => u.id === activeId ? fn(u) : u)), [activeId, commitUsers]);

  const refreshSignals = useCallback(async () => {
    try {
      const response = await fetch("/api/autopilot/market-signals", { cache: "no-store" });
      if (!response.ok) throw new Error("signal refresh failed");
      const payload = await response.json();
      const latestSignals = payload.signals?.length ? payload.signals : signalsRef.current;
      setSignals(latestSignals);
      return latestSignals;
    } catch {
      return signalsRef.current;
    }
  }, []);

  useEffect(() => {
    const storedActive = window.localStorage.getItem("autopilot-active-id");
    if (storedActive) setActiveId(storedActive);

    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/autopilot/state", { cache: "no-store" });
        if (!response.ok) throw new Error("load failed");
        const payload = await response.json();
        if (!cancelled) {
          setUsers((payload.users?.length ? payload.users : DEMO_USERS).map(normalizeUser));
          setSignals(payload.externalSignals?.length ? payload.externalSignals : EXTERNAL_SIGNALS);
          void refreshSignals();
        }
      } catch {
        if (!cancelled) {
          setUsers(DEMO_USERS.map(normalizeUser));
          setSignals(EXTERNAL_SIGNALS);
          void refreshSignals();
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [refreshSignals]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/autopilot/ai/config", { cache: "no-store" });
        if (!response.ok) throw new Error("ai config failed");
        const payload = await response.json();
        if (!cancelled) setAiConfig(payload);
      } catch {
        if (!cancelled) setAiConfig({ configured:false, provider:"gemini", model:"gemini-2.5-flash", source:"none" });
      }
    })();

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (activeId) {
      window.localStorage.setItem("autopilot-active-id", activeId);
    } else {
      window.localStorage.removeItem("autopilot-active-id");
    }
  }, [activeId]);

  useEffect(() => {
    if (!user) return;
    if (!aiConfig.configured) {
      setAiPlan(null);
      setAiPlanError("The AI budget engine is currently unavailable.");
      setAiPlanLoading(false);
      return;
    }

    let cancelled = false;
    setAiPlanLoading(true);
    setAiPlanError("");

    (async () => {
      try {
        const response = await fetch("/api/autopilot/ai/budget", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user, signals: activeSignals }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not analyze budgets.");
      if (!cancelled) setAiPlan(payload);
    } catch (error) {
      if (!cancelled) {
        setAiPlan(null);
        setAiPlanError(error.message || "Could not analyze budgets.");
      }
      } finally {
        if (!cancelled) setAiPlanLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [user, activeSignals, aiConfig.configured]);

  const addRecentTransaction = useCallback((transaction) => {
    updateUser(current => {
      const amount = Math.abs(Number(transaction.amt || 0));
      return {
        ...current,
        transactions: [{ id: uid(), date: transaction.date || labelToday(), desc: transaction.desc, cat: transaction.cat, amt: -amount }, ...current.transactions],
        categories: current.categories.map(cat => cat.name === transaction.cat ? { ...cat, spent: Number((cat.spent + amount).toFixed(2)) } : cat),
      };
    });
    setShowTxnModal(false);
  }, [updateUser]);

  const acceptRecommendation = useCallback((categoryName, recommendedBudget) => {
    updateUser((current) => ({
      ...current,
      categories: current.categories.map((category) => (
        category.name === categoryName
          ? { ...category, budget: Math.max(0, Math.round(recommendedBudget)) }
          : category
      )),
      recommendationDecisions: {
        ...(current.recommendationDecisions || {}),
        [categoryName]: {
          status: "accepted",
          recommendedBudget: Math.max(0, Math.round(recommendedBudget)),
          decidedAt: new Date().toISOString(),
        },
      },
    }));
  }, [updateUser]);

  const denyRecommendation = useCallback((categoryName, recommendedBudget) => {
    updateUser((current) => ({
      ...current,
      recommendationDecisions: {
        ...(current.recommendationDecisions || {}),
        [categoryName]: {
          status: "denied",
          recommendedBudget: Math.max(0, Math.round(recommendedBudget)),
          decidedAt: new Date().toISOString(),
        },
      },
    }));
  }, [updateUser]);

  const login   = (id) => { setActiveId(id); setPage("dashboard"); };
  const logout  = ()   => setActiveId(null);
  const created = (nu) => { commitUsers(p => [...p, nu]); setShowWizard(false); login(nu.id); };
  const alertCount = user ? buildAlertItems(user, activeSignals).length : 0;

  if (loading) return (
    <>
      <style>{css}</style>
      <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:C.bg, color:C.txt }}>
        <div style={{ textAlign:"center" }}>
          <div className="syne" style={{ fontSize:28, fontWeight:800, color:C.accent, marginBottom:10 }}>AUTOPILOT</div>
          <div style={{ color:C.muted }}>Loading your financial workspace...</div>
        </div>
      </div>
    </>
  );

  if (!user) return (
    <>
      <style>{css}</style>
      {saveError && <div style={{ position:"fixed", top:16, right:16, zIndex:300, background:C.dangerDim, border:`1px solid ${C.danger}44`, color:C.txt, padding:"10px 14px", borderRadius:12, fontSize:13 }}>{saveError}</div>}
      <LoginScreen users={users} onLogin={login} onCreateNew={()=>setShowWizard(true)}/>
      {showWizard && <NewUserWizard onDone={created} onCancel={()=>setShowWizard(false)}/>}
    </>
  );

  const pages = {
    dashboard: <Dashboard  user={user} signals={activeSignals} aiPlan={aiPlan} onOpenAddTx={()=>setShowTxnModal(true)} onOpenPurchaseCheck={()=>setShowPurchaseModal(true)}/>,
    budget:    <BudgetPanel user={user} signals={signals} setWhyModal={setWhyModal} aiPlan={aiPlan} aiLoading={aiPlanLoading} aiError={aiPlanError} aiConfigured={aiConfig.configured} onAcceptRecommendation={acceptRecommendation} onDenyRecommendation={denyRecommendation}/>,
    copilot:   <Copilot    user={user} signals={activeSignals} aiConfigured={aiConfig.configured}/>,
    goals:     <Goals      user={user} updateUser={updateUser} aiPlan={aiPlan}/>,
    alerts:    <Alerts     user={user} signals={activeSignals}/>,
    settings:  <Settings   user={user} updateUser={updateUser} aiConfig={aiConfig}/>,
  };

  return (
    <>
      <style>{css}</style>
      {saveError && <div style={{ position:"fixed", top:16, right:16, zIndex:300, background:C.dangerDim, border:`1px solid ${C.danger}44`, color:C.txt, padding:"10px 14px", borderRadius:12, fontSize:13 }}>{saveError}</div>}
      <div style={{ display:"flex", minHeight:"100vh" }}>
        <Sidebar page={page} setPage={setPage} user={user} onSwitch={logout} alertCount={alertCount}/>
        <main style={{ flex:1, overflowY:"auto" }}>{pages[page]}</main>
      </div>
      <WhyModal modal={whyModal} onClose={()=>setWhyModal(null)}/>
      {showTxnModal && <RecentTransactionModal user={user} onSave={addRecentTransaction} onCancel={()=>setShowTxnModal(false)} />}
      {showPurchaseModal && <PurchaseAdvisorModal user={user} signals={activeSignals} aiConfigured={aiConfig.configured} onClose={()=>setShowPurchaseModal(false)} />}
    </>
  );
}



