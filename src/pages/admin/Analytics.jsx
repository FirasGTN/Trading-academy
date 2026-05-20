// src/pages/admin/Analytics.jsx

import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { db } from "../../firebase/config";
import { collection, getDocs } from "firebase/firestore";
import MetricCard from "../../components/common/MetricCard";
import StatusBadge from "../../components/common/StatusBadge";

const Analytics = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const lineRef = useRef(null);
  const donutRef = useRef(null);
  const lineResizeObserver = useRef(null);
  const donutResizeObserver = useRef(null);

  const [lineDimensions, setLineDimensions] = useState({
    width: 0,
    height: 160,
  });
  const [donutSize, setDonutSize] = useState(100);
  const lineRafRef = useRef(null);
  const donutRafRef = useRef(null);
  const resizeTimeoutRef = useRef(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const snap = await getDocs(collection(db, "orders"));
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const analytics = useMemo(() => {
    if (!orders.length) return null;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const isThisMonth = (ts) => {
      const d = ts.toDate();
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    };
    const isLastMonth = (ts) => {
      const d = ts.toDate();
      return d.getMonth() === lastMonth && d.getFullYear() === lastMonthYear;
    };

    const completed = orders.filter((o) => o.paymentStatus === "paid");
    const completedThisMonth = completed.filter((o) =>
      isThisMonth(o.createdAt),
    );
    const completedLastMonth = completed.filter((o) =>
      isLastMonth(o.createdAt),
    );

    const totalRevenue = completed.reduce(
      (s, o) => s + parseFloat(o.amount || 0),
      0,
    );
    const revenueThisMonth = completedThisMonth.reduce(
      (s, o) => s + parseFloat(o.amount || 0),
      0,
    );
    const revenueLastMonth = completedLastMonth.reduce(
      (s, o) => s + parseFloat(o.amount || 0),
      0,
    );
    const revenueDelta =
      revenueLastMonth === 0
        ? 0
        : ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100;

    const activeUsers = new Set(completed.map((o) => o.userId)).size;
    const activeUsersThisMonth = new Set(
      completedThisMonth.map((o) => o.userId),
    ).size;
    const activeUsersLastMonth = new Set(
      completedLastMonth.map((o) => o.userId),
    ).size;
    const activeUsersDelta =
      activeUsersLastMonth === 0
        ? 0
        : ((activeUsersThisMonth - activeUsersLastMonth) /
            activeUsersLastMonth) *
          100;

    const totalThisMonth = orders.filter((o) => isThisMonth(o.createdAt));
    const conversionRate =
      totalThisMonth.length === 0
        ? 0
        : (completedThisMonth.length / totalThisMonth.length) * 100;
    const totalLastMonth = orders.filter((o) => isLastMonth(o.createdAt));
    const completedLastMonthAll = orders.filter(
      (o) => isLastMonth(o.createdAt) && o.paymentStatus === "paid",
    );
    const conversionRateLastMonth =
      totalLastMonth.length === 0
        ? 0
        : (completedLastMonthAll.length / totalLastMonth.length) * 100;
    const conversionDelta = conversionRate - conversionRateLastMonth;

    const avgOrderValue =
      completed.length === 0 ? 0 : totalRevenue / completed.length;
    const avgLastMonth =
      completedLastMonth.length === 0
        ? 0
        : completedLastMonth.reduce(
            (s, o) => s + parseFloat(o.amount || 0),
            0,
          ) / completedLastMonth.length;
    const avgDelta =
      avgLastMonth === 0
        ? 0
        : ((avgOrderValue - avgLastMonth) / avgLastMonth) * 100;

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const revenueByMonth = Array.from({ length: 6 }, (_, i) => {
      const monthIndex = (currentMonth - 5 + i + 12) % 12;
      const year = monthIndex > currentMonth ? currentYear - 1 : currentYear;
      const total = completed
        .filter((o) => {
          const d = o.createdAt.toDate();
          return d.getMonth() === monthIndex && d.getFullYear() === year;
        })
        .reduce((s, o) => s + parseFloat(o.amount || 0), 0);
      return { month: monthNames[monthIndex], value: total };
    });

    const methodMap = {};
    completed.forEach((o) => {
      const key = o.paymentMethod || "Unknown";
      methodMap[key] = (methodMap[key] || 0) + parseFloat(o.amount || 0);
    });
    const palette = [
      "#3B82F6",
      "#10B981",
      "#F59E0B",
      "#EC4899",
      "#8B5CF6",
      "#EF4444",
    ];
    const channels = Object.entries(methodMap).map(([label, value], i) => ({
      label,
      value: Math.round(value),
      color: palette[i % palette.length],
    }));

    const courseMap = {};
    completed.forEach((o) => {
      if (!courseMap[o.courseId]) {
        courseMap[o.courseId] = { courseId: o.courseId, orders: 0, revenue: 0 };
      }
      courseMap[o.courseId].orders += 1;
      courseMap[o.courseId].revenue += parseFloat(o.amount || 0);
    });
    const topCourses = Object.values(courseMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      totalRevenue,
      revenueDelta,
      activeUsers,
      activeUsersDelta,
      conversionRate,
      conversionDelta,
      avgOrderValue,
      avgDelta,
      revenueByMonth,
      channels,
      topCourses,
    };
  }, [orders]);

  console.log(orders);

  const fmt = (val) => {
    const sign = val >= 0 ? "↑" : "↓";
    return `${sign} ${Math.abs(val).toFixed(1)}%`;
  };
  const dType = (val) => (val >= 0 ? "up" : "down");

  const drawLineChart = useCallback((canvas, labels, values, width, height) => {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const padding = { top: 10, right: 12, bottom: 24, left: 40 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (values.every((v) => v === 0)) {
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.font = "14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("No data yet", 0, 0);
      ctx.restore();
      return;
    }

    const yMax = Math.ceil(Math.max(...values) / 10) * 10 || 100;

    // Gridlines
    ctx.strokeStyle = "rgba(0,0,0,0.06)";
    ctx.lineWidth = 0.5;
    for (let i = 0.25; i <= 1; i += 0.25) {
      const y = padding.top + chartHeight * (1 - i);
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
    }

    // Y-axis labels
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0.25; i <= 1; i += 0.25) {
      const y = padding.top + chartHeight * (1 - i);
      const value = (yMax * i).toLocaleString("en", {
        maximumFractionDigits: 0,
      });
      ctx.fillText(`$${value}`, padding.left - 4, y);
    }

    // X-axis labels
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    labels.forEach((label, i) => {
      const x = padding.left + (chartWidth * i) / (labels.length - 1);
      ctx.fillText(label, x, padding.top + chartHeight + 4);
    });

    // Gradient fill
    const gradient = ctx.createLinearGradient(
      0,
      padding.top,
      0,
      padding.top + chartHeight,
    );
    gradient.addColorStop(0, "rgba(59,130,246,0.18)");
    gradient.addColorStop(1, "rgba(59,130,246,0)");

    // Path data
    const points = labels.map((_, i) => ({
      x: padding.left + (chartWidth * i) / (labels.length - 1),
      y: padding.top + chartHeight * (1 - values[i] / yMax),
    }));

    // Filled area
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(points[0].x, padding.top + chartHeight);
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, padding.top + chartHeight);
    ctx.closePath();
    ctx.fill();

    // Line
    ctx.strokeStyle = "#3B82F6";
    ctx.lineWidth = 1.8;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    points.forEach((p, i) =>
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y),
    );
    ctx.stroke();

    // Last point dot
    const lastPoint = points[points.length - 1];
    ctx.fillStyle = "#3B82F6";
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const drawDonutChart = useCallback((canvas, channels, size) => {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!channels || channels.length === 0) {
      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("No data", 0, 0);
      ctx.restore();
      return;
    }

    const total = channels.reduce((sum, c) => sum + c.value, 0);
    let startAngle = -Math.PI / 2;
    const radius = size * 0.38;
    const innerRadius = size * 0.19;

    channels.forEach((channel) => {
      const sliceAngle = (channel.value / total) * 2 * Math.PI;
      ctx.fillStyle = channel.color;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, radius, startAngle, startAngle + sliceAngle);
      ctx.lineTo(size / 2, size / 2);
      ctx.fill();
      startAngle += sliceAngle;
    });

    // Inner cutout
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, innerRadius, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  // Initial draw on analytics change - no resize here
  useEffect(() => {
    if (!analytics || !lineRef.current || lineDimensions.width === 0) return;

    const labels = analytics.revenueByMonth.map((d) => d.month);
    const values = analytics.revenueByMonth.map((d) => d.value);
    drawLineChart(
      lineRef.current,
      labels,
      values,
      lineDimensions.width,
      lineDimensions.height,
    );

    if (donutRef.current && analytics.channels.length > 0) {
      drawDonutChart(donutRef.current, analytics.channels, donutSize);
    }
  }, [analytics, lineDimensions, donutSize, drawLineChart, drawDonutChart]);

  useEffect(() => {
    const lineCanvas = lineRef.current;
    if (!lineCanvas) return;

    const resizeLine = () => {
      if (resizeTimeoutRef.current) clearTimeout(resizeTimeoutRef.current);
      resizeTimeoutRef.current = setTimeout(() => {
        if (lineRafRef.current) cancelAnimationFrame(lineRafRef.current);

        const rect = lineCanvas.getBoundingClientRect();
        setLineDimensions({
          width: Math.floor(rect.width),
          height: Math.floor(160),
        });
      }, 100);
    };

    lineResizeObserver.current = new ResizeObserver(resizeLine);
    lineResizeObserver.current.observe(lineCanvas);

    return () => {
      if (lineResizeObserver.current) {
        lineResizeObserver.current.disconnect();
      }
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const donutCanvas = donutRef.current;
    if (!donutCanvas) return;

    const resizeDonut = () => {
      if (resizeTimeoutRef.current) clearTimeout(resizeTimeoutRef.current);
      resizeTimeoutRef.current = setTimeout(() => {
        if (donutRafRef.current) cancelAnimationFrame(donutRafRef.current);

        const rect = donutCanvas.getBoundingClientRect();
        setDonutSize(Math.floor(Math.min(rect.width, rect.height)));
      }, 100);
    };

    donutResizeObserver.current = new ResizeObserver(resizeDonut);
    donutResizeObserver.current.observe(donutCanvas);

    return () => {
      if (donutResizeObserver.current) {
        donutResizeObserver.current.disconnect();
      }
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-gray-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
        <div className="flex gap-4">
          <div className="flex-1 h-48 bg-gray-100 rounded-xl animate-pulse" />
          <div className="flex-1 h-48 bg-gray-100 rounded-xl animate-pulse" />
        </div>
        <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-sm text-red-500">
        Failed to load analytics: {error}
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-6 text-sm text-gray-500">No orders data available</div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Metric cards */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard
          label="Total revenue"
          value={`$${analytics.totalRevenue.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          delta={fmt(analytics.revenueDelta)}
          deltaType={dType(analytics.revenueDelta)}
        />
        <MetricCard
          label="Active users"
          value={analytics.activeUsers.toLocaleString()}
          delta={fmt(analytics.activeUsersDelta)}
          deltaType={dType(analytics.activeUsersDelta)}
        />
        <MetricCard
          label="Conversion rate"
          value={`${analytics.conversionRate.toFixed(1)}%`}
          delta={fmt(analytics.conversionDelta)}
          deltaType={dType(analytics.conversionDelta)}
        />
        <MetricCard
          label="Avg order value"
          value={`$${analytics.avgOrderValue.toFixed(2)}`}
          delta={fmt(analytics.avgDelta)}
          deltaType={dType(analytics.avgDelta)}
        />
      </div>

      {/* Charts row */}
      <div className="flex gap-4">
        <div className="flex-1 bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm font-medium text-gray-800 mb-4">
            Revenue over time
          </div>
          <canvas ref={lineRef} className="w-full h-[160px]" />
        </div>
        <div className="flex-1 bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm font-medium text-gray-800 mb-4">
            Revenue by payment method
          </div>
          <div className="flex items-center gap-4">
            <canvas
              ref={donutRef}
              className="w-[100px] h-[100px] flex-shrink-0"
            />
            <div className="flex-1 flex flex-col gap-2 min-w-0">
              {analytics.channels.map((channel, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: channel.color }}
                  />
                  <span className="text-gray-500 truncate flex-1 min-w-0">
                    {channel.label}
                  </span>
                  <span className="font-medium ml-auto">
                    ${channel.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top courses table */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="text-sm font-medium text-gray-800 mb-4">
          Top courses by revenue
        </div>
        {analytics.topCourses.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">
            No completed orders yet
          </p>
        ) : (
          <div className="w-full overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 uppercase tracking-wide border-b border-gray-200">
                  <th className="font-normal pb-2 text-left w-48">Course ID</th>
                  <th className="font-normal pb-2 text-right">Orders</th>
                  <th className="font-normal pb-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {analytics.topCourses.map((course, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="font-mono text-xs text-gray-500 py-2 max-w-[16rem] truncate">
                      {course.courseId.length > 16
                        ? course.courseId.slice(0, 16) + "…"
                        : course.courseId}
                    </td>
                    <td className="text-gray-700 text-right py-2">
                      {course.orders}
                    </td>
                    <td className="font-medium text-right py-2">
                      $
                      {course.revenue.toLocaleString("en", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
