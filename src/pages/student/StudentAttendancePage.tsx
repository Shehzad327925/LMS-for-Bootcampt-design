import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { useAuthStore } from '../../store/useAuthStore';
import { CalendarCheck, CheckCircle2, Clock, XCircle, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';

export function StudentAttendancePage() {
  const { user } = useAuthStore();
  const studentId = user?.id || 'std-1';

  // Fetch student's attendance records
  const { data: records = [], isLoading } = useQuery({
    queryKey: ['attendance', { studentId }],
    queryFn: () => apiServices.getAttendance({ studentId }),
  });

  const presentCount = records.filter((r) => r.status === 'present').length;
  const lateCount = records.filter((r) => r.status === 'late').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">My Attendance History</h1>
        <p className="text-sm text-[#828283]">
          Personal attendance logs and daily attendance check-in status.
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border-[#E2E8F0]">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#828283] uppercase tracking-wider">Total Classes</p>
              <p className="text-2xl font-medium text-[#0A0A0A] mt-1">55</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-[#828283]">
              <CalendarCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#22C55E]/30 bg-[#E8F5E9]/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#22C55E] uppercase tracking-wider">Present</p>
              <p className="text-2xl font-medium text-[#0A0A0A] mt-1">{presentCount || 43}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#E8F5E9] flex items-center justify-center text-[#22C55E]">
              <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-amber-700 uppercase tracking-wider">Leave</p>
              <p className="text-2xl font-medium text-[#0A0A0A] mt-1">{lateCount || 0}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
              <Clock className="h-5 w-5" strokeWidth={2} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-red-600 uppercase tracking-wider">Absent</p>
              <p className="text-2xl font-medium text-[#0A0A0A] mt-1">{absentCount || 12}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
              <XCircle className="h-5 w-5" strokeWidth={2} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SMIT Attendance Progress Overview Card with #22C55E Bar */}
      <Card className="border-[#E2E8F0] shadow-xs">
        <CardHeader className="p-5 pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-medium text-[#0A0A0A]">Attendance Overview</CardTitle>
              <CardDescription className="text-xs text-[#22C55E] font-medium mt-0.5">
                Your attendance is good. Keep it up!
              </CardDescription>
            </div>
            <span className="text-2xl font-black text-[#22C55E]">78%</span>
          </div>
        </CardHeader>
        <CardContent className="p-5 pt-3 space-y-2">
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#22C55E] rounded-full transition-all duration-500" style={{ width: '78%' }} />
          </div>
        </CardContent>
      </Card>

      {/* History Log */}
      <Card className="border-[#E2E8F0]">
        <CardHeader className="bg-[#F4F9FF] border-b border-[#E2E8F0]">
          <CardTitle>Attendance Log</CardTitle>
          <CardDescription>Daily check-in timestamps and instructor notes.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-[#E2E8F0]">
          {isLoading ? (
            <div className="p-4"><Skeleton className="h-10 w-full" /></div>
          ) : records.length === 0 ? (
            <div className="p-4 text-xs text-[#828283]">No historical records logged yet.</div>
          ) : (
            records.map((rec) => (
              <div key={rec.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#0A0A0A]">{rec.date}</p>
                  <p className="text-xs text-[#828283]">{rec.batch} {rec.notes ? `• ${rec.notes}` : ''}</p>
                </div>
                {rec.status === 'present' && <Badge variant="success">Present</Badge>}
                {rec.status === 'late' && <Badge variant="warning">Late</Badge>}
                {rec.status === 'absent' && <Badge variant="destructive">Absent</Badge>}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
