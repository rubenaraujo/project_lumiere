import { lazy, Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Star,
  Play,
  Bookmark,
  Share2,
  ExternalLink,
} from "lucide-react";
import {
  getContentDetails,
  getCast,
  getWatchProviders,
  getTrailerKey,
  type ContentItem,
  type ContentType,
  type Genre,
  type WatchProviderOption,
} from "@/services/tmdb";
import { TMDB_LANGUAGE, useI18n } from "@/i18n";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Skeleton } from "./ui/skeleton";
import SimilarTitles from "./SimilarTitles";
import { toast } from "@/hooks/use-toast";
import { buildShareUrl } from "@/lib/persistence";
import { useWatchlist } from "@/lib/watchlist";

const TrailerDialog = lazy(() => import("./TrailerDialog"));

const MAX_PROVIDERS = 6;

// TMDb lists each reseller bundle ("Paramount+ Amazon Channel") as its own provider.
function collapseProviders(
  providers: WatchProviderOption[] | undefined,
): WatchProviderOption[] {
  const list = providers ?? [];
  const direct = list.filter((p) => !/\bchannel\b/i.test(p.provider_name));
  return (direct.length > 0 ? direct : list).slice(0, MAX_PROVIDERS);
}

interface ContentCardProps {
  content: ContentItem;
  contentType: ContentType;
  genres: Genre[];
  onPickSimilar: (item: ContentItem) => void;
}

const IMAGE_BASE = "https://image.tmdb.org/t/p";
const imageUrl = (size: string, path: string) => `${IMAGE_BASE}/${size}${path}`;

const posterSrcSet = (path: string) =>
  [342, 500, 780].map((w) => `${imageUrl(`w${w}`, path)} ${w}w`).join(", ");

