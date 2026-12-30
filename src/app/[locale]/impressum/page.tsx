import type { Metadata } from "next";
import { Shell, PageIntro } from "@/components/chrome";
import { dict } from "@/lib/i18n";
import { takeLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/seo";
import { CONTACT, LEGAL_ENTITY } from "@/lib/site";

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
  const country = en ? CONTACT.countryEn : CONTACT.countryDe;
  return (
    <Shell l={locale} crumbs={[{ label: t.footer.imprint }]}>
      <PageIntro title={en ? "Imprint" : "Impressum"} />
      <div className="prose-quiet">
        {en ? (
          <>
            <section>
              <h2>Provider</h2>
              <p>
                {LEGAL_ENTITY}
                <br />
                {CONTACT.street}
                <br />
                {CONTACT.city}
                <br />
                {country}
              </p>
              <p>Email: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
              <p>
                This website (Fatlum Jewelry) is an information and enquiry service for rings and jewellery from {LEGAL_ENTITY} in Munich. It includes a 3D configurator that lets you put together a ring design on a non-binding basis.
              </p>
            </section>
            <section>
              <h2>Contact</h2>
              <p>For enquiries, notices and complaints, please write to <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
            </section>
            <section>
              <h2>Dispute resolution</h2>
              <p>
                {LEGAL_ENTITY} is not obliged to take part in dispute resolution proceedings before a consumer arbitration board. Please send enquiries and complaints to <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
              </p>
            </section>
          </>
        ) : (
          <>
            <section>
              <h2>Anbieter</h2>
              <p>
                {LEGAL_ENTITY}
                <br />
                {CONTACT.street}
                <br />
                {CONTACT.city}
                <br />
                {country}
              </p>
              <p>E-Mail: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
              <p>
                Diese Website (Fatlum Jewelry) ist ein Informations- und Anfrageangebot für Ringe und Schmuck von {LEGAL_ENTITY} in München. Dazu gehört ein 3-D-Konfigurator, mit dem sich unverbindlich eine Ringgestaltung zusammenstellen lässt.
              </p>
            </section>
            <section>
              <h2>Kontakt</h2>
              <p>Für Anfragen, Mitteilungen und Beschwerden schreiben Sie bitte an <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p>
            </section>
            <section>
              <h2>Streitschlichtung</h2>
              <p>
                {LEGAL_ENTITY} ist nicht verpflichtet, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. Anfragen und Beschwerden richten Sie bitte an <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
              </p>
            </section>
          </>
        )}
      </div>
    </Shell>
  );
}