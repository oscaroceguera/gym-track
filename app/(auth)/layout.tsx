export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-6 py-10">
      <p className="text-center text-lg font-semibold">GymTrack</p>
      {children}
    </main>
  );
}
