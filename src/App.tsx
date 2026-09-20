import React, { useState, useEffect } from "react";
import { Navbar, ActiveTab, Theme } from "./components/Navbar";
import { SettingsModal, AudioSettings } from "./components/SettingsModal";
import { Typer } from "./routes/Typer";
import { Translator } from "./routes/Translator";
import { Game } from "./routes/Game";
import { Reference } from "./routes/Reference";
import { Toaster } from "sonner";

export const App: React.FC = () => {
  // Sync tab with URL pathname
  const getTabFromPath = (): ActiveTab => {
    const path = window.location.pathname.toLowerCase().replace(/^\//, "");
    if (path === "translator") return "translator";
    if (path === "game" || path === "hero") return "game";
    if (path === "reference" || path === "chart" || path === "tree") return "reference";
    return "typer";
  };

  const [activeTab, setActiveTabState] = useState<ActiveTab>(getTabFromPath);
  const [audioOn, setAudioOn] = useState(true);
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem("morse_theme") as Theme) || "dark";
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [audioSettings, setAudioSettings] = useState<AudioSettings>({
    freq: 600,
    volume: 0.3,
    waveform: "sine",
  });

  const setActiveTab = (tab: ActiveTab) => {
    setActiveTabState(tab);
    const path = tab === "typer" ? "/" : `/${tab}`;
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
  };

  // Popstate listener for back/forward browser buttons
  useEffect(() => {
    const handlePopState = () => {
      setActiveTabState(getTabFromPath());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Theme application
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "theme-amber", "theme-matrix");

    if (theme === "dark") {
      root.classList.add("dark");
    } else if (theme === "amber") {
      root.classList.add("dark", "theme-amber");
    } else if (theme === "matrix") {
      root.classList.add("dark", "theme-matrix");
    }
    localStorage.setItem("morse_theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-200">
      <Toaster position="bottom-right" theme={theme === "light" ? "light" : "dark"} />
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        audioOn={audioOn}
        setAudioOn={setAudioOn}
        theme={theme}
        setTheme={setTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Content View */}
      <main className="flex-1">
        {activeTab === "typer" && (
          <Typer
            audioOn={audioOn}
            setAudioOn={setAudioOn}
            audioSettings={audioSettings}
          />
        )}
        {activeTab === "translator" && (
          <Translator audioSettings={audioSettings} />
        )}
        {activeTab === "game" && <Game audioSettings={audioSettings} />}
        {activeTab === "reference" && (
          <Reference audioSettings={audioSettings} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/60 py-6 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-4xl px-4 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
          <div className="flex items-center gap-2">
            <span>·−·· MORSE HERO</span>
            <span>·</span>
            <span>Cloudflare Edge Ready</span>
          </div>
          <div className="text-[11px] opacity-75">
            Crafted for amateur radio operators, learners & telegraph enthusiasts.
          </div>
        </div>
      </footer>

      {/* Audio Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={audioSettings}
        setSettings={setAudioSettings}
      />
    </div>
  );
};

export default App;
