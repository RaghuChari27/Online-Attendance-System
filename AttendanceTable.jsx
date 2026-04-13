import React from 'react';
import { ATTENDANCE_STATUS, STATUS_COLORS } from '../../utils/constants';
import { capitalize } from '../../utils/helpers';

const AttendanceTable = ({ 
  students, 
  attendance, 
  onStatusChange, 
  onRemarkChange,
  readOnly = false 
}) => {
  
  const getStudentAttendance = (studentId) => {
    return attendance.find(a => a.studentId === studentId) || {
      studentId,
      status: '',
      remarks: ''
    };
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 dark:bg-gray-700/50">
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Student
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              ID
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Remarks
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {students.map((student) => {
            const studentAttendance = getStudentAttendance(student._id);
            
            return (
              <tr 
                key={student._id}
                className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
              >
                <td className="px-4 py-4">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mr-3">
                      <span className="text-sm font-medium text-primary-700 dark:text-primary-200">
                        {student.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {student.name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {student.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                  {student.studentId || '-'}
                </td>
                <td className="px-4 py-4">
                  {readOnly ? (
                    <span className={`badge ${
                      studentAttendance.status ? 
                        `badge-${studentAttendance.status}` : 
                        'bg-gray-100 dark:bg-gray-700 text-gray-500'
                    }`}>
                      {studentAttendance.status ? 
                        capitalize(studentAttendance.status) : 
                        'Not Marked'
                      }
                    </span>
                  ) : (
                    <div className="flex justify-center gap-2">
                      {Object.values(ATTENDANCE_STATUS).map((status) => (
                        <button
                          key={status}
                          onClick={() => onStatusChange(student._id, status)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                            studentAttendance.status === status
                              ? `${STATUS_COLORS[status].bg} ${STATUS_COLORS[status].text} ring-2 ring-offset-2 ${STATUS_COLORS[status].border}`
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'
                          }`}
                          title={capitalize(status)}
                        >
                          {status.charAt(0).toUpperCase()}
                        </button>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-4 py-4">
                  {readOnly ? (
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {studentAttendance.remarks || '-'}
                    </span>
                  ) : (
                    <input
                      type="text"
                      value={studentAttendance.remarks || ''}
                      onChange={(e) => onRemarkChange(student._id, e.target.value)}
                      placeholder="Add remarks..."
                      className="input text-sm py-1"
                    />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      
      {students.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No students found for this subject
          </p>
        </div>
      )}
    </div>
  );
};

export default AttendanceTable;
