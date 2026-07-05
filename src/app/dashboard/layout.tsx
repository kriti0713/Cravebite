import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DashboardSidebar from "@/components/DashboardSidebar";
import "./dashboard.css";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login");
  }

  return (
    <div className="dashboard-page-wrapper">
      <Navbar />

      <main className="container section">
        <div className="dashboard-container">
          <DashboardSidebar userName={session.user.name || "User"} />
          <div className="dashboard-content">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
