
import Footer from "@/components/footer";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <div
        id="main-content"
      >
        {children}
      </div>

      <Footer />
    </div>
  );
}
