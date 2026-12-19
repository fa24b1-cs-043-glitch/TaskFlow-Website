import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bell, CalendarDays, Check,
  CheckCheck, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle,
  Clock3, Command, FileText, Filter, LayoutDashboard, ListChecks, LogOut, Mail, Menu,
  MoreHorizontal, Plus, Search, Settings, Sparkles, Target, Trash2, Users, X,
} from "lucide-react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";

const StoreContext = createContext(null);
const STORAGE_KEY = "taskflow-data-v1";
const today = new Date();
const isoDate = (offset = 0) => {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const seedData = {
  user: { name: "Alex Morgan", email: "alex.morgan@email.com", role: "Product Designer", initials: "AM" },
  tasks: [
    { id: "t1", title: "Finalize homepage redesign", description: "Polish the new dashboard experience and share the final prototype with the team.", dueDate: isoDate(0), priority: "High", status: "In progress", project: "Website redesign", assignee: "Alex Morgan" },
    { id: "t2", title: "Review Q3 product roadmap", description: "Add comments to the roadmap before the stakeholder sync.", dueDate: isoDate(0), priority: "Medium", status: "To do", project: "Product", assignee: "Alex Morgan" },
    { id: "t3", title: "Prepare design system updates", description: "Document updated component patterns for the team.", dueDate: isoDate(1), priority: "Low", status: "To do", project: "Design system", assignee: "Jordan Lee" },
    { id: "t4", title: "Team stand-up notes", description: "Collect the highlights and blockers from this week's stand-ups.", dueDate: isoDate(-1), priority: "Medium", status: "Done", project: "Team", assignee: "Sam Rivera" },
    { id: "t5", title: "Send research findings", description: "Share key takeaways from the latest customer interviews.", dueDate: isoDate(2), priority: "High", status: "To do", project: "Research", assignee: "Alex Morgan" },
    { id: "t6", title: "Update onboarding flow", description: "Simplify the first-run experience based on user feedback.", dueDate: isoDate(4), priority: "Medium", status: "In progress", project: "Website redesign", assignee: "Taylor Kim" },
  ],
  members: [
    { name: "Alex Morgan", email: "alex.morgan@email.com", role: "Admin", color: "lavender" },
    { name: "Jordan Lee", email: "jordan.lee@email.com", role: "Designer", color: "peach" },
    { name: "Sam Rivera", email: "sam.rivera@email.com", role: "Developer", color: "mint" },
    { name: "Taylor Kim", email: "taylor.kim@email.com", role: "Product manager", color: "blue" },
  ],
};

function readData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.tasks) && Array.isArray(parsed.members) && parsed.user) return parsed;
    }
  } catch (error) {
    console.error("Could not read saved TaskFlow data.", error);
  }
  return seedData;
}

function StoreProvider({ children }) {
  const [data, setData] = useState(readData);
  const updateData = (updater) => {
    setData((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (error) {
        console.error("Could not save TaskFlow data.", error);
      }
      return next;
    });
  };
  return <StoreContext.Provider value={{ data, updateData }}>{children}</StoreContext.Provider>;
}

function useStore() {
  return useContext(StoreContext);
}

const navItems = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/tasks", label: "My tasks", icon: ListChecks },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
];

function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<TaskList />} />
          <Route path="/tasks/new" element={<TaskForm />} />
          <Route path="/tasks/:taskId/edit" element={<TaskForm />} />
          <Route path="/tasks/:taskId" element={<TaskDetails />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastHost />
    </StoreProvider>
  );
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data } = useStore();
  const [mobileNav, setMobileNav] = useState(false);
  const logout = () => {
    if (window.confirm("Log out of TaskFlow?")) navigate("/login");
  };
  const titles = { "/dashboard": "Overview", "/tasks": "My tasks", "/team": "Team members", "/calendar": "Calendar", "/profile": "Settings" };
  const heading = titles[location.pathname] || (location.pathname.includes("/new") || location.pathname.includes("/edit") ? "Add task" : "Task details");
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <Link className="brand" to="/dashboard"><span className="brand-mark"><CheckCheck size={19} strokeWidth={2.6} /></span>taskflow<span className="brand-period">.</span></Link>
        <div className="workspace-switch"><div className="workspace-icon">W</div><div><b>Workspace</b><span>Personal space</span></div><ChevronDown size={16} /></div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="side-nav" id="primary-navigation">
          {navItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMobileNav(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Icon size={18} />{label}{label === "My tasks" && <span className="nav-count">{data.tasks.filter((task) => task.status !== "Done").length}</span>}</NavLink>)}
          <NavLink to="/team" onClick={() => setMobileNav(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Users size={18} />Team members</NavLink>
        </nav>
        <p className="nav-caption projects-caption">YOUR PROJECTS <button aria-label="Add project" className="icon-button"><Plus size={15} /></button></p>
        <div className="project-link"><span className="project-dot dot-purple" />Website redesign</div>
        <div className="project-link"><span className="project-dot dot-orange" />Product</div>
        <div className="project-link"><span className="project-dot dot-green" />Design system</div>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><span className="upgrade-spark"><Sparkles size={16} /></span><b>Make room for more</b><p>Get your whole team in sync with TaskFlow Pro.</p><button onClick={() => notify("You’re already on the list for TaskFlow Pro!")}>Explore Pro <ArrowRight size={14} /></button></div>
          <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Settings size={18} />Settings</NavLink>
          <ProfileMini />
        </div>
      </aside>
      {mobileNav && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)} />}
      <main className="main-panel">
        <header className="topbar">
          <button className="mobile-menu icon-button" aria-label={mobileNav ? "Close menu" : "Open menu"} aria-controls="primary-navigation" aria-expanded={mobileNav} onClick={() => setMobileNav((open) => !open)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><b>{heading}</b></div>
          <div className="topbar-actions"><button className="search-trigger" onClick={() => navigate("/tasks")}><Search size={16} /><span>Search tasks...</span><kbd><Command size={11} /> K</kbd></button><button aria-label="Notifications" className="icon-button notification-button" onClick={() => notify("You’re all caught up!") }><Bell size={18} /><i /></button><button type="button" className="logout-trigger" onClick={logout} aria-label="Log out"><LogOut size={17} /><span>Log out</span></button><ProfileMini compact /></div>
        </header>
        <div className="page-content"><Outlet /></div>
        <footer className="app-footer">
          <span>© 2025 TaskFlow</span>
          <nav aria-label="Footer navigation">
            <Link to="/dashboard">Overview</Link>
            <Link to="/tasks">Tasks</Link>
            <Link to="/calendar">Calendar</Link>
            <Link to="/team">Team</Link>
            <Link to="/profile">Settings</Link>
          </nav>
        </footer>
      </main>
    </div>
  );
}

