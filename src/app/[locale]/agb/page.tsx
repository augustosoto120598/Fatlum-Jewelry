import type { Metadata } from "next";
import { Shell, PageIntro } from "@/components/chrome";
import { dict } from "@/lib/i18n";
import { takeLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await takeLocale(params);
  const en = locale === "en";
  return pageMeta(
    locale,
    en ? "Terms and conditions" : "Allgemeine Geschäftsbedingungen",
    en
      ? "Terms and conditions for the Fatlum Jewelry website and enquiries to Fatlum in Munich."
      : "Allgemeine Geschäftsbedingungen für die Website Fatlum Jewelry und Anfragen an Fatlum in München.",
    "/agb",
  );
}

export default async function Terms({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await takeLocale(params);
  const t = dict(locale);
  const en = locale === "en";
  return (
    <Shell l={locale} crumbs={[{ label: t.footer.terms }]}>
      <PageIntro title={en ? "Terms and conditions" : "Allgemeine Geschäftsbedingungen"} />
      <div className="prose-quiet">
        {en ? <TermsEn /> : <TermsDe />}
      </div>
    </Shell>
  );
}

function TermsDe() {
  return (
    <>
      <section>
        <h2>1. Geltungsbereich</h2>
        <p>Diese Bedingungen gelten für die Nutzung der Website Fatlum Jewelry und für Anfragen, die über diese Website an Fatlum, München, gerichtet werden, sowie – soweit vereinbart – für Verträge über Ringe und Schmuck, die anschließend mit Fatlum geschlossen werden. Abweichende Bedingungen des Kunden gelten nur, wenn Fatlum ihnen ausdrücklich zugestimmt hat.</p>
      </section>
      <section>
        <h2>2. Kein Vertragsschluss über die Website</h2>
        <p>Die Website dient der Information und der unverbindlichen Anfrage. Darstellungen von Schmuck, der Katalog und der 3-D-Konfigurator sind unverbindlich und stellen kein Angebot dar. Für die Stücke werden keine Verkaufspreise angezeigt. Eine Anfrageliste, eine gespeicherte Konfigurator-Vorlage oder eine Nachricht über das Kontaktformular ist keine Bestellung und führt nicht zum Vertragsschluss. Auf dieser Website wird nicht gezahlt und kein Vertrag geschlossen.</p>
      </section>
      <section>
        <h2>3. Angebot und Vertrag</h2>
        <p>Fatlum beantwortet Anfragen mit einem individuellen, grundsätzlich unverbindlichen Angebot oder mit einer Mitteilung zu den weiteren Schritten. Ein Vertrag kommt erst zustande, wenn Fatlum eine Bestellung ausdrücklich annimmt oder der Kunde ein verbindliches Angebot von Fatlum in der dort genannten Form annimmt, etwa per E-Mail. Bis dahin kann jede Seite die Anfrage ohne Angabe von Gründen beenden.</p>
      </section>
      <section>
        <h2>4. Preise</h2>
        <p>Verbindliche Preise, etwaige Zuschläge und die umsatzsteuerliche Behandlung ergeben sich ausschließlich aus dem individuellen Angebot. Auf der Website stehen keine Verkaufspreise.</p>
      </section>
      <section>
        <h2>5. Zahlung</h2>
        <p>Auf dieser Website findet keine Zahlung statt. Zahlungsart, Fälligkeit und sonstige Zahlungsbedingungen werden im jeweiligen Vertrag vereinbart.</p>
      </section>
      <section>
        <h2>6. Anfertigung, Lieferung und Abholung</h2>
        <p>Ringe und Schmuck können nach Vereinbarung angefertigt oder aus dem Sortiment geliefert werden. Liefer- oder Fertigungszeiten, versicherter Versand oder Abholung in München nach Vereinbarung eines Termins ergeben sich aus dem Angebot. Ein Verkauf ohne Termin findet nicht statt.</p>
      </section>
      <section>
        <h2>7. Sonderanfertigungen und Gravuren</h2>
        <p>Individuelle Gestaltungen, etwa aus dem Konfigurator, Gravuren oder besondere Maße, erfolgen nach den Vorgaben des Kunden. Etwaige Abweichungen vom allgemeinen Rückgaberecht ergeben sich aus dem Angebot.</p>
      </section>
      <section>
        <h2>8. Eigentumsvorbehalt</h2>
        <p>Die Ware bleibt bis zur vollständigen Zahlung Eigentum von Fatlum.</p>
      </section>
      <section>
        <h2>9. Widerruf</h2>
        <p>Durch die Nutzung der Website, des Konfigurators oder das Absenden einer Anfrage kommt kein Vertrag zustande; ein Widerrufsrecht entsteht dadurch nicht. Wird später ein Fernabsatzvertrag geschlossen, teilt Fatlum die gegebenenfalls erforderliche Widerrufsbelehrung mit dem Angebot oder der Vertragsbestätigung mit. Bei Waren, die nach Kundenspezifikation angefertigt werden oder eindeutig auf die persönlichen Bedürfnisse zugeschnitten sind, kann ein gesetzliches Widerrufsrecht ausgeschlossen sein. Maßgeblich ist das individuelle Angebot.</p>
      </section>
      <section>
        <h2>10. Haftung</h2>
        <p>Die Haftung von Fatlum für Vorsatz und grobe Fahrlässigkeit, für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit und nach dem Produkthaftungsgesetz bleibt unberührt. Im Übrigen haftet Fatlum nur bei Verletzung wesentlicher Vertragspflichten, begrenzt auf den typischerweise vorhersehbaren Schaden.</p>
      </section>
      <section>
        <h2>11. Schlussbestimmungen</h2>
        <p>Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts. Zwingende Verbraucherschutzvorschriften des Staates, in dem der Kunde seinen gewöhnlichen Aufenthalt hat, bleiben unberührt. Ist der Kunde Kaufmann, eine juristische Person des öffentlichen Rechts oder ein öffentlich-rechtliches Sondervermögen, ist – soweit gesetzlich zulässig – München Gerichtsstand.</p>
        <p>Sollte eine Bestimmung unwirksam sein, bleibt der übrige Vertrag wirksam.</p>
      </section>
    </>
  );
}

function TermsEn() {
  return (
    <>
      <section>
        <h2>1. Scope</h2>
        <p>These terms apply to the use of the Fatlum Jewelry website and to enquiries sent through it to Fatlum, Munich, and, where agreed, to contracts for rings and jewellery subsequently concluded with Fatlum. Any conflicting terms of the customer apply only if Fatlum has expressly agreed to them.</p>
      </section>
      <section>
        <h2>2. No contract is concluded through the website</h2>
        <p>The website is for information and for non-binding enquiries. Jewellery presentations, the catalogue and the 3D configurator are non-binding and do not constitute an offer. No selling prices are shown for the pieces. A request list, a saved configurator template or a message sent through the contact form is not an order and does not form a contract. Nothing is paid on this website, and no contract is concluded on it.</p>
      </section>
      <section>
        <h2>3. Offer and contract</h2>
        <p>Fatlum answers enquiries with an individual offer, which is in principle non-binding, or with a note on the next steps. A contract is formed only when Fatlum expressly accepts an order, or when the customer accepts a binding offer from Fatlum in the manner stated in that offer, for example by email. Until then, either side may end the enquiry without giving reasons.</p>
      </section>
      <section>
        <h2>4. Prices</h2>
        <p>The binding price, any surcharges and the VAT treatment appear only in the individual offer. No selling prices are shown on the website.</p>
      </section>
      <section>
        <h2>5. Payment</h2>
        <p>There is no payment on this website. The method of payment, due date and other payment terms are agreed in the individual contract.</p>
      </section>
      <section>
        <h2>6. Making, delivery and collection</h2>
        <p>Rings and jewellery may be made to order or supplied from the range, as agreed. Production or delivery times, insured shipment or collection in Munich by appointment are those stated in the offer. There is no sale without an appointment.</p>
      </section>
      <section>
        <h2>7. Made-to-order pieces and engraving</h2>
        <p>Custom work, including designs from the configurator, engraving or special measurements, is produced to the customer’s instructions. Any departure from a general right to return goods will be stated in the offer.</p>
      </section>
      <section>
        <h2>8. Retention of title</h2>
        <p>The goods remain Fatlum’s property until they have been paid for in full.</p>
      </section>
      <section>
        <h2>9. Withdrawal</h2>
        <p>Using the website or the configurator, or sending an enquiry, does not form a contract, and no right of withdrawal arises from that alone. If a distance contract is later concluded, Fatlum will provide any required information on the right of withdrawal with the offer or the contract confirmation. For goods made to the customer’s specifications or clearly tailored to personal needs, a statutory right of withdrawal may be excluded. The individual offer is decisive.</p>
      </section>
      <section>
        <h2>10. Liability</h2>
        <p>Fatlum’s liability for intent and gross negligence, for injury to life, body or health, and under the German Product Liability Act remains unaffected. Otherwise Fatlum is liable only for a breach of material contractual duties, and only for the damage that is typically foreseeable.</p>
      </section>
      <section>
        <h2>11. Final provisions</h2>
        <p>The law of the Federal Republic of Germany applies, excluding the UN Convention on Contracts for the International Sale of Goods. Mandatory consumer-protection rules of the country in which the customer is habitually resident remain unaffected. If the customer is a merchant, a legal entity under public law or a special public-law fund, the courts in Munich have jurisdiction, where the law allows it.</p>
        <p>If any provision is invalid, the remainder of the contract stays in effect.</p>
      </section>
    </>
  );
}
