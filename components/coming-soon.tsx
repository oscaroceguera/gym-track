export function ComingSoon({ title }: { title: string }) {
  return (
    <section className="flex flex-1 flex-col gap-6 px-4 pt-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed p-8 text-center text-muted-foreground">
        Próximamente
      </div>
    </section>
  );
}
