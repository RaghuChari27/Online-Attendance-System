import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import attendanceService from '../services/attendanceService';

export const useAttendance = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const markAttendance = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await attendanceService.markAttendance(data);
      toast.success('Attendance marked successfully!');
      return { success: true, data: response.data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to mark attendance';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const getSubjectAttendance = useCallback(async (subjectId, date) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await attendanceService.getSubjectAttendance(subjectId, date);
      return { success: true, data: response.data.data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch attendance';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const getStudentAttendance = useCallback(async (studentId, filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await attendanceService.getStudentAttendance(studentId, filters);
      return { success: true, data: response.data.data };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch attendance';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  const getStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await attendanceService.getStats();
      return { success: true, data: response.data.data.stats };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch stats';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    markAttendance,
    getSubjectAttendance,
    getStudentAttendance,
    getStats
  };
};
