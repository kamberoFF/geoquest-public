import type { LegalSection } from "@/components/legal-document";
import { SUPPORT_EMAIL } from "@/constants/links";
import type { Locale } from "@/lib/locale-preference";

const supportEmail = SUPPORT_EMAIL || "support@example.com";

// ---------------------------------------------------------------------------
// English — sourced from NEW_T&C_EN.txt
// ---------------------------------------------------------------------------

const enTermsSections: LegalSection[] = [
  {
    id: 1,
    title: "Acceptance of Terms",
    content:
      'By downloading, installing, or using the GeoQuest mobile or web application ("the App"), you agree to be bound by these Terms & Conditions. Please read them carefully before using the App. If you do not agree with any part of these terms, you must not use the App.\n\nGeoQuest is developed and maintained by Emilio Kamberov ("the Developer", "we", "us", or "our"). The App is provided free of charge for personal use as described herein.',
  },
  {
    id: 2,
    title: "Intellectual Property",
    content:
      "The App, including all content, design, graphics, user interface, trademarks, logos, and underlying code, is the intellectual property of Emilio Kamberov. You are granted a limited, non-exclusive, non-transferable licence to use the App solely for personal, non-commercial purposes.\n\nYou are expressly prohibited from:\n\n• Copying, modifying, or creating derivative works of the App or any part thereof;\n• Attempting to extract, decompile, or reverse-engineer the App's source code;\n• Translating or adapting the App into other languages or formats without prior written consent;\n• Using any trademarks, logos, or branding associated with GeoQuest without authorisation",
  },
  {
    id: 3,
    title: "User Accounts & Authentication",
    content: `An account is required to access and use GeoQuest. You may register using:\n\n• Email address and password;\n• Google or Facebook sign-in (where available);\n• An anonymous account, which does not require any personally identifiable information.\n\nYou are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. You must notify us immediately of any unauthorised use of your account at ${supportEmail}.\n\nYou agree to provide accurate and complete information when creating a named account and to keep this information up to date. We reserve the right to suspend or terminate accounts that violate these Terms.`,
  },
  {
    id: 4,
    title: "Age Requirement",
    content:
      "GeoQuest is intended for users aged 13 and above. By using the App, you confirm that you are at least 13 years of age. If you are under 13, you must not use the App or provide any personal information. We do not knowingly collect personal data from children under 13. If we become aware that such data has been collected, we will delete it promptly.\n\nIf you are between 13 and 18 years of age, we recommend that a parent or guardian review these Terms and the Privacy Policy before you use the App.",
  },
  {
    id: 5,
    title: "User-Generated Content",
    content:
      "GeoQuest allows you to upload photos and add location data, trip logs, and other content (\"User Content\"). By submitting User Content, you grant the Developer a non-exclusive, royalty-free licence to store, process, and display your content solely to provide the App's functionality.\n\nYou are solely responsible for all User Content you submit. You agree not to upload content that is:\n\n• Unlawful, harmful, defamatory, or infringing on any third party's rights;\n• False, misleading, or fraudulent;\n• Containing viruses, malware, or other harmful code.\n\nWe reserve the right to remove any User Content that violates these Terms without prior notice.",
  },
  {
    id: 6,
    title: "Location & Data Usage",
    content:
      "GeoQuest uses your device's GPS and location services to provide core features including map pins, trip route logging, and location-based metrics. By using the App, you consent to the collection and processing of your location data as described in our Privacy Policy.\n\nYou may disable location services at any time through your device settings; however, doing so will limit or prevent access to core App functionality.",
  },
  {
    id: 7,
    title: "Third-Party Services",
    content:
      "GeoQuest integrates the following third-party services, each governed by their own Terms and Conditions:\n\n• Google Maps / react-native-maps – used to render the interactive map within the App. On iOS devices, the react-native-maps library may use Apple Maps as the underlying provider.\n• Supabase – used for authentication, database, and backend services (Supabase Terms of Service).\n• Google Sign-In & Facebook Login – optional social authentication providers.\n• Vercel – hosts our web interface and provides Analytics and Speed Insights for performance monitoring.\n\nWe are not responsible for the practices, content, or privacy policies of any third-party services. We encourage you to review their respective terms and policies before use.",
  },
  {
    id: 8,
    title: "Internet Connectivity",
    content:
      "Certain features of GeoQuest require an active internet connection, either via Wi-Fi or your mobile data network. The Developer cannot be held responsible for the App not functioning at full capacity if you do not have access to an internet connection.\n\nIf you are using the App outside of your home region, please be aware that roaming data charges from your mobile provider may apply. You accept responsibility for any such charges, including roaming charges incurred while using the App abroad.",
  },
  {
    id: 9,
    title: "Disclaimer of Warranties",
    content:
      'GeoQuest is provided "as is" and "as available" without warranties of any kind, either express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, or non-infringement.\n\nThe Developer does not warrant that:\n\n• The App will be uninterrupted, error-free, or free from viruses or other harmful components;\n• Location, route, or metric data provided by the App will always be accurate or complete;\n• Third-party data or services relied upon by the App will be consistently available.\n\nWe accept no liability for any loss, direct or indirect, arising from reliance on any data or functionality provided by the App.',
  },
  {
    id: 10,
    title: "Device Security",
    content:
      "You are responsible for keeping your device and your GeoQuest account secure. We strongly advise against jailbreaking or rooting your device, as doing so may compromise security features, expose the device to malware, and cause the App to malfunction or cease operating entirely. The Developer accepts no liability for issues arising from the use of a modified device.",
  },
  {
    id: 11,
    title: "App Updates & Termination",
    content:
      "The Developer may release updates to GeoQuest from time to time. We encourage you to keep the App updated to benefit from improvements, bug fixes, and security patches. Continued use of the App following an update constitutes acceptance of any revised Terms.\n\nWe reserve the right to modify, suspend, or discontinue the App, or any part thereof, at any time and without prior notice. Upon termination:\n\n• Your licence to use the App will end immediately;\n• You must cease using and, if required, delete the App from your device",
  },
  {
    id: 12,
    title: "Limitation of Liability",
    content:
      "To the fullest extent permitted by applicable law, Emilio Kamberov shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of, or inability to use, the App, including but not limited to loss of data, personal injury, or property damage.",
  },
  {
    id: 13,
    title: "Governing Law",
    content:
      "These Terms & Conditions are governed by and construed in accordance with the laws of the Republic of Bulgaria and applicable European Union regulations, including the General Data Protection Regulation (GDPR). Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the competent courts of Bulgaria.",
  },
  {
    id: 14,
    title: "Changes to These Terms",
    content:
      "We may update these Terms & Conditions from time to time. Any changes will be posted with an updated effective date. We encourage you to review these Terms periodically. Continued use of the App after changes are posted constitutes your acceptance of the revised Terms.",
  },
  {
    id: 15,
    title: "Contact Us",
    content: `If you have any questions or concerns about these Terms & Conditions, please contact us:\n\nPrimary: ${supportEmail}`,
  },
];

