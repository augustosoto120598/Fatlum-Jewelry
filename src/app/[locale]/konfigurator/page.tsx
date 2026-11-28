import type { Metadata } from "next";
import { Shell } from "@/components/chrome";
import { Configurator } from "@/components/configurator";
import { getOptions } from "@/lib/catalog";
import { dict } from "@/lib/i18n";
import { takeLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await takeLocale(params);
  const t = dict(locale);
  return pageMeta(locale, t.meta.configTitle, t.meta.configDescription, "/konfigurator");
}

export default async function ConfiguratorPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await takeLocale(params);
  const options = await getOptions();
  return (
    <Shell l={locale} wide>
      <Configurator l={locale} options={options} />
    </Shell>
  );
}
