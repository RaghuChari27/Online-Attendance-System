import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiUsers, 
  FiBook, 
  FiCheckCircle, 
  FiXCircle,
  FiTrendingUp,
  FiCalendar,
  FiActivity
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useAttendance } from '../hooks/useAttendance';
import { useSocket } from '../context/SocketContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatDate } from '../utils/helpers';

const Dashboard = () => {
  const { user, isAdmin, isTeacher, isStudent } = useAuth();
  const { getStats, loading } = useAttendance();
  const { connected } = useSocket();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      const result = await getStats();
      if (result.success) {
        setStats(result.data);
      }
    };
    fetchStats();
  }, [getStats]);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {formatDate(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
            connected 
              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
              : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
          }`}>
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
            {connected ? 'Live' : 'Offline'}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin && (
          <>
            <StatCard
              icon={FiUsers}
              label="Total Students"
              value={stats.totalStudents}
              color="blue"
            />
            <StatCard
              icon={FiBook}
              label="Total Subjects"
              value={stats.totalSubjects}
              color="purple"
            />
            <StatCard
              icon={FiCheckCircle}
              label="Present Today"
              value={stats.todayPresent}
              color="green"
            />
            <StatCard
              icon={FiXCircle}
              label="Absent Today"
              value={stats.todayAbsent}
              color="red"
            />
          </>
        )}

        {isTeacher && (
          <>
            <StatCard
              icon={FiBook}
              label="My Subjects"
              value={stats.totalSubjects}
              color="blue"
            />
            <StatCard
              icon={FiUsers}
              label="Total Students"
              value={stats.totalStudents}
              color="purple"
            />
            <StatCard
              icon={FiCalendar}
              label="Marked Today"
              value={stats.todayMarked}
              color="green"
            />
            <StatCard
              icon={FiActivity}
              label="Subjects"
              value={stats.subjects?.length || 0}
              color="orange"
            />
          </>
        )}

        {isStudent && (
          <>
            <StatCard
              icon={FiCalendar}
              label="Total Classes"
              value={stats.totalClasses}
              color="blue"
            />
            <StatCard
              icon={FiCheckCircle}
              label="Present"
              value={stats.present}
              color="green"
            />
            <StatCard
              icon={FiXCircle}
              label="Absent"
              value={stats.absent}
              color="red"
            />
            <StatCard
              icon={FiTrendingUp}
              label="Attendance"
              value={`${stats.percentage}%`}
              color={stats.percentage >= 75 ? 'green' : stats.percentage >= 50 ? 'yellow' : 'red'}
            />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(isAdmin || isTeacher) && (
            <Link
              to="/mark-attendance"
              className="flex items-center p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors group"
            >
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                <FiCheckCircle className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  Mark Attendance
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Record today's attendance
                </p>
              </div>
            </Link>
          )}

          <Link
            to="/reports"
            className="flex items-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors group"
          >
            <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
              <FiTrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                View Reports
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Analyze attendance data
              </p>
            </div>
          </Link>

          {isStudent && (
            <Link
              to="/my-attendance"
              className="flex items-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors group"
            >
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                <FiBook className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  My Attendance
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  View your attendance records
                </p>
              </div>
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/users"
              className="flex items-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors group"
            >
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-800 rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                <FiUsers className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  Manage Users
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Add or edit users
                </p>
              </div>
            </Link>
          )}
        </div>
      </div>

      {/* Today's Overview for Admin */}
      {isAdmin && stats.todayPercentage !== undefined && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Today's Overview
          </h2>
          <div className="flex items-center justify-center">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-gray-200 dark:text-gray-700"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${stats.todayPercentage * 4.4} 440`}
                  className={
                    stats.todayPercentage >= 75 ? 'text-green-500' :
                    stats.todayPercentage >= 50 ? 'text-yellow-500' :
                    'text-red-500'
                  }
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stats.todayPercentage}%
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Attendance
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400',
    yellow: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
  };

  return (
    <div className="card p-6">
      <div className="flex items-center">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="ml-4">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
