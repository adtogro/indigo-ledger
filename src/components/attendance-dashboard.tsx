import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  CalendarCheck2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Command,
  Download,
  FileSpreadsheet,
  Filter,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

type AttendanceStatus = "Present" | "Late" | "Absent" | "On fallback" | "Pending";
type StatusFilter = "All statuses" | AttendanceStatus;
type Theme = "light" | "dark";
type ViewTab = "All members" | "Needs attention";

interface TeamMember {
  id: number;
  name: string;
  email: string;
  team: string;
  shift: string;
  checkIn: string;
  status: AttendanceStatus;
  initials: string;
  avatarTone: string;
}

interface SidebarProps {
  activeSection: string;
  collapsed: boolean;
  onSelect: (section: string) => void;
  onToggle: () => void;
}

interface MetricCardProps {
  label: string;
  value: string;
  change: string;
  changeDirection: "up" | "down";
  footnote: string;
  icon: LucideIcon;
  tone: string;
  sparkline: string;
}

interface TrendPoint {
  day: string;
  current: number;
  previous: number;
}

const STATUS_FILTERS: StatusFilter[] = [
  "All statuses",
  "Present",
  "Late",
  "Absent",
  "On fallback",
  "Pending",
];

const TEAM_MEMBERS: TeamMember[] = [
  { id: 1, name: "Maya Chen", email: "maya.chen@northstar.co", team: "Product", shift: "09:00 — 17:00", checkIn: "08:52 AM", status: "Present", initials: "MC", avatarTone: "avatar-lilac" },
  { id: 2, name: "Marcus Johnson", email: "marcus.j@northstar.co", team: "Engineering", shift: "09:00 — 17:00", checkIn: "09:18 AM", status: "Late", initials: "MJ", avatarTone: "avatar-mint" },
  { id: 3, name: "Sofia Rodriguez", email: "sofia.r@northstar.co", team: "Design", shift: "08:30 — 16:30", checkIn: "08:24 AM", status: "Present", initials: "SR", avatarTone: "avatar-peach" },
  { id: 4, name: "Noah Williams", email: "noah.w@northstar.co", team: "Operations", shift: "09:00 — 17:00", checkIn: "—", status: "Absent", initials: "NW", avatarTone: "avatar-sky" },
  { id: 5, name: "Amara Okafor", email: "amara.o@northstar.co", team: "Customer success", shift: "10:00 — 18:00", checkIn: "09:56 AM", status: "On fallback", initials: "AO", avatarTone: "avatar-rose" },
  { id: 6, name: "Ethan Patel", email: "ethan.p@northstar.co", team: "Engineering", shift: "09:00 — 17:00", checkIn: "—", status: "Pending", initials: "EP", avatarTone: "avatar-gold" },
  { id: 7, name: "Isabella Kim", email: "isabella.k@northstar.co", team: "Marketing", shift: "08:00 — 16:00", checkIn: "07:54 AM", status: "Present", initials: "IK", avatarTone: "avatar-blue" },
  { id: 8, name: "Theo Martin", email: "theo.m@northstar.co", team: "Operations", shift: "09:30 — 17:30", checkIn: "09:47 AM", status: "Late", initials: "TM", avatarTone: "avatar-aqua" },
];

const NAV_ITEMS: { label: string; icon: LucideIcon; count?: string }[] = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Attendance", icon: CalendarCheck2, count: "12" },
  { label: "Team", icon: Users },
  { label: "Schedules", icon: CalendarDays },
  { label: "Reports", icon: Activity },
];

const FOOTER_ITEMS: { label: string; icon: LucideIcon }[] = [
  { label: "Help & support", icon: CircleHelp },
  { label: "Settings", icon: Settings2 },
];

const TREND_DATA: Record<"This week" | "Last week", TrendPoint[]> = {
  "This week": [
    { day: "Mon", current: 91, previous: 88 },
    { day: "Tue", current: 94, previous: 90 },
    { day: "Wed", current: 92, previous: 91 },
    { day: "Thu", current: 96, previous: 89 },
    { day: "Fri", current: 95, previous: 92 },
    { day: "Sat", current: 97, previous: 93 },
    { day: "Sun", current: 94, previous: 90 },
  ],
  "Last week": [
    { day: "Mon", current: 88, previous: 86 },
    { day: "Tue", current: 91, previous: 89 },
    { day: "Wed", current: 89, previous: 90 },
    { day: "Thu", current: 93, previous: 88 },
    { day: "Fri", current: 92, previous: 91 },
    { day: "Sat", current: 94, previous: 90 },
    { day: "Sun", current: 90, previous: 89 },
  ],
};

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  Present: "status-present",
  Late: "status-late",
  Absent: "status-absent",
  "On fallback": "status-fallback",
  Pending: "status-pending",
};

