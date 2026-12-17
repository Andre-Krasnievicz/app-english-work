import AppHeader from "@/components/AppHeader";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader area="student" />
      <main className="wrap">{children}</main>
    </>
  );
}
