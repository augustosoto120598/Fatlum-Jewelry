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
    en ? "Privacy policy" : "Datenschutzerklärung",
    en
      ? `Privacy policy for the Fatlum Jewelry website. The controller is ${LEGAL_ENTITY} in Munich.`
      : `Datenschutzerklärung der Website Fatlum Jewelry. Verantwortlicher ist ${LEGAL_ENTITY} in München.`,
    "/datenschutz",
  );
}

export default async function Privacy({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await takeLocale(params);
  const t = dict(locale);
  const en = locale === "en";
  return (
    <Shell l={locale} crumbs={[{ label: t.footer.privacy }]}>
      <PageIntro title={en ? "Privacy policy" : "Datenschutzerklärung"} />
      <div className="prose-quiet">
        {en ? <PrivacyEn /> : <PrivacyDe />}
      </div>
    </Shell>
  );
}

function PrivacyDe() {
  return (
    <>
      <section>
        <h2>1. Verantwortlicher</h2>
        <p>Verantwortlich für die Datenverarbeitung auf dieser Website (Fatlum Jewelry) ist:</p>
        <p>
          {LEGAL_ENTITY}
          <br />
          {CONTACT.street}
          <br />
          {CONTACT.city}
          <br />
          {CONTACT.countryDe}
          <br />
          E-Mail: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </p>
      </section>
      <section>
        <h2>2. Überblick</h2>
        <p>Diese Website informiert über Ringe und Schmuck und nimmt unverbindliche Anfragen entgegen, auch zu Gestaltungen aus dem 3-D-Konfigurator. Es gibt keinen Online-Kauf, keine Zahlung und keine dargestellten Verkaufspreise.</p>
      </section>
      <section>
        <h2>3. Anfragen und Kontaktformular</h2>
        <p>Über das Kontaktformular und die Anfrageliste können Sie uns eine Nachricht, eine Produktanfrage oder eine Ringkonfiguration senden. Dabei erheben wir:</p>
        <ul>
          <li>Pflichtangaben: Name, E-Mail-Adresse, Einwilligung und, beim Kontaktformular, die Nachricht; bei einer Produkt- oder Konfiguratoranfrage außerdem die ausgewählten Stücke oder die Ringgestaltung mit Stückzahl</li>
          <li>freiwillige Angaben: Telefonnummer, Firma, Nachricht (bei der Produkt- oder Konfiguratoranfrage)</li>
        </ul>
        <p>Ein verstecktes Feld dient ausschließlich dem Schutz vor automatisierten Nachrichten und wird nicht zur Kommunikation verwendet.</p>
        <p>Rechtsgrundlagen sind Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Schritte auf Ihre Anfrage) und Art. 6 Abs. 1 lit. a DSGVO (Einwilligung, die Sie über das entsprechende Kästchen erteilen). Die Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen, indem Sie uns schreiben.</p>
        <p>Die Angaben werden gespeichert, damit wir Ihnen antworten und ein individuelles Angebot erstellen können. Die Speicherung erfolgt, sofern eingerichtet, bei Supabase in den Tabellen für Schmuckanfragen (<code>jewelry_inquiries</code> und <code>jewelry_inquiry_items</code>). Der Produktkatalog und die Optionen des Konfigurators können ebenfalls serverseitig aus Supabase geladen werden; dafür werden keine personenbezogenen Daten von Ihnen benötigt. Ist Supabase nicht eingerichtet, wird der Katalog aus hinterlegten Ersatzdaten geladen.</p>
        <p>
          Ist der E-Mail-Dienst Resend eingerichtet, erhält {LEGAL_ENTITY} eine Benachrichtigung an {CONTACT.email}, und Sie erhalten eine Bestätigung an die angegebene Adresse. Ist Resend nicht eingerichtet, wird die Anfrage nur gespeichert, sofern die Datenbank erreichbar ist.
        </p>
        <p>Die Daten werden so lange aufbewahrt, wie es zur Bearbeitung der Anfrage erforderlich ist. Kommt später ein Vertrag zustande, können gesetzliche Aufbewahrungspflichten eine längere Speicherung verlangen.</p>
      </section>
      <section>
        <h2>4. 3-D-Konfigurator</h2>
        <p>Der Ringkonfigurator läuft in Ihrem Browser. Die Darstellung wird vor Ort erzeugt; die Umgebungsbeleuchtung stammt von einer Datei, die auf dieser Website selbst liegt, nicht von einem externen 3-D- oder CDN-Dienst. Dabei werden keine personenbezogenen Angaben an einen solchen Dienst übermittelt. Eine im Konfigurator gespeicherte Vorlage oder eine abgeschickte Konfiguration kann die von Ihnen gewählten Merkmale enthalten, etwa Metall, Profil, Maße, Gravurtext und Steinfassung.</p>
      </section>
      <section>
        <h2>5. Cookies und lokale Speicherung</h2>
        <p>Diese Website verwendet keine Tracking-, Analyse- oder Werbe-Cookies und setzt keine Cookies, die für den Betrieb der Seite erforderlich wären. Die Sprache (Deutsch oder Englisch) ergibt sich aus dem Pfad der Adresse, nicht aus einem Cookie.</p>
        <p>Im Browser können liegen:</p>
        <ul>
          <li>die Anfrageliste (localStorage, Schlüssel <code>fatlum-jewelry-request-v3</code>), bis Sie sie absenden oder löschen</li>
          <li>von Ihnen gespeicherte Konfigurator-Vorlagen (localStorage, Schlüssel <code>fatlum-hm-templates-v1</code>)</li>
        </ul>
        <p>Sie können diese Daten jederzeit in den Einstellungen Ihres Browsers löschen.</p>
      </section>
      <section>
        <h2>6. Hosting</h2>
        <p>Die Website wird bei Hostinger betrieben. Beim Aufruf können in Server-Logdateien unter anderem IP-Adresse, Zeitpunkt, aufgerufene Adresse und Browsertyp festgehalten werden. Das dient dem sicheren Betrieb und der Missbrauchserkennung (Art. 6 Abs. 1 lit. f DSGVO). Die Angaben werden nur so lange aufbewahrt, wie es für diese Zwecke erforderlich ist.</p>
      </section>
      <section>
        <h2>7. E-Mail-Versand</h2>
        <p>
          Benachrichtigungen und Bestätigungen werden, sofern eingerichtet, über Resend versendet. Die Verarbeitung für das Konto von {LEGAL_ENTITY} ist in der Europäischen Union eingerichtet (Region eu-west-1). Empfänger sind {LEGAL_ENTITY} ({CONTACT.email}) und, bei einer Bestätigung, die Person, die das Formular abgeschickt hat.
        </p>
      </section>
      <section>
        <h2>8. E-Mail-Postfach</h2>
        <p>Das Postfach von info@fatlum.jewelry wird bei IONOS betrieben. Antworten auf Anfragen können dort weiterbearbeitet werden.</p>
      </section>
      <section>
        <h2>9. Schriften</h2>
        <p>Die Schriftarten der Website (Cormorant Garamond und Outfit) liegen auf dem eigenen Server. Beim Aufruf der Seite werden keine Schriften von Google Fonts oder einem anderen externen Schriftdienst nachgeladen.</p>
      </section>
      <section>
        <h2>10. Keine Zahlung, kein Tracking, keine Marktnotizen</h2>
        <p>Es sind keine Zahlungsdienstleister angebunden. Es werden keine Analyse- oder Werbedienste und keine Social-Media-Plugins eingesetzt, die beim Besuch der Seite Daten erheben. Diese Website ruft keine Metallpreisdienste auf.</p>
      </section>
      <section>
        <h2>11. Ihre Rechte</h2>
        <p>
          Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch gegen eine Verarbeitung, die auf berechtigten Interessen beruht, sowie das Recht, eine erteilte Einwilligung zu widerrufen. Zur Ausübung dieser Rechte schreiben Sie an <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>
        <p>Sie haben außerdem das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren. Zuständig ist insbesondere:</p>
        <p>Bayerisches Landesamt für Datenschutzaufsicht (BayLDA)<br />Promenade 18<br />91522 Ansbach<br /><a href="https://www.lda.bayern.de">https://www.lda.bayern.de</a></p>
      </section>
      <section>
        <h2>12. Bereitstellung der Daten</h2>
        <p>Ohne die jeweils erforderlichen Angaben (insbesondere Name, E-Mail-Adresse und Einwilligung sowie, je nach Formular, Nachricht oder Anfrageliste) können wir Ihre Anfrage nicht bearbeiten. Freiwillige Angaben erleichtern uns die Antwort, sind aber nicht zwingend.</p>
      </section>
    </>
  );
}