function ProfileMini({ compact = false }) {
  const { data } = useStore();
  return <Link to="/profile" className={`profile-mini ${compact ? "profile-compact" : ""}`}><Avatar name={data.user.name} color="lavender" /><span><b>{data.user.name}</b><small>{compact ? " " : data.user.email}</small></span>{!compact && <MoreHorizontal size={17} className="profile-more" />}</Link>;
}

function Avatar({ name, color = "lavender", small = false }) {
  const initials = name.split(" ").map((part) => part[0]).slice(0, 2).join("");
  return <span className={`avatar avatar-${color} ${small ? "avatar-small" : ""}`}>{initials}</span>;
}

function PageIntro({ eyebrow, title, description, children }) {
  return <div className="page-intro"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p className="intro-description">{description}</p>}</div>{children && <div className="intro-actions">{children}</div>}</div>;
}

function Button({ to, variant = "primary", children, onClick, type = "button", className = "", disabled = false }) {
  const cls = `button button-${variant} ${className}`;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  return <button type={type} onClick={onClick} className={cls} disabled={disabled}>{children}</button>;
}

function StatusBadge({ status }) {
  const style = status.toLowerCase().replace(" ", "-");
  return <span className={`status-badge status-${style}`}><span />{status}</span>;
}

function PriorityBadge({ priority }) {
  const Icon = priority === "High" ? ArrowUpRight : priority === "Medium" ? ArrowRight : ArrowDown;
  return <span className={`priority-badge priority-${priority.toLowerCase()}`}><Icon size={13} />{priority}</span>;
}

function TaskRow({ task, onToggle, showProject = true }) {
  return <div className={`task-row ${task.status === "Done" ? "task-done" : ""}`}>
    <button className={`task-check ${task.status === "Done" ? "checked" : ""}`} aria-label={task.status === "Done" ? "Mark as to do" : "Mark as done"} onClick={() => onToggle(task.id)}>{task.status === "Done" && <Check size={13} />}</button>
    <Link className="task-row-title" to={`/tasks/${task.id}`}><b>{task.title}</b><span>{showProject ? task.project : task.description}</span></Link>
    <span className="task-row-date"><CalendarDays size={14} />{formatShortDate(task.dueDate)}</span>
    <PriorityBadge priority={task.priority} />
    <StatusBadge status={task.status} />
  </div>;
}

