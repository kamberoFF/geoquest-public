import type { LegalSection } from "@/components/legal-document";
import { SUPPORT_EMAIL } from "@/constants/links";
import type { Locale } from "@/lib/locale-preference";

const supportEmail = SUPPORT_EMAIL || "support@example.com";

// ---------------------------------------------------------------------------
// English — sourced from NEW_PP_EN.txt (effective 2026-01-01)
// ---------------------------------------------------------------------------

const enPrivacySections: LegalSection[] = [
  {
    id: 1,
    title: "Introduction",
    content:
      'Emilio Kamberov ("the Developer", "we", "us", or "our") built GeoQuest as a free mobile and web application. This Privacy Policy explains how we collect, use, store, and disclose personal information when you use GeoQuest ("the App") on iOS, Android, or via our web interface.\n\nBy using the App, you agree to the collection and use of your information in accordance with this policy. The terms used herein have the same meanings as in our Terms & Conditions unless otherwise defined.',
  },
  {
    id: 2,
    title: "Information We Collect",
    subsections: [
      {
        id: "2.1",
        title: "Account Information",
        content:
          "When you create a named account, we collect:\n\n• Email address;\n• Display name (if provided);\n• Authentication tokens from third-party providers (Google, Facebook) if you choose to sign in via those services.\n\nIf you choose to use an anonymous account, no personally identifiable information is collected at sign-up. Anonymous accounts are managed through Supabase's anonymous authentication system.",
      },
      {
        id: "2.2",
        title: "Location Data",
        content:
          "GeoQuest collects GPS and location data from your device while you use core features such as trip logging, map pinning, and route tracking. This data is used to:\n\n• Record and display your travel routes and visited locations;\n• Generate distance, duration, and other trip metrics;\n• Place location-tagged photos on the map.\n\nLocation data is stored in association with your account. You may disable location permissions in your device settings at any time, though this will restrict core functionality.",
      },
      {
        id: "2.3",
        title: "Photos & Media",
        content:
          "GeoQuest allows you to upload photos and attach them to specific locations on your map. Uploaded photos are stored and associated with your account and the location data you have provided. We do not access your device's photo library beyond images you explicitly choose to upload.",
      },
      {
        id: "2.4",
        title: "Usage & Analytics Data",
        content:
          "We collect anonymised usage and performance data to understand how the App is used and to improve its stability, speed, and features. This includes:\n\n• Features accessed and frequency of use;\n• Session duration and navigation patterns;\n• App performance, load times, and crash reports;\n• Web analytics data (page views, referral sources, device/browser type) collected via Vercel Analytics.\n\nAll analytics data is processed in an aggregated, non-personally identifiable format. We do not sell, license, or share this data with advertisers or data brokers.",
      },
      {
        id: "2.5",
        title: "Log Data",
        content:
          "In the event of an error or crash, the App may automatically collect log data from your device. This may include your device's Internet Protocol (IP) address, device name, operating system version, app configuration at the time of the error, and the date and time of your use of the App.",
      },
    ],
  },
  {
    id: 3,
    title: "How We Use Your Information",
    content:
      "We use the information we collect for the following purposes:\n\n• To provide, maintain, and improve the core features of GeoQuest;\n• To authenticate your identity and manage your account;\n• To store and display your trips, routes, photos, and location data;\n• To calculate and present travel metrics derived from your logged data;\n• To identify and resolve technical issues, monitor performance, and prevent abuse;\n• To analyse usage patterns and improve user experience.\n\nWe do not sell, trade, or rent your personal information to third parties. We will not use your data for purposes beyond those described in this policy without your explicit consent.",
  },
  {
    id: 4,
    title: "Legal Basis for Processing (GDPR)",
    content:
      "As GeoQuest is operated from within the European Union, we process your personal data in accordance with the General Data Protection Regulation (GDPR). Our legal bases for processing are:\n\n• Performance of a contract – processing your account data and location data is necessary to deliver the App's core features as agreed when you accepted our Terms & Conditions;\n• Legitimate interests – collecting crash, performance, and analytics data to maintain and improve App stability, security, and user experience;\n• Consent – for any optional features or data processing beyond the above, where we will seek your explicit consent.",
  },
  {
    id: 5,
    title: "Third-Party Services",
    content:
      "GeoQuest uses the following third-party services that may collect information used to identify you. Each is governed by its own privacy policy:\n\n• Google Maps / react-native-maps – renders the interactive map and may process location data. On iOS, Apple Maps may be used as the underlying provider. (Google Privacy Policy)\n• Supabase – provides backend, database, and authentication infrastructure. Your account data and content are stored on Supabase servers. (Supabase Privacy Policy)\n• Google Sign-In – optional social authentication. (Google Privacy Policy)\n• Facebook Login – optional social authentication. (Meta Privacy Policy)\n• Vercel – hosts our web interface and provides Analytics and Speed Insights for performance monitoring and usage statistics. Vercel's tools collect anonymised, non-PII data by default. (Vercel Privacy Policy)\n\nThese third parties are obligated not to disclose or use your information for any purpose other than to provide the services assigned to them on our behalf. Some data may be processed outside the EEA; where applicable, we rely on Standard Contractual Clauses or adequacy decisions.",
  },
  {
    id: 6,
    title: "Cookies & Tracking Technologies",
    content:
      "The App itself does not use cookies directly for tracking. However, Vercel Analytics, Speed Insights, and certain third-party integrations may use cookies, local storage, or similar technologies to collect anonymised usage and performance data. You can manage or restrict these through your device or browser settings.",
  },
  {
    id: 7,
    title: "Data Retention",
    content:
      "We retain your personal data for as long as your account remains active or as necessary to provide you with the App's services. If you request account deletion, we will delete or anonymise your personal data within a reasonable period, unless retention is required by applicable law.\n\nAnonymous accounts and their associated data (trips, photos, routes) may be deleted if inactive for an extended period without prior notice.",
  },
  {
    id: 8,
    title: "Your Rights Under GDPR",
    content: `If you are located in the European Economic Area, you have the following rights regarding your personal data:\n\n• Right of access;\n• Right to rectification;\n• Right to erasure ("right to be forgotten");\n• Right to restriction of processing;\n• Right to data portability – you may request a copy of your personal data in a standard, machine-readable format. Export requests will be processed manually and fulfilled within 30 days in compliance with GDPR.\n• Right to object.\n\nTo exercise any of these rights, please contact us at ${supportEmail}. We will respond within 30 days in accordance with GDPR requirements. You also have the right to lodge a complaint with your national data protection authority.`,
  },
  {
    id: 9,
    title: "Children's Privacy",
    content: `GeoQuest is not directed at children under the age of 13. We do not knowingly collect personally identifiable information from children under 13. If we become aware that a child under 13 has provided us with personal information, we will immediately delete it from our systems.\n\nIf you are a parent or guardian and believe that your child has provided us with personal information without your consent, please contact us at ${supportEmail} so that we can take the necessary action.\n\nUsers between the ages of 13 and 18 are encouraged to use the App with the knowledge and guidance of a parent or guardian.`,
  },
  {
    id: 10,
    title: "Security",
    content:
      "We take the security of your personal information seriously. GeoQuest uses commercially reasonable measures to protect your data, including encrypted data transmission and secure backend infrastructure provided by Supabase.\n\nHowever, no method of transmission over the internet or electronic storage is 100% secure. While we strive to protect your data, we cannot guarantee its absolute security. You are responsible for keeping your account credentials confidential.\n\nWe strongly advise against jailbreaking or rooting your device, as this may compromise the security of your data and affect the App's ability to function correctly.",
  },
  {
    id: 11,
    title: "Links to Other Sites",
    content:
      "The App may contain links to external websites or services that are not operated by us. If you click on a third-party link, you will be directed to that site. We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party sites or services. We strongly advise you to review their privacy policies before providing any personal information.",
  },
  {
    id: 12,
    title: "Changes to This Privacy Policy",
    content:
      "We may update this Privacy Policy from time to time. Changes will be posted with an updated effective date. You are advised to review this page periodically. Continued use of the App after changes are posted constitutes your acceptance of the revised policy.",
  },
  {
    id: 13,
    title: "Contact Us",
    content: `If you have any questions, concerns, or requests regarding this Privacy Policy or your personal data, please contact us:\n\n• Primary: ${supportEmail}`,
  },
];

