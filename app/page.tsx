"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BriefcaseBusiness, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, CreditCard, FolderKanban,
  Home, LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Search, Settings,
  ShieldCheck, Sparkles, Users, Wallet, X, Clock3, CheckCircle2, UserPlus,
  PanelLeftClose, PanelLeftOpen
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";

type ActivityItem = {
  title: string;
  detail: string;
  time: string;
  tone: "purple" | "blue" | "green" | "pink";
  icon: "user" | "folder" | "payment" | "task";
};

const navItems = [
  { label: "Overview", icon: Home },
  { label: "Analytics", icon: Activity },
  { label: "Projects", icon: FolderKanban },
  { label: "Tasks", icon: CheckCircle2 },
  { label: "Users", icon: Users },
  { label: "Billing", icon: CreditCard },
  { label: "Integrations", icon: ShieldCheck },
  { label: "Settings", icon: Settings }
];

const revenueData = [
  { month: "May 1", current: 14, previous: 19 },
  { month: "May 5", current: 19, previous: 24 },
  { month: "May 8", current: 17, previous: 34 },
  { month: "May 12", current: 25, previous: 16 },
  { month: "May 16", current: 22, previous: 27 },
  { month: "May 19", current: 14, previous: 22 },
  { month: "May 22", current: 13, previous: 30 },
  { month: "May 26", current: 21, previous: 14 },
  { month: "May 29", current: 18, previous: 26 }
];

const activitySeed: ActivityItem[] = [
  { title: "New user registered", detail: "Olivia joined the workspace", time: "2 mins ago", tone: "purple", icon: "user" },
  { title: 'Project "Website Redesign" created', detail: "A new project was added", time: "1 hour ago", tone: "blue", icon: "folder" },
  { title: "Payment received from Acme Inc.", detail: "Invoice #INV-2024-008 paid", time: "3 hours ago", tone: "green", icon: "payment" },
  { title: 'Task "UI Design" completed', detail: "The design task was marked done", time: "5 hours ago", tone: "pink", icon: "task" }
];

const projectsSeed = [
  { name: "Website Redesign", progress: 75, tone: "purple", icon: "✦" },
  { name: "Mobile App", progress: 60, tone: "blue", icon: "▣" },
  { name: "Dashboard UI", progress: 90, tone: "yellow", icon: "▦" },
  { name: "Marketing Website", progress: 40, tone: "pink", icon: "◇" }
];

// Task A: one source of truth per revenue period (values are the task spec).
const periodStats = {
  "This Month": {
    revenue: { value: "$48,923", change: "12.5%", positive: true, trend: [18,22,20,24,23,29,26,32,30,38,35,43] },
    users: { value: "2,459", change: "8.2%", positive: true, trend: [17,20,18,24,22,28,26,29,27,34,31,37] },
    signups: { value: "346", change: "15.3%", positive: true, trend: [13,17,15,20,19,24,21,29,25,33,30,39] },
    churn: { value: "2.45%", change: "1.2%", positive: false, trend: [37,33,35,29,32,26,28,23,25,19,21,16] },
  },
  "Last Month": {
    revenue: { value: "$41,870", change: "9.4%", positive: true, trend: [15,18,17,21,20,24,22,27,25,31,29,35] },
    users: { value: "2,214", change: "5.1%", positive: true, trend: [14,17,15,20,19,23,21,26,24,29,27,32] },
    signups: { value: "301", change: "11.8%", positive: true, trend: [11,14,13,17,16,20,18,24,21,27,25,31] },
    churn: { value: "2.81%", change: "0.4%", positive: false, trend: [40,37,39,34,36,31,33,28,30,25,27,22] },
  },
  "Last 3 Months": {
    revenue: { value: "$132,480", change: "18.7%", positive: true, trend: [22,26,24,30,28,35,32,39,36,44,41,48] },
    users: { value: "6,912", change: "14.6%", positive: true, trend: [20,24,22,28,26,32,30,36,33,40,37,43] },
    signups: { value: "978", change: "22.1%", positive: true, trend: [16,20,18,24,22,28,25,32,29,36,33,40] },
    churn: { value: "2.12%", change: "0.9%", positive: false, trend: [34,31,33,28,30,25,27,22,24,19,21,17] },
  },
} as const;

