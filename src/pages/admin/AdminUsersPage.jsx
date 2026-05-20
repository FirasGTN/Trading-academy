import { useEffect, useState } from "react";
import { hasFirebaseConfig } from "../../firebase/config";
import { useCourses } from "../../hooks/useCourses";
import { listStudents } from "../../services/userService";

const AdminUsersPage = () => {
  const { allCourses } = useCourses();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUsers = async () => {
      setLoading(true);
      if (!hasFirebaseConfig) {
        setUsers([
          {
            uid: "demo-1",
            name: "Demo Student",
            email: "student@example.com",
            role: "student",
            enrolledCourses: allCourses.slice(0, 2).map((item) => item.id),
          },
        ]);
        setLoading(false);
        return;
      }
      const data = await listStudents();
      setUsers(data);
      setLoading(false);
    };
    loadUsers();
  }, [allCourses]);

  return (
    <section className="space-y-6 w-full h-full overflow-auto">

      <div className="overflow-x-auto ">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-brand-border text-brand-muted">
            <tr>
              <th className="px-5 py-4">Name</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">Enrollments</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-5 py-6 text-brand-muted">
                  Loading users...
                </td>
              </tr>
            ) : users.length ? (
              users.map((user) => (
                <tr
                  key={user.uid || user.id}
                  className="border-b border-brand-border/60"
                >
                  <td className="px-5 py-4">{user.name}</td>
                  <td className="px-5 py-4">{user.email}</td>
                  <td className="px-5 py-4 capitalize">{user.role}</td>
                  <td className="px-5 py-4">
                    {user.enrolledCourses?.length || 0}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-5 py-6 text-brand-muted">
                  No student records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default AdminUsersPage;