// ---------------------------------------------------------------------------
// Bulgarian — sourced from NEW_T&C_BG.txt
// ---------------------------------------------------------------------------

const bgTermsSections: LegalSection[] = [
  {
    id: 1,
    title: "Приемане на условията",
    content:
      'С изтеглянето, инсталирането или използването на мобилното или уеб приложение GeoQuest („Приложението"), вие се съгласявате да бъдете обвързани от настоящите Общи условия. Моля, прочетете ги внимателно, преди да използвате Приложението. Ако не сте съгласни с някоя част от тях, не трябва да използвате Приложението.\n\nGeoQuest е разработено и поддържано от Емилио Камберов („Разработчикът", „ние", „нас" или „наш"). Приложението се предоставя безплатно за лично ползване.',
  },
  {
    id: 2,
    title: "Интелектуална собственост",
    content:
      "Приложението, включително цялото съдържание, дизайн, графики, потребителски интерфейс, търговски марки и основен код, е интелектуална собственост на Емилио Камберов. На вас се предоставя ограничен, неизключителен, непрехвърлим лиценз за използване на Приложението единствено за лични, нетърговски цели.\n\nИзрично ви е забранено:\n\n• Да копирате, изменяте или създавате производни творби на Приложението или негова част;\n• Да извличате, декомпилирате или обръщате инженеринга на изходния код на Приложението;\n• Да превеждате или адаптирате Приложението на други езици без предварително писмено съгласие;\n• Да използвате търговските марки или брандинга на GeoQuest без разрешение.",
  },
  {
    id: 3,
    title: "Потребителски акаунти и аутентикация",
    content: `За да използвате GeoQuest, е необходим акаунт. Можете да се регистрирате чрез:\n\n• Имейл адрес и парола;\n• Влизане чрез Google или Facebook (където е налично);\n• Анонимен акаунт, който не изисква лични данни.\n\nВие носите отговорност за поверителността на акаунта си и за всички дейности, предприети чрез него. При неразрешено използване на акаунта ви, моля ни уведомете незабавно на ${supportEmail}.\n\nСъгласявате се да предоставяте точна и пълна информация при създаване на акаунт и да я поддържате актуална. Запазваме си правото да спрем или прекратим акаунти, нарушаващи настоящите условия.`,
  },
  {
    id: 4,
    title: "Изискване за възраст",
    content:
      "GeoQuest е предназначено за потребители на 13 и повече години. С използването на Приложението потвърждавате, че сте на най-малко 13 години. Ако сте на под 13 години, не трябва да използвате Приложението.\n\nАко сте на възраст между 13 и 18 години, препоръчваме родител или настойник да прегледат настоящите Условия и Политиката за поверителност преди употреба.",
  },
  {
    id: 5,
    title: "Съдържание, генерирано от потребителя",
    content:
      'GeoQuest ви дава възможност да качвате снимки и да добавяте местоположения, маршрути и друго съдържание („Потребителско съдържание"). Като изпращате такова съдържание, предоставяте на Разработчика неизключителен, безвъзмезден лиценз за съхраняване, обработка и показване на съдържанието ви единствено за целите на Приложението.\n\nВие сте единствено отговорни за изпратеното от вас съдържание. Съгласявате се да не качвате съдържание, което е:\n\n• Незаконно, вредно, клеветническо или нарушаващо права на трети лица;\n• Невярно, ввеждащо в заблуждение или измамническо;\n• Съдържащо вируси, злонамерен код или други вредни програми.\n\nЗапазваме си правото да премахнем всяко съдържание, което нарушава настоящите условия, без предупреждение.',
  },
  {
    id: 6,
    title: "Местоположение и данни",
    content:
      "GeoQuest използва GPS и услуги за местоположение на вашето устройство за основни функции като маркиране на картата, запис на маршрут и метрики въз основа на местоположението. С използването на Приложението се съгласявате със събирането и обработката на данните ви за местоположение, както е описано в Политиката за поверителност.\n\nМожете да изключите разрешенията за местоположение по всяко време чрез настройките на устройството си, но това ще ограничи или възпрепятства достъпа до основни функции.",
  },
  {
    id: 7,
    title: "Услуги на трети лица",
    content:
      "GeoQuest интегрира следните услуги на трети лица, всяка от които се регулира от собствените си условия:\n\n• Google Maps / react-native-maps – използва се за интерактивната карта. На iOS устройства може да се използва Apple Maps;\n• Supabase – използва се за аутентикация, база данни и бързърни услуги (Общи условия на Supabase);\n• Google Sign-In и Facebook Login – незадължителни опции за влизане;\n• Vercel – хостира уеб интерфейса и предоставя Analytics и Speed Insights за мониторинг на производителността.\n\nНие не носим отговорност за практиките, съдържанието или политиките за поверителност на услугите на трети лица. Насърчаваме ви да прегледате техните условия преди употреба.",
  },
  {
    id: 8,
    title: "Интернет връзка",
    content:
      "Някои функции на GeoQuest изискват активна интернет връзка. Разработчикът не носи отговорност за проблеми с връзката или възникнали разходи за мобилен дата трафик, включително роуминг такси. Използването на Приложението в чужбина е изцяло ваша отговорност.",
  },
  {
    id: 9,
    title: "Отричане от гаранции",
    content:
      "GeoQuest се предоставя във вида, в който е, без каквито и да е гаранции. Разработчикът не гарантира, че:\n\n• Приложението ще функционира без прекъсване, грешки или вируси;\n• Данните за местоположение, маршрути или метрики ще бъдат винаги точни;\n• Услугите на трети лица ще бъдат непрекъснато налични.\n\nНе носим отговорност за загуби, преки или косвени, произтичащи от разчитането на данни или функционалности на Приложението.",
  },
  {
    id: 10,
    title: "Сигурност на устройството",
    content:
      "Вие носите отговорност за сигурността на устройството и акаунта си. Настоятелно не се препоръчва да извършвате джейлбрейк или рут на устройството си, тъй като това може да компрометира защитните функции и да наруши нормалната работа на Приложението. Разработчикът не носи отговорност за проблеми, възникнали от използване на модифицирано устройство.",
  },
  {
    id: 11,
    title: "Актуализации и прекратяване",
    content:
      "Разработчикът може да пуска актуализации от време на време. Насърчаваме ви да поддържате Приложението актуализирано. Продълженото използване след актуализация означава приемане на променените условия.\n\nЗапазваме си правото да променим, спрем или прекратим Приложението по всяко време без предварително уведомление. При прекратяване:\n\n• Лицензът ви за използване на Приложението се прекратява незабавно;\n• Трябва да престанете да използвате Приложението и ако е необходимо – да го изтриете от устройството си.",
  },
  {
    id: 12,
    title: "Ограничаване на отговорността",
    content:
      "Доколкото е разрешено от приложимото право, Емилио Камберов не носи отговорност за индиректни, случайни, специални, последващи или наказателни вреди, произтичащи от използването или невъзможността да използвате Приложението, включително загуба на данни, лична повреда или имуществени щети.",
  },
  {
    id: 13,
    title: "Приложимо право",
    content:
      "Настоящите Общи условия се уреждат и тълкуват съгласно законодателството на Република България и приложимите регулации на Европейския съюз, включително GDPR. Всички спорове ще бъдат под юрисдикцията на компетентните български съдилища.",
  },
  {
    id: 14,
    title: "Промени в Общите условия",
    content:
      "Можем да актуализираме настоящите Общи условия от време на време. Промените ще бъдат публикувани с актуализирана дата. Продължаването на използването на Приложението след публикуване на промените означава приемането им.",
  },
  {
    id: 15,
    title: "Свържете с нас",
    content: `Ако имате въпроси или притеснения относно настоящите Общи условия, свържете се с нас:\n\nОсновен: ${supportEmail}`,
  },
];

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const termsContentByLocale: Record<Locale, LegalSection[]> = {
  en: enTermsSections,
  bg: bgTermsSections,
};
