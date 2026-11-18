import { useEffect, useState } from "react";
import { fetchNews, type SpaceType } from "@/lib/nubi/api";

/* Y a-t-il au moins un événement publié ? null tant que la réponse n'est pas arrivée */
export function useAEvenements(space?: SpaceType): boolean | null {
  const [present, setPresent] = useState<boolean | null>(null);

  useEffect(() => {
    let annule = false;

    fetchNews(space)
      .then((news) => {
        if (!annule) setPresent(news.length > 0);
      })
      .catch(() => {
        if (!annule) setPresent(false);
      });

    return () => {
      annule = true;
    };
  }, [space]);

  return present;
}
