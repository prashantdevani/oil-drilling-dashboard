import React, { useState, createContext, useContext } from "react";
import WellList from "./components/WellList/WellList";
import DrillingDataChart from "./components/DrillingDataChart/DrillingDataChart";
import Chatbot from "./components/Chatbot/Chatbot";
import FileUpload from "./components/FileUpload/FileUpload";
import { Well, UploadResponse } from "./types";
import {
  IconFilter,
  IconZoomIn,
  IconZoomOut,
  IconSun,
  IconMoon,
  IconMenu2,
  IconChevronLeft,
  IconRobot,
} from "@tabler/icons-react";

export const ThemeContext = createContext<{
  isDark: boolean;
  toggle: () => void;
}>({ isDark: false, toggle: () => {} });

export const useTheme = () => useContext(ThemeContext);

type Tab = { id: string; label: string; closeable: boolean };

const DEFAULT_TABS: Tab[] = [
  { id: "drilling", label: "Drilling Monitoring", closeable: false },
  { id: "offset", label: "Offset Wells Map", closeable: true },
  { id: "bit", label: "Bit Summary", closeable: true },
];

function App() {
  const [isDark, setIsDark] = useState(true);
  const [selectedWell, setSelectedWell] = useState<Well | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tabs, setTabs] = useState<Tab[]>(DEFAULT_TABS);
  const [activeTab, setActiveTab] = useState("drilling");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleWellSelect = (well: Well) => {
    setSelectedWell(well);
    setMobileMenuOpen(false);
  };

  const handleUploadSuccess = (data: UploadResponse) => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const closeTab = (tabId: string) => {
    setTabs((prev) => prev.filter((t) => t.id !== tabId));
    if (activeTab === tabId) setActiveTab("drilling");
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggle: toggleTheme }}>
      <div className={isDark ? "dark" : ""}>
        <div className="flex flex-col h-screen bg-white dark:bg-[#0d1117] text-gray-900 dark:text-gray-100 overflow-hidden">
          {/* ── Header ── */}
          <header className="flex items-center h-14 px-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0d1117] flex-shrink-0 z-20">
            {/* Logo + Title */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                DB
              </div>
              <span className="font-semibold text-sm md:text-base text-gray-900 dark:text-white truncate">
                Drill AI Intelligence Platform
              </span>
            </div>

            {/* Right Controls */}
            <div className="ml-auto flex items-center gap-1.5 flex-shrink-0">
              <button className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded text-sm font-medium transition-colors">
                <IconFilter size={14} />
                Filter
              </button>
<div className="hidden sm:flex items-center gap-1 text-gray-500 dark:text-gray-400">
                <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors">
                  <IconZoomOut size={16} />
                </button>
                <span className="text-xs font-medium px-1">1x</span>
                <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors">
                  <IconZoomIn size={16} />
                </button>
              </div>
              <button
                onClick={toggleTheme}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-500 dark:text-gray-400 transition-colors"
              >
                {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
              </button>
              <button
                className="md:hidden p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-500 dark:text-gray-400 transition-colors"
                onClick={() => setMobileMenuOpen((v) => !v)}
              >
                <IconMenu2 size={18} />
              </button>
            </div>
          </header>

          {/* ── Body ── */}
          <div className="flex flex-1 overflow-hidden">
            {/* Left Sidebar */}
            <aside
              className={`
                flex-shrink-0 border-r border-gray-200 dark:border-gray-700
                bg-white dark:bg-[#0d1117] flex flex-col transition-all duration-200
                ${sidebarCollapsed ? "w-0 overflow-hidden" : "w-36"}
                ${mobileMenuOpen ? "absolute z-30 top-14 bottom-0 w-48 shadow-xl" : "hidden md:flex"}
              `}
            >
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <span className="font-semibold text-sm text-gray-800 dark:text-gray-200">
                  Well List
                </span>
                <button
                  onClick={() => setSidebarCollapsed(true)}
                  className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-400 transition-colors"
                >
                  <IconChevronLeft size={16} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <WellList
                  selectedWellId={selectedWell?.id}
                  onWellSelect={handleWellSelect}
                />
              </div>
            </aside>

            {/* Collapsed sidebar toggle */}
            {sidebarCollapsed && (
              <button
                onClick={() => setSidebarCollapsed(false)}
                className="hidden md:flex flex-shrink-0 w-5 items-center justify-center border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0d1117] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <span className="text-xs">›</span>
              </button>
            )}

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden min-w-0">
              {/* Tabs */}
              <div className="flex items-end border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0d1117] flex-shrink-0 px-2">
                {tabs.map((tab) => (
                  <div
                    key={tab.id}
                    className={`flex items-center gap-1.5 px-3 py-2.5 cursor-pointer text-sm transition-colors border-b-2 -mb-px
                      ${
                        activeTab === tab.id
                          ? "border-orange-500 text-orange-500 font-medium"
                          : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      }`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <span>{tab.label}</span>
                    {tab.closeable && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          closeTab(tab.id);
                        }}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 ml-0.5"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Upload panel — always visible in drilling tab */}
              {activeTab === "drilling" && (
                <div className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#161b22] px-4 py-3 flex-shrink-0">
                  <FileUpload onUploadSuccess={handleUploadSuccess} />
                </div>
              )}

              {/* Chart Area */}
              <div className="flex-1 overflow-auto p-3 bg-gray-50 dark:bg-[#0d1117]">
                {activeTab === "drilling" && (
                  <DrillingDataChart refreshTrigger={refreshTrigger} />
                )}
                {activeTab === "offset" && (
                  <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                    Offset Wells Map — coming soon
                  </div>
                )}
                {activeTab === "bit" && (
                  <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                    Bit Summary — coming soon
                  </div>
                )}
              </div>
            </main>

            {/* Right Sidebar — Drill AI */}
            <aside className="hidden lg:flex flex-shrink-0 w-72 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-[#0d1117] flex-col">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <IconRobot size={18} className="text-orange-500" />
                  <span className="font-semibold text-sm text-gray-800 dark:text-gray-200">
                    Drill AI
                  </span>
                </div>
                <button className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                  Clear History
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <Chatbot />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}

export default App;