const ContentCard = ({
  content,
  contentType,
  genres,
  onPickSimilar,
}: ContentCardProps) => {
  const { t, locale } = useI18n();
  const { has, toggle } = useWatchlist();
  const [trailerOpen, setTrailerOpen] = useState(false);
  const saved = has(content.id, contentType);

  // Cached per locale + content type + id by react-query: revisiting a
  // suggestion is instant, and an in-flight request is aborted as soon as
  // the content changes.
  const { data: details, isLoading: isLoadingDetails } = useQuery({
    queryKey: ["content-details", locale, contentType, content.id],
    queryFn: ({ signal }) => getContentDetails(contentType, content.id, signal),
  });

  const isMovie = contentType === "movie";
  const director = isMovie
    ? (details?.credits?.crew?.find((person) => person.job === "Director")
        ?.name ?? "")
    : "";
  const creator = !isMovie ? (details?.created_by?.[0]?.name ?? "") : "";
  const runtime = isMovie
    ? (details?.runtime ?? null)
    : (details?.episode_run_time?.[0] ?? null);
  const cast = getCast(details);
  const watchProviders = getWatchProviders(details);

  const releaseDate = content.release_date || content.first_air_date;
  const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
  const originalTitle = content.original_title || content.original_name;
  const isOriginalTitleDifferent =
    originalTitle && originalTitle !== content.title;
  const score = content.vote_average.toFixed(1);

  const contentGenres = content.genre_ids
    .map((id) => genres.find((g) => g.id === id)?.name)
    .filter(Boolean)
    .slice(0, 3);

  const trailerKey = getTrailerKey(details);
  const shareUrl = buildShareUrl(content.id, contentType);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: content.title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      toast({ title: t("card.linkCopied") });
    } catch {
      // Sharing cancelled by the user, or clipboard unavailable.
    }
  };

  const trailerUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(content.title + " trailer")}`;
  const tmdbUrl = `https://www.themoviedb.org/${isMovie ? "movie" : "tv"}/${content.id}`;
  const imdbId = details?.imdb_id || details?.external_ids?.imdb_id;
  const imdbUrl = imdbId ? `https://www.imdb.com/title/${imdbId}/` : null;

  const providerGroups = watchProviders
    ? (
        [
          { label: t("card.streaming"), providers: watchProviders.flatrate },
          { label: t("card.rent"), providers: watchProviders.rent },
          { label: t("card.buy"), providers: watchProviders.buy },
        ] as const
      )
        .map(({ label, providers }) => ({
          label,
          providers: collapseProviders(providers),
        }))
        .filter((group) => group.providers.length > 0)
    : [];

  return (
    <div className="space-y-8">
      <Card className="w-full max-w-5xl overflow-hidden border-border/80 bg-card/90 shadow-card backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
        <CardContent className="p-5 md:p-8">
          <div className="grid gap-6 md:grid-cols-[minmax(220px,280px)_1fr] md:gap-8">
            <div className="mx-auto w-full max-w-[280px] md:mx-0">
              {content.poster_path ? (
                <div className="overflow-hidden rounded-xl border border-border/60 bg-muted shadow-card aspect-[2/3]">
                  <img
                    src={imageUrl("w500", content.poster_path)}
                    srcSet={posterSrcSet(content.poster_path)}
                    sizes="(min-width: 768px) 280px, 80vw"
                    alt={content.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-full aspect-[2/3] bg-muted rounded-xl border border-border/60 flex items-center justify-center">
                  <span className="text-sm text-muted-foreground">
                    {t("card.noImage")}
                  </span>
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-5">
              <header className="space-y-3">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <span>{t(`type.${contentType}`)}</span>
                  {year && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{year}</span>
                    </>
                  )}
                  {runtime && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {t(isMovie ? "card.minutes" : "card.minutesPerEpisode", {
                          count: runtime,
                        })}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{content.original_language.toUpperCase()}</span>
                </div>

                <h3 className="text-3xl font-semibold leading-[1.1] tracking-tight text-foreground md:text-4xl">
                  {content.title}
                </h3>
                {isOriginalTitleDifferent && (
                  <p className="text-sm italic text-muted-foreground">
                    {t("card.originalTitle", { title: originalTitle })}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <div
                    className="flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 py-1 pl-2.5 pr-3"
                    role="img"
                    aria-label={t("card.score", { score })}
                  >
                    <Star
                      className="h-4 w-4 fill-primary text-primary"
                      aria-hidden="true"
                    />
                    <span
                      className="font-display text-base font-semibold leading-none text-primary tabular-nums"
                      aria-hidden="true"
                    >
                      {score}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums" aria-hidden="true">
                      ({t("card.votes", {
                        count: content.vote_count.toLocaleString(
                          TMDB_LANGUAGE[locale],
                        ),
                      })})
                    </span>
                  </div>
                  {contentGenres.map((genre) => (
                    <Badge key={genre} variant="secondary" className="font-normal">
                      {genre}
                    </Badge>
                  ))}
                </div>
              </header>

              <div className="space-y-1.5">
                <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("card.synopsis")}
                </h4>
                <p className="max-w-prose text-base leading-7 text-foreground/90">
                  {content.overview || t("card.noSynopsis")}
                </p>
              </div>

              {isLoadingDetails && (
                <div
                  className="space-y-2.5 pt-1"
                  aria-hidden="true"
                  data-testid="details-skeleton"
                >
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-8 w-full" />
                </div>
              )}

              {(director || creator || cast.length > 0) && (
                <dl className="space-y-2 border-t border-border/60 pt-4 text-sm">
                  {(director || creator) && (
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="text-muted-foreground">
                        {isMovie ? t("card.director") : t("card.creator")}:
                      </dt>
                      <dd className="font-medium text-foreground">
                        {director || creator}
                      </dd>
                    </div>
                  )}
                  {cast.length > 0 && (
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="text-muted-foreground">{t("card.cast")}:</dt>
                      <dd className="text-foreground/90">
                        {cast.map((member) => member.name).join(", ")}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {providerGroups.length > 0 && (
                <div className="space-y-2.5 border-t border-border/60 pt-4">
                  <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {t("card.whereToWatch")}
                  </h4>
                  <div className="space-y-2">
                    {providerGroups.map(({ label, providers }) => (
                      <div key={label} className="flex items-center gap-3">
                        <span className="w-20 shrink-0 text-xs text-muted-foreground">
                          {label}
                        </span>
                        <ul className="flex flex-wrap items-center gap-1.5">
                          {providers.map((provider) => (
                            <li
                              key={provider.provider_id}
                              title={provider.provider_name}
                              className="overflow-hidden rounded-lg border border-border/80 bg-secondary/40 shadow-sm"
                            >
                              <img
                                src={imageUrl("w92", provider.logo_path)}
                                alt={provider.provider_name}
                                loading="lazy"
                                decoding="async"
                                width={32}
                                height={32}
                                className="h-8 w-8 object-cover"
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-5">
                {trailerKey ? (
                  <Button
                    variant="spotlight"
                    size="lg"
                    className="basis-full sm:basis-auto sm:flex-1"
                    onClick={() => setTrailerOpen(true)}
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    {t("card.trailer")}
                  </Button>
                ) : (
                  <Button
                    variant="spotlight"
                    size="lg"
                    className="basis-full sm:basis-auto sm:flex-1"
                    asChild
                  >
                    <a
                      href={trailerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Play className="w-4 h-4" aria-hidden="true" />
                      {t("card.trailer")}
                    </a>
                  </Button>
                )}
                <Button
                  variant={saved ? "secondary" : "outline"}
                  size="lg"
                  className="shrink-0 px-4"
                  aria-pressed={saved}
                  aria-label={saved ? t("watchlist.remove") : t("card.save")}
                  title={saved ? t("watchlist.remove") : t("card.save")}
                  onClick={() => toggle(content, contentType)}
                >
                  <Bookmark
                    className={`w-4 h-4 ${saved ? "fill-primary text-primary" : ""}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">
                    {saved ? t("card.saved") : t("card.save")}
                  </span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0"
                  aria-label={t("card.share")}
                  title={t("card.share")}
                  onClick={share}
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                </Button>
                {imdbUrl && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="shrink-0 px-3 text-xs font-semibold tracking-wide text-muted-foreground"
                    asChild
                  >
                    <a
                      href={imdbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t("card.openImdb")}
                      title={t("card.openImdb")}
                    >
                      IMDb
                      <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                    </a>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="lg"
                  className="shrink-0 px-3 text-xs font-semibold tracking-wide text-muted-foreground"
                  asChild
                >
                  <a
                    href={tmdbUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("card.openTmdb")}
                    title={t("card.openTmdb")}
                  >
                    TMDb
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <SimilarTitles
        contentType={contentType}
        id={content.id}
        onPick={onPickSimilar}
      />

      {trailerOpen && trailerKey && (
        <Suspense fallback={null}>
          <TrailerDialog
            videoKey={trailerKey}
            title={content.title}
            onClose={() => setTrailerOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default ContentCard;
