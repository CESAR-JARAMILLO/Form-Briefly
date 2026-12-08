export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-[radial-gradient(circle_at_top,_#ecfdf5,_#fafafa_55%)] px-4 py-16">
      {children}
    </div>
  );
}
