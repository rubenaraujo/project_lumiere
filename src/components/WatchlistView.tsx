import { Bookmark, Trash2 } from "lucide-react";
import { useI18n } from "@/i18n";
import type { ContentType } from "@/services/tmdb";
import { useWatchlist, type WatchlistEntry } from "@/lib/watchlist";
import { toast } from "@/hooks/use-toast";
import { ToastAction } from "./ui/toast";
import { Button } from "./ui/button";

interface WatchlistViewProps {
  onOpen: (entry: WatchlistEntry) => void;
  onExplore?: () => void;
}

const POSTER_BASE = "https://image.tmdb.org/t/p";

const WatchlistView = ({ onOpen, onExplore }: WatchlistViewProps) => {
  const { t } = useI18n();
  const { entries, toggle } = useWatchlist();

  const handleRemove = (entry: WatchlistEntry) => {
    const type = entry.contentType as ContentType;
    toggle(entry.item, type);
    toast({
      title: t("watchlist.removed"),
      description: entry.item.title,
      action: (
        <ToastAction
          altText={t("watchlist.undo")}
          onClick={() => toggle(entry.item, type)}
        >
          {t("watchlist.undo")}
        </ToastAction>
      ),
    });
  };

  return (
    <section className="space-y-6" aria-labelledby="watchlist-title">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="watchlist-title" className="text-3xl font-semibold tracking-tight">
          {t("watchlist.title")}
        </h2>
        {entries.length > 0 && (
          <span className="text-sm text-muted-foreground tabular-nums">
            {t("watchlist.count", { count: entries.length })}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border py-16 px-4 text-center text-muted-foreground">
          <Bookmark className="w-8 h-8 opacity-60" aria-hidden="true" />
          <p className="max-w-sm text-sm leading-relaxed">{t("watchlist.empty")}</p>
          {onExplore && (
            <Button variant="outline" size="sm" onClick={onExplore}>
              {t("watchlist.explore")}
            </Button>
          )}
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {entries.map((entry) => {
            const releaseDate = entry.item.release_date || entry.item.first_air_date;
            const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
            return (
              <li key={`${entry.contentType}-${entry.item.id}`} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpen(entry)}
                  className="group block w-full text-left active:scale-[0.98] transition-quick"
                  aria-label={entry.item.title}
                >
                  <div className="overflow-hidden rounded-lg border border-border/60 bg-muted shadow-soft aspect-[2/3] transition-quick group-hover:border-foreground/30">
                    {entry.item.poster_path && (
                      <img
                        src={`${POSTER_BASE}/w342${entry.item.poster_path}`}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
                      />
                    )}
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-medium text-foreground">
                    {entry.item.title}
                  </p>
                </button>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="truncate tabular-nums">
                    {t(`type.${entry.contentType}`)}
                    {year ? ` · ${year}` : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemove(entry)}
                    aria-label={`${t("watchlist.remove")}: ${entry.item.title}`}
                    title={t("watchlist.remove")}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-quick hover:bg-secondary hover:text-foreground"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default WatchlistView;
