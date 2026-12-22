import { Bookmark } from "lucide-react";
import { LOCALES, useI18n } from "@/i18n";

interface HeaderProps {
  watchlistCount: number;
  watchlistActive: boolean;
  onToggleWatchlist: () => void;
  onGoHome: () => void;
}

const Header = ({
  watchlistCount,
  watchlistActive,
  onToggleWatchlist,
  onGoHome,
}: HeaderProps) => {
  const { t, locale, setLocale } = useI18n();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="container flex h-14 items-center justify-between px-4">
        <button
          type="button"
          onClick={onGoHome}
          aria-label={t("header.home")}
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 text-left transition-quick hover:opacity-85"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo/lumiere-logo.png`}
            alt={t("header.logoAlt")}
            className="h-7 w-7"
          />
          <span className="font-display text-lg font-semibold tracking-tight text-foreground">
            Lumiere
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleWatchlist}
            aria-pressed={watchlistActive}
            aria-label={t("watchlist.title")}
            className={`flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-quick ${
              watchlistActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/80 bg-secondary/40 text-foreground/90 hover:border-foreground/20 hover:bg-secondary"
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t("watchlist.title")}</span>
            {watchlistCount > 0 && (
              <span
                className={`tabular-nums text-xs ${
                  watchlistActive ? "text-primary-foreground/90" : "text-muted-foreground"
                }`}
              >
                {watchlistCount}
              </span>
            )}
          </button>
          <div
            role="group"
            aria-label={t("header.language")}
            className="flex items-center rounded-full border border-border/80 bg-secondary/40 p-0.5"
          >
            {LOCALES.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={locale === code}
                onClick={() => setLocale(code)}
                className={`min-h-9 min-w-9 rounded-full px-2.5 text-xs font-medium uppercase tracking-wider transition-quick ${
                  locale === code
                    ? "bg-card text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
