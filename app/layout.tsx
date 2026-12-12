import type { Metadata } from "next";
import { Fraunces, Cormorant_Garamond, Sora, Tiro_Devanagari_Sanskrit } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-names",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-sans",
  display: "swap",
});

const tiroDevanagari = Tiro_Devanagari_Sanskrit({
  subsets: ["latin", "devanagari"],
  weight: ["400"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dharmikpanchani.github.io/babriyaweds/"),
  title: {
    default: "॥ શુભ લગ્ન નિમંત્રણ ॥ ચિ. નિશા & ચિ. ધાર્મિક • ચિ. ધ્રુવિકા & ચિ. આકાશ | બાબરીયા પરિવાર",
    template: "%s | બાબરીયા પરિવાર",
  },
  description:
    "॥ શ્રી ગણેશાય નમઃ ॥ અમારા આંગણે રૂડા અવસરના વધામણાં છે. ૨૯ જાન્યુઆરી ૨૦૨૭ ના શુભ પ્રસંગે અમારી સુપુત્રીઓ ચિ. નિશા તથા ચિ. ધ્રુવિકા ના શુભ લગ્ન નિમિત્તે આપશ્રીને સહકુટુંબ પધારવા અમારું હાર્દિક નિમંત્રણ છે. • બાબરીયા પરિવાર, શેડુભાર",
  keywords: [
    "નિશા ધાર્મિક લગ્ન",
    "ધ્રુવિકા આકાશ લગ્ન",
    "બાબરીયા પરિવાર",
    "Babariya Wedding",
    "Babariya Parivar",
    "Babariya Family",
    "Nisha Dharmik Wedding",
    "Dhruvika Akash Wedding",
    "Nisha Babariya",
    "Dhruvika Babariya",
    "Gujarati Wedding Invitation",
    "Shahi Patra",
    "Shubh Vivaah Babariya",
  ],
  authors: [{ name: "બાબરીયા પરિવાર", url: "https://dharmikpanchani.github.io/babriyaweds/" }],
  creator: "બાબરીયા પરિવાર",
  publisher: "બાબરીયા પરિવાર",
  applicationName: "બાબરીયા પરિવાર શુભ વિવાહ નિમંત્રણ",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: true,
    telephone: true,
  },
  manifest: "/manifest.json",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "॥ શુભ લગ્ન નિમંત્રણ ॥ ચિ. નિશા & ચિ. ધાર્મિક • ચિ. ધ્રુવિકા & ચિ. આકાશ | બાબરીયા પરિવાર",
    description:
      "॥ શ્રી ગણેશાય નમઃ ॥ ૨૯ જાન્યુઆરી ૨૦૨૭ ના શુભ અવસરે આપશ્રીને સહકુટુંબ પધારવા અમારું હાર્દિક અને ભાવભર્યું નિમંત્રણ છે. • બાબરીયા પરિવાર, શેડુભાર",
    url: "https://dharmikpanchani.github.io/babriyaweds/",
    siteName: "બાબરીયા પરિવાર શુભ વિવાહ નિમંત્રણ",
    locale: "gu_IN",
    type: "website",
    images: [
      {
        url: "https://dharmikpanchani.github.io/babriyaweds/media/og_logo.png",
        width: 512,
        height: 512,
        alt: "શ્રી ગણેશાય નમઃ • બાબરીયા પરિવાર શુભ લગ્ન નિમંત્રણ લોગો",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "॥ શુભ લગ્ન નિમંત્રણ ॥ ચિ. નિશા & ચિ. ધાર્મિક • ચિ. ધ્રુવિકા & ચિ. આકાશ | બાબરીયા પરિવાર",
    description:
      "શ્રી ગણેશાય નમઃ । અમારા આંગણે રૂડા અવસરના વધામણાં છે. ૨૯ જાન્યુઆરી ૨૦૨૭ - બાબરીયા પરિવાર, શેડુભાર.",
    images: ["https://dharmikpanchani.github.io/babriyaweds/media/og_logo.png"],
    creator: "@BabariyaWedding",
  },
  category: "Wedding & Celebration",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Rich Structured Data (JSON-LD) for Google Knowledge Graph & Rich Snippets
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://dharmikpanchani.github.io/babriyaweds/#website",
        "url": "https://dharmikpanchani.github.io/babriyaweds/",
        "name": "બાબરીયા પરિવાર શુભ વિવાહ",
        "alternateName": [
          "Babariya Wedding",
          "Babariya Parivar",
          "Babariya Family Wedding",
          "નિશા ધાર્મિક લગ્ન",
          "ધ્રુવિકા આકાશ લગ્ન"
        ],
        "description": "ચિ. નિશા - ચિ. ધાર્મિક તથા ચિ. ધ્રુવિકા - ચિ. આકાશ ના શુભ વિવાહ નિમિત્તે બાબરીયા પરિવાર તરફથી ભાવભર્યું નિમંત્રણ.",
        "inLanguage": "gu-IN",
        "publisher": {
          "@type": "Organization",
          "name": "બાબરીયા પરિવાર",
          "url": "https://dharmikpanchani.github.io/babriyaweds/"
        }
      },
      {
        "@type": "Event",
        "@id": "https://dharmikpanchani.github.io/babriyaweds/#wedding-event",
        "name": "શુભ વિવાહ - ચિ. નિશા & ચિ. ધાર્મિક • ચિ. ધ્રુવિકા & ચિ. આકાશ",
        "alternateName": "Babariya Royale Wedding",
        "description": "બાબરીયા પરિવાર દ્વારા આયોજિત ચિ. નિશા - ચિ. ધાર્મિક તથા ચિ. ધ્રુવિકા - ચિ. આકાશ નો શુભ વિવાહ મહોત્સવ.",
        "startDate": "2027-01-27T20:00:00+05:30",
        "endDate": "2027-01-29T23:00:00+05:30",
        "eventStatus": "https://schema.org/EventScheduled",
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "location": {
          "@type": "Place",
          "name": "મુ. શેડુભાર",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Shedubhar",
            "addressLocality": "Amreli",
            "addressRegion": "Gujarat",
            "addressCountry": "IN"
          }
        },
        "organizer": {
          "@type": "Organization",
          "name": "બાબરીયા પરિવાર",
          "url": "https://dharmikpanchani.github.io/babriyaweds/"
        },
        "performer": [
          {
            "@type": "Person",
            "name": "ચિ. નિશા બાબરીયા"
          },
          {
            "@type": "Person",
            "name": "ચિ. ધાર્મિક પાંચાણી"
          },
          {
            "@type": "Person",
            "name": "ચિ. ધ્રુવિકા બાબરીયા"
          },
          {
            "@type": "Person",
            "name": "ચિ. આકાશ માળવિયા"
          }
        ],
        "image": [
          "https://dharmikpanchani.github.io/babriyaweds/media/mandap_dusk.webp"
        ]
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://dharmikpanchani.github.io/babriyaweds/#breadcrumb",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Babariya Wedding",
            "item": "https://dharmikpanchani.github.io/babriyaweds/"
          }
        ]
      }
    ]
  };

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${cormorantGaramond.variable} ${sora.variable} ${tiroDevanagari.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased selection:bg-royale-crimson selection:text-royale-gold">
        {children}
      </body>
    </html>
  );
}
