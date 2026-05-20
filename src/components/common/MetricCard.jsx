
const MetricCard = ({ label, value, delta, deltaType }) => {
  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <p className="text-xs text-gray-400 mb-1.5">{label}</p>
      <p className="text-2xl font-medium text-gray-900">{value}</p>
      {delta && (
        <p
          className={`text-xs mt-1.5 ${deltaType === "up" ? "text-emerald-600" : "text-red-500"}`}
        >
          {delta}
        </p>
      )}
    </div>
  );
};

export default MetricCard;
