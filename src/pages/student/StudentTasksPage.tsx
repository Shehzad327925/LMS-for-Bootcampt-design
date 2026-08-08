import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { useAuthStore } from '../../store/useAuthStore';
import { Task, TaskStatus } from '../../types';
import {
  CheckSquare,
  Clock,
  Play,
  CheckCircle2,
  AlertCircle,
  FolderGit2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { toast } from 'sonner';

export function StudentTasksPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const studentId = user?.id || 'std-1';

  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');

  // Fetch tasks assigned to current student
  const { data: rawTasks = [], isLoading } = useQuery({
    queryKey: ['tasks', { studentId }],
    queryFn: () => apiServices.getTasks({ studentId }),
  });

  const tasks = Array.isArray(rawTasks) ? rawTasks : [];

  // Mutation to update task status
  const updateStatusMutation = useMutation({
    mutationFn: apiServices.updateTaskStatus,
    onSuccess: (updatedTask) => {
      toast.success(`Task "${updatedTask.title}" updated to ${updatedTask.status.replace('_', ' ').toUpperCase()}`);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
    onError: () => toast.error('Failed to update task status.'),
  });

  const filteredTasks = tasks.filter((t) => {
    if (activeTab === 'all') return true;
    return t.status === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">My Sprint Tasks</h1>
        <p className="text-sm text-[#828283]">
          Track and update your assigned bootcamp tasks throughout the development cycle.
        </p>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
        {(['all', 'pending', 'in_progress', 'completed'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all duration-150 min-h-[44px] cursor-pointer ${
              activeTab === tab
                ? 'bg-[#2D69EB] text-white shadow-xs'
                : 'text-[#828283] hover:bg-[#F4F9FF] hover:text-[#0A0A0A]'
            }`}
          >
            {tab.replace('_', ' ').toUpperCase()} ({tasks.filter((t) => (tab === 'all' ? true : t.status === tab)).length})
          </button>
        ))}
      </div>

      {/* Task List */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <Card className="border-[#E2E8F0] p-12 text-center">
          <CheckSquare className="mx-auto h-10 w-10 text-[#828283]" strokeWidth={1.75} />
          <p className="text-sm font-medium text-[#0A0A0A] mt-2">No tasks found in this section</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <Card
              key={task.id}
              className={`border-[#E2E8F0] transition-colors ${
                task.status === 'completed' ? 'bg-[#F8FAFA]/60 border-emerald-200/60' : 'bg-white'
              }`}
            >
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-[#2D69EB]">{task.projectTitle}</span>
                    <span className="text-xs text-[#828283]">•</span>
                    {task.status === 'completed' && <Badge variant="success">Completed</Badge>}
                    {task.status === 'in_progress' && <Badge variant="default">In Progress</Badge>}
                    {task.status === 'pending' && <Badge variant="warning">Pending</Badge>}
                  </div>
                  <h3 className="text-base font-medium text-[#0A0A0A]">{task.title}</h3>
                  <p className="text-xs text-[#828283]">{task.description}</p>
                  <div className="flex items-center gap-4 text-xs text-[#828283] pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#2D69EB]" /> Due {task.dueDate}
                    </span>
                    <span>Priority: <strong className="uppercase text-[#0A0A0A]">{task.priority}</strong></span>
                  </div>
                </div>

                {/* Progress Control Buttons (Pending -> In Progress -> Completed) */}
                <div className="flex items-center gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-[#E2E8F0]">
                  {task.status === 'pending' && (
                    <Button
                      onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'in_progress' })}
                      disabled={updateStatusMutation.isPending}
                      className="bg-[#2D69EB] hover:bg-[#0E3B9A] text-white font-semibold text-xs min-h-[44px]"
                    >
                      <Play className="mr-1.5 h-4 w-4" /> Start Task (In Progress)
                    </Button>
                  )}

                  {task.status === 'in_progress' && (
                    <Button
                      onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'completed' })}
                      disabled={updateStatusMutation.isPending}
                      className="bg-[#22C55E] hover:bg-emerald-600 text-white font-semibold text-xs min-h-[44px]"
                    >
                      <CheckCircle2 className="mr-1.5 h-4 w-4" /> Complete Task
                    </Button>
                  )}

                  {task.status === 'completed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ id: task.id, status: 'in_progress' })}
                      className="text-xs text-[#828283] border-[#E2E8F0] min-h-[44px]"
                    >
                      Reopen Task
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
