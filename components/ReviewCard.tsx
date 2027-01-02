import type { Review } from "@/content/reviews";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { typographic } from "@/lib/typography";

interface ReviewCardProps {
  review: Review;
  locale: Locale;
  dict: Dictionary;
}

export function ReviewCard({ review, locale, dict }: ReviewCardProps) {
  const text = typographic(review.text[locale]);

  return (
    <figure className="flex flex-col gap-4 border-t border-line pt-5">
      <blockquote lang={locale === "en" ? "en" : "fr"}>
        « {text} »
      </blockquote>
      <figcaption className="text-sm text-muted">
        <span className="text-foreground">{review.author}</span>
        {locale === "en" && ` · ${dict.reviews.translated}`}
      </figcaption>
    </figure>
  );
}