function formatShortDate(value) {
  const date = new Date(`${value}T12:00:00`);
  const todayDate = new Date(`${isoDate()}T12:00:00`);
  if (date.toDateString() === todayDate.toDateString()) return "Today";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function toggleTask(updateData, id) {
  updateData((current) => ({ ...current, tasks: current.tasks.map((task) => task.id === id ? { ...task, status: task.status === "Done" ? "To do" : "Done" } : task) }));
  notify("Task status updated");
}

function Dashboard() {
  const { data, updateData } = useStore();
  const navigate = useNavigate();
  const active = data.tasks.filter((task) => task.status !== "Done");
  const done = data.tasks.filter((task) => task.status === "Done").length;
  const todayTasks = active.filter((task) => task.dueDate === isoDate());
  const progress = data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0;
  return <>
    <PageIntro eyebrow={`${today.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase()}, ${today.toLocaleDateString("en-US", { month: "long", day: "numeric" }).toUpperCase()}`} title={<>Good morning, {data.user.name.split(" ")[0]} <span className="wave">✦</span></>} description="A little progress each day adds up to big results."><Button to="/tasks/new"><Plus size={17} /> New task</Button></PageIntro>
    <section className="welcome-banner"><div className="welcome-copy"><span className="banner-kicker"><Sparkles size={14} /> YOUR WEEK AT A GLANCE</span><h2>You’re doing great work.</h2><p>You’ve completed {done} of {data.tasks.length} tasks. Keep the momentum going!</p><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><small>{progress}% of your tasks completed</small></div><div className="banner-illustration"><div className="illustration-orbit orbit-one" /><div className="illustration-orbit orbit-two" /><div className="illustration-check"><Check size={34} strokeWidth={2.8} /></div><Sparkles className="sparkle sparkle-one" size={18} /><Sparkles className="sparkle sparkle-two" size={13} /></div></section>
    <section className="stats-grid">
      <StatCard label="Tasks in progress" value={active.length} detail="Across all projects" icon={Target} tone="purple" />
      <StatCard label="Due today" value={todayTasks.length} detail={todayTasks.length ? "A great day to make progress" : "Nothing due today"} icon={Clock3} tone="orange" />
      <StatCard label="Completed" value={done} detail={`${progress}% of tasks completed`} icon={CheckCircle2} tone="green" progress={progress} progressValue={done} progressMax={data.tasks.length} />
      <StatCard label="Team members" value={data.members.length} detail="Working together" icon={Users} tone="blue" />
    </section>
    <section className="dashboard-columns">
      <div className="surface task-panel"><div className="section-heading"><div><h2>Today’s focus</h2><p>The important things on your plate</p></div><Link to="/tasks" className="text-link">View all <ArrowRight size={15} /></Link></div>
        {todayTasks.length ? <div className="focus-list">{todayTasks.slice(0, 4).map((task) => <FocusTask key={task.id} task={task} onToggle={(id) => toggleTask(updateData, id)} />)}</div> : <EmptyState icon={CheckCircle2} title="Nothing due today" text="Enjoy the breathing room or get ahead on another task." />}
        <Button to="/tasks/new" variant="subtle" className="add-task-button"><Plus size={15} /> Add a task</Button>
      </div>
      <div className="surface activity-panel"><div className="section-heading"><div><h2>Upcoming</h2><p>Coming up in your workspace</p></div><Link to="/calendar" className="icon-link" aria-label="Open calendar"><ArrowUpRight size={17} /></Link></div>
        <div className="upcoming-list">{[...active].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4).map((task) => <Link key={task.id} to={`/tasks/${task.id}`} className="upcoming-item"><div className="upcoming-date"><b>{new Date(`${task.dueDate}T12:00:00`).getDate()}</b><small>{new Date(`${task.dueDate}T12:00:00`).toLocaleDateString("en-US", { month: "short" })}</small></div><div className="upcoming-copy"><b>{task.title}</b><span>{task.project}</span></div><PriorityBadge priority={task.priority} /></Link>)}</div>
      </div>
    </section>
    <section className="surface team-strip"><div className="team-strip-copy"><h3>Your team, in sync</h3><p>Great things happen when everyone’s on the same page.</p></div><div className="avatar-stack">{data.members.slice(0, 4).map((member) => <Avatar key={member.email} name={member.name} color={member.color} />)}<Link to="/team" className="avatar avatar-add">+</Link></div><Button to="/team" variant="outline">Meet your team <ArrowRight size={15} /></Button></section>
  </>;
}

function StatCard({ label, value, detail, icon: Icon, tone, progress, progressValue, progressMax }) {
  return <div className="stat-card"><span className={`stat-icon icon-${tone}`}><Icon size={18} /></span><div className="stat-main"><span>{label}</span><b>{value}</b><small>{detail}</small>{progress !== undefined && <div className="stat-progress" role="progressbar" aria-label="Tasks completed" aria-valuemin="0" aria-valuemax={Math.max(progressMax, 1)} aria-valuenow={progressValue} aria-valuetext={`${progress}% complete`}><span style={{ width: `${progress}%` }} /></div>}</div><span className="stat-arrow"><ArrowUpRight size={16} /></span></div>;
}

function FocusTask({ task, onToggle }) {
  return <div className="focus-task"><button className={`task-check ${task.status === "Done" ? "checked" : ""}`} onClick={() => onToggle(task.id)} aria-label="Toggle task">{task.status === "Done" && <Check size={13} />}</button><div className="focus-task-copy"><Link to={`/tasks/${task.id}`}>{task.title}</Link><span><span className={`project-dot dot-${projectColor(task.project)}`} />{task.project}</span></div><PriorityBadge priority={task.priority} /><Link to={`/tasks/${task.id}`} className="focus-arrow"><ArrowUpRight size={15} /></Link></div>;
}

function projectColor(project) {
  if (project.toLowerCase().includes("website")) return "purple";
  if (project.toLowerCase().includes("product")) return "orange";
  if (project.toLowerCase().includes("design")) return "green";
  return "blue";
}

