import { useAuth } from "../hooks/useAuth";

const DashboardProfilePage = () => {
  const { profile, user } = useAuth();

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Profile</h1>
        <p className="mt-2 text-sm text-brand-muted">Manage your account information and learning profile.</p>
      </div>

      <div className="glass-card grid gap-4 rounded-2xl p-6 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase text-brand-muted">Full Name</p>
          <p className="mt-1 text-lg">{profile?.name || "Trader"}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-brand-muted">Email</p>
          <p className="mt-1 text-lg">{profile?.email || user?.email || "N/A"}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-brand-muted">Role</p>
          <p className="mt-1 text-lg capitalize">{profile?.role || "student"}</p>
        </div>
        <div>
          <p className="text-xs uppercase text-brand-muted">Enrolled Courses</p>
          <p className="mt-1 text-lg">{profile?.enrolledCourses?.length || 0}</p>
        </div>
      </div>
    </section>
  );
};

export default DashboardProfilePage;
