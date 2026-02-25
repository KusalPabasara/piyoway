type PageHeaderProps = {
  title: string;
  subtitle?: string;
};

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight font-display">{title}</h1>
      {subtitle ? <p className="mt-2 text-base text-base-content/75">{subtitle}</p> : null}
    </header>
  );
}
