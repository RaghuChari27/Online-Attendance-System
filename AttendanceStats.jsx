import React from 'react';
import { 
  Chart as ChartJS, 
  ArcElement, 
  Tooltip, 
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  ArcElement, 
  Tooltip, 
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

const AttendanceStats = ({ statistics }) => {
  if (!statistics || statistics.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No attendance data available
      </div>
    );
  }

  // Calculate overall stats
  const overallStats = statistics.reduce(
    (acc, stat) => ({
      total: acc.total + stat.total,
      present: acc.present + stat.present,
      absent: acc.absent + stat.absent,
      late: acc.late + stat.late,
      excused: acc.excused + (stat.excused || 0)
    }),
    { total: 0, present: 0, absent: 0, late: 0, excused: 0 }
  );

  const overallPercentage = overallStats.total 
    ? Math.round((overallStats.present / overallStats.total) * 100) 
    : 0;

  // Doughnut chart data
  const doughnutData = {
    labels: ['Present', 'Absent', 'Late', 'Excused'],
    datasets: [{
      data: [
        overallStats.present,
        overallStats.absent,
        overallStats.late,
        overallStats.excused
      ],
      backgroundColor: [
        'rgba(34, 197, 94, 0.8)',
        'rgba(239, 68, 68, 0.8)',
        'rgba(234, 179, 8, 0.8)',
        'rgba(59, 130, 246, 0.8)'
      ],
      borderColor: [
        'rgb(34, 197, 94)',
        'rgb(239, 68, 68)',
        'rgb(234, 179, 8)',
        'rgb(59, 130, 246)'
      ],
      borderWidth: 2
    }]
  };

  // Bar chart data for subject-wise attendance
  const barData = {
    labels: statistics.map(s => s.subject?.name || 'Unknown'),
    datasets: [{
      label: 'Attendance %',
      data: statistics.map(s => s.percentage),
      backgroundColor: statistics.map(s => 
        s.percentage >= 75 ? 'rgba(34, 197, 94, 0.8)' :
        s.percentage >= 50 ? 'rgba(234, 179, 8, 0.8)' :
        'rgba(239, 68, 68, 0.8)'
      ),
      borderRadius: 8
    }]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value) => `${value}%`
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-green-600">{overallStats.present}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Present</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-red-600">{overallStats.absent}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Absent</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-yellow-600">{overallStats.late}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Late</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-primary-600">{overallPercentage}%</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">Overall</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Doughnut Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Overall Distribution
          </h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut 
              data={doughnutData} 
              options={{ 
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }} 
            />
          </div>
        </div>

        {/* Bar Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Subject-wise Attendance
          </h3>
          <div className="h-64">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>

      {/* Subject-wise Details */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Subject Details
          </h3>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {statistics.map((stat, index) => (
            <div key={index} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {stat.subject?.name || 'Unknown Subject'}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.total} classes
                </p>
              </div>
              <div className="text-right">
                <p className={`text-2xl font-bold ${
                  stat.percentage >= 75 ? 'text-green-600' :
                  stat.percentage >= 50 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {stat.percentage}%
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.present} / {stat.total}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AttendanceStats;
