import React, { useState, useEffect, useCallback } from 'react';
import { FiCalendar, FiBook, FiSave, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { useAttendance } from '../hooks/useAttendance';
import { useSocket } from '../context/SocketContext';
import AttendanceTable from '../components/attendance/AttendanceTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../services/api';
import { formatDateForAPI } from '../utils/helpers';

const MarkAttendance = () => {
  const { user } = useAuth();
  const { markAttendance, getSubjectAttendance, loading } = useAttendance();
  const { emitAttendanceMarked, joinSubjectRoom, leaveSubjectRoom } = useSocket();

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState(formatDateForAPI(new Date()));
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fetch subjects for the teacher
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        // For demo, fetch all subjects - in production, filter by teacher
        const response = await api.get('/users/students/subject/' + user._id);
        // Temporarily mock subjects if API doesn't exist
        setSubjects([
          { _id: '1', name: 'Mathematics', code: 'MATH101' },
          { _id: '2', name: 'Physics', code: 'PHY101' },
          { _id: '3', name: 'Computer Science', code: 'CS101' }
        ]);
      } catch (error) {
        // Mock data for demo
        setSubjects([
          { _id: '1', name: 'Mathematics', code: 'MATH101' },
          { _id: '2', name: 'Physics', code: 'PHY101' },
          { _id: '3', name: 'Computer Science', code: 'CS101' }
        ]);
      } finally {
        setLoadingSubjects(false);
      }
    };
    fetchSubjects();
  }, [user]);

  // Fetch students when subject changes
  const fetchStudents = useCallback(async () => {
    if (!selectedSubject) {
      setStudents([]);
      setAttendance([]);
      return;
    }

    setLoadingStudents(true);
    try {
      const result = await getSubjectAttendance(selectedSubject, selectedDate);
      if (result.success) {
        setStudents(result.data.students || []);
        
        // Map existing attendance
        const existingAttendance = (result.data.attendance || []).map(a => ({
          studentId: a.student?._id || a.student,
          status: a.status,
          remarks: a.remarks || ''
        }));
        setAttendance(existingAttendance);
      }
    } catch (error) {
      // Mock students for demo
      setStudents([
        { _id: 's1', name: 'Alice Johnson', email: 'alice@example.com', studentId: 'STU001' },
        { _id: 's2', name: 'Bob Smith', email: 'bob@example.com', studentId: 'STU002' },
        { _id: 's3', name: 'Charlie Brown', email: 'charlie@example.com', studentId: 'STU003' },
        { _id: 's4', name: 'Diana Ross', email: 'diana@example.com', studentId: 'STU004' },
        { _id: 's5', name: 'Edward King', email: 'edward@example.com', studentId: 'STU005' }
      ]);
      setAttendance([]);
    } finally {
      setLoadingStudents(false);
    }
  }, [selectedSubject, selectedDate, getSubjectAttendance]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Join/leave socket room when subject changes
  useEffect(() => {
    if (selectedSubject) {
      joinSubjectRoom(selectedSubject);
    }
    return () => {
      if (selectedSubject) {
        leaveSubjectRoom(selectedSubject);
      }
    };
  }, [selectedSubject, joinSubjectRoom, leaveSubjectRoom]);

  // Handle status change for a student
  const handleStatusChange = (studentId, status) => {
    setAttendance(prev => {
      const existing = prev.find(a => a.studentId === studentId);
      if (existing) {
        return prev.map(a => 
          a.studentId === studentId ? { ...a, status } : a
        );
      }
      return [...prev, { studentId, status, remarks: '' }];
    });
  };

  // Handle remark change for a student
  const handleRemarkChange = (studentId, remarks) => {
    setAttendance(prev => {
      const existing = prev.find(a => a.studentId === studentId);
      if (existing) {
        return prev.map(a => 
          a.studentId === studentId ? { ...a, remarks } : a
        );
      }
      return [...prev, { studentId, status: '', remarks }];
    });
  };

  // Mark all students with a status
  const handleMarkAll = (status) => {
    const allAttendance = students.map(student => ({
      studentId: student._id,
      status,
      remarks: attendance.find(a => a.studentId === student._id)?.remarks || ''
    }));
    setAttendance(allAttendance);
  };

  // Save attendance
  const handleSave = async () => {
    // Validate
    const unmarked = students.filter(s => 
      !attendance.find(a => a.studentId === s._id && a.status)
    );
    
    if (unmarked.length > 0) {
      toast.error(`Please mark attendance for all ${unmarked.length} students`);
      return;
    }

    setSaving(true);
    try {
      const result = await markAttendance({
        subjectId: selectedSubject,
        date: selectedDate,
        attendanceData: attendance
      });

      if (result.success) {
        // Emit socket event for real-time updates
        emitAttendanceMarked({
          subjectId: selectedSubject,
          date: selectedDate,
          students: students.map(s => s._id),
          statuses: attendance.reduce((acc, a) => {
            acc[a.studentId] = a.status;
            return acc;
          }, {})
        });
      }
    } finally {
      setSaving(false);
    }
  };

  if (loadingSubjects) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Mark Attendance
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Record student attendance for your classes
        </p>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Subject Select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <FiBook className="inline mr-2" />
              Select Subject
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="input"
            >
              <option value="">Choose a subject...</option>
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.name} ({subject.code})
                </option>
              ))}
            </select>
          </div>

          {/* Date Select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              <FiCalendar className="inline mr-2" />
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={formatDateForAPI(new Date())}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      {selectedSubject && (
        <div className="card">
          {/* Table Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Student List ({students.length} students)
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Mark All:
              </span>
              <button
                onClick={() => handleMarkAll('present')}
                className="btn-success text-sm py-1 px-3"
              >
                Present
              </button>
              <button
                onClick={() => handleMarkAll('absent')}
                className="btn-danger text-sm py-1 px-3"
              >
                Absent
              </button>
              <button
                onClick={fetchStudents}
                className="btn-secondary text-sm py-1 px-3"
                title="Refresh"
              >
                <FiRefreshCw className={loadingStudents ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Table Content */}
          {loadingStudents ? (
            <div className="flex items-center justify-center h-48">
              <LoadingSpinner />
            </div>
          ) : (
            <AttendanceTable
              students={students}
              attendance={attendance}
              onStatusChange={handleStatusChange}
              onRemarkChange={handleRemarkChange}
            />
          )}

          {/* Save Button */}
          {students.length > 0 && (
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex items-center"
              >
                {saving ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <FiSave className="mr-2" />
                )}
                Save Attendance
              </button>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!selectedSubject && (
        <div className="card p-12 text-center">
          <FiBook className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Subject Selected
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Select a subject from the dropdown above to start marking attendance
          </p>
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;
