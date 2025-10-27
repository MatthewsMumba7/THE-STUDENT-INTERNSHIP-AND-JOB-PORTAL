import NavBar from "../components/NavBar";
import EmployerSidebar from "../components/EmployerSidebar";

function EmployerLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <EmployerSidebar />
      <div className="flex-1 flex flex-col lg:ml-64">
        <NavBar userRole="employer" />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default EmployerLayout;