function TaskList() {
  const { data, updateData } = useStore();
  const [filter, setFilter] = useState("All tasks");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [query, setQuery] = useState("");
  const filtered = data.tasks.filter((task) => (
    (filter === "All tasks" || task.status === filter)
    && (priorityFilter === "All priorities" || task.priority === priorityFilter)
    && `${task.title} ${task.description} ${task.project} ${task.assignee}`.toLowerCase().includes(query.toLowerCase())
  ));
  return <>
    <PageIntro eyebrow="YOUR WORKSPACE" title="My tasks" description="Keep the little things moving, and the big things follow."><Button to="/tasks/new"><Plus size={17} /> New task</Button></PageIntro>
    <section className="surface list-surface">
      <div className="list-toolbar"><div className="filter-tabs">{["All tasks", "To do", "In progress", "Done"].map((item) => <button key={item} className={filter === item ? "selected" : ""} onClick={() => setFilter(item)}>{item}<span>{item === "All tasks" ? data.tasks.length : data.tasks.filter((task) => task.status === item).length}</span></button>)}</div><div className="list-controls"><label className="list-search"><Search size={15} /><input type="search" aria-label="Search tasks" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" /></label><label className="list-priority"><span className="sr-only">Filter by priority</span><select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></label></div></div>
      <div className="task-table-head"><span>TASK</span><span>DUE DATE</span><span>PRIORITY</span><span>STATUS</span></div>
      <div className="task-table">{filtered.length ? filtered.map((task) => <TaskRow key={task.id} task={task} onToggle={(id) => toggleTask(updateData, id)} />) : data.tasks.length === 0 ? <EmptyState icon={ListChecks} title="Your task list is ready" text="Add your first task and start making progress, one step at a time." action={<Button to="/tasks/new"><Plus size={16} /> Add your first task</Button>} /> : <EmptyState icon={Search} title="No tasks found" text="Try a different search or filter." />}</div>
      <div className="list-footer"><span>Showing <b>{filtered.length}</b> of {data.tasks.length} tasks</span><button className="text-link" onClick={() => { setFilter("All tasks"); setPriorityFilter("All priorities"); setQuery(""); }}>Clear filters <X size={14} /></button></div>
    </section>
  </>;
}

function TaskForm() {
  const { data, updateData } = useStore();
  const { taskId } = useParams();
  const existing = data.tasks.find((task) => task.id === taskId);
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(existing || { title: "", description: "", dueDate: isoDate(1), priority: "Medium", status: "To do", project: "Website redesign", assignee: data.user.name });
  if (taskId && !existing) return <NotFound title="Task not found" backTo="/tasks" />;
  const setField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    if (errors[event.target.name]) setErrors((current) => ({ ...current, [event.target.name]: "" }));
  };
  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = "Give your task a clear name.";
    if (!form.dueDate) nextErrors.dueDate = "Choose a due date.";
    else if (!existing && form.dueDate < isoDate()) nextErrors.dueDate = "The due date can’t be in the past.";
    if (!form.assignee.trim()) nextErrors.assignee = "Choose who owns this task.";
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return; }
    if (existing) updateData((current) => ({ ...current, tasks: current.tasks.map((task) => task.id === taskId ? { ...form, title: form.title.trim(), id: taskId } : task) }));
    else updateData((current) => ({ ...current, tasks: [{ ...form, title: form.title.trim(), id: `t${Date.now()}` }, ...current.tasks] }));
    notify(existing ? "Task updated" : "Task added");
    navigate(existing ? `/tasks/${taskId}` : "/tasks");
  };
  return <>
    <div className="back-link-row"><Link className="back-link" to={existing ? `/tasks/${taskId}` : "/tasks"}><ArrowLeft size={16} /> Back to {existing ? "task" : "tasks"}</Link></div>
    <PageIntro eyebrow={existing ? "KEEP IT UP TO DATE" : "MAKE IT HAPPEN"} title={existing ? "Edit task" : "Create a task"} description={existing ? "Update the details and keep your team in the loop." : "A clear next step is a great place to start."} />
    <form className="surface task-form" onSubmit={submit} noValidate>
      <label className={`form-field ${errors.title ? "field-error" : ""}`}><span>Task name <i>*</i></span><input name="title" value={form.title} onChange={setField} placeholder="e.g. Finalize homepage redesign" aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "task-title-count task-title-error" : "task-title-count"} autoFocus /><small className="character-count" id="task-title-count" aria-live="polite">{form.title.length} characters</small>{errors.title && <small className="error-text" id="task-title-error" role="alert">{errors.title}</small>}</label>
      <label className="form-field"><span>Description <small>Optional</small></span><textarea name="description" value={form.description} onChange={setField} placeholder="Add a few details to help your team..." rows="4" /></label>
      <div className="form-grid">
        <label className={`form-field ${errors.dueDate ? "field-error" : ""}`}><span>Due date <i>*</i></span><input type="date" name="dueDate" min={existing ? undefined : isoDate()} value={form.dueDate} onChange={setField} aria-label="Due date" aria-invalid={Boolean(errors.dueDate)} aria-describedby={errors.dueDate ? "task-due-error" : undefined} />{errors.dueDate && <small className="error-text" id="task-due-error" role="alert">{errors.dueDate}</small>}</label>
        <label className="form-field"><span>Priority</span><select name="priority" value={form.priority} onChange={setField}><option>Low</option><option>Medium</option><option>High</option></select></label>
        <label className="form-field"><span>Project</span><select name="project" value={form.project} onChange={setField}><option>Website redesign</option><option>Product</option><option>Design system</option><option>Research</option><option>Team</option></select></label>
        <label className="form-field"><span>Assignee <i>*</i></span><select name="assignee" value={form.assignee} onChange={setField} aria-invalid={Boolean(errors.assignee)} aria-describedby={errors.assignee ? "task-assignee-error" : undefined}>{data.members.map((member) => <option key={member.email}>{member.name}</option>)}</select>{errors.assignee && <small className="error-text" id="task-assignee-error" role="alert">{errors.assignee}</small>}</label>
        {existing && <label className="form-field"><span>Status</span><select name="status" value={form.status} onChange={setField}><option>To do</option><option>In progress</option><option>Done</option></select></label>}
      </div>
      <div className="form-actions"><Button to={existing ? `/tasks/${taskId}` : "/tasks"} variant="outline">Cancel</Button><Button type="submit">{existing ? "Save changes" : <><Plus size={16} /> Create task</>}</Button></div>
    </form>
  </>;
}