const BREAKDOWN = [
  { label: "Present", value: 84, color: "var(--status-present)" },
  { label: "Late", value: 7, color: "var(--status-late)" },
  { label: "Absent", value: 3, color: "var(--status-absent)" },
  { label: "On fallback", value: 2, color: "var(--status-fallback)" },
  { label: "Pending", value: 4, color: "var(--status-pending)" },
];

function Sidebar({ activeSection, collapsed, onSelect, onToggle }: SidebarProps) {
  return (
    <aside className="sidebar-panel" aria-label="Main navigation">
      <div className="sidebar-brand-row">
        <span className="brand-wordmark">Attenda<span className="brand-dot">.</span></span>
        <Button
          className="sidebar-collapse-button"
          variant="ghost"
          size="icon-sm"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
      </div>

      {!collapsed && (
        <div className="sidebar-workspace">
          <div className="workspace-label">Workspace</div>
          <div className="workspace-name">
            Northstar Studio
            <ChevronDown size={14} aria-hidden="true" />
          </div>
        </div>
      )}

      <div className="sidebar-section">
        {!collapsed && <div className="sidebar-section-label">Workspace</div>}
        <nav className="sidebar-nav" aria-label="Workspace">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.label;
            return (
              <button
                className="sidebar-link"
                type="button"
                key={item.label}
                aria-current={isActive ? "page" : undefined}
                aria-label={item.label}
                title={collapsed ? item.label : undefined}
                onClick={() => onSelect(item.label)}
              >
                <Icon aria-hidden="true" />
                <span>{item.label}</span>
                {!collapsed && item.count && <span className="sidebar-count">{item.count}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-spacer" />

      {!collapsed && (
        <div className="sidebar-help-card">
          <ShieldCheck size={17} aria-hidden="true" />
          <div className="sidebar-help-title">Your team, in sync</div>
          <p className="sidebar-help-copy">One clear view of every shift and check-in.</p>
          <button type="button" className="sidebar-help-link" onClick={() => toast.info("You’re all caught up on this demo workspace.")}>Explore workspace →</button>
        </div>
      )}

      <div className="sidebar-section sidebar-section-bottom">
        {!collapsed && <div className="sidebar-section-label">Preferences</div>}
        <nav className="sidebar-nav" aria-label="Preferences">
          {FOOTER_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className="sidebar-link"
                type="button"
                key={item.label}
                aria-current={activeSection === item.label ? "page" : undefined}
                aria-label={item.label}
                title={collapsed ? item.label : undefined}
                onClick={() => onSelect(item.label)}
              >
                <Icon aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-profile">
          <Avatar className="avatar-olivia size-9">
            <AvatarFallback className="avatar-olivia">OR</AvatarFallback>
          </Avatar>
          <div className="sidebar-profile-copy">
            <div className="sidebar-profile-name">Olivia Reed</div>
            <div className="sidebar-profile-role">Workspace admin</div>
          </div>
          <MoreHorizontal className="profile-chevron ml-auto size-4" aria-hidden="true" />
        </div>
      </div>
    </aside>
  );
}

function Sparkline({ path, color }: { path: string; color: string }) {
  return (
    <svg className="metric-sparkline" viewBox="0 0 74 29" aria-hidden="true">
      <path d={path} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

function MetricCard({ label, value, change, changeDirection, footnote, icon: Icon, tone, sparkline }: MetricCardProps) {
  const TrendIcon = changeDirection === "up" ? ArrowUpRight : ArrowDownRight;
  return (
    <article className="metric-card">
      <div className="metric-top-row">
        <div className={`metric-icon ${tone}`}><Icon aria-hidden="true" /></div>
        <Sparkline path={sparkline} color="var(--primary)" />
      </div>
      <div className="metric-label">{label}</div>
      <div className="metric-value-row">
        <div className="metric-value">{value}</div>
        <div className={`metric-change ${changeDirection === "up" ? "positive" : "negative"}`}>
          <TrendIcon size={12} aria-hidden="true" />{change}
        </div>
      </div>
      <div className="metric-footnote">{footnote}</div>
    </article>
  );
}

function AttendanceTrend({ period, onPeriodChange }: { period: "This week" | "Last week"; onPeriodChange: (period: "This week" | "Last week") => void }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const trend = TREND_DATA[period];
  const points = trend.map((point, index) => ({
    ...point,
    x: 54 + index * 102,
    y: 190 - (point.current - 80) * 7.1,
    previousY: 190 - (point.previous - 80) * 7.1,
  }));
  const currentPath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const previousPath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.previousY}`).join(" ");
  const hoveredPoint = hoveredIndex === null ? undefined : points[hoveredIndex];

  return (
    <section className="dashboard-card trend-card" aria-labelledby="attendance-trend-title">
      <div className="card-heading">
        <div>
          <h2 className="card-title" id="attendance-trend-title">Attendance trend</h2>
          <p className="card-subtitle">On-time check-ins across your workspace</p>
        </div>
        <div className="card-heading-actions" aria-label="Attendance trend period">
          {(["This week", "Last week"] as const).map((option) => (
            <button
              className="chart-period-button"
              type="button"
              key={option}
              aria-pressed={period === option}
              onClick={() => onPeriodChange(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="trend-chart-wrap">
        <svg className="trend-chart-svg" viewBox="0 0 720 230" role="img" aria-label={`${period} on-time attendance trend`}>
          {[45, 93, 141, 189].map((y, index) => (
            <g key={y}>
              <line className="chart-grid-line" x1="45" x2="704" y1={y} y2={y} />
              <text className="chart-axis-label" x="0" y={y + 4}>{`${100 - index * 10}%`}</text>
            </g>
          ))}
          <line className="chart-goal-line" x1="45" x2="704" y1="69" y2="69" />
          <path className="chart-compare-line" d={previousPath} />
          <path className="chart-main-line" d={currentPath} />
          {points.map((point, index) => (
            <circle
              className="chart-marker"
              key={point.day}
              cx={point.x}
              cy={point.y}
              r={hoveredIndex === index ? 6 : 4.5}
              tabIndex={0}
              aria-label={`${point.day}: ${point.current}% this week, ${point.previous}% last week`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              onFocus={() => setHoveredIndex(index)}
              onBlur={() => setHoveredIndex(null)}
            />
          ))}
          {points.map((point) => (
            <text className="chart-axis-label" key={`${point.day}-label`} x={point.x} y="218" textAnchor="middle">{point.day}</text>
          ))}
        </svg>
        {hoveredPoint && (
          <div
            className="chart-tooltip"
            role="tooltip"
            style={{ left: `${(hoveredPoint.x / 720) * 100}%`, top: `${(hoveredPoint.y / 230) * 100}%` }}
          >
            <div className="chart-tooltip-day">{hoveredPoint.day} · {period}</div>
            <div className="chart-tooltip-value">
              <span className="tooltip-key"><span className="tooltip-dot" style={{ background: "var(--primary)" }} />On time</span>
              <span>{hoveredPoint.current}%</span>
            </div>
            <div className="chart-tooltip-value">
              <span className="tooltip-key"><span className="tooltip-dot" style={{ background: "var(--status-fallback)" }} />Previous</span>
              <span>{hoveredPoint.previous}%</span>
            </div>
          </div>
        )}
      </div>
      <div className="chart-legend" aria-label="Chart legend">
        <span className="chart-legend-item"><span className="legend-line" style={{ background: "var(--primary)" }} />This week</span>
        <span className="chart-legend-item"><span className="legend-line compare" />Previous week</span>
        <span className="chart-legend-item"><span className="legend-line goal" />95% target</span>
      </div>
    </section>
  );
}

function AttendanceBreakdown() {
  let offset = 0;
  return (
    <section className="dashboard-card attendance-breakdown-card" aria-labelledby="attendance-breakdown-title">
      <div className="card-heading">
        <div>
          <h2 className="card-title" id="attendance-breakdown-title">Today at a glance</h2>
          <p className="card-subtitle">Status across scheduled team members</p>
        </div>
        <Button variant="ghost" size="icon-sm" className="icon-button" aria-label="More attendance summary options" onClick={() => toast.info("Attendance summary options are coming soon.")}>
          <MoreHorizontal />
        </Button>
      </div>
      <div className="donut-wrap">
        <svg className="donut-chart" viewBox="0 0 120 120" role="img" aria-label="Attendance status distribution: present 84%, late 7%, absent 3%, on fallback 2%, pending 4%">
          <circle className="donut-track" cx="60" cy="60" r="44" />
          {BREAKDOWN.map((item) => {
            const circle = (
              <circle
                className="donut-segment"
                key={item.label}
                cx="60"
                cy="60"
                r="44"
                stroke={item.color}
                strokeDasharray={`${item.value * 2.76} 276`}
                strokeDashoffset={-offset * 2.76}
              />
            );
            offset += item.value;
            return circle;
          })}
        </svg>
        <div className="donut-center">
          <div className="donut-total">94%</div>
          <div className="donut-label">attendance rate</div>
        </div>
      </div>
      <div className="breakdown-legend">
        {BREAKDOWN.map((item) => (
          <div className="breakdown-row" key={item.label}>
            <span className="breakdown-label"><span className="breakdown-swatch" style={{ background: item.color }} />{item.label}</span>
            <span className="breakdown-value">{item.value}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: AttendanceStatus }) {
  return (
    <span className={`status-badge ${STATUS_STYLES[status]}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
}

function TeamTable({ searchValue }: { searchValue: string }) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All statuses");
  const [activeTab, setActiveTab] = useState<ViewTab>("All members");
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const filteredMembers = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    return TEAM_MEMBERS.filter((member) => {
      const matchesSearch = !query || [member.name, member.email, member.team, member.status].some((value) => value.toLowerCase().includes(query));
      const matchesStatus = statusFilter === "All statuses" || member.status === statusFilter;
      const matchesTab = activeTab === "All members" || member.status === "Late" || member.status === "Pending" || member.status === "Absent";
      return matchesSearch && matchesStatus && matchesTab;
    });
  }, [activeTab, searchValue, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredMembers.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filteredMembers.slice((safePage - 1) * pageSize, safePage * pageSize);
  const firstRow = filteredMembers.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const lastRow = Math.min(safePage * pageSize, filteredMembers.length);

  useEffect(() => {
    setPage(1);
  }, [activeTab, searchValue, statusFilter]);

  const handleStatusFilter = (value: string) => {
    const selected = STATUS_FILTERS.find((option) => option === value);
    if (selected) setStatusFilter(selected);
  };

  const handleExport = () => {
    const content = [
      ["Name", "Email", "Team", "Shift", "Check-in", "Status"],
      ...filteredMembers.map((member) => [member.name, member.email, member.team, member.shift, member.checkIn, member.status]),
    ].map((row) => row.map((field) => `"${field.replaceAll('"', '""')}"`).join(",")).join("\n");
    const file = new Blob([content], { type: "text/csv;charset=utf-8" });
    const fileUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = "attenda-team-attendance.csv";
    link.click();
    URL.revokeObjectURL(fileUrl);
    toast.success("Attendance CSV downloaded.");
  };

  return (
    <section className="dashboard-card team-card" aria-labelledby="team-table-title">
      <div className="team-card-header">
        <div>
          <div className="team-title-with-count">
            <h2 className="card-title" id="team-table-title">Team attendance</h2>
            <span className="team-count-pill">1,326</span>
          </div>
          <p className="card-subtitle">A live view of today’s check-ins and exceptions</p>
        </div>
        <Button variant="outline" className="dashboard-button button-secondary" onClick={handleExport}>
          <Download aria-hidden="true" />
          Export
        </Button>
      </div>

      <div className="table-toolbar">
        <div className="table-tabs" role="group" aria-label="Team attendance view">
          {(["All members", "Needs attention"] as const).map((tab) => (
            <button className="table-tab" type="button" key={tab} aria-pressed={activeTab === tab} onClick={() => setActiveTab(tab)}>
              {tab}
              {tab === "Needs attention" && <span className="table-tab-count">3</span>}
            </button>
          ))}
        </div>
        <div className="table-toolbar-actions">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="filter-trigger">
                <Filter aria-hidden="true" />
                {statusFilter === "All statuses" ? "Filter status" : statusFilter}
                <ChevronDown aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="dropdown-surface">
              <DropdownMenuLabel className="dropdown-label">Attendance status</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={statusFilter} onValueChange={handleStatusFilter}>
                {STATUS_FILTERS.map((status) => (
                  <DropdownMenuRadioItem className="dropdown-item" key={status} value={status}>{status}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" className="filter-trigger" onClick={() => toast.info("Showing today’s scheduled shifts.")}>
            <CalendarDays aria-hidden="true" />
            Today
            <ChevronDown aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="table-scroll">
        <table className="attendance-table">
          <thead>
            <tr>
              <th scope="col">Team member</th>
              <th scope="col">Team</th>
              <th scope="col">Shift</th>
              <th scope="col">Check-in</th>
              <th scope="col">Status</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((member) => (
              <tr key={member.id}>
                <td>
                  <div className="member-cell">
                    <Avatar className={`member-avatar ${member.avatarTone}`}>
                      <AvatarFallback className={`member-avatar ${member.avatarTone}`}>{member.initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="member-name">{member.name}</div>
                      <div className="member-email">{member.email}</div>
                    </div>
                  </div>
                </td>
                <td><span className="table-secondary-text">{member.team}</span></td>
                <td><span className="schedule-cell"><Clock3 aria-hidden="true" /><span className="table-secondary-text">{member.shift}</span></span></td>
                <td><span className="table-secondary-text">{member.checkIn}</span></td>
                <td><StatusBadge status={member.status} /></td>
                <td>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" className="table-row-action" aria-label={`Actions for ${member.name}`}>
                        <MoreHorizontal aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="dropdown-surface">
                      <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info(`${member.name}’s profile is available in the full workspace.`)}>View profile</DropdownMenuItem>
                      <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info(`Schedule details for ${member.name} are part of the full workspace.`)}>View schedule</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr><td className="empty-state" colSpan={6}>No team members match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-row">
        <div className="pagination-copy">
          Showing <strong>{firstRow}–{lastRow}</strong> of <strong>{filteredMembers.length}</strong> team members
        </div>
        <div className="pagination-controls" aria-label="Pagination">
          <button className="pagination-button" type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
            <ChevronLeft size={14} aria-hidden="true" />
          </button>
          <span className="pagination-page">{safePage} / {pageCount}</span>
          <button className="pagination-button" type="button" aria-label="Next page" disabled={safePage >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

export function AttendanceDashboard() {
  const [theme, setTheme] = useState<Theme>("light");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("Overview");
  const [searchValue, setSearchValue] = useState("");
  const [period, setPeriod] = useState<"This week" | "Last week">("This week");
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("attenda-theme");
    if (storedTheme === "dark") setTheme("dark");
    setTodayLabel(new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date()));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("attenda-theme", theme);
  }, [theme]);

  const selectSection = (section: string) => {
    setActiveSection(section);
    setMobileOpen(false);
    if (section !== "Overview") toast.info(`${section} is shown as a preview in this demo workspace.`);
  };

  return (
    <div className={`dashboard-shell${collapsed ? " is-collapsed" : ""}`}>
      <Sidebar
        activeSection={activeSection}
        collapsed={collapsed}
        onSelect={selectSection}
        onToggle={() => setCollapsed((value) => !value)}
      />
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="mobile-nav-sheet">
          <SheetTitle className="sr-only">Attenda navigation</SheetTitle>
          <Sidebar activeSection={activeSection} collapsed={false} onSelect={selectSection} onToggle={() => undefined} />
        </SheetContent>
      </Sheet>

      <main className="dashboard-main">
        <header className="topbar">
          <div className="topbar-left">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <Button className="icon-button mobile-menu-trigger" variant="ghost" size="icon" aria-label="Open navigation menu">
                <Menu aria-hidden="true" />
              </Button>
            </Sheet>
            <div className="top-search-wrap">
              <Search aria-hidden="true" />
              <Input
                className="top-search-input"
                type="search"
                aria-label="Search team members"
                placeholder="Search people, teams, or status..."
                value={searchValue}
                onChange={(event) => setSearchValue(event.currentTarget.value)}
              />
              <span className="search-shortcut"><Command size={10} aria-hidden="true" /> K</span>
            </div>
          </div>
          <div className="topbar-actions">
            <Button
              className="icon-button theme-toggle"
              variant="ghost"
              size="icon"
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              onClick={() => setTheme((value) => value === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="icon-button" variant="ghost" size="icon" aria-label="Notifications, 3 unread">
                  <Bell aria-hidden="true" />
                  <span className="notification-dot" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="dropdown-surface w-64">
                <DropdownMenuLabel className="dropdown-label">Notifications · 3 new</DropdownMenuLabel>
                <DropdownMenuSeparator className="dropdown-separator" />
                <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info("2 attendance approvals are waiting for review.")}>2 pending attendance approvals</DropdownMenuItem>
                <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info("Marcus checked in 18 minutes after his shift began.")}>Marcus checked in late</DropdownMenuItem>
                <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info("Weekly report is ready to preview.")}>Weekly report is ready</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="profile-trigger" type="button" aria-label="Open Olivia Reed profile menu">
                  <Avatar className="avatar-olivia size-9"><AvatarFallback className="avatar-olivia">OR</AvatarFallback></Avatar>
                  <span className="profile-trigger-copy">
                    <span className="profile-trigger-name">Olivia Reed</span>
                    <span className="profile-trigger-role">Admin</span>
                  </span>
                  <ChevronDown className="profile-chevron" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="dropdown-surface">
                <DropdownMenuLabel className="dropdown-label">Olivia Reed · Admin</DropdownMenuLabel>
                <DropdownMenuSeparator className="dropdown-separator" />
                <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info("Your profile is part of the full workspace.")}>My profile</DropdownMenuItem>
                <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info("Workspace settings are part of the full workspace.")}>Workspace settings</DropdownMenuItem>
                <DropdownMenuItem className="dropdown-item" onSelect={() => toast.info("You’re signed in to the Attenda preview.")}>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" />Workspace overview</div>
              <h1 className="page-title">Good morning, Olivia<span className="demo-notice"><Sparkles aria-hidden="true" /> Demo data</span></h1>
              <p className="page-subtitle">Here’s your team’s attendance snapshot for {todayLabel || "today"}.</p>
            </div>
            <div className="page-heading-actions">
              <Button variant="outline" className="dashboard-button button-secondary" onClick={() => toast.info("Showing the current day’s attendance.")}>
                <CalendarDays aria-hidden="true" />
                Today
                <ChevronDown aria-hidden="true" />
              </Button>
              <Button className="dashboard-button button-primary" onClick={() => toast.success("Your weekly report is ready to export.")}>
                <FileSpreadsheet aria-hidden="true" />
                Weekly report
              </Button>
            </div>
          </div>

          <section className="metric-grid" aria-label="Attendance key metrics">
            <MetricCard label="Present today" value="1,248" change="4.8%" changeDirection="up" footnote="vs. last Monday" icon={CalendarCheck2} tone="tone-indigo" sparkline="M 2 22 C 10 20, 12 23, 18 18 S 27 19, 33 12 S 42 17, 48 10 S 57 13, 63 7 S 69 8, 72 3" />
            <MetricCard label="Late check-ins" value="38" change="2.1%" changeDirection="down" footnote="vs. last Monday" icon={Clock3} tone="tone-amber" sparkline="M 2 7 C 10 9, 12 4, 18 9 S 27 8, 33 14 S 42 9, 48 17 S 57 12, 63 19 S 69 17, 72 25" />
            <MetricCard label="Absent today" value="16" change="1.3%" changeDirection="down" footnote="vs. last Monday" icon={Users} tone="tone-rose" sparkline="M 2 20 C 9 18, 12 19, 18 15 S 27 18, 33 12 S 42 14, 48 10 S 57 11, 63 6 S 69 8, 72 4" />
            <MetricCard label="Awaiting review" value="24" change="8.6%" changeDirection="up" footnote="6 need your attention" icon={ListChecks} tone="tone-violet" sparkline="M 2 23 C 9 21, 12 19, 18 20 S 27 15, 33 18 S 42 10, 48 14 S 57 8, 63 10 S 69 5, 72 3" />
          </section>

          <div className="overview-grid">
            <AttendanceTrend period={period} onPeriodChange={setPeriod} />
            <AttendanceBreakdown />
          </div>

          <TeamTable searchValue={searchValue} />
          <p className="sr-only" aria-live="polite">Currently viewing {activeSection}.</p>
        </div>
      </main>
    </div>
  );
}