const team = [
  { name: "Olivia Rhye", role: "Product Designer", initials: "OR", color: "bg-[#f0d8c9]", status: "Online" },
  { name: "Phoenix Baker", role: "Frontend Developer", initials: "PB", color: "bg-[#d9e5ef]", status: "Online" },
  { name: "Lana Steiner", role: "UI/UX Designer", initials: "LS", color: "bg-[#e8d9ed]", status: "Away" },
  { name: "Demi Wilkinson", role: "Project Manager", initials: "DW", color: "bg-[#e8dfd5]", status: "Online" }
];

function Avatar({ initials, color, size = "md" }: { initials: string; color: string; size?: "sm" | "md" }) {
  return (
    <div className={`${color} ${size === "sm" ? "h-7 w-7 text-[9px]" : "h-8 w-8 text-[10px]"} flex shrink-0 items-center justify-center rounded-full font-bold text-[#5c5366] ring-2 ring-white`}>
      {initials}
    </div>
  );
}

function MiniTrend({ color, values }: { color: string; values: number[] }) {
  const data = values.map((v, i) => ({ x: i, value: v }));
  return (
    <div className="h-[43px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`fill-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.16} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.8} fill={`url(#fill-${color.replace("#", "")})`} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatCard({ title, value, change, positive, color, icon, trend }: {
  title: string; value: string; change: string; positive: boolean; color: string;
  icon: React.ReactNode; trend: number[];
}) {
  return (
    <section className="panel min-w-0 p-3.5 sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#777684] sm:text-xs">{title}</p>
          <p className="mt-1 text-[21px] font-bold tracking-[-.7px] text-[#292837] sm:text-[25px]">{value}</p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]" style={{ color, backgroundColor: `${color}16` }}>{icon}</div>
      </div>
      <p className={`mt-1 text-[9px] font-medium sm:text-[10px] ${positive ? "text-[#2da879]" : "text-[#dc6687]"}`}>
        {positive ? "↑" : "↓"} {change} <span className="font-normal text-[#9a99a5]">from last month</span>
      </p>
      <div className="mt-2"><MiniTrend color={color} values={trend} /></div>
    </section>
  );
}

