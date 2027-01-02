export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <header className="mb-5">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {text && <p className="mt-1 text-muted-foreground">{text}</p>}
    </header>
  );
}
