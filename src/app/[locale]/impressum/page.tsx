import type { Metadata } from "next";
import { Shell, PageIntro } from "@/components/chrome";
import { dict } from "@/lib/i18n";
import { takeLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/seo";

const EMAIL = "info@fatlum.jewelry";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await takeLocale(params);
  const en = locale === "en";
  return pageMeta(
    locale,
    en ? "Imprint" : "Impressum",
    en
      ? "Provider details for Fatlum Jewelry in Munich. Contact: info@fatlum.jewelry."
      : "Anbieterangaben für Fatlum Jewelry in München. Kontakt: info@fatlum.jewelry.",
    "/impressum",
  );
}

export default async function Imprint({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await takeLocale(params);
  const t = dict(locale);
  const en = locale === "en";
  return (
    <Shell l={locale} crumbs={[{ label: t.footer.imprint }]}>
      <PageIntro title={en ? "Imprint" : "Impressum"} />
      <div className="prose-quiet">
        {en ? (
          <>
            <section>
              <h2>Provider</h2>
              <p>Fatlum<br />Munich<br />Germany</p>
              <p>Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
              <p>This website (Fatlum Jewelry) is an information and enquiry service for rings and jewellery from Fatlum in Munich. It includes a 3D configurator that lets you put together a ring design on a non-binding basis.</p>
            </section>
            <section>
              <h2>Contact</h2>
              <p>For enquiries, notices and complaints, please write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
            </section>
            <section>
              <h2>Dispute resolution</h2>
              <p>Fatlum is not obliged to take part in dispute resolution proceedings before a consumer arbitration board. Please send enquiries and complaints to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
            </section>
          </>
        ) : (
          <>
            <section>
              <h2>Anbieter</h2>
              <p>Fatlum<br />München<br />Deutschland</p>
              <p>E-Mail: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
              <p>Diese Website (Fatlum Jewelry) ist ein Informations- und Anfrageangebot für Ringe und Schmuck von Fatlum in München. Dazu gehört ein 3-D-Konfigurator, mit dem sich unverbindlich eine Ringgestaltung zusammenstellen lässt.</p>
            </section>
            <section>
              <h2>Kontakt</h2>
              <p>Für Anfragen, Mitteilungen und Beschwerden schreiben Sie bitte an <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
            </section>
            <section>
              <h2>Streitschlichtung</h2>
              <p>Fatlum ist nicht verpflichtet, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. Anfragen und Beschwerden richten Sie bitte an <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
            </section>
          </>
        )}
      </div>
    </Shell>
  );
}