// ---------------------------------------------------------------------------
// Bulgarian — sourced from NEW_PP_BG.txt (effective 2026-01-01)
// ---------------------------------------------------------------------------

const bgPrivacySections: LegalSection[] = [
  {
    id: 1,
    title: "Въведение",
    content:
      'Емилио Камберов ("Разработчикът", "ние", "нас" или "наш") създаде GeoQuest като безплатно мобилно и уеб приложение. Настоящата Политика за поверителност обяснява какви лични данни събираме, използваме, съхраняваме и разкриваме, когато използвате GeoQuest ("Приложението") на устройства с iOS, Android или чрез нашия уеб интерфейс.\n\nС използването на Приложението се съгласявате със събирането и обработката на вашите данни съгласно тази политика. Термините, използвани тук, имат същите значения като в нашите Общи условия, освен ако не е посочено друго.',
  },
  {
    id: 2,
    title: "Какви данни събираме",
    subsections: [
      {
        id: "2.1",
        title: "Информация за акаунт",
        content:
          "При създаване на персонализиран акаунт събираме:\n\n• Имейл адрес;\n• Показвано име (ако е предоставено);\n• Токени за аутентикация от трети страни (Google, Facebook), ако изберете този метод.\n\nАко изберете анонимен акаунт, не се събира лично идентифицираща информация. Анонимните акаунти се управляват чрез системата за анонимна автентикация на Supabase.",
      },
      {
        id: "2.2",
        title: "Данни за местоположение",
        content:
          "GeoQuest събира GPS данни и данни за местоположение от вашето устройство при използване на основни функции като запис на маршрут, маркиране на картата и следене на маршрута. Тези данни се използват за:\n\n• Запис и изобразяване на маршрути и посетени места;\n• Изчисляване на разстояние, времетраене и други метрики;\n• Поставяне на снимки с геотаг на картата.\n\nДанните за местоположение се съхраняват във връзка с вашия акаунт. Можете да деактивирате разрешенията за местоположение по всяко време чрез настройките на устройството си, но това ще ограничи основната функционалност.",
      },
      {
        id: "2.3",
        title: "Снимки и медия",
        content:
          "GeoQuest ви позволява да качвате снимки и да ги прикачвате към конкретни места на картата. Качените снимки се съхраняват и свързват с вашия акаунт и предоставените от вас данни за местоположение. Ние нямаме достъп до фотогалерията ви, освен до снимките, които изрично изберете да качите.",
      },
      {
        id: "2.4",
        title: "Данни за използване и аналитика",
        content:
          "Събираме анонимизирани данни за използване и производителност, за да разберем по-добре как се използва Приложението и да подобрим неговата стабилност, скорост и функции. Това включва:\n\n• Използвани функции и честота на използване;\n• Продължителност на сесията и навигационни модели;\n• Данни за производителност, време за зареждане и сривове на Приложението;\n• Уеб аналитични данни (прегледи на страници, източници на препратки, тип устройство/браузър), събрани чрез Vercel Analytics.\n\nВсички аналитични данни се обработват в агрегиран, неперсонализиран формат. Не продаваме, лицензираме или споделяме тези данни с рекламодатели или данъчни брокери.",
      },
      {
        id: "2.5",
        title: "Регистрационни данни",
        content:
          "При грешка или срив Приложението може автоматично да събере регистрационни данни от вашето устройство, включително IP адрес, название на устройството, версия на ОС, конфигурация на Приложението по време на събитието и дата/час на използване.",
      },
    ],
  },
  {
    id: 3,
    title: "Как използваме вашата информация",
    content:
      "Използваме събраната информация за:\n\n• Предоставяне, поддържане и подобряване на основните функции на GeoQuest;\n• Аутентикация и управление на акаунта ви;\n• Съхраняване и показване на пътувания, маршрути, снимки и данни за местоположение;\n• Изчисляване и представяне на метрики за пътуването;\n• Откриване и решаване на технически проблеми, мониторинг на производителността и предотвратяване на злоупотреби;\n• Анализ на моделите на използване за подобряване на потребителското изживяване.\n\nНие не продаваме, не търгуваме и не отдаваме под наем личните ви данни на трети страни. Няма да използваме вашите данни за цели, извън описаните в тази политика, без изричното ви съгласие.",
  },
  {
    id: 4,
    title: "Правно основание за обработка (GDPR)",
    content:
      "Тъй като GeoQuest се оперира от територията на Европейския съюз, обработваме вашите данни съгласно Общия регламент за защита на данните (GDPR). Правните основания за обработка са:\n\n• Изпълнение на договор – обработката на акаунт данни и данни за местоположение е необходима за предоставяне на услугите, съгласно приетите Общи условия;\n• Законни интереси – събиране на данни за сривове, производителност и аналитика за поддържане и подобряване на стабилността, сигурността и потребителското изживяване;\n• Съгласие – за всяка допълнителна обработка, за която ще изискваме явно съгласие от ваша страна.",
  },
  {
    id: 5,
    title: "Услуги на трети лица",
    content:
      "GeoQuest използва следните услуги на трети лица, всяка от които се регулира от собствената си политика за поверителност:\n\n• Google Maps / react-native-maps – рендира интерактивната карта, може да обработва данни за местоположение. На iOS може да се използва Apple Maps. (Политика за поверителност на Google)\n• Supabase – осигурява бързър, базата данни и аутентикацията. Данните ви се съхраняват на сървърите на Supabase. (Политика за поверителност на Supabase)\n• Google Sign-In – незадължително влизане чрез Google. (Политика за поверителност на Google)\n• Facebook Login – незадължително влизане чрез Facebook. (Политика за поверителност на Meta)\n• Vercel – хостира нашия уеб интерфейс и предоставя Analytics и Speed Insights за мониторинг на производителността и използването. Инструментите на Vercel събират анонимизирани данни по подразбиране. (Политика за поверителност на Vercel)\n\nТези трети страни са задължени да не разкриват или използват вашата информация за цели, различни от предоставянето на услугите, възложени им от наше име. Част от данните могат да се обработват извън ЕИП; където е приложимо, разчитаме на Стандартни договорни клаузи или решения за адекватност.",
  },
  {
    id: 6,
    title: "Бисквитки и технологии за проследяване",
    content:
      "Приложението не използва бисквитки директно за проследяване. Обаче Vercel Analytics, Speed Insights и някои интегрирани библиотеки могат да използват бисквитки, локално хранилище или подобни технологии за събиране на анонимизирани данни за използване и производителност. Можете да управлявате или ограничите тези технологии чрез настройките на устройството или браузъра си.",
  },
  {
    id: 7,
    title: "Съхраняване на данни",
    content:
      "Съхраняваме вашите лични данни докато акаунтът ви е активен или доколкото е необходимо за предоставяне на услугите. Ако поискате изтриване на акаунта, ще изтрием или анонимизираме данните ви в разумен срок, освен ако не се изисква от приложимото право.\n\nАнонимните акаунти и свързаните с тях данни (пътувания, снимки, маршрути) могат да бъдат изтрити при продължителна неактивност без предварително уведомление.",
  },
  {
    id: 8,
    title: "Вашите права по GDPR",
    content: `Ако се намирате в Европейското икономическо пространство, имате следните права:\n\n• Право на достъп;\n• Право на корекция;\n• Право на изтриване ("право да бъдеш забравен");\n• Право на ограничаване на обработката;\n• Право на преносимост – можете да поискате копие на личните си данни в стандартен, машинно-четим формат. Заявките за експорт ще бъдат обработени ръчно и изпълнени в рамките на 30 дни съгласно GDPR.\n• Право на възражение.\n\nЗа да упражнявате правата си, свържете се с нас на ${supportEmail}. Ще отговорим в рамките на 30 дни съгласно GDPR. Имате право да подадете жалба до националния орган за защита на данните (Комисия за защита на личните данни на РБ).`,
  },
  {
    id: 9,
    title: "Поверителност на децата",
    content: `GeoQuest не е предназначено за деца под 13 години. Не събираме съзнателно лични данни от деца под 13. Ако разберем, че дете под 13 години е предоставило лични данни, ще ги изтрием незабавно.\n\nАко сте родител или настойник и смятате, че детето ви е предоставило данни без съгласие, свържете се с нас на ${supportEmail}.\n\nПотребителите между 13 и 18 години се насърчават да използват Приложението със знанието и напътствията на родител или настойник.`,
  },
  {
    id: 10,
    title: "Сигурност",
    content:
      "Прилагаме търговски приемливи мерки за защита на данните ви, включително криптиране при пренос и сигурна инфраструктура от Supabase.\n\nНяма метод на пренос или съхранение, който да е 100% сигурен. Вие носите отговорност за поверителността на акаунт данните си.\n\nНастоятелно препоръчваме да не извършвате джейлбрейк или рут на устройството си, тъй като това може да компрометира сигурността и да наруши работата на Приложението.",
  },
  {
    id: 11,
    title: "Връзки към други сайтове",
    content:
      "Приложението може да съдържа връзки към външни сайтове или услуги, които не се управляват от нас. Препоръчваме да прегледате техните политики за поверителност, преди да предоставяте лична информация.",
  },
  {
    id: 12,
    title: "Промени в Политиката за поверителност",
    content:
      "Можем да актуализираме тази Политика от време на време. Промените ще бъдат публикувани с актуализирана дата. Продължаването на използването на Приложението след публикуване на промените означава приемането им.",
  },
  {
    id: 13,
    title: "Свържете се с нас",
    content: `Ако имате въпроси, запитвания или притеснения относно тази Политика или личните ви данни, свържете се с нас:\n\n• Основен: ${supportEmail}`,
  },
];

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const privacyContentByLocale: Record<Locale, LegalSection[]> = {
  en: enPrivacySections,
  bg: bgPrivacySections,
};