function TaskDetails() {
  const { taskId } = useParams();
  const { data, updateData } = useStore();
  const task = data.tasks.find((item) => item.id === taskId);
  const navigate = useNavigate();
  if (!task) return <NotFound title="Task not found" backTo="/tasks" />;
  const remove = () => {
    if (!window.confirm(`Delete “${task.title}”? This can’t be undone.`)) return;
    updateData((current) => ({ ...current, tasks: current.tasks.filter((item) => item.id !== taskId) }));
    notify("Task deleted");
    navigate("/tasks");
  };
  return <>
    <div className="back-link-row"><Button className="detail-back-button" variant="outline" to="/tasks"><ArrowLeft size={16} /> Back to tasks</Button><div className="detail-actions"><Button variant="outline" to={`/tasks/${task.id}/edit`}>Edit task</Button><button className="icon-button danger-icon" aria-label="Delete task" onClick={remove}><Trash2 size={17} /></button></div></div>
    <div className="detail-layout"><article className="surface detail-card"><div className="detail-label"><span className="project-dot dot-purple" />{task.project}</div><h1>{task.title}</h1><p className="detail-description">{task.description || "No description yet. Add a few details to keep everyone on the same page."}</p><div className="detail-divider" /><div className="detail-properties"><div className="detail-property"><span>Status</span><StatusBadge status={task.status} /></div><div className="detail-property"><span>Priority</span><PriorityBadge priority={task.priority} /></div><div className="detail-property"><span>Due date</span><b><CalendarDays size={16} />{new Date(`${task.dueDate}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</b></div><div className="detail-property"><span>Assignee</span><b><Avatar name={task.assignee} color={projectColor(task.project)} small />{task.assignee}</b></div></div><div className="detail-divider" /><button className="completion-action" onClick={() => toggleTask(updateData, task.id)}>{task.status === "Done" ? <><Circle size={17} /> Mark as incomplete</> : <><CheckCircle2 size={17} /> Mark as complete</>}</button></article><aside className="surface detail-aside"><span className="aside-icon"><FileText size={19} /></span><h3>One step at a time</h3><p>Small, consistent steps are the secret to making meaningful progress.</p><div className="aside-progress"><span className="project-dot dot-green" /><span>{task.status === "Done" ? "You got it done!" : "You’ve got this"}</span><Sparkles size={15} /></div><Link to="/tasks" className="text-link">Back to your tasks <ArrowRight size={15} /></Link></aside></div>
  </>;
}

function TeamPage() {
  const { data, updateData } = useStore();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const invite = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Enter a valid email address."); return; }
    if (data.members.some((member) => member.email.toLowerCase() === email.toLowerCase())) { setError("This person is already in your workspace."); return; }
    const name = email.split("@")[0].split(/[._-]/).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
    updateData((current) => ({ ...current, members: [...current.members, { name, email, role: "Member", color: "blue" }] }));
    setEmail(""); setError(""); setInviteOpen(false); notify(`Invitation sent to ${email}`);
  };
  return <>
    <PageIntro eyebrow="BETTER, TOGETHER" title="Your team" description="Good work gets even better when it’s shared."><Button onClick={() => setInviteOpen(true)}><Mail size={16} /> Invite a teammate</Button></PageIntro>
    <div className="team-summary"><div className="team-summary-icon"><Users size={19} /></div><div><b>{data.members.length} teammates</b><span>Building great things together</span></div><div className="summary-avatars">{data.members.slice(0, 4).map((member) => <Avatar key={member.email} name={member.name} color={member.color} small />)}</div></div>
    <section className="surface members-surface"><div className="section-heading"><div><h2>Workspace members</h2><p>People with access to your workspace</p></div><button className="icon-button" aria-label="Filter members"><Filter size={17} /></button></div><div className="member-list">{data.members.map((member, index) => <div className="member-row" key={member.email}><Avatar name={member.name} color={member.color} /><div className="member-name"><b>{member.name}{member.name === data.user.name && <span className="you-tag">YOU</span>}</b><span>{member.email}</span></div><span className="member-role">{member.role}</span><span className="member-joined">{index === 0 ? "Workspace owner" : "Team member"}</span><button className="icon-button member-more" aria-label={`More options for ${member.name}`} onClick={() => notify(`${member.name} is a valued member of your team!`)}><MoreHorizontal size={18} /></button></div>)}</div><button className="invite-row" onClick={() => setInviteOpen(true)}><span><Plus size={17} /></span> Invite someone new</button></section>
    <Modal open={inviteOpen} onClose={() => { setInviteOpen(false); setError(""); }} title="Bring someone along" description="Invite a teammate to collaborate in your workspace."><form onSubmit={invite} className="invite-form"><label className="form-field"><span>Their email address</span><input type="email" placeholder="teammate@company.com" value={email} onChange={(event) => { setEmail(event.target.value); if (error) setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "invite-email-error" : undefined} autoFocus />{error && <small className="error-text" id="invite-email-error" role="alert">{error}</small>}</label><Button type="submit"><Mail size={15} /> Send invitation</Button></form></Modal>
  </>;
}

function CalendarPage() {
  const { data } = useStore();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const monthLabel = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const daysCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const prevMonthDays = new Date(month.getFullYear(), month.getMonth(), 0).getDate();
  const cells = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstDay + 1;
    const currentMonth = day > 0 && day <= daysCount;
    const date = currentMonth ? new Date(month.getFullYear(), month.getMonth(), day) : new Date(month.getFullYear(), month.getMonth(), day < 1 ? day : day - daysCount);
    const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return { day: currentMonth ? day : day < 1 ? prevMonthDays + day : day - daysCount, currentMonth, dateString };
  });
  const monthTasks = data.tasks.filter((task) => task.dueDate.slice(0, 7) === `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return <>
    <PageIntro eyebrow="MAKE TIME FOR WHAT MATTERS" title="Your calendar" description="See what’s coming and make every day count."><Button to="/tasks/new"><Plus size={17} /> New task</Button></PageIntro>
    <section className="surface calendar-surface"><div className="calendar-toolbar"><div><h2>{monthLabel}</h2><span>{monthTasks.length} tasks this month</span></div><div className="calendar-controls"><Button variant="outline" onClick={() => setMonth(new Date(today.getFullYear(), today.getMonth(), 1))}>Today</Button><button className="icon-button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={18} /></button><button className="icon-button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18} /></button></div></div>
      <div className="calendar-grid">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <div key={day} className="calendar-weekday">{day}</div>)}{cells.map((cell, index) => { const tasks = data.tasks.filter((task) => task.dueDate === cell.dateString); return <div className={`calendar-cell ${cell.currentMonth ? "" : "outside-month"}`} key={index}><span className={`calendar-day ${cell.dateString === isoDate() ? "is-today" : ""}`}>{cell.day}</span>{tasks.slice(0, 2).map((task) => <Link key={task.id} to={`/tasks/${task.id}`} className={`calendar-event event-${task.priority.toLowerCase()}`} title={task.title}>{task.title}</Link>)}{tasks.length > 2 && <span className="more-events">+{tasks.length - 2} more</span>}</div>; })}</div>
      <div className="calendar-legend"><span><i className="legend-dot high" />High priority</span><span><i className="legend-dot medium" />Medium priority</span><span><i className="legend-dot low" />Low priority</span></div>
    </section>
  </>;
}

