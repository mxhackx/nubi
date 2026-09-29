"use client";

import { LoadingVeil } from "@/components/loading-veil";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";

export default function LocaleLoadingPage() {
  const { t } = useI18n();

  return <LoadingVeil label={t.ui.loading} />;
}
