import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useI18n } from "@/i18n";
import {
  getTrending,
  type ContentItem,
  type ContentType,
} from "@/services/tmdb";
import { Button } from "./ui/button";

interface DiscoverHeroProps {
  contentType: ContentType;
  onPick: (item: ContentItem) => void;
}

const PAGE_SIZE = 8;
const MAX_PAGES = 5;
const POSTER_BASE = "https://image.tmdb.org/t/p";

const DiscoverHero = ({ contentType, onPick }: DiscoverHeroProps) => {
  const { t, locale } = useI18n();

  const [visible, setVisible] = useState(PAGE_SIZE);

  const { data, isLoading, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey: ["trending", locale, contentType],
      queryFn: ({ pageParam, signal }) =>
        getTrending(contentType, pageParam, signal),
      initialPageParam: 1,
      getNextPageParam: (_last, all) =>
        all.length < MAX_PAGES ? all.length + 1 : undefined,
      staleTime: 60 * 60 * 1000,
      retry: false,
    });

  // The same title can show up on two pages.
  const trending = [
    ...new Map(
      (data?.pages.flat() ?? []).map((item) => [item.id, item]),
    ).values(),
  ];
  const posters = trending.slice(0, visible);
  const canShowMore = visible < trending.length || hasNextPage;

  const showMore = () => {
    const next = visible + PAGE_SIZE;
    setVisible(next);
    if (next > trending.length && hasNextPage) fetchNextPage();
  };

  return (
    <section className="space-y-8 py-4 lg:py-10" aria-labelledby="hero-title">
      <div className="max-w-xl space-y-4">
        <h2
          id="hero-title"
          className="text-4xl sm:text-5xl font-semibold leading-[1.05] tracking-tight"
        >
          {t("app.emptyTitle")}
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed">
          {t("app.emptyBody")}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3" aria-hidden="true">
          <div className="h-6 w-44 rounded bg-muted animate-pulse" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="aspect-[2/3] w-full rounded-lg bg-muted animate-pulse" />
                <div className="h-3.5 w-3/4 rounded bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      ) : isError ? (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
          <span>{t("app.trendingError")}</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t("filters.retry")}
          </Button>
        </div>
      ) : posters.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">
            {t("app.trending")}
          </h3>
          <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 xl:grid-cols-8">
            {posters.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onPick(item)}
                  aria-label={item.title}
                  className="group block w-full text-left active:scale-[0.98] transition-quick"
                >
                  <div className="overflow-hidden rounded-lg border border-border/60 bg-muted shadow-soft aspect-[2/3] transition-quick group-hover:border-foreground/30">
                    <img
                      src={`${POSTER_BASE}/w342${item.poster_path}`}
                      srcSet={`${POSTER_BASE}/w185${item.poster_path} 185w, ${POSTER_BASE}/w342${item.poster_path} 342w`}
                      sizes="(min-width: 1280px) 12vw, (min-width: 640px) 25vw, 50vw"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-90"
                    />
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs font-medium text-muted-foreground transition-quick group-hover:text-foreground">
                    {item.title}
                  </p>
                </button>
              </li>
            ))}
          </ul>
          {canShowMore && (
            <Button
              variant="outline"
              onClick={showMore}
              disabled={isFetchingNextPage}
            >
              {t("app.more")}
            </Button>
          )}
        </div>
      )}
    </section>
  );
};

export default DiscoverHero;
