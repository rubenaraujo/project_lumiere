import { useMemo } from "react";
import { RotateCcw } from "lucide-react";
import type { Genre } from "@/services/tmdb";
import { useI18n } from "@/i18n";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Slider } from "./ui/slider";
import { Button } from "./ui/button";

interface AdvancedFiltersProps {
  selectedGenres: number[];
  yearFrom: string;
  yearTo: string;
  language: string;
  minRating: number;
  availableGenres: Genre[];
  genresError?: boolean;
  onRetryGenres?: () => void;
  onGenreChange: (genreId: number, checked: boolean) => void;
  onYearRangeChange: (yearFrom: number, yearTo: number) => void;
  onLanguageChange: (value: string) => void;
  onMinRatingChange: (value: number) => void;
  onReset: () => void;
}

const LANGUAGE_CODES = ["pt", "en", "es", "fr", "de", "it", "ja", "ko"];
const MIN_YEAR = 2000;

const AdvancedFilters = ({
  selectedGenres,
  yearFrom,
  yearTo,
  language,
  minRating,
  availableGenres,
  genresError = false,
  onRetryGenres,
  onGenreChange,
  onYearRangeChange,
  onLanguageChange,
  onMinRatingChange,
  onReset,
}: AdvancedFiltersProps) => {
  const { t, locale } = useI18n();
  const currentYear = new Date().getFullYear();

  // Language names come from the browser's locale data, so they follow the UI language.
  const languages = useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: "language" });
    return LANGUAGE_CODES.map((code) => {
      const name = names.of(code) ?? code;
      return { code, name: name.charAt(0).toLocaleUpperCase(locale) + name.slice(1) };
    });
  }, [locale]);

  return (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <div className="flex justify-between items-baseline">
          <Label id="min-rating-label" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("filters.minRating")}
          </Label>
          <span className="font-display text-lg font-semibold text-primary tabular-nums">
            {minRating.toFixed(1)}
            <span className="text-xs text-muted-foreground font-sans"> /10</span>
          </span>
        </div>
        <Slider
          aria-labelledby="min-rating-label"
          value={[minRating]}
          onValueChange={(value) => onMinRatingChange(value[0])}
          max={10}
          min={0}
          step={0.5}
        />
      </div>

      <div className="space-y-2.5">
        <div className="flex justify-between items-baseline">
          <Label id="year-label" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("filters.year")}
          </Label>
          <div className="flex items-baseline gap-1 font-display text-lg font-semibold text-primary tabular-nums">
            <span>{yearFrom || MIN_YEAR}</span>
            <span className="text-muted-foreground text-sm" aria-hidden="true">
              –
            </span>
            <span>{yearTo || currentYear}</span>
          </div>
        </div>
        <Slider
          aria-labelledby="year-label"
          value={[parseInt(yearFrom) || MIN_YEAR, parseInt(yearTo) || currentYear]}
          onValueChange={(value) => onYearRangeChange(value[0], value[1])}
          max={currentYear}
          min={MIN_YEAR}
          step={1}
        />
      </div>

      <div className="space-y-2.5">
        <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {t("filters.genres")}
        </Label>
        {genresError ? (
          <div className="flex items-center justify-between gap-2 text-sm text-destructive" role="alert">
            <span>{t("filters.genresError")}</span>
            {onRetryGenres && (
              <Button variant="outline" size="sm" onClick={onRetryGenres}>
                {t("filters.retry")}
              </Button>
            )}
          </div>
        ) : availableGenres.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {availableGenres.map((genre) => {
              const selected = selectedGenres.includes(genre.id);
              return (
                <button
                  key={genre.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onGenreChange(genre.id, !selected)}
                  className={`min-h-10 rounded-full border px-3.5 text-sm transition-quick active:scale-95 ${
                    selected
                      ? "bg-primary text-primary-foreground border-primary font-medium"
                      : "border-border bg-secondary/30 text-foreground/90 hover:border-foreground/25 hover:bg-secondary"
                  }`}
                >
                  {genre.name}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">{t("filters.genresLoading")}</div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="language" className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {t("filters.language")}
        </Label>
        <Select value={language} onValueChange={onLanguageChange}>
          <SelectTrigger id="language" className="h-11">
            <SelectValue placeholder={t("filters.languagePlaceholder")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("filters.anyLanguage")}</SelectItem>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                {lang.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={onReset}>
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
        {t("filters.reset")}
      </Button>
    </div>
  );
};

export default AdvancedFilters;