function ActivityIcon({ item }: { item: ActivityItem }) {
  const classes = {
    purple: "bg-[#f0e9ff] text-[#8b5be9]",
    blue: "bg-[#e8f2ff] text-[#5b9cde]",
    green: "bg-[#e6f7ef] text-[#42b58a]",
    pink: "bg-[#fdebf2] text-[#df80a3]"
  }[item.tone];
  const Icon = item.icon === "user" ? UserPlus : item.icon === "folder" ? FolderKanban : item.icon === "payment" ? Wallet : Check;
  return <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] ${classes}`}><Icon size={14} /></div>;
}

export default function Dashboard() {
  const [activeNav, setActiveNav] = useState("Overview");
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projects, setProjects] = useState(projectsSeed);
  const [activities, setActivities] = useState(activitySeed);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [showAllTeam, setShowAllTeam] = useState(false);
  const [period, setPeriod] = useState("This Month");
  const stats = periodStats[period as keyof typeof periodStats];
  const [mobileNav, setMobileNav] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState("");
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const newProjectButtonRef = useRef<HTMLButtonElement>(null);

  const filteredProjects = useMemo(() => projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [projects, search]);
  const filteredActivities = useMemo(() => activities.filter(a => `${a.title} ${a.detail}`.toLowerCase().includes(search.toLowerCase())), [activities, search]);
  // Task B: search also filters Team Members by name or role.
  const baseTeam = showAllTeam ? [...team, { name: "Alex Morgan", role: "Marketing Lead", initials: "AM", color: "bg-[#dce9df]", status: "Online" }] : team;
  const filteredTeam = useMemo(() => baseTeam.filter(m => `${m.name} ${m.role}`.toLowerCase().includes(search.toLowerCase())), [baseTeam, search]);

  // Task B: load persisted projects once on mount (guarded: localStorage is client-only).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("bentoflow.projects.v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.every(p => p && typeof p.name === "string" && typeof p.progress === "number")) {
          setProjects(parsed);
        }
      }
    } catch { /* unparseable storage: keep the seed projects */ }
    setProjectsLoaded(true);
  }, []);

  // Task B: persist projects after the initial load.
  useEffect(() => {
    if (!projectsLoaded) return;
    try { window.localStorage.setItem("bentoflow.projects.v1", JSON.stringify(projects)); } catch { /* storage unavailable: demo continues in-memory */ }
  }, [projects, projectsLoaded]);

  // Task C: Cmd/Ctrl+K focuses search; Esc closes exactly one overlay layer.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (e.key === "Escape") {
        if (showProjectModal) {
          setShowProjectModal(false);
          // Return focus to the button that opened the modal (Task C criterion).
          window.setTimeout(() => newProjectButtonRef.current?.focus(), 0);
        } else if (showNotifications) {
          setShowNotifications(false);
        } else if (showProfile) {
          setShowProfile(false);
        } else if (mobileNav) {
          setMobileNav(false);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showProjectModal, showNotifications, showProfile, mobileNav]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function createProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = projectName.trim();
    if (!name) return;
    // Task B: reject duplicate project names (case-insensitive, trimmed).
    // Keep the modal open and add nothing.
    if (projects.some(p => p.name.trim().toLowerCase() === name.toLowerCase())) {
      notify("A project with this name already exists.");
      return;
    }
    setProjects(current => [...current, { name, progress: 0, tone: "purple", icon: "✦" }]);
    setActivities(current => [{
      title: `Project "${name}" created`,
      detail: projectDescription.trim() || "A new project was added",
      time: "Just now",
      tone: "blue",
      icon: "folder"
    }, ...current]);
    setProjectName("");
    setProjectDescription("");
    setShowProjectModal(false);
    notify("Your new project has been created.");
  }

  const visibleActivities = showAllActivities ? filteredActivities : filteredActivities.slice(0, 4);
  const visibleTeam = filteredTeam;
  const displayedRevenueData = period === "Last Month"
    ? revenueData.map((d, i) => ({ ...d, current: [11, 15, 13, 21, 18, 12, 10, 17, 14][i], previous: [16, 20, 29, 14, 23, 19, 26, 12, 22][i] }))
    : period === "Last 3 Months"
      ? revenueData.map((d, i) => ({ ...d, current: [20, 17, 25, 23, 28, 19, 31, 27, 34][i], previous: [13, 18, 22, 16, 24, 20, 26, 21, 29][i] }))
      : revenueData;

  return (
    <main className="min-h-screen bg-[#f4f3f8] p-3 sm:p-5 lg:p-7">
      <div className="mx-auto flex min-h-[calc(100vh-56px)] max-w-[1440px] overflow-hidden rounded-[21px] border border-[#e9e7ef] bg-[#fbfbfd] shadow-[0_12px_45px_rgba(39,31,73,.08)]">
        {/* Sidebar */}
        <aside className={`${mobileNav ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-40 flex w-[245px] flex-col border-r border-[#eeedf2] bg-[#fbfbfd] px-4 py-5 transition-transform duration-200 md:static md:z-auto md:translate-x-0 ${collapsed ? "md:w-[76px]" : "md:w-[218px]"}`}>
          <div className="flex h-9 items-center justify-between px-1">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#9866ff] to-[#6336d7] text-white shadow-[0_4px_10px_rgba(117,68,232,.22)]">
                <span className="text-[19px] font-black">B</span>
              </div>
              {!collapsed && <span className="whitespace-nowrap text-[17px] font-bold tracking-[-.5px]">BentoFlow</span>}
            </div>
            <button aria-label="Close sidebar" onClick={() => { setMobileNav(false); setCollapsed(v => !v); }} className="hidden rounded-lg p-1.5 text-[#9694a2] hover:bg-[#f2eff9] md:block">
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <button aria-label="Close menu" onClick={() => setMobileNav(false)} className="rounded-lg p-1.5 text-[#9694a2] hover:bg-[#f2eff9] md:hidden"><X size={17} /></button>
          </div>

          <nav className="nav-scroll mt-8 flex-1 space-y-1 overflow-y-auto">
            {navItems.map(({ label, icon: Icon }) => (
              <button key={label} onClick={() => { setActiveNav(label); setMobileNav(false); if (label !== "Overview") notify(`${label} section selected`); }}
                className={`flex w-full items-center gap-3 rounded-[9px] px-3 py-[10px] text-left text-[12px] font-medium transition ${activeNav === label ? "bg-[#eee8fb] text-[#7042d6]" : "text-[#686775] hover:bg-[#f4f1fa] hover:text-[#5d3bb4]"} ${collapsed ? "md:justify-center md:px-2" : ""}`}>
                <Icon size={16} strokeWidth={1.9} />
                {!collapsed && <span>{label}</span>}
              </button>
            ))}
          </nav>

          {!collapsed && (
            <div className="mt-5 rounded-[13px] border border-[#eeeaf5] bg-gradient-to-br from-[#f7f3ff] to-[#f1edfa] p-3.5">
              <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#7845e8] text-white shadow-sm"><Sparkles size={15} /></div>
              <p className="text-[12px] font-semibold text-[#343143]">Upgrade Plan</p>
              <p className="mt-1 text-[10px] leading-[1.55] text-[#777486]">Unlock advanced features and analytics.</p>
              <button onClick={() => notify("Upgrade plans are coming soon.")} className="mt-3 flex items-center gap-1 text-[10px] font-semibold text-[#7042d6]">Explore plans <ChevronRight size={13} /></button>
            </div>
          )}
          <div className="mt-4 flex items-center justify-between px-1 text-[9px] text-[#aaa8b4]">
            {!collapsed && <span>© 2024 BentoFlow</span>}
            <button onClick={() => notify("Help center opened.")} aria-label="Help"><CircleHelp size={15} /></button>
          </div>
        </aside>

        {mobileNav && <button aria-label="Close navigation overlay" onClick={() => setMobileNav(false)} className="fixed inset-0 z-30 bg-[#211a35]/25 md:hidden" />}

        {/* Main area */}
        <section className="min-w-0 flex-1">
          {/* Top bar */}
          <header className="flex min-h-[70px] flex-wrap items-center justify-between gap-3 border-b border-[#efedf3] px-4 py-3 sm:px-6 lg:px-7">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button aria-label="Open navigation" onClick={() => setMobileNav(true)} className="rounded-lg p-2 text-[#777584] hover:bg-[#f2eff9] md:hidden"><Menu size={18} /></button>
              <div className="relative w-full max-w-[340px]">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aaa8b5]" />
                <input ref={searchRef} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search anything..." aria-label="Search dashboard"
                  className="h-[37px] w-full rounded-[9px] border border-[#efedf3] bg-[#fafafd] pl-9 pr-10 text-[11px] text-[#383645] outline-none transition placeholder:text-[#aaa8b4] focus:border-[#cbb9f6] focus:bg-white focus:ring-2 focus:ring-[#eee7ff]" />
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-[#eceaf1] bg-white px-1.5 py-0.5 text-[9px] text-[#aaa8b5]">⌘ K</kbd>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative">
                <button aria-label="Notifications" onClick={() => { setShowNotifications(v => !v); setShowProfile(false); }} className="relative rounded-lg p-2 text-[#777584] hover:bg-[#f2eff9]">
                  <Bell size={17} strokeWidth={1.8} /><span className="absolute right-[7px] top-[6px] h-[6px] w-[6px] rounded-full bg-[#e75d7a] ring-2 ring-white" />
                </button>
                {showNotifications && <div className="absolute right-0 top-11 z-20 w-[260px] rounded-xl border border-[#eeeaf3] bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between"><p className="text-xs font-semibold">Notifications</p><span className="rounded-full bg-[#f2edff] px-2 py-1 text-[9px] text-[#7544e8]">3 new</span></div>
                  <p className="mt-3 text-[11px] text-[#777584]">Your workspace is looking good. You have 3 updates to review.</p>
                  <button onClick={() => { setShowNotifications(false); notify("All notifications marked as read."); }} className="mt-3 text-[10px] font-semibold text-[#7544e8]">Mark all as read</button>
                </div>}
              </div>
              <div className="relative">
                <button onClick={() => { setShowProfile(v => !v); setShowNotifications(false); }} className="flex items-center gap-2 rounded-lg p-1 hover:bg-[#f5f3f9]">
                  <Avatar initials="OR" color="bg-[#f0d8c9]" size="sm" />
                  <span className="hidden text-[10px] font-semibold text-[#4c4a58] sm:block">Olivia Rhye</span>
                  <ChevronDown size={12} className="text-[#9997a4]" />
                </button>
                {showProfile && <div className="absolute right-0 top-11 z-20 w-[175px] rounded-xl border border-[#eeeaf3] bg-white p-2 shadow-xl">
                  <p className="px-2 py-2 text-[10px] text-[#9693a1]">olivia@bentoflow.com</p>
                  <button onClick={() => { setShowProfile(false); notify("Profile settings selected."); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[11px] hover:bg-[#f7f5fb]"><Settings size={13} /> Account settings</button>
                  <button onClick={() => { setShowProfile(false); notify("You are still signed in to this demo."); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[11px] hover:bg-[#f7f5fb]"><LogOut size={13} /> Sign out</button>
                </div>}
              </div>
              <button ref={newProjectButtonRef} onClick={() => setShowProjectModal(true)} className="flex h-[34px] items-center gap-1.5 rounded-[8px] bg-[#7544e8] px-3 text-[10px] font-semibold text-white shadow-[0_3px_8px_rgba(117,68,232,.2)] transition hover:bg-[#6335d1]">
                <Plus size={13} /> <span className="hidden xs:inline">New Project</span><span className="sm:hidden">New</span>
              </button>
            </div>
          </header>

          <div className="space-y-4 p-4 sm:p-5 lg:p-6">
            {activeNav !== "Overview" && (
              <div className="flex items-center justify-between rounded-xl border border-[#eee8fa] bg-[#f7f3ff] px-4 py-3">
                <div><p className="text-xs font-semibold text-[#5e3bad]">{activeNav}</p><p className="mt-0.5 text-[10px] text-[#89839a]">You are viewing the {activeNav.toLowerCase()} section in this dashboard demo.</p></div>
                <button onClick={() => setActiveNav("Overview")} className="text-[10px] font-semibold text-[#7042d6]">Back to overview</button>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard title="Total Revenue" value={stats.revenue.value} change={stats.revenue.change} positive={stats.revenue.positive} color="#8a5de8" icon={<Wallet size={15} />} trend={[...stats.revenue.trend]} />
              <StatCard title="Active Users" value={stats.users.value} change={stats.users.change} positive={stats.users.positive} color="#68a5dc" icon={<Users size={15} />} trend={[...stats.users.trend]} />
              <StatCard title="New Signups" value={stats.signups.value} change={stats.signups.change} positive={stats.signups.positive} color="#d9a640" icon={<UserPlus size={15} />} trend={[...stats.signups.trend]} />
              <StatCard title="Churn Rate" value={stats.churn.value} change={stats.churn.change} positive={stats.churn.positive} color="#d77b9d" icon={<Activity size={15} />} trend={[...stats.churn.trend]} />
            </div>

            {/* Middle row */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.45fr_1fr]">
              <section className="panel min-w-0 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div><h2 className="text-[12px] font-bold text-[#343241]">Revenue Overview</h2><p className="mt-0.5 text-[9px] text-[#aaa8b3]">Revenue performance over time</p></div>
                  <select value={period} onChange={e => setPeriod(e.target.value)} aria-label="Revenue chart period" className="rounded-md border border-[#eeedf2] bg-white px-2 py-1.5 text-[9px] text-[#777584] outline-none focus:border-[#cbb9f6]">
                    <option>This Month</option><option>Last Month</option><option>Last 3 Months</option>
                  </select>
                </div>
                <div className="h-[205px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={displayedRevenueData} margin={{ top: 5, right: 4, left: -18, bottom: 0 }} barGap={3}>
                      <CartesianGrid vertical={false} stroke="#efedf3" strokeDasharray="3 4" />
                      <XAxis dataKey="month" tick={{ fill: "#9694a1", fontSize: 9 }} tickLine={false} axisLine={false} interval={0} />
                      <YAxis tick={{ fill: "#9694a1", fontSize: 9 }} tickLine={false} axisLine={false} ticks={[0, 10, 20, 30, 40]} tickFormatter={v => `${v}K`} />
                      <Tooltip cursor={{ fill: "#f7f4fc" }} contentStyle={{ border: "1px solid #ece8f5", borderRadius: 10, fontSize: 11, boxShadow: "0 8px 25px rgba(35,25,70,.10)" }} labelStyle={{ color: "#555361", fontWeight: 600 }} formatter={(value, name) => [`${value}K`, name]} />
                      <Bar dataKey="previous" name="Previous period" fill="#b99af3" radius={[3, 3, 0, 0]} maxBarSize={10} />
                      <Bar dataKey="current" name="Current period" fill="#7947df" radius={[3, 3, 0, 0]} maxBarSize={10} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-1 flex items-center justify-center gap-4 text-[9px] text-[#8c8998]">
                  <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#b99af3]" /> Previous period</span>
                  <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-sm bg-[#7947df]" /> Current period</span>
                </div>
              </section>

              <section className="panel min-w-0 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[12px] font-bold text-[#343241]">Recent Activities</h2>
                  <button onClick={() => setShowAllActivities(v => !v)} className="text-[9px] font-medium text-[#898695] hover:text-[#7042d6]">{showAllActivities ? "Show less" : "View all"}</button>
                </div>
                <div className="divide-y divide-[#f1eff4]">
                  {visibleActivities.length ? visibleActivities.map((item, index) => (
                    <div key={`${item.title}-${index}`} className="flex items-center gap-2.5 py-[11px] first:pt-1">
                      <ActivityIcon item={item} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-semibold text-[#454351]">{item.title}</p>
                        <p className="mt-0.5 truncate text-[9px] text-[#a09eaa]">{item.detail}</p>
                      </div>
                      <span className="shrink-0 text-[8px] text-[#aaa8b3]">{item.time}</span>
                    </div>
                  )) : <p className="py-8 text-center text-[11px] text-[#aaa8b3]">No matching activities.</p>}
                </div>
              </section>
            </div>

            {/* Bottom row */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <section className="panel min-w-0 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[12px] font-bold text-[#343241]">Top Projects</h2>
                  <button onClick={() => setActiveNav("Projects")} className="text-[9px] font-medium text-[#898695] hover:text-[#7042d6]">View all</button>
                </div>
                <div className="space-y-[15px]">
                  {filteredProjects.slice(0, 6).map((project, index) => (
                    <div key={`${project.name}-${index}`} className="flex items-center gap-2.5">
                      <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] text-[11px] ${project.tone === "blue" ? "bg-[#e8f2ff] text-[#5b9cde]" : project.tone === "yellow" ? "bg-[#fff5dc] text-[#d6a332]" : project.tone === "pink" ? "bg-[#fdebf2] text-[#dc7da1]" : "bg-[#f0e9ff] text-[#8b5be9]"}`}>{project.icon}</div>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center justify-between gap-2"><span className="truncate text-[10px] font-medium text-[#555361]">{project.name}</span><span className="text-[9px] text-[#8d8a99]">{project.progress}%</span></div>
                        <div className="h-[3px] overflow-hidden rounded-full bg-[#f0eef4]"><div className={`h-full rounded-full ${project.tone === "pink" ? "bg-[#d985a6]" : project.tone === "blue" ? "bg-[#78a9dc]" : project.tone === "yellow" ? "bg-[#dfb44d]" : "bg-[#9b79e8]"}`} style={{ width: `${project.progress}%` }} /></div>
                      </div>
                    </div>
                  ))}
                  {filteredProjects.length === 0 && <p className="py-5 text-center text-[11px] text-[#aaa8b3]">No matching projects.</p>}
                </div>
              </section>

              <section className="panel min-w-0 p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[12px] font-bold text-[#343241]">Team Members</h2>
                  <button onClick={() => setShowAllTeam(v => !v)} className="rounded-md border border-[#eeedf2] px-2.5 py-1 text-[9px] font-medium text-[#898695] hover:border-[#d7c8f7] hover:text-[#7042d6]">{showAllTeam ? "Show less" : "Invite"}</button>
                </div>
                <div className="space-y-[10px]">
                  {visibleTeam.map(member => (
                    <div key={member.name} className="flex items-center gap-2.5">
                      <Avatar initials={member.initials} color={member.color} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[10px] font-semibold text-[#4a4856]">{member.name}</p>
                        <p className="truncate text-[9px] text-[#9997a4]">{member.role}</p>
                      </div>
                      <span className={`flex items-center gap-1 text-[9px] ${member.status === "Away" ? "text-[#d5a23e]" : "text-[#39a77e]"}`}><i className={`h-1.5 w-1.5 rounded-full ${member.status === "Away" ? "bg-[#e4b84f]" : "bg-[#43b58a]"}`} />{member.status}</span>
                    </div>
                  ))}
                  {visibleTeam.length === 0 && <p className="py-5 text-center text-[11px] text-[#aaa8b3]">No matching team members.</p>}
                </div>
              </section>
            </div>
            <div className="flex items-center justify-between px-1 pb-1 text-[9px] text-[#aaa8b4]">
              <span>© 2024 BentoFlow. All rights reserved.</span>
              <span className="hidden sm:block">Made for better teamwork</span>
            </div>
          </div>
        </section>
      </div>

      {/* Project modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#211a35]/35 p-4 backdrop-blur-[2px]" onMouseDown={e => { if (e.target === e.currentTarget) setShowProjectModal(false); }}>
          <form onSubmit={createProject} className="w-full max-w-[420px] rounded-2xl border border-[#eeeaf3] bg-white p-5 shadow-2xl sm:p-6">
            <div className="mb-5 flex items-start justify-between"><div><h2 className="text-[16px] font-bold text-[#302e3d]">Create a new project</h2><p className="mt-1 text-[11px] text-[#92909e]">Add a project to your BentoFlow workspace.</p></div><button type="button" onClick={() => setShowProjectModal(false)} aria-label="Close modal" className="rounded-lg p-1.5 text-[#9997a4] hover:bg-[#f4f1fa]"><X size={17} /></button></div>
            <label className="mb-1.5 block text-[11px] font-semibold text-[#555361]" htmlFor="project-name">Project name</label>
            <input id="project-name" autoFocus required value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="e.g. Mobile app redesign" className="mb-4 h-10 w-full rounded-lg border border-[#eae8ef] px-3 text-[12px] outline-none focus:border-[#bca6ef] focus:ring-2 focus:ring-[#f0eaff]" />
            <label className="mb-1.5 block text-[11px] font-semibold text-[#555361]" htmlFor="project-description">Description <span className="font-normal text-[#aaa8b3]">(optional)</span></label>
            <textarea id="project-description" value={projectDescription} onChange={e => setProjectDescription(e.target.value)} placeholder="What is this project about?" rows={3} className="w-full resize-none rounded-lg border border-[#eae8ef] p-3 text-[12px] outline-none focus:border-[#bca6ef] focus:ring-2 focus:ring-[#f0eaff]" />
            <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setShowProjectModal(false)} className="rounded-lg border border-[#eae8ef] px-4 py-2.5 text-[11px] font-semibold text-[#777584] hover:bg-[#faf9fc]">Cancel</button><button type="submit" className="rounded-lg bg-[#7544e8] px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-[#6335d1]">Create project</button></div>
          </form>
        </div>
      )}

      {/* Toast */}
      {toast && <div role="status" className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl border border-[#e8e2f3] bg-white px-4 py-3 text-[11px] font-medium text-[#4d485b] shadow-xl"><CheckCircle2 size={15} className="text-[#35a77c]" />{toast}</div>}
    </main>
  );
}
