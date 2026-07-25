import type { AppLocale } from '@/lib/constants'

export interface FaqItem {
  q: string
  a: string
}

const en: FaqItem[] = [
  {
    q: 'How much does a seat cost?',
    a: 'R1000 per passenger. This includes your seat and one standard bag.',
  },
  {
    q: 'Do you drop off close to homes?',
    a: 'Yes. We travel the Cape Town–Eastern Cape corridor and arrange drop-offs and pickups as close to home as safely practical along the route. Select your area and enter your suburb / street details when booking.',
  },
  {
    q: 'How much luggage can I bring?',
    a: 'One standard bag is included with your fare. Extra luggage is currently unavailable — please travel light or contact us for special arrangements.',
  },
  {
    q: 'How do I pay?',
    a: 'Pay by EFT using your booking number as reference, then WhatsApp proof of payment. Card payments via Yoco will be added soon. Unpaid seats are held for a limited time.',
  },
  {
    q: 'Can I cancel my booking?',
    a: 'Use Find booking to request a cancel or change before Wednesday 18:00 of your travel week. Our team confirms by WhatsApp.',
  },
  {
    q: 'Can children travel?',
    a: 'Yes — children require their own seat at the full fare. Confirm infant and child seating with us when booking.',
  },
  {
    q: 'What vehicle do you use?',
    a: 'A comfortable 22-seater Toyota Coaster, maintained for long-distance highway travel between Cape Town and the Eastern Cape.',
  },
  {
    q: 'When do you depart?',
    a: 'Fridays leave Cape Town at 06:00 for the Eastern Cape. Sundays leave the Eastern Cape at 06:00 for Cape Town.',
  },
]

const xh: FaqItem[] = [
  {
    q: 'Sixabiso esihlalo?',
    a: 'R1000 ngomkhweli ngamnye. Oku kuquka isihlalo sakho nengxowa enye eqhelekileyo.',
  },
  {
    q: 'Niyawisa kufutshane namakhaya?',
    a: 'Ewe. Sihamba umgca weKapa–iMpuma Koloni kwaye siwisa / sithatha kufutshane ekhaya ngokukhuselekileyo. Khetha indawo yakho ufake idolophu / isitrato xa ubhukisha.',
  },
  {
    q: 'Ndingathwala umthwalo omninzi?',
    a: 'Ingxowa enye eqhelekileyo iqukiwe. Umthwalo ongezelelweyo awukho ngoku — nceda uhambe ulula okanye uqhagamshelane nathi.',
  },
  {
    q: 'Ndihlawula njani?',
    a: 'Hlawula nge-EFT usebenzisa inombolo yokubhukisha njengereferensi, emva koko thumela ubungqina nge-WhatsApp. Ikhadi (Yoco) iyeza. Izihlalo ezingahlawulwanga zigcinwa ixesha elithile.',
  },
  {
    q: 'Ndingarhoxisa ibhukisho?',
    a: 'Sebenzisa “Fumana ibhukisho” ukucela ukurhoxisa okanye ukutshintsha phambi koLwesithathu ngo-18:00 kwiveki yakho yohambo. Iqela lethu liyaqinisekisa nge-WhatsApp.',
  },
  {
    q: 'Abantwana bangahamba?',
    a: 'Ewe — abantwana bafuna isihlalo sabo ngexabiso elipheleleyo. Qinisekisa nathi xa ubhukisha.',
  },
  {
    q: 'Nisebenzisa esiphi isithuthi?',
    a: 'I-Toyota Coaster enezihlalo ezingama-22, egcinwe kakuhle yohambo olude phakathi kweKapa neMpuma Koloni.',
  },
  {
    q: 'Nisuka nini?',
    a: 'NgoLwesihlanu sisuka eKapa ngo-06:00 siya eMpuma Koloni. NgeCawa sisuka eMpuma Koloni ngo-06:00 siya eKapa.',
  },
]

const af: FaqItem[] = [
  {
    q: 'Hoeveel kos \'n sitplek?',
    a: 'R1000 per passasier. Dit sluit jou sitplek en een standaard sak in.',
  },
  {
    q: 'Laai julle naby huise af?',
    a: 'Ja. Ons ry die Kaapstad–Oos-Kaap korridor en reël optel/aflaai so naby as veilig moontlik aan die huis. Kies jou area en vul voorstad/straatbesonderhede in wanneer jy bespreek.',
  },
  {
    q: 'Hoeveel bagasie mag ek bring?',
    a: 'Een standaard sak is ingesluit. Ekstra bagasie is tans nie beskikbaar nie — reis lig of kontak ons.',
  },
  {
    q: 'Hoe betaal ek?',
    a: 'Betaal per EFT met jou besprekingsnommer as verwysing, en WhatsApp dan bewys van betaling. Kaart (Yoco) kom binnekort. Onbetaalde sitplekke word vir \'n beperkte tyd gehou.',
  },
  {
    q: 'Kan ek kanselleer?',
    a: 'Gebruik “Vind bespreking” om kansellasie of verandering te versoek voor Woensdag 18:00 van jou reisweek. Ons span bevestig via WhatsApp.',
  },
  {
    q: 'Kan kinders reis?',
    a: 'Ja — kinders benodig hul eie sitplek teen volle tarief. Bevestig baba- en kindersitplekke by ons wanneer jy bespreek.',
  },
  {
    q: 'Watter voertuig gebruik julle?',
    a: '\'n Gemaklike 22-sitplek Toyota Coaster vir langafstand-reis tussen Kaapstad en die Oos-Kaap.',
  },
  {
    q: 'Wanneer vertrek julle?',
    a: 'Vrydae vertrek Kaapstad om 06:00 na die Oos-Kaap. Sondae vertrek die Oos-Kaap om 06:00 na Kaapstad.',
  },
]

const map: Record<AppLocale, FaqItem[]> = { en, xh, af }

export function faqForLocale(locale: AppLocale): FaqItem[] {
  return map[locale] ?? en
}
