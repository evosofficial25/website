"use client";

import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiUser,
  FiFolder,
  FiUsers,
  FiMessageSquare,
  FiMail,
  FiTerminal,
  FiSettings,
  FiGlobe,
  FiGrid,
  FiSearch,
  FiX,
  FiArrowUpRight,
  FiStar,
  FiCheck,
  FiExternalLink,
  FiRefreshCw,
} from "react-icons/fi";
import { FaGithub, FaLinkedin, FaWifi } from "react-icons/fa";
import { AiOutlineSound } from "react-icons/ai";

const apps = [
  { id: "about", name: "About", icon: FiUser },
  { id: "projects", name: "Projects", icon: FiFolder },
  { id: "team", name: "Team", icon: FiUsers },
  { id: "testimonials", name: "Clients", icon: FiMessageSquare },
  { id: "contact", name: "Hire Us", icon: FiMail },
  { id: "browser", name: "Browser", icon: FiGlobe },
  { id: "terminal", name: "Terminal", icon: FiTerminal },
  { id: "settings", name: "Settings", icon: FiSettings },
];

const wallpapers = {
  glacier: {
    name: "Glacier Mist",
    bg: "from-[#e6f4f8] via-[#f4f9fb] to-[#e9eff5]",
    orb1: "bg-cyan-300/35",
    orb2: "bg-sky-300/30",
    orb3: "bg-indigo-200/25",
  },
  morning: {
    name: "Morning Dew",
    bg: "from-[#eef7f2] via-[#f7faf9] to-[#e6f2f5]",
    orb1: "bg-emerald-300/30",
    orb2: "bg-teal-200/35",
    orb3: "bg-sky-200/30",
  },
  aurora: {
    name: "Soft Pearl",
    bg: "from-[#f3f0f8] via-[#f8fafc] to-[#e6f3f8]",
    orb1: "bg-violet-300/25",
    orb2: "bg-cyan-300/30",
    orb3: "bg-rose-200/20",
  },
};

// Crisp macOS-inspired window transition curve
const macWindowTransition = {
  duration: 0.34,
  ease: [0.22, 1, 0.36, 1],
};

function Clock({ variant = "dock" }) {
  const [now, setNow] = useState(null);
  const [batteryInfo, setBatteryInfo] = useState(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if ("getBattery" in navigator || "battery" in navigator) {
      const batteryPromise = navigator.getBattery
        ? navigator.getBattery()
        : navigator.battery;

      batteryPromise.then(function (battery) {
        setBatteryInfo({ level: battery.level, charging: battery.charging });

        const updateBattery = () => {
          setBatteryInfo({ level: battery.level, charging: battery.charging });
        };

        battery.addEventListener("chargingchange", updateBattery);
        battery.addEventListener("chargingtimechange", updateBattery);
        battery.addEventListener("dischargingtimechange", updateBattery);
        battery.addEventListener("levelchange", updateBattery);
      });
    }
  }, []);

  if (!now) return null;

  const batteryPercent =
    batteryInfo && typeof batteryInfo.level === "number"
      ? Math.round(batteryInfo.level * 100)
      : 100;

  // Compact mobile status bar clock + battery.
  if (variant === "status") {
    return (
      <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-800 tabular-nums">
        <span>
          {now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
        </span>
        <div className="flex items-center gap-1.5">
          <FaWifi size={12} className="text-slate-700" />
          <AiOutlineSound size={14} className="text-slate-700" />
          <div className="flex items-center">
            <div className="relative h-3 w-5 overflow-hidden rounded-[3px] border border-slate-700/70 bg-white/60">
              <div className="absolute left-0 top-0 h-full bg-emerald-500/50" style={{ width: `${batteryPercent}%` }} />
            </div>
            <div className="h-1.5 w-[2px] rounded-r-sm bg-slate-700/70" />
          </div>
          <span className="text-[10px]">{batteryPercent}%</span>
        </div>
      </div>
    );
  }

  // Compact bottom-right system tray clock
  if (variant === "dock") {
    return (
      <div className="flex items-center gap-2 text-right select-none tabular-nums">
          <FaWifi size={15} className="text-slate-700" />
          <AiOutlineSound size={18} className="text-slate-700" />
          <div className="flex items-center">
            <div className="relative flex h-3 w-5 items-center justify-center overflow-hidden rounded-[3px] border border-slate-700/70 bg-white/60">
              <div
                className="absolute left-0 top-0 h-full bg-emerald-500/45 transition-all duration-300"
                style={{ width: `${batteryPercent}%` }}
              />
              <span className="relative z-10 text-[7px] font-bold leading-none text-slate-900">
                {batteryPercent}%
              </span>
            </div>
            <div className="h-1.5 w-[2px] rounded-r-xs bg-slate-700/70" />
          
        </div>
        <div>
          <div className="text-xs font-semibold tracking-tight text-slate-800">
            {now.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })}
          </div>
          <div className="text-[10px] font-medium text-slate-500">
            {now.toLocaleDateString("en-IN", {
              weekday: "short",
              day: "numeric",
              month: "short",
            })}
          </div>
        </div>
      </div>
    );
  }

  // Premium editorial home screen clock
  return (
    <div className="text-center select-none">
      <div
        style={{
          fontFamily:
            "'Didot', 'Bodoni MT', 'Playfair Display', Georgia, serif",
        }}
        className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-500 bg-clip-text text-7xl font-light tracking-[-0.04em] text-transparent md:text-[7.25rem] md:leading-none tabular-nums"
      >
        {now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
      </div>
      <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-slate-500 md:text-xs">
        {now.toLocaleDateString("en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
        })}
      </div>
    </div>
  );
}

