
const statusMap = {
  completed: "bg-emerald-100 text-emerald-700",
  active: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100   text-amber-700",
  processing: "bg-blue-100    text-blue-700",
  failed: "bg-red-100     text-red-600",
  refunded: "bg-red-100     text-red-600",
  inactive: "bg-gray-100    text-gray-500",
};

const StatusBadge = ({ status }) => {
  const classes =
    statusMap[status?.toLowerCase()] ?? "bg-gray-100 text-gray-500";
  return (
    <span
      className={`inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full ${classes}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
