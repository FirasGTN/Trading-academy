import { motion } from "framer-motion";
import { FileText, Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import CourseManagementEditor from "../../components/admin/CourseManagementEditor";
import UploadModal from "../../components/UploadModal";
import { mockCourseData } from "../../data/courseData";
import { hasFirebaseConfig } from "../../firebase/config";
import { useCourses } from "../../hooks/useCourses";
import {
  createCourse,
  editCourse,
  removeCourse,
} from "../../services/courseService";
import { formatCurrency } from "../../utils/format";
import { getCourseId, getLocalizedValue } from "../../utils/courseHelpers";

const AdminCoursesPage = () => {
  const { allCourses } = useCourses();
  const [courses, setCourses] = useState(mockCourseData);
  const [editingMode, setEditingMode] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    if (hasFirebaseConfig && allCourses.length) {
      setCourses(allCourses);
    }
  }, [allCourses]);

  // Create handler
  const handleCreateNew = () => {
    setSelectedCourse({
      id: "",
      title: { en: "", fr: "", ar: "" },
      description: { en: "", fr: "", ar: "" },
      modules: [],
    });
    setEditingMode(true);
  };

  const handleEdit = (course) => {
    setSelectedCourse(course);
    setEditingMode(true);
  };

  const handleDelete = async (courseId) => {
    try {
      if (hasFirebaseConfig) {
        await removeCourse(courseId);
      }
      setCourses((prev) => prev.filter((c) => getCourseId(c) !== courseId));
      toast.success("Course deleted");
    } catch (error) {
      toast.error(error.message || "Failed to delete course");
    }
  };

  const handleSave = async (course) => {
    try {
      if (hasFirebaseConfig) {
        if (course.id) {
          await editCourse(course.id, course);
        } else {
          await createCourse(course);
        }
      }

      setCourses((prev) => {
        const courseId = getCourseId(course);
        const existing = prev.find((c) => getCourseId(c) === courseId);
        if (existing) {
          return prev.map((c) => (getCourseId(c) === courseId ? course : c));
        }
        return [
          ...prev,
          { ...course, id: course.id || `course-${Date.now()}` },
        ];
      });

      setEditingMode(false);
      setSelectedCourse(null);
    } catch (error) {
      throw error;
    }
  };

  const handleCancel = () => {
    setEditingMode(false);
    setSelectedCourse(null);
  };

  // List view mode
  if (!editingMode) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6 p-4 md:p-6 flex-1 h-full overflow-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold">
              Course Management
            </h1>
            <p className="mt-2 text-sm text-brand-muted">
              Create and manage your course content with the block editor.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreateNew}
            className="btn-primary"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Course
          </button>
        </div>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => (
            <div
              key={getCourseId(course)}
              className="group rounded-xl border border-brand-border bg-slate-950/50 p-4 transition hover:border-brand-softEmerald/50"
            >
              <div className="mb-3 h-32 overflow-hidden rounded-lg bg-slate-900">
                {course.thumbnail ? (
                  <img
                    src={course.thumbnail}
                    alt={getLocalizedValue(course.title)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <FileText className="h-8 w-8 text-brand-muted opacity-50" />
                  </div>
                )}
              </div>

              <h3 className="font-display text-lg font-semibold">
                {getLocalizedValue(course.title) || "Untitled Course"}
              </h3>
              <p className="mt-1 text-sm text-brand-muted line-clamp-2">
                {getLocalizedValue(course.description)}
              </p>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-brand-gold">
                  {formatCurrency(course.price)}
                </span>
                <span className="text-xs text-brand-muted">
                  {course.modules?.length || 0} modules
                </span>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(course)}
                  className="btn-secondary flex-1 text-sm"
                >
                  Edit Course
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(getCourseId(course))}
                  className="rounded-lg border border-brand-border p-2 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-4 w-4 text-rose-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    );
  }

  // Edit mode
  return (
    <CourseManagementEditor
      initialCourse={selectedCourse}
      onSave={handleSave}
      onCancel={handleCancel}
    />
  );
};

export default AdminCoursesPage;