function ProfilePage() {
  const { data, updateData } = useStore();
  const [form, setForm] = useState(data.user);
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});
  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = "Your name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email.";
    if (Object.keys(next).length) { setErrors(next); return; }
    const user = { ...form, name: form.name.trim(), initials: form.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase() };
    updateData((current) => ({ ...current, user }));
    setForm(user); setSaved(true); notify("Your settings have been saved");
  };
  return <>
    <PageIntro eyebrow="MAKE IT YOURS" title="Profile & settings" description="A few details about you and how you like to work." />
    <section className="surface profile-surface"><div className="settings-section profile-heading"><div><h2>Your profile</h2><p>This is how your teammates will see you.</p></div><Avatar name={form.name || "A M"} color="lavender" /></div>
      <form className="profile-form" onSubmit={submit} noValidate><div className="form-grid"><label className={`form-field ${errors.name ? "field-error" : ""}`}><span>Full name</span><input placeholder="e.g. Alex Morgan" value={form.name} onChange={(event) => { setForm({ ...form, name: event.target.value }); setErrors({ ...errors, name: "" }); }} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "profile-name-error" : undefined} />{errors.name && <small className="error-text" id="profile-name-error" role="alert">{errors.name}</small>}</label><label className={`form-field ${errors.email ? "field-error" : ""}`}><span>Email address</span><input type="email" placeholder="you@company.com" value={form.email} onChange={(event) => { setForm({ ...form, email: event.target.value }); setErrors({ ...errors, email: "" }); }} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "profile-email-error" : undefined} />{errors.email && <small className="error-text" id="profile-email-error" role="alert">{errors.email}</small>}</label><label className="form-field"><span>Job title</span><input placeholder="e.g. Product Designer" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} /></label></div>
        <div className="settings-section notification-settings"><div><h2>Notifications</h2><p>Choose what you’d like to hear about.</p></div><label className="toggle-setting"><span><b>Task reminders</b><small>A nudge when a deadline is approaching</small></span><input type="checkbox" defaultChecked /><i /></label><label className="toggle-setting"><span><b>Team activity</b><small>Updates when teammates make progress</small></span><input type="checkbox" defaultChecked /><i /></label><label className="toggle-setting"><span><b>Weekly summary</b><small>A gentle overview of your week</small></span><input type="checkbox" /><i /></label></div>
        <div className="profile-save"><span className={saved ? "save-confirmed" : ""}>{saved && <><CheckCircle2 size={15} /> All changes saved</>}</span><Button type="submit">Save changes</Button></div>
      </form>
    </section>
  </>;
}

