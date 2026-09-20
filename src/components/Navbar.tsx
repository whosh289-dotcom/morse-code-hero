import React from "react";
import { Volume2, VolumeX, Settings, Sparkles, Radio, Languages, BookOpen, Gamepad2, Sun, Moon, Terminal, Flame } from "lucide-react";

export type ActiveTab = "typer" | "translator" | "game" | "reference";
export type Theme = "dark" | "amber" | "matrix" | "light";

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  audioOn: boolean;
  setAudioOn: (on: boolean | ((prev: boolean) => boolean)) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  audioOn,
  setAudioOn,
  theme,
  setTheme,
  onOpenSettings,
}) => {
  const cycleTheme = () => {
    const themes: Theme[] = ["dark", "amber", "matrix", "light"];
    const nextIdx = (themes.indexOf(theme) + 1) % themes.length;
    setTheme(themes[nextIdx]);
  };

  const getThemeIcon = () => {
    switch (theme) {
      case "amber":
        return <Flame className="h-4 w-4 text-amber-500" />;
      case "matrix":
        return <Terminal className="h-4 w-4 text-green-500" />;
      case "light":
        return <Sun className="h-4 w-4 text-amber-600" />;
      default:
        return <Moon className="h-4 w-4 text-blue-400" />;
    }
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: "typer", label: "Typer", icon: <Radio className="h-4 w-4" /> },
    { id: "translator", label: "Translator", icon: <Languages className="h-4 w-4" /> },
    { id: "game", label: "Hero Game", icon: <Gamepad2 className="h-4 w-4" /> },
    { id: "reference", label: "Reference & Tree", icon: <BookOpen className="h-4 w-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          onClick={() => setActiveTab("typer")}
          className="flex items-center gap-2.5 text-left transition hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary border border-primary/30 shadow-sm">
            <Radio className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-sm font-bold tracking-wider text-foreground">
                MORSE CODE HERO
              </span>
              <span className="inline-flex items-center rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                CF READY
              </span>
            </div>
            <p className="font-mono text-[10px] text-muted-foreground">
              ·−·· ·−· · ·−· ·−
            </p>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 rounded-lg border border-border bg-background/60 p-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm font-semibold"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={() => setAudioOn((v) => !v)}
            aria-label={audioOn ? "Mute audio" : "Unmute audio"}
            title={audioOn ? "Audio is ON" : "Audio is MUTED"}
            className={`flex h-8 w-8 items-center justify-center rounded-md border text-xs transition ${
              audioOn
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground hover:bg-accent"
            }`}
          >
            {audioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* Theme Selector */}
          <button
            onClick={cycleTheme}
            aria-label="Toggle theme"
            title={`Current Theme: ${theme.toUpperCase()} (Click to switch)`}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-xs transition hover:bg-accent"
          >
            {getThemeIcon()}
          </button>

          {/* Audio & Synthesizer Settings */}
          <button
            onClick={onOpenSettings}
            aria-label="Audio settings"
            title="Synthesizer & Audio Settings"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition hover:bg-accent hover:text-foreground"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div className="flex md:hidden border-t border-border bg-card/90 px-2 py-1.5 overflow-x-auto gap-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-1 min-w-[70px] flex-col items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition ${
                isActive
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
