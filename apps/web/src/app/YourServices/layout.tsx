export const metadata = {
  title: 'Your Services in Galle',
  description:
    'Browse Your Services in Galle, Sri Lanka including guides, transport, hotels, and restaurants.',
  alternates: { canonical: 'https://piyoway.com/YourServices' },
  openGraph: {
    url: 'https://piyoway.com/YourServices',
    title: 'Your Services in Galle, Sri Lanka | Piyoway',
    description:
      'Browse Your Services in Galle, Sri Lanka including guides, transport, hotels, and restaurants.',
  },
};

export default function YourServicesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