function Landing() {
  return <div className="landing"><nav className="landing-nav"><Link className="brand" to="/"><span className="brand-mark"><CheckCheck size={19} strokeWidth={2.6} /></span>taskflow<span className="brand-period">.</span></Link><div className="landing-nav-links"><a href="#features">Features</a><a href="#about">Why TaskFlow</a></div><div className="landing-auth"><Link to="/login" className="login-link">Log in</Link><Button to="/signup">Get started <ArrowRight size={16} /></Button></div></nav>
    <section className="hero"><div className="hero-copy"><span className="hero-tag"><Sparkles size={14} /> A calmer way to get things done</span><h1>Big things start<br />with <span>one small task.</span></h1><p>Bring your tasks, plans, and people together. Make progress feel less like a sprint and more like a good rhythm.</p><div className="hero-actions"><Button to="/signup">Get started for free <ArrowRight size={16} /></Button><Button to="/login" variant="outline">I already have an account</Button></div><div className="hero-social"><div className="avatar-stack">{seedData.members.slice(0, 3).map((member) => <Avatar key={member.email} name={member.name} color={member.color} small />)}</div><span><b>Loved by thoughtful teams</b><small>Small steps, better days.</small></span></div></div><div className="hero-art"><div className="art-glow" /><div className="hero-card"><div className="hero-card-top"><div><span className="hero-card-label">MONDAY, OCTOBER 21</span><h3>Your day, at a glance</h3></div><button className="icon-button"><MoreHorizontal size={18} /></button></div><div className="hero-progress"><span><b>4 of 6 tasks</b><small>making good progress</small></span><div className="progress-track"><span /></div></div><div className="hero-demo-task"><span className="demo-check checked"><Check size={12} /></span><span><b>Review project brief</b><small>Website redesign</small></span><PriorityBadge priority="Low" /></div><div className="hero-demo-task"><span className="demo-check" /><span><b>Share new concepts</b><small>Product</small></span><PriorityBadge priority="High" /></div><div className="hero-demo-task"><span className="demo-check" /><span><b>Team weekly check-in</b><small>Team</small></span><PriorityBadge priority="Medium" /></div><div className="hero-team"><div className="avatar-stack">{seedData.members.slice(0, 3).map((member) => <Avatar key={member.email} name={member.name} color={member.color} small />)}</div><span>Working together, better</span><Sparkles size={14} /></div></div><div className="floating-note"><span className="floating-check"><Check size={15} /></span><span><b>Look at you go!</b><small>One more thing done.</small></span></div><span className="hero-sparkle sparkle-a">✦</span><span className="hero-sparkle sparkle-b">✳</span></div></section>
    <section className="landing-trust"><span>LESS CHAOS, MORE <b>CLARITY</b></span><div><span><CheckCircle2 size={16} /> Plan your day</span><span><Users size={16} /> Bring your team</span><span><Target size={16} /> Celebrate progress</span></div></section>
    <section className="features-section" id="features"><div className="features-heading"><span className="eyebrow">A BETTER KIND OF PRODUCTIVITY</span><h2>Make space for your<br /><span>best work.</span></h2><p>Everything you need to bring a little more intention to your day.</p></div><div className="feature-grid"><Feature icon={ListChecks} color="lavender" title="A clear next step" text="Keep tasks simple, priorities obvious, and your headspace a little lighter." /><Feature icon={Users} color="peach" title="Better together" text="Share the work, see who’s doing what, and celebrate every win as a team." /><Feature icon={CalendarDays} color="mint" title="Your time, thoughtfully" text="See what’s around the corner and make room for the things that matter." /></div></section>
    <section className="cta-section" id="about"><div className="cta-orb" /><span className="hero-tag"><Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE</span><h2>A little less overwhelm.<br /><span>A lot more done.</span></h2><p>Make today a little more intentional. Your future self will thank you.</p><Button to="/signup">Start your free workspace <ArrowRight size={16} /></Button></section>
    <footer className="landing-footer"><Link className="brand" to="/"><span className="brand-mark"><CheckCheck size={17} /></span>taskflow<span className="brand-period">.</span></Link><span>Made for the work that matters. © 2025 TaskFlow</span><div><Link to="/login">Log in</Link><Link to="/signup">Get started</Link></div></footer>
  </div>;
}

function Feature({ icon: Icon, color, title, text }) {
  return <article className="feature-card"><span className={`feature-icon ${color}`}><Icon size={21} /></span><h3>{title}</h3><p>{text}</p></article>;
}

