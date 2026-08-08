import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { useAuthStore } from '../../store/useAuthStore';
import {
  CalendarCheck,
  Users,
  CheckSquare,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Play,
  Award,
  GraduationCap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function StudentDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const studentId = user?.id || 'std-1';

  // Fetch student assigned tasks
  const { data: myTasks = [], isLoading: isLoadingTasks } = useQuery({
    queryKey: ['tasks', { studentId }],
    queryFn: () => apiServices.getTasks({ studentId }),
  });

  // Fetch teams for team details
  const { data: teams = [] } = useQuery({ queryKey: ['teams'], queryFn: apiServices.getTeams });
  const myTeam = teams.find((t) => t.id === 'team-alpha') || teams[0];

  // Quick Status Update Mutation
  const updateStatusMutation = useMutation({
    mutationFn: apiServices.updateTaskStatus,
    onSuccess: () => {
      toast.success('Task status updated!');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const activeTasks = myTasks.filter((t) => t.status !== 'completed');
  const completedTasks = myTasks.filter((t) => t.status === 'completed');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#01579B] via-[#0277BD] to-[#7CB342] text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-xs mb-2">
            <GraduationCap className="h-4 w-4 text-emerald-200" />
            <span>Saylani Mass IT Training (SMIT)</span>
          </div>
          <h1 className="text-2xl font-medium tracking-tight">Welcome back, {user?.name}!</h1>
          <p className="text-xs text-white/90">
            Enrolled in {user?.batch || 'SMIT Batch 12 - Web Dev'} • Team Alpha (Nexus)
          </p>
        </div>
        <Button
          onClick={() => navigate('/student/tasks')}
          className="bg-white text-[#0277BD] hover:bg-[#F4F9FF] font-medium text-xs shadow-xs"
        >
          View My Sprint Tasks
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* 3 Overview Metric Cards & Class Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Attendance % */}
          <Card className="border-[#E2E8F0] shadow-2xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283]">My Attendance</p>
                <h2 className="text-2xl font-medium text-[#0A0A0A] mt-1">43/55</h2>
                <Badge variant="success" className="mt-2 bg-[#E8F5E9] text-[#22C55E]">78% Good Standing</Badge>
              </div>
              <div className="h-12 w-12 rounded-full bg-[#E8F5E9] border border-[#22C55E]/30 flex items-center justify-center text-[#22C55E]">
                <CalendarCheck className="h-6 w-6" strokeWidth={2} />
              </div>
            </CardContent>
          </Card>

          {/* Team Name */}
          <Card className="border-[#E2E8F0] shadow-2xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283]">My Team</p>
                <h2 className="text-xl font-medium text-[#0A0A0A] mt-1 truncate max-w-[150px]">
                  {myTeam?.name || 'Team Alpha'}
                </h2>
                <p className="text-xs text-[#2D69EB] font-semibold mt-1">Lead: Marcus Chen</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-[#F4F9FF] border border-[#2D69EB]/20 flex items-center justify-center text-[#2D69EB]">
                <Users className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>

          {/* Active Tasks Count */}
          <Card className="border-[#E2E8F0] shadow-2xs">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283]">Active Tasks</p>
                <h2 className="text-2xl font-medium text-[#0A0A0A] mt-1">{activeTasks.length}</h2>
                <p className="text-xs text-[#828283] mt-1">{completedTasks.length} completed</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <CheckSquare className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SMIT Class Schedule Widget with #22C55E green active days */}
        <Card className="border-[#E2E8F0]">
          <CardHeader className="p-4 pb-2 border-b border-[#E2E8F0]">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#22C55E]" />
              Class Schedule
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-7 gap-1 text-center">
              {[
                { day: 'Sun', date: '02', active: false },
                { day: 'Mon', date: '03', active: false },
                { day: 'Tue', date: '04', active: false },
                { day: 'Wed', date: '05', active: true },
                { day: 'Thu', date: '06', active: true },
                { day: 'Fri', date: '07', active: false },
                { day: 'Sat', date: '08', active: false },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded-lg text-xs flex flex-col items-center justify-center transition-all ${
                    item.active
                      ? 'bg-[#22C55E] text-white font-medium shadow-xs'
                      : 'bg-[#F8FAFA] text-[#828283] border border-[#E2E8F0]'
                  }`}
                >
                  <span className="text-[10px] uppercase">{item.day}</span>
                  <span className="text-xs font-medium">{item.date}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#828283] mt-3 text-center">
              Active Class Days: <span className="font-medium text-[#22C55E]">Wed & Thu (04:00 PM - 06:00 PM)</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Immediate Active Tasks List with quick status updates */}
      <Card className="border-[#E2E8F0]">
        <CardHeader className="bg-[#F4F9FF] border-b border-[#E2E8F0] flex flex-row items-center justify-between">
          <div>
            <CardTitle>Sprint Tasks Assigned To You</CardTitle>
            <CardDescription>Update your progress as you work on sprint deliverables.</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/student/tasks')} className="text-xs text-[#2D69EB]">
            Manage All Tasks
          </Button>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-[#E2E8F0]">
          {isLoadingTasks ? (
            <div className="p-4 space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : myTasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#828283]">No tasks currently assigned to you.</div>
          ) : (
            myTasks.map((task) => (
              <div key={task.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFA]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#0A0A0A]">{task.title}</span>
                    {task.status === 'completed' && <Badge variant="success">Completed</Badge>}
                    {task.status === 'in_progress' && <Badge variant="default">In Progress</Badge>}
                    {task.status === 'pending' && <Badge variant="warning">Pending</Badge>}
                  </div>
                  <p className="text-xs text-[#828283]">{task.description}</p>
                </div>

                {/* Quick 1-click transition controls */}
                <div className="flex items-center gap-2 shrink-0">
                  {task.status !== 'in_progress' && task.status !== 'completed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'in_progress' })}
                      className="text-xs border-[#2D69EB] text-[#2D69EB] hover:bg-[#F4F9FF]"
                    >
                      <Play className="mr-1 h-3.5 w-3.5" /> Start Work
                    </Button>
                  )}

                  {task.status !== 'completed' && (
                    <Button
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'completed' })}
                      className="text-xs bg-[#22C55E] hover:bg-emerald-600 text-white font-medium"
                    >
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Mark Completed
                    </Button>
                  )}

                  {task.status === 'completed' && (
                    <span className="text-xs font-medium text-[#22C55E] flex items-center gap-1">
                      <Award className="h-4 w-4" /> Done
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
