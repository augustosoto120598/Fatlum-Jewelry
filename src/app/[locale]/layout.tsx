import { takeLocale } from "@/lib/locale";

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  await takeLocale(params);
  return children;
}