function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { data, updateData } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: isSignup ? "" : data.user.name, email: isSignup ? "" : data.user.email, password: "" });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(submitTimer.current), []);
  const submit = (event) => {
    event.preventDefault();
    if (!isSignup && isSubmitting) return;
    const next = {};
    if (isSignup && !form.name.trim()) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 6) next.password = "Use at least 6 characters.";
    if (Object.keys(next).length) { setErrors(next); return; }
    if (isSignup) {
      const user = { name: form.name.trim(), email: form.email, role: "Team member", initials: form.name.trim().split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase() };
      updateData((current) => ({ ...current, user, members: current.members.some((member) => member.email === user.email) ? current.members : [...current.members, { name: user.name, email: user.email, role: "Admin", color: "lavender" }] }));
      notify("Your TaskFlow workspace is ready!");
      navigate("/dashboard");
    } else {
      setIsSubmitting(true);
      submitTimer.current = window.setTimeout(() => {
        notify("Welcome back to TaskFlow!");
        navigate("/dashboard");
      }, 650);
    }
  };
  return <div className="auth-page"><div className="auth-left"><Link className="brand" to="/"><span className="brand-mark"><CheckCheck size={19} /></span>taskflow<span className="brand-period">.</span></Link><div className="auth-art"><div className="auth-decoration decoration-one" /><div className="auth-decoration decoration-two" /><div className="auth-check"><Check size={39} /></div><span className="auth-star">✳</span><span className="auth-star star-two">✦</span><p>One thing at a time.<br /><b>You’ve got this.</b></p></div><div className="auth-footnote"><Sparkles size={14} /> Make room for the work that matters.</div></div><div className="auth-main"><Link className="auth-back" to="/"><ArrowLeft size={15} /> Back to home</Link><div className="auth-card"><span className="eyebrow">{isSignup ? "YOUR NEXT CHAPTER" : "GOOD TO SEE YOU"}</span><h1>{isSignup ? "Let’s get started." : "Welcome back."}</h1><p>{isSignup ? "A calmer, clearer workday is just around the corner." : "Your tasks and team are right where you left them."}</p><form onSubmit={submit} noValidate>{isSignup && <label className={`form-field ${errors.name ? "field-error" : ""}`}><span>Your name</span><input autoComplete="name" placeholder="Alex Morgan" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />{errors.name && <small className="error-text">{errors.name}</small>}</label>}<label className={`form-field ${errors.email ? "field-error" : ""}`}><span>Email address</span><input type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />{errors.email && <small className="error-text">{errors.email}</small>}</label><label className={`form-field ${errors.password ? "field-error" : ""}`}><span>Password</span><input type="password" autoComplete={isSignup ? "new-password" : "current-password"} placeholder="At least 6 characters" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />{errors.password && <small className="error-text">{errors.password}</small>}</label>{!isSignup && <button type="button" className="forgot-link" onClick={() => notify("Password reset instructions are coming your way soon.")}>Forgot password?</button>}<Button type="submit" className="auth-submit" disabled={isSubmitting}>{isSubmitting ? <><span className="loading-spinner" aria-hidden="true" />Logging in…</> : <>{isSignup ? "Create your free account" : "Log in to TaskFlow"} <ArrowRight size={16} /></>}</Button></form><div className="auth-switch">{isSignup ? "Already have an account?" : "New to TaskFlow?"} <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></div><small className="auth-terms">By continuing, you agree to our <button onClick={() => notify("Terms of service coming soon.")}>Terms</button> and <button onClick={() => notify("Privacy policy coming soon.")}>Privacy Policy</button>.</small></div></div></div>;
}

function EmptyState({ icon: Icon, title, text, action }) {
  return <div className="empty-state"><span><Icon size={20} /></span><b>{title}</b><p>{text}</p>{action}</div>;
}

function NotFound({ title, backTo }) {
  return <div className="not-found"><span><Search size={22} /></span><h2>{title}</h2><p>It may have moved, or it may never have been here.</p><Button to={backTo} variant="outline"><ArrowLeft size={15} /> Go back</Button></div>;
}

function Modal({ open, onClose, title, description, children }) {
  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close icon-button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button><span className="modal-icon"><Users size={19} /></span><h2 id="modal-title">{title}</h2><p>{description}</p>{children}</div></div>;
}

const toastEvent = "taskflow-toast";
function notify(message) {
  window.dispatchEvent(new CustomEvent(toastEvent, { detail: message }));
}

function ToastHost() {
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let timer;
    const handle = (event) => { setMessage(event.detail); setVisible(true); clearTimeout(timer); timer = setTimeout(() => setVisible(false), 3000); };
    window.addEventListener(toastEvent, handle);
    return () => { window.removeEventListener(toastEvent, handle); clearTimeout(timer); };
  }, []);
  return <div className={`toast ${visible ? "toast-visible" : ""}`} role="status"><CheckCircle2 size={18} /><span>{message}</span><button aria-label="Dismiss notification" onClick={() => setVisible(false)}><X size={15} /></button></div>;
}

export default App;