function BrowserApp() {
  const [url, setUrl] = useState("https://www.google.com/webhp?igu=1");
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200/80 bg-slate-50/90 px-3 py-2">
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          title="Reload"
          className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900"
        >
          <FiRefreshCw size={13} />
        </button>
        <div className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 truncate">
          https://www.google.com
        </div>
        <a
          href="https://www.google.com"
          target="_blank"
          rel="noreferrer"
          title="Open in new tab"
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-200/70"
        >
          <span>New Tab</span>
          <FiExternalLink size={12} />
        </a>
      </div>

      <iframe
        key={reloadKey}
        src={url}
        title="Google Browser"
        className="h-full w-full flex-1 border-0"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
      />
    </div>
  );
}

function InteractiveTerminal() {
  const [history, setHistory] = useState([
    { type: "system", text: "EVOS Studio OS v2.4.0 — Interactive Shell" },
    { type: "system", text: 'Type "help" to explore EVOS services & work.' },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const handleCommand = (e) => {
    e.preventDefault();
    const cmd = input.trim().toLowerCase();
    if (!cmd) return;

    const next = [...history, { type: "cmd", text: cmd }];

    switch (cmd) {
      case "help":
        next.push({
          type: "out",
          text: "Available commands: about, services, projects, contact, clear",
        });
        break;
      case "about":
        next.push({
          type: "out",
          text: "EVOS — Freelancing studio building high-craft web apps, mobile experiences, and custom storefronts.",
        });
        break;
      case "services":
        next.push({
          type: "out",
          text: "Next.js & React Web Apps • React Native & Flutter Apps • Custom APIs & E-Commerce",
        });
        break;
      case "projects":
        next.push({
          type: "out",
          text: "Client & Studio Builds: Syncwave • GoPair • KaamSetu • MangroveLens",
        });
        break;
      case "contact":
        next.push({
          type: "out",
          text: "Start a project: hello@evos.studio | GitHub: @sayanbiswascoder",
        });
        break;
      case "clear":
        setHistory([]);
        setInput("");
        return;
      default:
        next.push({
          type: "err",
          text: `evos-sh: command not found: ${cmd}. Try "help".`,
        });
    }

    setHistory(next);
    setInput("");
  };

  return (
    <div className="flex min-h-full flex-col bg-[#0d131a] p-6 font-mono text-xs leading-relaxed text-slate-200 sm:text-sm">
      <div className="flex-1 space-y-2">
        {history.map((line, i) => (
          <div key={i}>
            {line.type === "cmd" ? (
              <div className="flex items-center gap-2 text-slate-100">
                <span className="text-slate-400">➜</span>
                <span className="text-slate-500">evos</span>
                <span>{line.text}</span>
              </div>
            ) : line.type === "err" ? (
              <div className="text-rose-400">{line.text}</div>
            ) : (
              <div className="text-slate-300">{line.text}</div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleCommand} className="mt-4 flex items-center gap-2">
        <span className="text-slate-400">➜</span>
        <span className="text-slate-500">evos</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter command..."
          autoFocus
          className="w-full bg-transparent text-slate-100 outline-none placeholder:text-slate-600"
        />
      </form>
    </div>
  );
}

function AppContent({ app, theme, setTheme, onOpenApp }) {
  switch (app.id) {
    case "about":
      return (
        <div className="p-8 md:p-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-700">
            <span className="h-1.5 w-1.5 rounded-full bg-slate-800" />
            EVOS Freelance Studio • Accepting Projects
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 md:text-5xl">
            We build digital products with EVOS.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            EVOS is our freelancing studio crafting fast web applications,
            cross-platform mobile apps, commerce integrations, and interactive
            interfaces for ambitious founders and businesses.
          </p>

          <div className="mt-8">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Capabilities & Stack
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                "Next.js",
                "React",
                "TypeScript",
                "React Native",
                "Flutter",
                "Full-Stack APIs",
                "UI/UX & Motion",
              ].map((skill) => (
                <span
                  key={skill}
                  className="rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button
              onClick={() => onOpenApp("projects")}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              Explore Projects
              <FiArrowUpRight size={15} />
            </button>
            <button
              onClick={() => onOpenApp("contact")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Start a Project
            </button>
          </div>
        </div>
      );

    case "projects": {
      const projectList = [
        {
          name: "Syncwave",
          tag: "Real-Time Web App",
          desc: "Synchronized room experiences and live collaborative workflows.",
        },
        {
          name: "GoPair",
          tag: "Mobility & Coordination",
          desc: "Cross-platform ride-sharing and real-time trip coordination.",
        },
        {
          name: "KaamSetu",
          tag: "Full-Stack Platform",
          desc: "End-to-end service matching web application with structured workflows.",
        },
        {
          name: "MangroveLens",
          tag: "Applied Vision & Data",
          desc: "Smart monitoring and visual analysis for environmental insights.",
        },
      ];

      return (
        <div className="p-8 md:p-12">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
              EVOS Deliverables & Case Studies
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Selected freelance and studio builds shipped end-to-end.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
            {projectList.map((project) => (
              <div
                key={project.name}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                      {project.tag}
                    </span>
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition group-hover:bg-slate-900 group-hover:text-white">
                      <FiArrowUpRight size={14} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    {project.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {project.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "team":
      return (
        <div className="p-8 md:p-12">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            EVOS Team
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Engineers and collaborators behind every EVOS release.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              {
                name: "Sayan Biswas",
                role: "Founder & Full-Stack / Mobile Engineer",
                initials: "SB",
              },
              {
                name: "EVOS Engineering Pod",
                role: "Product, UI & Systems Collaborators",
                initials: "EV",
              },
            ].map((member) => (
              <div
                key={member.name}
                className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white/70 p-5 shadow-sm"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-base font-semibold text-white shadow-inner">
                  {member.initials}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {member.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "testimonials":
      return (
        <div className="p-8 md:p-12">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Client Feedback
          </h1>
          <div className="mt-6 max-w-3xl rounded-2xl border border-slate-200/70 bg-white/80 p-7 shadow-sm">
            <div className="flex gap-1 text-slate-800">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} size={15} className="fill-slate-800" />
              ))}
            </div>
            <p className="mt-4 text-lg leading-relaxed text-slate-800">
              “EVOS turned our product requirements into a clean, responsive
              application with fast turnaround and reliable technical
              execution from day one.”
            </p>
            <div className="mt-5 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-slate-200" />
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  Client Partner
                </p>
                <p className="text-[11px] text-slate-500">EVOS Freelance Client</p>
              </div>
            </div>
          </div>
        </div>
      );

    case "contact":
      return (
        <div className="p-8 md:p-12">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            Work With EVOS
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Share your scope, timeline, or product goals to kick off a build.
          </p>
          <div className="mt-6 max-w-2xl space-y-2.5">
            {[
              {
                name: "Email",
                handle: "hello@evos.studio",
                icon: FiMail,
                href: "mailto:hello@evos.studio",
              },
              {
                name: "GitHub",
                handle: "github.com/sayanbiswascoder",
                icon: FaGithub,
                href: "https://github.com/sayanbiswascoder",
              },
              {
                name: "LinkedIn",
                handle: "linkedin.com",
                icon: FaLinkedin,
                href: "https://linkedin.com/",
              },
            ].map((link) => (
              <a
                key={link.name}
                href={link.href}
                target={link.name === "Email" ? undefined : "_blank"}
                rel="noreferrer"
                className="group flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white/75 p-4 transition hover:border-slate-300 hover:bg-white hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800 transition group-hover:bg-slate-900 group-hover:text-white">
                  <link.icon size={18} />
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    {link.name}
                  </div>
                  <div className="text-xs text-slate-500">{link.handle}</div>
                </div>
                <FiArrowUpRight
                  className="ml-auto text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-800"
                  size={18}
                />
              </a>
            ))}
          </div>
        </div>
      );

    case "browser":
      return <BrowserApp />;

    case "terminal":
      return <InteractiveTerminal />;

    case "settings":
      return (
        <div className="p-8 md:p-12">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
            EVOS Workspace Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Customize the ambient backdrop of the EVOS desktop.
          </p>

          <div className="mt-6 max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ambient Wallpaper
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {Object.entries(wallpapers).map(([key, item]) => {
                const selected = theme === key;
                return (
                  <button
                    key={key}
                    onClick={() => setTheme(key)}
                    className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                      selected
                        ? "border-slate-800 bg-white shadow-sm ring-2 ring-slate-900/10"
                        : "border-slate-200/80 bg-white/60 hover:bg-white"
                    }`}
                  >
                    <div
                      className={`h-14 w-full rounded-xl bg-gradient-to-br ${item.bg} border border-black/5`}
                    />
                    <div className="mt-2.5 flex w-full items-center justify-between">
                      <span className="text-xs font-medium text-slate-800">
                        {item.name}
                      </span>
                      {selected && (
                        <FiCheck size={14} className="text-slate-900" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}

export default function Desktop() {
  const [openApps, setOpenApps] = useState([]);
  const [minimizedApps, setMinimizedApps] = useState([]);
  const [activeApp, setActiveApp] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState("glacier");
  const desktopRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  // Measure this desktop/main container itself (not the browser window).
  // This also works when the component is embedded in a resizable panel.
  useEffect(() => {
    const container = desktopRef.current;
    if (!container) return;

    const updateLayout = () => {
      const { width, height } = container.getBoundingClientRect();
      setIsMobile(width <= 768 || height > width);
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const currentTheme = wallpapers[theme];

  const openApp = (id) => {
    setOpenApps((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setMinimizedApps((prev) => prev.filter((item) => item !== id));
    setActiveApp(id);
    setStartOpen(false);
  };

  const closeApp = (id) => {
    setOpenApps((prev) => prev.filter((app) => app !== id));
    setMinimizedApps((prev) => prev.filter((app) => app !== id));
    if (activeApp === id) setActiveApp(null);
  };

  const minimizeApp = (id) => {
    setMinimizedApps((prev) => (prev.includes(id) ? prev : [...prev, id]));
    if (activeApp === id) setActiveApp(null);
  };

  // Toggle open/close directly from the app's taskbar icon
  const toggleDockApp = (id) => {
    if (openApps.includes(id)) {
      if (minimizedApps.includes(id)) {
        setMinimizedApps((prev) => prev.filter((item) => item !== id));
        setActiveApp(id);
      } else {
        closeApp(id);
      }
    } else {
      openApp(id);
    }
  };

  // 5 icons in first column, 3 icons in second column
  const firstColApps = apps.slice(0, 5);
  const secondColApps = apps.slice(5, 8);

  const renderDesktopShortcut = (app) => {
    const Icon = app.icon;
    return (
      <motion.button
        key={app.id}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={(e) => {
          e.stopPropagation();
          openApp(app.id);
        }}
        className="group flex w-16 flex-col items-center gap-1 rounded-xl p-1.5 text-center transition hover:bg-white/45"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/90 bg-white/75 text-slate-800 shadow-sm backdrop-blur-xl transition group-hover:bg-slate-900 group-hover:text-white">
          <Icon size={19} strokeWidth={1.75} />
        </div>
        <span className="text-[11px] font-medium leading-tight text-slate-800">
          {app.name}
        </span>
      </motion.button>
    );
  };

  return (
    <main
      ref={desktopRef}
      onClick={() => {
        if (startOpen) setStartOpen(false);
      }}
      className={`relative w-full overflow-hidden bg-gradient-to-br ${currentTheme.bg} text-slate-900 transition-colors duration-700 select-none`}
      style={{ height: "100%" }}
    >
      {/* Ambient Mesh Lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`absolute -left-32 -top-32 h-[540px] w-[540px] rounded-full ${currentTheme.orb1} blur-[130px] transition-colors duration-700`}
        />
        <div
          className={`absolute -right-32 top-1/4 h-[520px] w-[520px] rounded-full ${currentTheme.orb2} blur-[130px] transition-colors duration-700`}
        />
        <div
          className={`absolute -bottom-32 left-1/3 h-[500px] w-[500px] rounded-full ${currentTheme.orb3} blur-[130px] transition-colors duration-700`}
        />
        {/* Subtle tactile grain overlay */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Desktop shortcuts and mobile home-screen app grid transition between layouts. */}
      <AnimatePresence mode="wait">
        {!isMobile ? (
          <motion.div
            key="desktop-shortcuts"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.24 }}
            className="absolute left-4 top-8 z-10 flex items-start gap-1.5"
          >
            <div className="flex flex-col gap-1.5">{firstColApps.map(renderDesktopShortcut)}</div>
            <div className="flex flex-col gap-1.5">{secondColApps.map(renderDesktopShortcut)}</div>
          </motion.div>
        ) : (
          <motion.div
            key="mobile-app-grid"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-5 top-[39%] z-10 grid grid-cols-4 gap-x-2 gap-y-5"
          >
            {apps.map((app) => {
              const Icon = app.icon;
              return (
                <motion.button
                  key={app.id}
                  whileTap={{ scale: 0.92 }}
                  onClick={(e) => { e.stopPropagation(); openApp(app.id); }}
                  className="flex min-w-0 flex-col items-center gap-2 rounded-2xl p-1.5"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-[18px] border border-white/90 bg-white/75 text-slate-800 shadow-[0_8px_22px_-8px_rgba(15,23,42,0.18)] backdrop-blur-xl">
                    <Icon size={23} strokeWidth={1.7} />
                  </div>
                  <span className="max-w-full truncate text-[11px] font-medium text-slate-800">{app.name}</span>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Home clock morphs position for mobile */}
      <motion.div
        layout
        className={`pointer-events-none absolute inset-x-0 flex justify-center ${
          isMobile ? "top-[15%]" : "top-[33%]"
        } -translate-y-1/2`}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <Clock variant="home" />
        </motion.div>
      </motion.div>

      {/* Mobile status bar */}
      <AnimatePresence>
        {isMobile && (
          <motion.div
            key="mobile-status"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-x-0 top-0 z-[120] flex h-10 items-center justify-between px-5"
          >
            <span className="text-[10px] font-semibold tracking-wide text-slate-700">EVOS</span>
            <Clock variant="status" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Application Windows */}
      <AnimatePresence>
        {openApps.map((id) => {
          if (minimizedApps.includes(id)) return null;
          const app = apps.find((item) => item.id === id);
          if (!app) return null;

          const Icon = app.icon;
          const isActive = activeApp === id;

          return (
            <motion.div
              key={id}
              initial={{
                opacity: 0,
                scale: 0.25,
                y: 260,
                filter: "blur(8px)",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                scale: 0.22,
                y: 260,
                filter: "blur(8px)",
                transition: {
                  duration: 0.28,
                  ease: [0.4, 0, 1, 1],
                },
              }}
              transition={macWindowTransition}
              onMouseDown={() => setActiveApp(id)}
              onClick={(e) => e.stopPropagation()}
              style={{
                zIndex: isActive ? 40 : 25,
                transformOrigin: "bottom center",
              }}
              className={`fixed left-0 flex w-full flex-col overflow-hidden border border-white/85 bg-white/85 shadow-[0_28px_70px_-15px_rgba(15,23,42,0.2)] backdrop-blur-2xl ${
                isMobile
                  ? "top-10 h-[calc(100%-5.5rem)] rounded-[26px]"
                  : "top-0 h-[90%] rounded-2xl"
              }`}
            >
              {/* Window Title Bar */}
              <div className="flex h-11 shrink-0 items-center border-b border-slate-200/60 bg-white/65 px-4">
                {/* macOS Traffic Lights */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeApp(id);
                    }}
                    className="h-3 w-3 rounded-full bg-[#ff5f57] ring-1 ring-black/10 transition hover:brightness-90"
                    aria-label="Close"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      minimizeApp(id);
                    }}
                    className="h-3 w-3 rounded-full bg-[#febc2e] ring-1 ring-black/10 transition hover:brightness-90"
                    aria-label="Minimize"
                  />
                  <span
                    className="h-3 w-3 rounded-full bg-[#28c840]/70 ring-1 ring-black/10"
                    title="Full-Screen Active"
                  />
                </div>

                {/* Window Title */}
                <div className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center gap-2 text-xs font-semibold text-slate-700">
                  <Icon size={14} className="text-slate-600" />
                  {app.name}
                </div>
              </div>

              {/* Window Content */}
              <div className="min-h-0 flex-1 overflow-y-auto select-text">
                <AppContent
                  app={app}
                  theme={theme}
                  setTheme={setTheme}
                  onOpenApp={openApp}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Spotlight / App Launcher */}
      <AnimatePresence>
        {startOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={macWindowTransition}
            onClick={(e) => e.stopPropagation()}
            style={{ transformOrigin: "bottom center" }}
            className={`fixed left-1/2 z-50 w-[min(450px,92vw)] -translate-x-1/2 rounded-3xl border border-white/85 bg-white/80 p-5 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.2)] backdrop-blur-3xl ${
              isMobile ? "bottom-24" : "bottom-20"
            }`}
          >
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2.5 shadow-inner">
              <FiSearch size={16} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search EVOS apps..."
                autoFocus
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <FiX size={14} />
                </button>
              )}
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2">
              {apps
                .filter((app) =>
                  app.name.toLowerCase().includes(search.toLowerCase())
                )
                .map((app) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={app.id}
                      onClick={() => openApp(app.id)}
                      className="group flex flex-col items-center gap-2 rounded-2xl p-3 transition hover:bg-slate-900/5"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200/80 bg-white text-slate-800 shadow-sm transition group-hover:bg-slate-900 group-hover:text-white">
                        <Icon size={20} strokeWidth={1.75} />
                      </div>
                      <span className="text-xs font-medium text-slate-700">
                        {app.name}
                      </span>
                    </button>
                  );
                })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!isMobile ? (
          <motion.div
            key="desktop-dock"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.28 }}
          >
      {/* Bottom Floating Monochromatic Dock (Compact Height) */}
      <div className="pointer-events-none fixed bottom-3 left-0 right-0 z-[100] flex justify-center px-4">
        <div
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto flex items-center gap-1 rounded-[18px] border border-white/85 bg-white/65 px-2 py-1.5 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.16)] backdrop-blur-2xl"
        >
          {/* App Launcher Button */}
          <motion.button
            whileHover={{ scale: 1.12, y: -4 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setStartOpen((prev) => !prev)}
            title="Applications"
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
              startOpen
                ? "border-slate-900 bg-slate-900 text-white shadow-md"
                : "border-white/90 bg-white/80 text-slate-800 shadow-sm hover:bg-white"
            }`}
          >
            <FiGrid size={16} strokeWidth={1.75} />
          </motion.button>

          <div className="mx-1 h-5 w-px bg-slate-300/70" />

          {/* Monochromatic Dock Icons */}
          <div className="flex items-center gap-1">
            {apps.map((app) => {
              const Icon = app.icon;
              const isOpen = openApps.includes(app.id);
              const isActive =
                activeApp === app.id && !minimizedApps.includes(app.id);

              return (
                <motion.button
                  key={app.id}
                  whileHover={{ scale: 1.15, y: -5 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  onClick={() => toggleDockApp(app.id)}
                  title={app.name}
                  className="group relative flex flex-col items-center"
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                      isActive
                        ? "border-slate-900 bg-slate-900 text-white shadow-md"
                        : "border-white/90 bg-white/80 text-slate-800 shadow-sm hover:bg-white"
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.75} />
                  </div>

                  {/* Running Indicator Dot */}
                  <span
                    className={`absolute -bottom-1 h-1 w-1 rounded-full transition-all ${
                      isOpen
                        ? isActive
                          ? "w-2 bg-slate-900"
                          : "bg-slate-500"
                        : "opacity-0"
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

          </motion.div>
        ) : (
          <motion.nav
            key="mobile-navigation"
            initial={{ opacity: 0, y: 90 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 90 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed inset-x-4 bottom-3 z-[100] flex items-center justify-between rounded-[25px] border border-white/85 bg-white/70 px-3 py-2.5 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.22)] backdrop-blur-2xl"
          >
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => { setStartOpen((prev) => !prev); setSearch(""); }}
              title="App launcher"
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${
                startOpen ? "border-slate-900 bg-slate-900 text-white" : "border-white bg-white/80 text-slate-800"
              }`}
            >
              <FiGrid size={19} />
            </motion.button>
            <div className="mx-1 h-7 w-px bg-slate-300/70" />
            <div className="flex flex-1 items-center justify-around gap-1">
              {apps.slice(0, 4).map((app) => {
                const Icon = app.icon;
                const isOpen = openApps.includes(app.id);
                const isActive = activeApp === app.id && !minimizedApps.includes(app.id);
                return (
                  <motion.button
                    key={app.id}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleDockApp(app.id)}
                    title={app.name}
                    className="relative flex h-11 w-11 items-center justify-center rounded-2xl"
                  >
                    <div className={`flex h-10 w-10 items-center justify-center rounded-[15px] border ${
                      isActive ? "border-slate-900 bg-slate-900 text-white" : "border-white/90 bg-white/80 text-slate-800"
                    }`}>
                      <Icon size={18} />
                    </div>
                    <span className={`absolute bottom-0 h-1 w-1 rounded-full ${
                      isOpen ? (isActive ? "w-2 bg-slate-900" : "bg-slate-500") : "opacity-0"
                    }`} />
                  </motion.button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Desktop-only bottom-right time/date tray */}
      {!isMobile && (
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 12 }}
          className="fixed bottom-3 right-5 z-[100] rounded-xl border border-white/80 bg-white/60 px-3 py-1.5 shadow-sm backdrop-blur-2xl"
        >
          <Clock variant="dock" />
        </motion.div>
      )}
    </main>
  );
}