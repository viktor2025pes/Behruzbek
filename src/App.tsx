/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Menu,
  RotateCcw,
  Search,
  Send,
  User,
  Users,
  X,
} from 'lucide-react';

type PageId = 'home' | 'events' | 'venues' | 'submit';
type EventType = 'Hackathon' | 'Forum' | 'Tech Week' | 'Meetup' | 'Workshop';
type CityOption = 'Toshkent' | 'Samarqand' | 'Buxoro' | 'Andijon' | 'Onlayn';
type PriceType = 'Bepul' | 'Pullik';
type DateRangeFilter = 'Barchasi' | 'Shu hafta' | 'Shu oy';

interface TechEvent {
  id: string;
  title: string;
  type: EventType;
  dateOffsetDays: number;
  time: string;
  city: CityOption;
  venue: string;
  shortDescription: string;
  fullDescription: string;
  priceType: PriceType;
  priceLabel: string;
  organizer: string;
}

interface VenueItem {
  id: string;
  name: string;
  city: Exclude<CityOption, 'Onlayn'>;
  capacity: string;
  capacityNum: number;
  estimatedPrice: string;
  features: string;
  address: string;
  accentTone: 'navy' | 'aqua' | 'slate' | 'deep';
}

const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
];

const UZ_WEEKDAYS = [
  'Yakshanba',
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

function getEventDate(offsetDays: number): Date {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  const d = new Date(base);
  d.setDate(base.getDate() + offsetDays);
  return d;
}

function formatUzDate(date: Date): string {
  return `${date.getDate()} ${UZ_MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
}

function formatUzShortDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = UZ_MONTHS[date.getMonth()].slice(0, 3);
  return `${day} ${month}`;
}

function formatUzFullDate(date: Date): string {
  return `${UZ_WEEKDAYS[date.getDay()]}, ${date.getDate()} ${UZ_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function toIcsDate(date: Date, timeStr: string): string {
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = Number(hoursStr) || 10;
  const minutes = Number(minutesStr) || 0;
  const dt = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
}

function downloadEventIcs(event: TechEvent, eventDate: Date) {
  const start = toIcsDate(eventDate, event.time);
  const endDate = new Date(eventDate);
  const [h, m] = event.time.split(':').map(Number);
  const endTime = `${String(Math.min((h || 10) + 3, 23)).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}`;
  const end = toIcsDate(endDate, endTime);

  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Techgallery Uzbekistan//IT Events Calendar//UZ',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@techgallery.uz`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(`${event.fullDescription} | Tashkilotchi: ${event.organizer}`)}`,
    `LOCATION:${escapeIcs(`${event.venue}, ${event.city}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const EVENTS_DATA: TechEvent[] = [
  {
    id: 'tashkent-ai-llm-hackathon',
    title: 'Tashkent AI & LLM Hackathon',
    type: 'Hackathon',
    dateOffsetDays: 2,
    time: '09:30',
    city: 'Toshkent',
    venue: 'IT Park Tashkent, B-blok',
    shortDescription:
      "O'zbek tili uchun sun'iy intellekt va katta til modellari asosida amaliy mahsulotlar yaratish bo'yicha 48 soatlik marafon.",
    fullDescription:
      "Tashkent AI & LLM Hackathon dasturchilar, ML muhandislari va dizaynerlarni 48 soat davomida o'zbek tilidagi aqlli yordamchilar, ta'lim va fintech yechimlarini yaratish uchun birlashtiradi. Ishtirokchilarga mentorlik sessiyalari, bulutli GPU resurslari va eng yaxshi 3 ta jamoa uchun sovrin jamg'armasi taqdim etiladi.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'IT Park Uzbekistan & AI Community UZ',
  },
  {
    id: 'uzbekistan-digital-forum',
    title: 'Uzbekistan Digital Economy Forum',
    type: 'Forum',
    dateOffsetDays: 4,
    time: '10:00',
    city: 'Toshkent',
    venue: "CAEx Uzbekistan ko'rgazma markazi",
    shortDescription:
      "Markaziy Osiyoning yetakchi IT kompaniyalari, investorlar va davlat vakillari ishtirokidagi yillik raqamli texnologiyalar forumi.",
    fullDescription:
      "Forum doirasida bulutli infratuzilma, IT eksporti, venchur investitsiyalar va raqamli transformatsiya mavzularida panel muhokamalari o'tkaziladi. 30 dan ortiq mahalliy va xalqaro spikerlar o'z tajribalari bilan o'rtoqlashadi, shuningdek B2B netvorking zonasi faoliyat yuritadi.",
    priceType: 'Pullik',
    priceLabel: "250 000 so'm",
    organizer: 'Uzbekistan Digital Alliance',
  },
  {
    id: 'samarqand-frontend-meetup',
    title: 'Samarqand Frontend Meetup #14',
    type: 'Meetup',
    dateOffsetDays: 5,
    time: '18:00',
    city: 'Samarqand',
    venue: 'IT Park Samarqand filiali',
    shortDescription:
      "React 19, TypeScript arxitekturasi va veb-ilovalar tezligini oshirish bo'yicha jonli taqdimotlar va erkin muloqot.",
    fullDescription:
      "Samarqand Frontend hamjamiyatining navbatdagi uchrashuvida zamonaviy frontend optimizatsiyasi, dizayn tizimlari va real loyihalardagi arxitektura qarorlari muhokama qilinadi. Tadbir yakunida savol-javob hamda kofe-breyk bilan erkin tanishuv tashkil etiladi.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'Samarkand JS Developers',
  },
  {
    id: 'cloud-kubernetes-workshop',
    title: 'Cloud & Kubernetes Amaliy Workshop',
    type: 'Workshop',
    dateOffsetDays: 6,
    time: '19:00',
    city: 'Onlayn',
    venue: 'Zoom & YouTube Live',
    shortDescription:
      "Docker konteynerlarini Kubernetes klasterida noldan ishga tushirish va CI/CD jarayonini sozlash bo'yicha jonli dars.",
    fullDescription:
      "Ushbu 3 soatlik onlayn amaliy mashg'ulotda DevOps muhandislar bilan birgalikda haqiqiy mikroservis ilovasini Kubernetes muhitiga joylashtirasiz. Barcha ishtirokchilarga GitHub repozitoriy, konfiguratsiya shablonlari va yozib olingan video dars taqdim qilinadi.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'UzCloud Engineers',
  },
  {
    id: 'ict-week-uzbekistan',
    title: 'ICT Week Uzbekistan',
    type: 'Tech Week',
    dateOffsetDays: 10,
    time: '09:00',
    city: 'Toshkent',
    venue: 'Tashkent City Congress Hall',
    shortDescription:
      "Bir hafta davom etadigan yirik texnologik ko'rgazma, startap pitch-sessiyalari, sammitlar va karyera yarmarkasi.",
    fullDescription:
      "ICT Week Uzbekistan mamlakatdagi eng yirik IT haftaligi bo'lib, unda xalqaro texnologiya brendlari, mahalliy startaplar va universitet jamoalari o'z loyihalarini namoyish etadi. Haftalik dasturidan AI sammiti, IT karyera yarmarkasi va startap investorlar kuni o'rin olgan.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: "ICT Week Tashkiliy Qo'mitasi",
  },
  {
    id: 'buxoro-startup-product-workshop',
    title: 'Buxoro Startup & Product Workshop',
    type: 'Workshop',
    dateOffsetDays: 12,
    time: '14:00',
    city: 'Buxoro',
    venue: 'Buxoro Yoshlar Texnoparki',
    shortDescription:
      "G'oyadan birinchi MVP mahsulotgacha: mijozlar muammosini tekshirish, prototiplash va dastlabki foydalanuvchilarni topish.",
    fullDescription:
      "Yosh tadbirkorlar, mahsulot menejerlari va talabalar uchun mo'ljallangan amaliy workshop. Ishtirokchilar kichik guruhlarga bo'linib o'z startap g'oyalarini Customer Development usulida sinovdan o'tkazadi va tajribali product menejerlardan individual tavsiyalar oladi.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'StartupBase Uzbekistan',
  },
  {
    id: 'andijon-mobile-dev-meetup',
    title: 'Andijon Mobile Dev Meetup',
    type: 'Meetup',
    dateOffsetDays: 15,
    time: '16:30',
    city: 'Andijon',
    venue: 'Digital City Andijon',
    shortDescription:
      "Flutter, Kotlin va Swift dasturchilari uchun mobil ilovalar xavfsizligi va App Store / Google Play nashr tajribalari.",
    fullDescription:
      "Farg'ona vodiysi mobil dasturchilari uchrashuvida mahalliy bozor uchun yuqori yuklamali mobil ilovalar ishlab chiqish, oflayn rejimni to'g'ri loyihalash va kross-platforma yechimlari tahlil qilinadi. Tadbir junior hamda senior mutaxassislar uchun birdek foydali.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'Vodiy Mobile Community',
  },
  {
    id: 'fintech-cybersecurity-forum',
    title: 'FinTech & CyberSecurity Forum',
    type: 'Forum',
    dateOffsetDays: 18,
    time: '09:30',
    city: 'Toshkent',
    venue: 'Hilton Tashkent City',
    shortDescription:
      "Bank tizimlari, to'lov xizmatlari va zamonaviy kiberxavfsizlik standartlariga bag'ishlangan mutaxassislar forumi.",
    fullDescription:
      "O'zbekiston moliya texnologiyalari bozori rahbarlari, CISO va backend arxitektorlar bir maydonda jamlanadi. Open Banking API, firibgarlikka qarshi AI tizimlari va PCI DSS talablariga mos infratuzilma qurish bo'yicha real keyslar taqdim etiladi.",
    priceType: 'Pullik',
    priceLabel: "450 000 so'm",
    organizer: 'UzFinTech Association',
  },
  {
    id: 'silk-road-gamedev-hackathon',
    title: 'Silk Road GameDev Hackathon',
    type: 'Hackathon',
    dateOffsetDays: 22,
    time: '10:00',
    city: 'Samarqand',
    venue: 'Silk Road Innovation Hub',
    shortDescription:
      "Unity va Unreal Engine dasturchilari hamda 3D rassomlar uchun milliy mavzudagi o'yin prototiplari tanlovi.",
    fullDescription:
      "36 soat ichida jamoalar Ipak yo'li tarixi va madaniyatidan ilhomlangan original 2D yoki 3D o'yin prototipini yaratadilar. Hay'at a'zolari geympley, vizual uslub va texnik sifat asosida g'oliblarni aniqlaydi.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'GameDev UZ Studio',
  },
  {
    id: 'python-data-science-workshop',
    title: 'Python & Data Science Intensive',
    type: 'Workshop',
    dateOffsetDays: 26,
    time: '11:00',
    city: 'Toshkent',
    venue: 'Impact.t Technology Hub',
    shortDescription:
      "Real biznes ma'lumotlari asosida Pandas, Scikit-learn va vizual tahlil vositalaridan foydalanish bo'yicha bir kunlik intensiv.",
    fullDescription:
      "Ma'lumotlar tahlili va machine learning yo'nalishida amaliy tajriba orttirmoqchi bo'lganlar uchun chuqurlashtirilgan mashg'ulot. Real e-commerce dataset bilan ishlash, bashorat modelini qurish va natijalarni biznes tilida taqdim etish o'rgatiladi.",
    priceType: 'Pullik',
    priceLabel: "180 000 so'm",
    organizer: 'DataLab Tashkent',
  },
  {
    id: 'edtech-ai-tech-week',
    title: "O'zbekiston EdTech & AI Haftaligi",
    type: 'Tech Week',
    dateOffsetDays: 34,
    time: '15:00',
    city: 'Onlayn',
    venue: 'Techgallery Live Platforma',
    shortDescription:
      "5 kunlik onlayn ma'ruzalar turkumi: ta'lim texnologiyalari, sun'iy intellekt yordamida o'qitish va IT kasblar kelajagi.",
    fullDescription:
      "Mamlakatning barcha hududlaridagi o'quvchilar, ustozlar va IT markazlar uchun ochiq onlayn texnologik haftalik. Har kuni kechqurun jonli efirda soha ekspertlari bilan interaktiv darslar, portfolio tahlili va karyera maslahatlari o'tkaziladi.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'EduTech Uzbekistan',
  },
  {
    id: 'buxoro-devops-backend-meetup',
    title: 'Buxoro DevOps & Backend Meetup',
    type: 'Meetup',
    dateOffsetDays: 42,
    time: '17:30',
    city: 'Buxoro',
    venue: 'IT Park Buxoro Kovorking',
    shortDescription:
      "Go, PostgreSQL optimizatsiyasi va yuqori yuklamali server infratuzilmasi bo'yicha muhandislar uchrashuvi.",
    fullDescription:
      "Buxorolik backend va tizim muhandislari uchun mo'ljallangan norasmiy texnik uchrashuv. Ma'lumotlar bazasi indekslari, keshlash strategiyalari va monitoring vositalari bo'yicha 3 ta qisqa texnik nutq hamda ochiq munozara bo'lib o'tadi.",
    priceType: 'Bepul',
    priceLabel: 'Bepul',
    organizer: 'Bukhara Tech Community',
  },
];

const VENUES_DATA: VenueItem[] = [
  {
    id: 'it-park-hall',
    name: 'IT Park Conference Hall',
    city: 'Toshkent',
    capacity: '280 kishi',
    capacityNum: 280,
    estimatedPrice: "4 500 000 so'm / kun",
    features: 'LED ekran, sinxron tarjima, 1 Gbps Wi-Fi, sahna akustikasi',
    address: "Mirzo Ulug'bek tumani, Tepamasjid ko'chasi 4",
    accentTone: 'navy',
  },
  {
    id: 'impact-t-loft',
    name: 'Impact.t Event Loft',
    city: 'Toshkent',
    capacity: '120 kishi',
    capacityNum: 120,
    estimatedPrice: "2 800 000 so'm / kun",
    features: 'Kovorking muhiti, 4K proyektor, kofe-breyk zonasi, 2 ta mikrofon',
    address: "Yakkasaroy tumani, Bog'ibo'ston ko'chasi 186",
    accentTone: 'aqua',
  },
  {
    id: 'silk-road-auditorium',
    name: 'Silk Road Tech Auditorium',
    city: 'Samarqand',
    capacity: '180 kishi',
    capacityNum: 180,
    estimatedPrice: "3 200 000 so'm / kun",
    features: "Striming uskunalari, zamonaviy akustika, keng foye, avtoturargoh",
    address: "Universitet xiyoboni 15, Samarqand",
    accentTone: 'deep',
  },
  {
    id: 'digital-city-studio',
    name: 'Digital City Workshop Studio',
    city: 'Andijon',
    capacity: '70 kishi',
    capacityNum: 70,
    estimatedPrice: "1 400 000 so'm / kun",
    features: "Hackathon stollari, tezkor internet, 24/7 kirish, doska va markerlar",
    address: "Bobur shohko'chasi 2, Digital City binosi",
    accentTone: 'slate',
  },
];

const EVENT_TYPES: Array<'Barchasi' | EventType> = [
  'Barchasi',
  'Hackathon',
  'Forum',
  'Tech Week',
  'Meetup',
  'Workshop',
];

const CITIES: Array<'Barchasi' | CityOption> = [
  'Barchasi',
  'Toshkent',
  'Samarqand',
  'Buxoro',
  'Andijon',
  'Onlayn',
];

const VENUE_CITIES: Array<Exclude<CityOption, 'Onlayn'>> = [
  'Toshkent',
  'Samarqand',
  'Buxoro',
  'Andijon',
];

function VenueArchitecturalPreview({ venue }: { venue: VenueItem }) {
  const palette = {
    navy: { bg: 'bg-[#0B1F3A]', grid: 'stroke-[#22D3EE]/20', accent: '#22D3EE', text: 'text-white' },
    aqua: { bg: 'bg-[#0E2A47]', grid: 'stroke-[#38BDF8]/20', accent: '#06B6D4', text: 'text-white' },
    deep: { bg: 'bg-[#081A30]', grid: 'stroke-[#06B6D4]/25', accent: '#22D3EE', text: 'text-white' },
    slate: { bg: 'bg-[#122E54]', grid: 'stroke-white/15', accent: '#38BDF8', text: 'text-white' },
  }[venue.accentTone];

  return (
    <div className={`relative h-40 w-full overflow-hidden ${palette.bg} px-5 py-4 flex flex-col justify-between`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 360 160"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern id={`grid-${venue.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" className={palette.grid} strokeWidth="0.75" />
          </pattern>
        </defs>
        <rect width="360" height="160" fill={`url(#grid-${venue.id})`} />
        <rect
          x="215"
          y="22"
          width="116"
          height="78"
          rx="10"
          fill="none"
          stroke={palette.accent}
          strokeOpacity="0.45"
          strokeWidth="1.25"
        />
        <line x1="230" y1="42" x2="316" y2="42" stroke={palette.accent} strokeOpacity="0.6" strokeWidth="2" />
        <rect x="232" y="54" width="22" height="12" rx="3" fill={palette.accent} fillOpacity="0.22" />
        <rect x="262" y="54" width="22" height="12" rx="3" fill={palette.accent} fillOpacity="0.22" />
        <rect x="292" y="54" width="22" height="12" rx="3" fill={palette.accent} fillOpacity="0.22" />
        <rect x="232" y="74" width="22" height="12" rx="3" fill={palette.accent} fillOpacity="0.16" />
        <rect x="262" y="74" width="22" height="12" rx="3" fill={palette.accent} fillOpacity="0.16" />
        <rect x="292" y="74" width="22" height="12" rx="3" fill={palette.accent} fillOpacity="0.16" />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-xs text-slate-300">
        <span className="font-medium text-[#22D3EE]">{venue.city}</span>
        <span className="font-mono tabular-nums text-slate-200">{venue.capacity}</span>
      </div>

      <div className="relative z-10">
        <h3 className={`font-display text-lg font-bold tracking-tight ${palette.text}`}>
          {venue.name}
        </h3>
        <p className="mt-0.5 text-xs text-slate-300 truncate">{venue.address}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Events filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'Barchasi' | EventType>('Barchasi');
  const [selectedCity, setSelectedCity] = useState<'Barchasi' | CityOption>('Barchasi');
  const [selectedDateRange, setSelectedDateRange] = useState<DateRangeFilter>('Barchasi');
  const [selectedPrice, setSelectedPrice] = useState<'Barchasi' | PriceType>('Barchasi');

  // Event detail modal state
  const [selectedEvent, setSelectedEvent] = useState<TechEvent | null>(null);
  const [modalNotice, setModalNotice] = useState<{
    kind: 'register' | 'calendar';
    title: string;
    message: string;
  } | null>(null);

  // Submit event form state
  const [eventForm, setEventForm] = useState({
    title: '',
    type: 'Hackathon' as EventType,
    date: '',
    city: 'Toshkent' as CityOption,
    venue: '',
    priceType: 'Bepul' as PriceType,
    description: '',
    organizer: '',
    contact: '',
  });
  const [eventFormError, setEventFormError] = useState('');
  const [eventSubmitted, setEventSubmitted] = useState(false);
  const [submittedEventTitle, setSubmittedEventTitle] = useState('');

  // Venue request form state
  const [venueForm, setVenueForm] = useState({
    guests: '',
    date: '',
    city: 'Toshkent' as Exclude<CityOption, 'Onlayn'>,
    budget: '',
    contact: '',
    notes: '',
  });
  const [venueFormError, setVenueFormError] = useState('');
  const [venueSubmitted, setVenueSubmitted] = useState(false);

  // Telegram copy/demo feedback in footer
  const [telegramNotice, setTelegramNotice] = useState(false);

  const enrichedEvents = useMemo(
    () =>
      EVENTS_DATA.map((ev) => ({
        ...ev,
        dateObj: getEventDate(ev.dateOffsetDays),
      })),
    []
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedEvents.filter((ev) => {
      if (selectedType !== 'Barchasi' && ev.type !== selectedType) return false;
      if (selectedCity !== 'Barchasi' && ev.city !== selectedCity) return false;
      if (selectedPrice !== 'Barchasi' && ev.priceType !== selectedPrice) return false;
      if (selectedDateRange === 'Shu hafta' && ev.dateOffsetDays > 7) return false;
      if (selectedDateRange === 'Shu oy' && ev.dateOffsetDays > 30) return false;

      if (q) {
        const haystack = `${ev.title} ${ev.type} ${ev.city} ${ev.venue} ${ev.organizer} ${ev.shortDescription}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedEvents, searchQuery, selectedType, selectedCity, selectedDateRange, selectedPrice]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedType !== 'Barchasi' ||
    selectedCity !== 'Barchasi' ||
    selectedDateRange !== 'Barchasi' ||
    selectedPrice !== 'Barchasi';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedType('Barchasi');
    setSelectedCity('Barchasi');
    setSelectedDateRange('Barchasi');
    setSelectedPrice('Barchasi');
  };

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToAbout = () => {
    setMobileMenuOpen(false);
    const el = document.getElementById('biz-haqimizda');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openEventModal = (event: TechEvent) => {
    setSelectedEvent(event);
    setModalNotice(null);
  };

  const closeEventModal = () => {
    setSelectedEvent(null);
    setModalNotice(null);
  };

  useEffect(() => {
    if (!selectedEvent) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEventModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEvent]);

  const handleRegisterClick = (event: TechEvent) => {
    setModalNotice({
      kind: 'register',
      title: "Ro'yxatdan o'tish so'rovi qabul qilindi",
      message: `"${event.title}" tadbiriga namuna sifatida ro'yxatdan o'tdingiz. Tashkilotchi (${event.organizer}) tomonidan taklifnoma yuboriladi.`,
    });
  };

  const handleAddToCalendar = (event: TechEvent) => {
    const dt = getEventDate(event.dateOffsetDays);
    downloadEventIcs(event, dt);
    setModalNotice({
      kind: 'calendar',
      title: 'Kalendar fayli yuklab olindi',
      message: `${formatUzDate(dt)} (${event.time}) uchun .ics fayl saqlandi. Uni Google Calendar, Apple Calendar yoki Outlook ilovasida ochishingiz mumkin.`,
    });
  };

  const handleEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !eventForm.title.trim() ||
      !eventForm.date ||
      !eventForm.venue.trim() ||
      !eventForm.description.trim() ||
      !eventForm.organizer.trim() ||
      !eventForm.contact.trim()
    ) {
      setEventFormError("Iltimos, barcha majburiy maydonlarni to'ldiring.");
      return;
    }
    setEventFormError('');
    setSubmittedEventTitle(eventForm.title.trim());
    setEventSubmitted(true);
  };

  const handleVenueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!venueForm.guests.trim() || !venueForm.date || !venueForm.budget.trim()) {
      setVenueFormError("Iltimos, odam soni, sana va taxminiy byudjetni kiriting.");
      return;
    }
    setVenueFormError('');
    setVenueSubmitted(true);
  };

  const handleSelectVenue = (venue: VenueItem) => {
    setVenueSubmitted(false);
    setVenueFormError('');
    setVenueForm((prev) => ({
      ...prev,
      city: venue.city,
      guests: prev.guests || String(Math.min(venue.capacityNum, 100)),
      notes: `Tanlangan zal: ${venue.name} (${venue.capacity}, ${venue.estimatedPrice}). `,
    }));
    const formEl = document.getElementById('joy-sorov-formasi');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleTelegramClick = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('https://t.me/techgallery_uz').catch(() => {});
    }
    setTelegramNotice(true);
    window.setTimeout(() => setTelegramNotice(false), 3200);
  };

  const totalCitiesCount = 5;
  const freeEventsCount = EVENTS_DATA.filter((e) => e.priceType === 'Bepul').length;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A]">
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line clean Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-display text-xl font-extrabold tracking-tight text-[#0B1F3A] hover:text-[#0891B2] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B6D4] rounded"
          >
            Tech<span className="text-[#0891B2]">gallery</span>
          </button>

          {/* Zone 2: 4 clean single-line nav links */}
          <nav
            aria-label="Asosiy navigatsiya"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                { id: 'home', label: 'Bosh sahifa' },
                { id: 'events', label: 'Tadbirlar' },
                { id: 'venues', label: 'Joy topish' },
              ] as const
            ).map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B6D4] rounded ${
                    isActive
                      ? 'text-[#0B1F3A] font-semibold'
                      : 'text-slate-600 hover:text-[#0B1F3A]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[21px] h-0.5 bg-[#06B6D4]" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={scrollToAbout}
              className="py-1 text-slate-600 hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#06B6D4] rounded"
            >
              Biz haqimizda
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA action (+ mobile menu trigger on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('submit')}
              className={`hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] ${
                activePage === 'submit'
                  ? 'bg-[#0891B2] text-white'
                  : 'bg-[#0B1F3A] text-white hover:bg-[#122E54]'
              }`}
            >
              Tadbir qo'shish
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 text-[#0B1F3A] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5"
            >
              {(
                [
                  { id: 'home', label: 'Bosh sahifa' },
                  { id: 'events', label: 'Tadbirlar' },
                  { id: 'venues', label: 'Joy topish' },
                  { id: 'submit', label: "Tadbir qo'shish" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    activePage === item.id
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={scrollToAbout}
                className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Biz haqimizda
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {/* ===================== 1. LANDING PAGE ===================== */}
          {activePage === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Hero Split Section */}
              <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                  {/* Left: Editorial Proposition */}
                  <div className="lg:col-span-7 flex flex-col justify-center">
                    <p className="text-sm font-semibold text-[#0891B2] tracking-normal mb-4">
                      O'zbekiston IT hamjamiyati uchun bepul taqvim
                    </p>
                    <h1
                      className="font-display font-extrabold text-[#0B1F3A] tracking-tight leading-[1.08] [text-wrap:balance]"
                      style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)' }}
                    >
                      O'zbekistondagi barcha IT tadbirlari bir joyda
                    </h1>
                    <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                      Hackathon, forum, tech week, meetup va amaliy workshoplarni bir kalendarda
                      kuzating. O'z shahringizdagi tadbirlarni toping, jamoangiz bilan qatnashing
                      yoki o'z tadbiringizni bepul joylashtiring.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3.5">
                      <button
                        type="button"
                        onClick={() => navigateTo('events')}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B1F3A] text-white text-sm sm:text-base font-semibold hover:bg-[#122E54] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                      >
                        Tadbirlarni ko'rish
                        <ArrowRight className="w-4 h-4 text-[#22D3EE]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo('submit')}
                        className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl border border-slate-300 bg-white text-[#0B1F3A] text-sm sm:text-base font-semibold hover:border-[#0891B2] hover:text-[#0891B2] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                      >
                        Tadbir qo'shish
                      </button>
                    </div>
                  </div>

                  {/* Right: Live Upcoming Calendar Spotlight Card */}
                  <div className="lg:col-span-5 flex">
                    <div className="relative w-full rounded-2xl bg-[#0B1F3A] text-white p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 400 320"
                        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                        preserveAspectRatio="xMidYMid slice"
                      >
                        <defs>
                          <pattern id="hero-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                            <path
                              d="M 32 0 L 0 0 0 32"
                              fill="none"
                              stroke="#22D3EE"
                              strokeOpacity="0.16"
                              strokeWidth="0.75"
                            />
                          </pattern>
                        </defs>
                        <rect width="400" height="320" fill="url(#hero-grid)" />
                        <circle cx="360" cy="40" r="110" fill="#06B6D4" fillOpacity="0.12" />
                      </svg>

                      <div className="relative z-10">
                        <div className="flex items-center justify-between pb-4 border-b border-white/12">
                          <span className="font-display text-sm font-semibold text-white">
                            Shu haftadagi eng yaqin tadbirlar
                          </span>
                          <span className="font-mono text-xs text-[#22D3EE] tabular-nums">
                            {formatUzShortDate(getEventDate(0))} — {formatUzShortDate(getEventDate(7))}
                          </span>
                        </div>

                        <div className="mt-4 divide-y divide-white/10">
                          {enrichedEvents.slice(0, 3).map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={() => openEventModal(ev)}
                              className="w-full py-3.5 text-left group flex items-start justify-between gap-4 transition-opacity hover:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#22D3EE] rounded"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 text-xs text-slate-300">
                                  <span className="text-[#22D3EE] font-medium">{ev.type}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{ev.city}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{ev.priceLabel}</span>
                                </div>
                                <p className="mt-1 font-display text-sm sm:text-base font-semibold text-white group-hover:text-[#22D3EE] transition-colors truncate">
                                  {ev.title}
                                </p>
                              </div>
                              <div className="shrink-0 text-right font-mono text-xs text-slate-300 tabular-nums pt-0.5">
                                <div>{formatUzShortDate(ev.dateObj)}</div>
                                <div className="text-slate-400">{ev.time}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="relative z-10 pt-5 mt-4 border-t border-white/12 flex items-center justify-between gap-4">
                        <span className="text-xs text-slate-300">
                          Batafsil ma'lumot uchun tadbirni tanlang
                        </span>
                        <button
                          type="button"
                          onClick={() => navigateTo('events')}
                          className="text-xs font-semibold text-[#22D3EE] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Barchasi ({EVENTS_DATA.length}) →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Full-width Statistics Strip */}
                <div className="mt-12 lg:mt-16 rounded-2xl bg-[#F8FAFC] border border-slate-200/90 px-6 py-7 sm:px-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                    <div>
                      <div className="font-mono text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tabular-nums">
                        {EVENTS_DATA.length}
                      </div>
                      <p className="mt-1 text-sm text-slate-600">Yaqinlashayotgan IT tadbirlar</p>
                    </div>
                    <div>
                      <div className="font-mono text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tabular-nums">
                        {totalCitiesCount}
                      </div>
                      <p className="mt-1 text-sm text-slate-600">Shahar va onlayn format</p>
                    </div>
                    <div>
                      <div className="font-mono text-3xl sm:text-4xl font-semibold text-[#0891B2] tabular-nums">
                        {freeEventsCount}
                      </div>
                      <p className="mt-1 text-sm text-slate-600">Bepul kirish imkoniyati</p>
                    </div>
                    <div>
                      <div className="font-mono text-3xl sm:text-4xl font-semibold text-[#0B1F3A] tabular-nums">
                        {VENUES_DATA.length}
                      </div>
                      <p className="mt-1 text-sm text-slate-600">Hamkor tadbir zallari</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3 Afzallik Kartasi — Editorial Numbered Grid */}
              <section className="border-t border-slate-200/80 bg-white">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
                  <div className="max-w-2xl">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                      Nega aynan Techgallery?
                    </h2>
                    <p className="mt-2.5 text-base text-slate-600">
                      Dasturchilar, talabalar va tadbir tashkilotchilari uchun vaqtni tejaydigan
                      yagona ochiq platforma.
                    </p>
                  </div>

                  <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 transition-all duration-150 hover:border-[#06B6D4] hover:-translate-y-0.5">
                      <span className="font-mono text-xs font-medium text-[#0891B2]">01</span>
                      <h3 className="mt-3 font-display text-lg font-bold text-[#0B1F3A]">
                        Bir joyda hamma tadbir
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        Telegram kanallar va turli saytlardan qidirib yurishga hojat yo'q.
                        Toshkent, Samarqand, Buxoro, Andijon va onlayn tadbirlar yagona qulay
                        ro'yxatda jamlangan.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 transition-all duration-150 hover:border-[#06B6D4] hover:-translate-y-0.5">
                      <span className="font-mono text-xs font-medium text-[#0891B2]">02</span>
                      <h3 className="mt-3 font-display text-lg font-bold text-[#0B1F3A]">
                        Mutlaqo bepul platforma
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        Tadbirlarni izlash, kalendarga saqlash hamda hamjamiyat yoki kompaniya
                        nomidan yangi tadbir e'lon qilish hech qanday to'lovsiz amalga oshiriladi.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 transition-all duration-150 hover:border-[#06B6D4] hover:-translate-y-0.5">
                      <span className="font-mono text-xs font-medium text-[#0891B2]">03</span>
                      <h3 className="mt-3 font-display text-lg font-bold text-[#0B1F3A]">
                        Joy topishda ko'mak
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        Meetup yoki hackathon uchun zal qidiryapsizmi? Sig'im va byudjetga mos
                        zallarni ko'ring va bir tugma bilan joy egalariga so'rov yuboring.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Featured Upcoming Events Preview on Landing */}
              <section className="border-t border-slate-200/80 bg-[#F8FAFC]">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
                        Yaqinlashayotgan tadbirlar
                      </h2>
                      <p className="mt-2 text-base text-slate-600">
                        O'zbekiston bo'ylab eng dolzarb hackathon, forum va uchrashuvlar.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('events')}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0891B2] hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Barcha {EVENTS_DATA.length} ta tadbirni ko'rish
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {enrichedEvents.slice(0, 6).map((ev) => (
                      <article
                        key={ev.id}
                        onClick={() => openEventModal(ev)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openEventModal(ev);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        className="group rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between transition-all duration-150 hover:border-[#06B6D4] hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="font-semibold text-[#0891B2]">{ev.type}</span>
                              <span aria-hidden="true">·</span>
                              <span>{ev.city}</span>
                            </div>
                            <span
                              className={`font-medium shrink-0 ${
                                ev.priceType === 'Bepul' ? 'text-[#0E7490]' : 'text-[#0B1F3A]'
                              }`}
                            >
                              {ev.priceLabel}
                            </span>
                          </div>

                          <h3 className="mt-3 font-display text-lg font-bold text-[#0B1F3A] group-hover:text-[#0891B2] transition-colors leading-snug">
                            {ev.title}
                          </h3>

                          <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {ev.shortDescription}
                          </p>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                          <div className="flex items-center justify-between gap-2 font-mono tabular-nums text-[#0B1F3A]">
                            <span>{formatUzDate(ev.dateObj)}</span>
                            <span className="text-slate-500">{ev.time}</span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate">{ev.venue}</span>
                            <span className="font-semibold text-[#0891B2] shrink-0 group-hover:translate-x-0.5 transition-transform">
                              Batafsil →
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Quick Venue CTA Banner */}
                  <div className="mt-12 rounded-2xl bg-[#0B1F3A] text-white p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-xl">
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                        IT tadbir o'tkazish uchun joy qidiryapsizmi?
                      </h3>
                      <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                        Toshkent, Samarqand, Buxoro va Andijondagi hamkor konferens-zallar va
                        kovorkinglar bilan tanishing hamda bir necha soniyada so'rov qoldiring.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('venues')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#06B6D4] text-[#061428] text-sm font-bold hover:bg-[#22D3EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Joy topish bo'limiga o'tish
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* ===================== 2. EVENTS DIRECTORY ===================== */}
          {activePage === 'events' && (
            <motion.section
              key="events"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1F3A]">
                    IT tadbirlar kalendari
                  </h1>
                  <p className="mt-2 text-base text-slate-600">
                    Tur, shahar, sana va narx bo'yicha saralab, o'zingizga mos tadbirni toping.
                  </p>
                </div>
                <div className="font-mono text-sm text-slate-600 tabular-nums">
                  Topildi: <span className="font-semibold text-[#0B1F3A]">{filteredEvents.length}</span> /{' '}
                  {EVENTS_DATA.length} ta tadbir
                </div>
              </div>

              {/* Filters Panel */}
              <div className="mt-8 rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 sm:p-6 space-y-4">
                {/* Search + Select Filters Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
                  {/* Search Input */}
                  <div className="sm:col-span-2 lg:col-span-5 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tadbir nomi, shahar yoki tashkilotchi..."
                      aria-label="Tadbirlarni qidirish"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20 transition-all"
                    />
                  </div>

                  {/* City Filter */}
                  <div className="lg:col-span-3">
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value as 'Barchasi' | CityOption)}
                      aria-label="Shahar bo'yicha filtrlash"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20 transition-all cursor-pointer"
                    >
                      {CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city === 'Barchasi' ? 'Barcha shaharlar' : city}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date Range Filter */}
                  <div className="lg:col-span-2">
                    <select
                      value={selectedDateRange}
                      onChange={(e) => setSelectedDateRange(e.target.value as DateRangeFilter)}
                      aria-label="Sana bo'yicha filtrlash"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20 transition-all cursor-pointer"
                    >
                      <option value="Barchasi">Barcha sanalar</option>
                      <option value="Shu hafta">Shu hafta</option>
                      <option value="Shu oy">Shu oy</option>
                    </select>
                  </div>

                  {/* Price Filter */}
                  <div className="lg:col-span-2">
                    <select
                      value={selectedPrice}
                      onChange={(e) => setSelectedPrice(e.target.value as 'Barchasi' | PriceType)}
                      aria-label="Narx bo'yicha filtrlash"
                      className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20 transition-all cursor-pointer"
                    >
                      <option value="Barchasi">Bepul va pullik</option>
                      <option value="Bepul">Faqat bepul</option>
                      <option value="Pullik">Faqat pullik</option>
                    </select>
                  </div>
                </div>

                {/* Interactive Event Type Segmented Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div
                    role="tablist"
                    aria-label="Tadbir turlari"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {EVENT_TYPES.map((type) => {
                      const active = selectedType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedType(type)}
                          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#0B1F3A] text-white'
                              : 'bg-white text-slate-600 border border-slate-200 hover:border-[#06B6D4] hover:text-[#0B1F3A]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0891B2] hover:text-[#0B1F3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Filtrlarni tozalash
                    </button>
                  )}
                </div>
              </div>

              {/* Events Grid or Empty State */}
              {filteredEvents.length === 0 ? (
                <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                  <p className="font-display text-lg font-bold text-[#0B1F3A]">
                    Tanlangan filtrlar bo'yicha tadbir topilmadi
                  </p>
                  <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                    Qidiruv so'zini o'zgartiring yoki filtrlarni tozalab barcha IT tadbirlarni
                    ko'ring.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#122E54] transition-colors cursor-pointer"
                  >
                    Barcha tadbirlarni ko'rsatish
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.map((ev, index) => (
                    <motion.article
                      key={ev.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(index * 0.03, 0.22),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onClick={() => openEventModal(ev)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openEventModal(ev);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className="group rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between transition-all duration-150 hover:border-[#06B6D4] hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4]"
                    >
                      <div>
                        {/* Clean Unboxed Metadata */}
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="font-semibold text-[#0891B2]">{ev.type}</span>
                            <span aria-hidden="true">·</span>
                            <span>{ev.city}</span>
                          </div>
                          <span
                            className={`font-semibold shrink-0 ${
                              ev.priceType === 'Bepul' ? 'text-[#0E7490]' : 'text-[#0B1F3A]'
                            }`}
                          >
                            {ev.priceLabel}
                          </span>
                        </div>

                        <h2 className="mt-3 font-display text-lg font-bold text-[#0B1F3A] group-hover:text-[#0891B2] transition-colors leading-snug">
                          {ev.title}
                        </h2>

                        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                          {ev.shortDescription}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2 font-mono tabular-nums text-[#0B1F3A]">
                          <span>{formatUzDate(ev.dateObj)}</span>
                          <span className="text-slate-500">{ev.time}</span>
                        </div>
                        <div className="text-slate-500 truncate">{ev.venue}</div>
                        <div className="flex items-center justify-between gap-2 pt-1 text-slate-500">
                          <span className="truncate">{ev.organizer}</span>
                          <span className="font-semibold text-[#0891B2] shrink-0 group-hover:translate-x-0.5 transition-transform">
                            Batafsil →
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {/* ===================== 4. SUBMIT EVENT PAGE ===================== */}
          {activePage === 'submit' && (
            <motion.section
              key="submit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14"
            >
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1F3A]">
                  Yangi IT tadbir qo'shish
                </h1>
                <p className="mt-2.5 text-base text-slate-600">
                  Hackathon, meetup, workshop yoki forum tashkil qilyapsizmi? Ma'lumotlarni
                  qoldiring — Techgallery kalendarida e'lon qilish mutlaqo bepul.
                </p>
              </div>

              {eventSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-8 rounded-2xl border border-[#06B6D4]/40 bg-[#F8FAFC] p-8 sm:p-10"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#0B1F3A] text-[#22D3EE]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold text-[#0B1F3A]">
                    Rahmat! Tadbiringiz moderatsiyadan keyin e'lon qilinadi
                  </h2>
                  <p className="mt-2.5 text-base text-slate-600 max-w-xl leading-relaxed">
                    <span className="font-semibold text-[#0B1F3A]">"{submittedEventTitle}"</span>{' '}
                    bo'yicha ma'lumotlar qabul qilindi. Jamoamiz uni odatda 24 soat ichida
                    tekshirib, asosiy kalendarga joylashtiradi.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEventSubmitted(false);
                        setEventForm({
                          title: '',
                          type: 'Hackathon',
                          date: '',
                          city: 'Toshkent',
                          venue: '',
                          priceType: 'Bepul',
                          description: '',
                          organizer: '',
                          contact: '',
                        });
                      }}
                      className="px-5 py-3 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#122E54] transition-colors cursor-pointer"
                    >
                      Yana tadbir qo'shish
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('events')}
                      className="px-5 py-3 rounded-xl border border-slate-300 bg-white text-[#0B1F3A] text-sm font-semibold hover:border-[#0891B2] transition-colors cursor-pointer"
                    >
                      Tadbirlar ro'yxatiga qaytish
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleEventSubmit}
                  noValidate
                  className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
                >
                  {eventFormError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium"
                    >
                      {eventFormError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="ev-title"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        Tadbir nomi *
                      </label>
                      <input
                        id="ev-title"
                        type="text"
                        required
                        value={eventForm.title}
                        onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                        placeholder="Masalan: Tashkent Backend Meetup #5"
                        className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ev-type"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        Tadbir turi *
                      </label>
                      <select
                        id="ev-type"
                        value={eventForm.type}
                        onChange={(e) =>
                          setEventForm({ ...eventForm, type: e.target.value as EventType })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      >
                        <option value="Hackathon">Hackathon</option>
                        <option value="Forum">Forum</option>
                        <option value="Tech Week">Tech Week</option>
                        <option value="Meetup">Meetup</option>
                        <option value="Workshop">Workshop</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="ev-date"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        O'tkazilish sanasi *
                      </label>
                      <input
                        id="ev-date"
                        type="date"
                        required
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] font-mono focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ev-city"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        Shahar *
                      </label>
                      <select
                        id="ev-city"
                        value={eventForm.city}
                        onChange={(e) =>
                          setEventForm({ ...eventForm, city: e.target.value as CityOption })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      >
                        <option value="Toshkent">Toshkent</option>
                        <option value="Samarqand">Samarqand</option>
                        <option value="Buxoro">Buxoro</option>
                        <option value="Andijon">Andijon</option>
                        <option value="Onlayn">Onlayn</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="ev-price"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        Ishtirok etish narxi
                      </label>
                      <select
                        id="ev-price"
                        value={eventForm.priceType}
                        onChange={(e) =>
                          setEventForm({ ...eventForm, priceType: e.target.value as PriceType })
                        }
                        className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      >
                        <option value="Bepul">Bepul</option>
                        <option value="Pullik">Pullik</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="ev-venue"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        O'tkazilish joyi / manzil *
                      </label>
                      <input
                        id="ev-venue"
                        type="text"
                        required
                        value={eventForm.venue}
                        onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                        placeholder="Masalan: IT Park Tashkent yoki Zoom havolasi"
                        className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="ev-desc"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        Tadbir tavsifi *
                      </label>
                      <textarea
                        id="ev-desc"
                        rows={4}
                        required
                        value={eventForm.description}
                        onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                        placeholder="Tadbir mavzusi, kimlar uchun mo'ljallangani va asosiy spikerlar haqida yozing..."
                        className="w-full p-4 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20 resize-y"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ev-org"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        Tashkilotchi ismi / jamoa *
                      </label>
                      <input
                        id="ev-org"
                        type="text"
                        required
                        value={eventForm.organizer}
                        onChange={(e) => setEventForm({ ...eventForm, organizer: e.target.value })}
                        placeholder="Masalan: Sardor Karimov / DevUZ"
                        className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ev-contact"
                        className="block text-sm font-semibold text-[#0B1F3A] mb-1.5"
                      >
                        Telefon yoki Telegram *
                      </label>
                      <input
                        id="ev-contact"
                        type="text"
                        required
                        value={eventForm.contact}
                        onChange={(e) => setEventForm({ ...eventForm, contact: e.target.value })}
                        placeholder="+998 90 123 45 67 yoki @username"
                        className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                    <p className="text-xs text-slate-500">
                      Barcha tadbirlarni e'lon qilish mutlaqo bepul va moderatsiyadan o'tadi.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#122E54] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Tadbirni yuborish
                      <ArrowRight className="w-4 h-4 text-[#22D3EE]" />
                    </button>
                  </div>
                </form>
              )}
            </motion.section>
          )}

          {/* ===================== 5. VENUE FINDER SECTION ===================== */}
          {activePage === 'venues' && (
            <motion.section
              key="venues"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14"
            >
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1F3A]">
                  Tadbirga joy kerakmi?
                </h1>
                <p className="mt-2.5 text-base text-slate-600">
                  Hackathon, forum yoki meetup uchun zamonaviy zallarni ko'ring. So'rov
                  qoldirsangiz, talablaringizga mos joy egalari siz bilan bog'lanadi.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left: 4 Realistic Venue Cards */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                      Namunaviy hamkor zallar
                    </h2>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {VENUES_DATA.length} ta joy
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {VENUES_DATA.map((venue) => (
                      <div
                        key={venue.id}
                        className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between transition-all duration-150 hover:border-[#06B6D4] hover:-translate-y-0.5"
                      >
                        <div>
                          <VenueArchitecturalPreview venue={venue} />
                          <div className="p-5 space-y-3">
                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1.5 text-[#0B1F3A] font-medium">
                                <Users className="w-3.5 h-3.5 text-[#0891B2]" />
                                Sig'imi: {venue.capacity}
                              </span>
                              <span className="font-medium text-slate-600">{venue.city}</span>
                            </div>

                            <p className="text-xs leading-relaxed text-slate-600">
                              {venue.features}
                            </p>
                          </div>
                        </div>

                        <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-[11px] text-slate-500">Taxminiy narx</div>
                            <div className="font-mono text-sm font-semibold text-[#0B1F3A] tabular-nums">
                              {venue.estimatedPrice}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSelectVenue(venue)}
                            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#0B1F3A] hover:border-[#0891B2] hover:text-[#0891B2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Tanlash
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Venue Request Form */}
                <div
                  id="joy-sorov-formasi"
                  className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-7"
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-5 h-5 text-[#0891B2]" />
                    <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                      Joy topish uchun so'rov
                    </h2>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Parametrlarni kiriting — mos zallar bo'yicha takliflarni yuboramiz.
                  </p>

                  {venueSubmitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-6 rounded-xl border border-[#06B6D4]/40 bg-white p-6"
                    >
                      <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0B1F3A] text-[#22D3EE]">
                        <Check className="w-5 h-5" />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-[#0B1F3A]">
                        So'rovingiz joy egalariga yuborildi, tez orada bog'lanamiz
                      </h3>
                      <p className="mt-2 text-sm text-slate-600">
                        {venueForm.city} shahrida {venueForm.guests} kishilik tadbir uchun mos
                        variantlar tayyorlanmoqda.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setVenueSubmitted(false);
                          setVenueForm({
                            guests: '',
                            date: '',
                            city: 'Toshkent',
                            budget: '',
                            contact: '',
                            notes: '',
                          });
                        }}
                        className="mt-5 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#122E54] transition-colors cursor-pointer"
                      >
                        Yangi so'rov yuborish
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleVenueSubmit} noValidate className="mt-5 space-y-4">
                      {venueFormError && (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 font-medium"
                        >
                          {venueFormError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="v-guests"
                            className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                          >
                            Kutilayotgan odam soni *
                          </label>
                          <input
                            id="v-guests"
                            type="number"
                            min={10}
                            required
                            value={venueForm.guests}
                            onChange={(e) => setVenueForm({ ...venueForm, guests: e.target.value })}
                            placeholder="Masalan: 120"
                            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] font-mono focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="v-date"
                            className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                          >
                            Rejalashtirilgan sana *
                          </label>
                          <input
                            id="v-date"
                            type="date"
                            required
                            value={venueForm.date}
                            onChange={(e) => setVenueForm({ ...venueForm, date: e.target.value })}
                            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] font-mono focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="v-city"
                            className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                          >
                            Shahar *
                          </label>
                          <select
                            id="v-city"
                            value={venueForm.city}
                            onChange={(e) =>
                              setVenueForm({
                                ...venueForm,
                                city: e.target.value as Exclude<CityOption, 'Onlayn'>,
                              })
                            }
                            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                          >
                            {VENUE_CITIES.map((city) => (
                              <option key={city} value={city}>
                                {city}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="v-budget"
                            className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                          >
                            Taxminiy byudjet *
                          </label>
                          <input
                            id="v-budget"
                            type="text"
                            required
                            value={venueForm.budget}
                            onChange={(e) => setVenueForm({ ...venueForm, budget: e.target.value })}
                            placeholder="Masalan: 3 mln so'm"
                            className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="v-contact"
                          className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                        >
                          Aloqa (telefon yoki Telegram)
                        </label>
                        <input
                          id="v-contact"
                          type="text"
                          value={venueForm.contact}
                          onChange={(e) => setVenueForm({ ...venueForm, contact: e.target.value })}
                          placeholder="+998 90 123 45 67 yoki @username"
                          className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="v-notes"
                          className="block text-xs font-semibold text-[#0B1F3A] mb-1.5"
                        >
                          Qo'shimcha izoh
                        </label>
                        <textarea
                          id="v-notes"
                          rows={3}
                          value={venueForm.notes}
                          onChange={(e) => setVenueForm({ ...venueForm, notes: e.target.value })}
                          placeholder="Proyektor, mikrofon, kofe-breyk yoki alohida talablaringiz..."
                          className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0B1F3A] placeholder:text-slate-400 focus:outline-none focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/20 resize-y"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#122E54] transition-colors cursor-pointer"
                      >
                        So'rov yuborish
                        <ArrowRight className="w-4 h-4 text-[#22D3EE]" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* ===================== 3. EVENT DETAIL MODAL ===================== */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={closeEventModal}
            className="fixed inset-0 z-50 bg-[#061428]/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="event-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xl my-auto"
            >
              {/* Modal Top Accent Header */}
              <div className="bg-[#0B1F3A] text-white px-6 py-5 sm:px-8 sm:py-6 flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                    <span className="font-semibold text-[#22D3EE]">{selectedEvent.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedEvent.city}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-white">{selectedEvent.priceLabel}</span>
                  </div>
                  <h2
                    id="event-modal-title"
                    className="mt-2 font-display text-xl sm:text-2xl font-bold tracking-tight leading-snug"
                  >
                    {selectedEvent.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeEventModal}
                  aria-label="Oynani yopish"
                  className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-200 text-sm">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[#0891B2] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs text-slate-500">Sana</div>
                      <div className="font-medium text-[#0B1F3A] tabular-nums">
                        {formatUzFullDate(getEventDate(selectedEvent.dateOffsetDays))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#0891B2] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs text-slate-500">Boshlanish vaqti</div>
                      <div className="font-mono font-medium text-[#0B1F3A] tabular-nums">
                        {selectedEvent.time} (Toshkent vaqti)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#0891B2] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs text-slate-500">O'tkazilish joyi</div>
                      <div className="font-medium text-[#0B1F3A]">
                        {selectedEvent.venue}, {selectedEvent.city}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <User className="w-4 h-4 text-[#0891B2] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs text-slate-500">Tashkilotchi</div>
                      <div className="font-medium text-[#0B1F3A]">{selectedEvent.organizer}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-sm font-bold text-[#0B1F3A] mb-2">
                    Tadbir haqida batafsil
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {selectedEvent.fullDescription}
                  </p>
                </div>

                {/* Inline Alert Feedback (safe replacement for window.alert) */}
                <AnimatePresence>
                  {modalNotice && (
                    <motion.div
                      role="alert"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="rounded-xl border border-[#06B6D4]/40 bg-[#ECFEFF] p-4 flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#0891B2] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-[#0B1F3A]">{modalNotice.title}</p>
                        <p className="mt-0.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {modalNotice.message}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Modal Action Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleRegisterClick(selectedEvent)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#122E54] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Ro'yxatdan o'tish
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddToCalendar(selectedEvent)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 bg-white text-[#0B1F3A] text-sm font-semibold hover:border-[#0891B2] hover:text-[#0891B2] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <CalendarPlus className="w-4 h-4 text-[#0891B2]" />
                    Kalendarga qo'shish
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================== 6. FOOTER ===================== */}
      <footer id="biz-haqimizda" className="mt-auto border-t border-slate-200 bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* About Techgallery */}
            <div className="md:col-span-5">
              <div className="font-display text-xl font-extrabold tracking-tight text-white">
                Tech<span className="text-[#22D3EE]">gallery</span>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-white">Biz haqimizda</h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-md">
                Techgallery — O'zbekistondagi barcha IT tadbirlari, hackathonlar, forumlar va
                texnik uchrashuvlarni yagona ochiq kalendarda birlashtiruvchi bepul platforma.
                Maqsadimiz — hududlardagi va poytaxtdagi IT hamjamiyatlarni yanada yaqinlashtirish.
              </p>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3">
              <h3 className="text-sm font-semibold text-white">Bo'limlar</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('home')}
                    className="hover:text-[#22D3EE] transition-colors cursor-pointer"
                  >
                    Bosh sahifa
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('events')}
                    className="hover:text-[#22D3EE] transition-colors cursor-pointer"
                  >
                    Tadbirlar kalendari
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('venues')}
                    className="hover:text-[#22D3EE] transition-colors cursor-pointer"
                  >
                    Tadbirga joy topish
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('submit')}
                    className="hover:text-[#22D3EE] transition-colors cursor-pointer"
                  >
                    Tadbir qo'shish
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact & Telegram */}
            <div className="md:col-span-4">
              <h3 className="text-sm font-semibold text-white">Aloqa va hamjamiyat</h3>
              <div className="mt-3 space-y-2.5 text-sm text-slate-300">
                <p>Elektron pochta: info@techgallery.uz</p>
                <p className="font-mono tabular-nums">Telefon: +998 71 200 45 80</p>
                <p>Manzil: Toshkent shahri, O'zbekiston</p>
              </div>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleTelegramClick}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-[#22D3EE] transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Telegram kanal: @techgallery_uz
                </button>
                {telegramNotice && (
                  <p role="status" className="mt-2 text-xs text-[#22D3EE]">
                    Havola nusxalandi: t.me/techgallery_uz (namuna)
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Techgallery. Barcha huquqlar himoyalangan.</p>
            <p>O'zbekiston IT hamjamiyati uchun yaratilgan</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
