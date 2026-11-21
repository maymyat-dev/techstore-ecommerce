
import Footer from "@/components/footer";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <main
        id="main-content"
        className="mx-auto w-full max-w-360 flex-1 px-4 pb-12 sm:px-6 lg:px-10 lg:pb-20"
      >
        {children}
      </main>

      <Footer />
    </div>
  );
}
