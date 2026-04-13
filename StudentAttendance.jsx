import React, { useEffect, useState } from 'react';
import { FiFilter, FiDownload } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useAttendance } from '../hooks/useAttendance';
import AttendanceStats from '../components/attendance/AttendanceStats';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatDate, getStatusBadgeClass, capitalize } from '../utils/helpers';

const StudentAttendance = () => {
  const { user } = useAuth();
  const { getStudentAttendance, loading } = useAttendance();
  
  const [attendanceData, setAttendanceData] = useState(null);
  const [filters, setFilters] = useState({
    subjectId: '',
    startDate: '',
    endDate: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const fetchAttendance = async () => {
      const result = await getStudentAttendance(user._id, filters);
      if (result.success) {
        setAttendanceData(result.data);
      }
    };
    fetchAttendance();
  }, [user._id, filters, getStudentAttendance]);

  if (loading || !attendanceData) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const { attendance, statistics } = attendanceData;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Attendance
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and track your attendance records
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center"
          >
            <FiFilter className="mr-2" />
            Filters
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="card p-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Subject
              </label>
              <select
                value={filters.subjectId}
                onChange={(e) => setFilters({ ...filters, subjectId: e.target.value })}
                className="input"
              >
                <option value="">All Subjects</option>
                {statistics.map((stat) => (
                  <option key={stat.subject._id} value={stat.subject._id}>
                    {stat.subject.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              onClick={() => setFilters({ subjectId: '', startDate: '', endDate: '' })}
              className="btn-secondary"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Statistics */}
      <AttendanceStats statistics={statistics} />

      {/* Attendance Records */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Attendance History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Subject
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Marked By
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {attendance.map((record) => (
                <tr key={record._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                  <td className="px-4 py-4 text-sm text-gray-900 dark:text-white">
                    {formatDate(record.date)}
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {record.subject?.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {record.subject?.code}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className={getStatusBadgeClass(record.status)}>
                      {capitalize(record.status)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {record.markedBy?.name || 'System'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {attendance.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                No attendance records found
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentAttendance;