function PrivacyEn() {
  return (
    <>
      <section>
        <h2>1. Controller</h2>
        <p>The controller for the processing of personal data on this website (Fatlum Jewelry) is:</p>
        <p>
          {LEGAL_ENTITY}
          <br />
          {CONTACT.street}
          <br />
          {CONTACT.city}
          <br />
          {CONTACT.countryEn}
          <br />
          Email: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </p>
      </section>
      <section>
        <h2>2. Overview</h2>
        <p>This website provides information about rings and jewellery and accepts non-binding enquiries, including designs from the 3D configurator. There is no online purchase, no payment, and no selling prices are shown.</p>
      </section>
      <section>
        <h2>3. Enquiries and contact form</h2>
        <p>You can send us a message, a product enquiry or a ring configuration through the contact form and the request list. We collect:</p>
        <ul>
          <li>required details: name, email address, consent and, on the contact form, the message; for a product or configurator enquiry, also the selected pieces or the ring design with quantity</li>
          <li>optional details: telephone number, company, and (on a product or configurator enquiry) the message</li>
        </ul>
        <p>A hidden field is used only to deter automated messages and is not used for correspondence.</p>
        <p>The legal bases are Article 6(1)(b) GDPR (steps prior to entering into a contract, at your request) and Article 6(1)(a) GDPR (consent given by ticking the relevant box). You may withdraw consent at any time with effect for the future by writing to us.</p>
        <p>We store the details so that we can reply and prepare an individual offer. Where configured, the data is stored with Supabase in the jewellery enquiry tables (<code>jewelry_inquiries</code> and <code>jewelry_inquiry_items</code>). The product catalogue and the configurator options may also be loaded from Supabase on the server; that does not require any of your personal data. If Supabase is not configured, the catalogue is loaded from built-in fallback data.</p>
        <p>
          If the email service Resend is configured, {LEGAL_ENTITY} receives a notification at {CONTACT.email}, and you receive a confirmation at the address you provided. If Resend is not configured, the enquiry is stored only, provided the database is available.
        </p>
        <p>The data is kept for as long as it is needed to handle the enquiry. If a contract is later concluded, statutory retention duties may require a longer period.</p>
      </section>
      <section>
        <h2>4. 3D configurator</h2>
        <p>The ring configurator runs in your browser. The image is generated on your device; the lighting environment is a file hosted on this website itself, not a file from an external 3D or CDN service. No personal data is sent to such a service. A template you save in the configurator, or a configuration you submit, may include the features you chose, such as metal, profile, measurements, engraving text and stone setting.</p>
      </section>
      <section>
        <h2>5. Cookies and local storage</h2>
        <p>This website uses no tracking, analytics or advertising cookies, and it does not set cookies that would be required to operate the site. The language (German or English) comes from the path in the address, not from a cookie.</p>
        <p>The following may be stored in your browser:</p>
        <ul>
          <li>the request list (localStorage, key <code>fatlum-jewelry-request-v3</code>), until you send it or clear it</li>
          <li>configurator templates you have saved (localStorage, key <code>fatlum-hm-templates-v1</code>)</li>
        </ul>
        <p>You can delete this data at any time in your browser settings.</p>
      </section>
      <section>
        <h2>6. Hosting</h2>
        <p>The site is hosted by Hostinger. When you visit, server log files may record, among other things, your IP address, the time, the address requested and the browser type. This is done for secure operation and to detect misuse (Article 6(1)(f) GDPR). The data is kept only for as long as those purposes require.</p>
      </section>
      <section>
        <h2>7. Sending email</h2>
        <p>
          Notifications and confirmations are sent, where configured, through Resend. Processing for the {LEGAL_ENTITY} account is set up in the European Union (region eu-west-1). The recipients are {LEGAL_ENTITY} ({CONTACT.email}) and, for a confirmation, the person who submitted the form.
        </p>
      </section>
      <section>
        <h2>8. Email mailbox</h2>
        <p>The mailbox for info@fatlum.jewelry is hosted at IONOS. Replies to enquiries may be handled there.</p>
      </section>
      <section>
        <h2>9. Fonts</h2>
        <p>The typefaces used on the website (Cormorant Garamond and Outfit) are hosted on this site itself. They are not loaded from Google Fonts or any other external font service when you visit the site.</p>
      </section>
      <section>
        <h2>10. No payment, no tracking, no metal-price feed</h2>
        <p>No payment providers are connected. No analytics or advertising services, and no social-media plugins that collect data when you visit the page, are used. This website does not call any metal-price services.</p>
      </section>
      <section>
        <h2>11. Your rights</h2>
        <p>
          You have the right of access, rectification, erasure, restriction of processing, data portability and objection to processing based on legitimate interests, and the right to withdraw consent. To exercise these rights, write to <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>
        <p>You also have the right to lodge a complaint with a data-protection supervisory authority. In particular:</p>
        <p>Bayerisches Landesamt für Datenschutzaufsicht (BayLDA)<br />Promenade 18<br />91522 Ansbach<br />Germany<br /><a href="https://www.lda.bayern.de">https://www.lda.bayern.de</a></p>
      </section>
      <section>
        <h2>12. Provision of data</h2>
        <p>Without the details that are required in each case (in particular name, email address and consent, and, depending on the form, the message or the request list) we cannot handle your enquiry. Optional details help us reply, but they are not mandatory.</p>
      </section>
    </>
  );
}
