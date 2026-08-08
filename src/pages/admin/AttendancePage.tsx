import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { AttendanceRecord, AttendanceStatus, Student } from '../../types';
import {
  CalendarCheck,
  Calendar as CalendarIcon,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Save,
  Loader2,
  CheckCheck,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Select } from '../../components/ui/select';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export function AttendancePage() {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState('2026-08-06');
  const [selectedBatch, setSelectedBatch] = useState('Batch 12 - Web Dev');

  // Fetch Students for the batch
  const { data: rawStudents = [], isLoading: isLoadingStudents } = useQuery({
    queryKey: ['students', { batch: selectedBatch }],
    queryFn: () => apiServices.getStudents({ batch: selectedBatch }),
  });

  // Fetch Existing Attendance for the date
  const { data: rawExistingRecords = [], isLoading: isLoadingAttendance } = useQuery({
    queryKey: ['attendance', { date: selectedDate, batch: selectedBatch }],
    queryFn: () => apiServices.getAttendance({ date: selectedDate, batch: selectedBatch }),
  });

  const students = Array.isArray(rawStudents) ? rawStudents : [];
  const existingRecords = Array.isArray(rawExistingRecords) ? rawExistingRecords : [];

  // Local editing map state
  const [localAttendance, setLocalAttendance] = useState<Record<string, AttendanceStatus>>({});

  // Synchronize when records load
  React.useEffect(() => {
    const map: Record<string, AttendanceStatus> = {};
    students.forEach((std) => {
      const rec = existingRecords.find((r) => r.studentId === std.id);
      map[std.id] = rec ? rec.status : 'present';
    });
    setLocalAttendance(map);
  }, [students, existingRecords]);

  // Mutation to save attendance
  const saveMutation = useMutation({
    mutationFn: apiServices.saveAttendance,
    onSuccess: () => {
      toast.success('Attendance records saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
    onError: () => toast.error('Failed to save attendance.'),
  });

  const handleStatusToggle = (studentId: string, status: AttendanceStatus) => {
    setLocalAttendance((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    const map: Record<string, AttendanceStatus> = {};
    students.forEach((std) => {
      map[std.id] = status;
    });
    setLocalAttendance(map);
    toast.info(`Marked all students as ${status.toUpperCase()}`);
  };

  const handleSaveAll = () => {
    const payload = students.map((std) => ({
      studentId: std.id,
      studentName: std.name,
      date: selectedDate,
      batch: selectedBatch,
      status: localAttendance[std.id] || 'present',
    }));
    saveMutation.mutate(payload);
  };

  const totalPresent = Object.values(localAttendance).filter((s) => s === 'present').length;
  const totalAbsent = Object.values(localAttendance).filter((s) => s === 'absent').length;
  const totalLate = Object.values(localAttendance).filter((s) => s === 'late').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">Daily Attendance Sheet</h1>
          <p className="text-sm text-[#828283]">
            Track daily student check-ins, tardiness, and absences.
          </p>
        </div>
        <Button
          onClick={handleSaveAll}
          disabled={saveMutation.isPending || isLoadingStudents}
          className="bg-[#2D69EB] hover:bg-[#0E3B9A] text-white font-semibold"
        >
          {saveMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" strokeWidth={1.75} />
          ) : (
            <Save className="mr-2 h-4 w-4" strokeWidth={1.75} />
          )}
          Save Attendance Sheet
        </Button>
      </div>

      {/* Filter & Summary Card */}
      <Card className="border-[#E2E8F0] p-4 bg-white">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <div className="w-full sm:w-48">
              <label className="text-[10px] font-medium uppercase tracking-wider text-[#828283] block mb-1">
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-11 w-full rounded-lg border border-[#E2E8F0] px-3.5 text-sm text-[#0A0A0A] focus:ring-2 focus:ring-[#2D69EB] outline-none"
              />
            </div>

            <div className="w-full sm:w-56">
              <label className="text-[10px] font-medium uppercase tracking-wider text-[#828283] block mb-1">
                Select Batch
              </label>
              <Select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                options={[
                  { value: 'Batch 12 - Web Dev', label: 'Batch 12 - Web Dev' },
                  { value: 'Batch 11 - Full Stack', label: 'Batch 11 - Full Stack' },
                ]}
              />
            </div>
          </div>

          {/* Quick Mark Shortcuts */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-[#828283] mr-1">Quick Mark:</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMarkAll('present')}
              className="text-xs text-[#22C55E] border-emerald-200 hover:bg-emerald-50"
            >
              <CheckCheck className="mr-1 h-3.5 w-3.5" /> All Present
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMarkAll('absent')}
              className="text-xs text-red-600 border-red-200 hover:bg-red-50"
            >
              All Absent
            </Button>
          </div>
        </div>
      </Card>

      {/* Summary Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#22C55E] uppercase tracking-wider">Present</p>
            <p className="text-2xl font-medium text-[#0A0A0A] mt-1">{totalPresent}</p>
          </div>
          <CheckCircle2 className="h-8 w-8 text-[#22C55E]" strokeWidth={1.75} />
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-amber-700 uppercase tracking-wider">Late</p>
            <p className="text-2xl font-medium text-[#0A0A0A] mt-1">{totalLate}</p>
          </div>
          <Clock className="h-8 w-8 text-amber-600" strokeWidth={1.75} />
        </div>

        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-red-600 uppercase tracking-wider">Absent</p>
            <p className="text-2xl font-medium text-[#0A0A0A] mt-1">{totalAbsent}</p>
          </div>
          <XCircle className="h-8 w-8 text-red-600" strokeWidth={1.75} />
        </div>
      </div>

      {/* Student List Sheet */}
      <Card className="border-[#E2E8F0] overflow-hidden">
        <CardHeader className="bg-[#F4F9FF]">
          <CardTitle>Attendance Log • {selectedDate}</CardTitle>
          <CardDescription>Click status toggles for each enrolled student below.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-[#E2E8F0]">
          {isLoadingStudents ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-10 w-64" />
              </div>
            ))
          ) : students.length === 0 ? (
            <div className="p-12 text-center text-[#828283]">No students found in this batch.</div>
          ) : (
            students.map((student) => {
              const currentStatus = localAttendance[student.id] || 'present';
              return (
                <div
                  key={student.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFA] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatar}
                      alt={student.name}
                      className="h-10 w-10 rounded-full object-cover border border-[#2D69EB]/20 shrink-0"
                    />
                    <div>
                      <p className="text-sm font-medium text-[#0A0A0A]">{student.name}</p>
                      <p className="text-xs text-[#828283]">{student.email} • {student.teamName || 'No Team'}</p>
                    </div>
                  </div>

                  {/* Status Toggle Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStatusToggle(student.id, 'present')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 min-h-[44px] cursor-pointer flex items-center gap-1.5 ${
                        currentStatus === 'present'
                          ? 'bg-[#22C55E] text-white shadow-xs'
                          : 'bg-slate-100 text-[#828283] hover:bg-emerald-50 hover:text-[#22C55E]'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                      Present
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusToggle(student.id, 'late')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 min-h-[44px] cursor-pointer flex items-center gap-1.5 ${
                        currentStatus === 'late'
                          ? 'bg-amber-500 text-white shadow-xs'
                          : 'bg-slate-100 text-[#828283] hover:bg-amber-50 hover:text-amber-600'
                      }`}
                    >
                      <Clock className="h-4 w-4" strokeWidth={1.75} />
                      Late
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusToggle(student.id, 'absent')}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 min-h-[44px] cursor-pointer flex items-center gap-1.5 ${
                        currentStatus === 'absent'
                          ? 'bg-red-600 text-white shadow-xs'
                          : 'bg-slate-100 text-[#828283] hover:bg-red-50 hover:text-red-600'
                      }`}
                    >
                      <XCircle className="h-4 w-4" strokeWidth={1.75} />
                      Absent
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
