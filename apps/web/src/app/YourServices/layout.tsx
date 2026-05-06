export const metadata = {
  title: 'Hotels, Guides & Rentals in Galle, Sri Lanka',
  description:
    'Browse hotels, local guides, car hire, tuk tuk rentals and restaurants in Galle, Sri Lanka. Find the best services for your Sri Lanka trip.',
  alternates: { canonical: 'https://piyoway.com/YourServices' },
  keywords: [
    'Sri Lanka hotels', 'best hotels in Sri Lanka', 'luxury hotels Sri Lanka',
    'budget hotels Sri Lanka', 'beach resorts Sri Lanka', 'boutique hotels Sri Lanka',
    'car hire Sri Lanka', 'tuk tuk rental Sri Lanka', 'bike rental Sri Lanka',
    'Sri Lanka tour guide', 'local guides Sri Lanka', 'Sri Lankan food guide',
  ],
  openGraph: {
    url: 'https://piyoway.com/YourServices',
    title: 'Hotels, Guides & Rentals in Galle, Sri Lanka | Piyoway',
    description:
      'Find hotels, local guides, car hire and restaurants in Galle, Sri Lanka.',
  },
};

export default function YourServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
