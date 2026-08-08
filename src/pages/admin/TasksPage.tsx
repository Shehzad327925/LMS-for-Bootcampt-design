import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { Task, TaskPriority, TaskStatus } from '../../types';
import {
  CheckSquare,
  Plus,
  User,
  FolderGit2,
  Calendar,
  Edit2,
  Trash2,
  Loader2,
  Kanban,
  List,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { Select } from '../../components/ui/select';
import { ConfirmDialog } from '../../components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../components/ui/dialog';
import { toast } from 'sonner';

export function TasksPage() {
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assignedStudentId, setAssignedStudentId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [dueDate, setDueDate] = useState('2026-03-01');

  // Fetch Tasks
  const { data: rawTasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => apiServices.getTasks(),
  });

  // Fetch Projects & Students
  const { data: rawProjects = [] } = useQuery({ queryKey: ['projects'], queryFn: apiServices.getProjects });
  const { data: rawStudents = [] } = useQuery({ queryKey: ['students'], queryFn: () => apiServices.getStudents() });

  const tasks = Array.isArray(rawTasks) ? rawTasks : [];
  const projects = Array.isArray(rawProjects) ? rawProjects : [];
  const students = Array.isArray(rawStudents) ? rawStudents : [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: apiServices.createTask,
    onSuccess: () => {
      toast.success('Task created and assigned!');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddOpen(false);
      resetForm();
    },
    onError: () => toast.error('Failed to create task.'),
  });

  const updateMutation = useMutation({
    mutationFn: apiServices.updateTask,
    onSuccess: () => {
      toast.success('Task updated!');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setEditingTask(null);
      resetForm();
    },
    onError: () => toast.error('Failed to update task.'),
  });

  const updateStatusMutation = useMutation({
    mutationFn: apiServices.updateTaskStatus,
    onSuccess: () => {
      toast.success('Task status updated!');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: apiServices.deleteTask,
    onSuccess: () => {
      toast.success('Task deleted.');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setDeletingTask(null);
    },
    onError: () => toast.error('Failed to delete task.'),
  });

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setProjectId('');
    setAssignedStudentId('');
    setPriority('medium');
    setStatus('pending');
    setDueDate('2026-03-01');
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setProjectId(task.projectId);
    setAssignedStudentId(task.assignedToStudentId);
    setPriority(task.priority);
    setStatus(task.status);
    setDueDate(task.dueDate);
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error('Task title is required');
      return;
    }
    const proj = projects.find((p) => p.id === projectId);
    const std = students.find((s) => s.id === assignedStudentId);
    createMutation.mutate({
      title,
      description,
      projectId,
      projectTitle: proj ? proj.title : 'General',
      assignedToStudentId: assignedStudentId,
      assignedToStudentName: std ? std.name : 'Unassigned',
      priority,
      status,
      dueDate,
    });
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    const proj = projects.find((p) => p.id === projectId);
    const std = students.find((s) => s.id === assignedStudentId);
    updateMutation.mutate({
      id: editingTask.id,
      data: {
        title,
        description,
        projectId,
        projectTitle: proj ? proj.title : editingTask.projectTitle,
        assignedToStudentId: assignedStudentId,
        assignedToStudentName: std ? std.name : editingTask.assignedToStudentName,
        priority,
        status,
        dueDate,
      },
    });
  };

  const getPriorityBadge = (p: TaskPriority) => {
    if (p === 'high') return <Badge variant="destructive">High</Badge>;
    if (p === 'medium') return <Badge variant="warning">Medium</Badge>;
    return <Badge variant="outline">Low</Badge>;
  };

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">Task Assignments</h1>
          <p className="text-sm text-[#828283]">
            Assign sprint tasks, track progress, and evaluate student submissions.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white border border-[#E2E8F0] rounded-lg p-1">
            <Button
              variant={viewMode === 'board' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('board')}
              className="h-8 text-xs"
            >
              <Kanban className="mr-1.5 h-3.5 w-3.5" /> Board
            </Button>
            <Button
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              className="h-8 text-xs"
            >
              <List className="mr-1.5 h-3.5 w-3.5" /> List
            </Button>
          </div>
          <Button onClick={handleOpenAdd} className="bg-[#2D69EB] hover:bg-[#0E3B9A] text-white">
            <Plus className="mr-2 h-4 w-4" strokeWidth={1.75} />
            Create Task
          </Button>
        </div>
      </div>

      {/* Board View */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Pending Column */}
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-amber-50/80 border border-amber-200/80 flex items-center justify-between">
              <span className="text-xs font-medium text-amber-800 uppercase tracking-wider">Pending ({pendingTasks.length})</span>
            </div>
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              pendingTasks.map((task) => (
                <Card key={task.id} className="border-[#E2E8F0] shadow-2xs hover:border-[#2D69EB]/30 transition-colors">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      {getPriorityBadge(task.priority)}
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(task)}
                          className="h-7 w-7 text-[#828283] hover:text-[#2D69EB]"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingTask(task)}
                          className="h-7 w-7 text-[#828283] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <h4 className="text-sm font-medium text-[#0A0A0A]">{task.title}</h4>
                    <p className="text-xs text-[#828283] line-clamp-2">{task.description}</p>
                    <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#828283]">
                      <span className="font-semibold text-[#0A0A0A]">{task.assignedToStudentName}</span>
                      <span>Due {task.dueDate}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* In Progress Column */}
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-blue-50/80 border border-blue-200/80 flex items-center justify-between">
              <span className="text-xs font-medium text-[#2D69EB] uppercase tracking-wider">In Progress ({inProgressTasks.length})</span>
            </div>
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              inProgressTasks.map((task) => (
                <Card key={task.id} className="border-[#E2E8F0] shadow-2xs hover:border-[#2D69EB]/30 transition-colors">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      {getPriorityBadge(task.priority)}
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(task)}
                          className="h-7 w-7 text-[#828283] hover:text-[#2D69EB]"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingTask(task)}
                          className="h-7 w-7 text-[#828283] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    <h4 className="text-sm font-medium text-[#0A0A0A]">{task.title}</h4>
                    <p className="text-xs text-[#828283] line-clamp-2">{task.description}</p>
                    <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#828283]">
                      <span className="font-semibold text-[#0A0A0A]">{task.assignedToStudentName}</span>
                      <span>Due {task.dueDate}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Completed Column */}
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-emerald-50/80 border border-emerald-200/80 flex items-center justify-between">
              <span className="text-xs font-medium text-[#22C55E] uppercase tracking-wider">Completed ({completedTasks.length})</span>
            </div>
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              completedTasks.map((task) => (
                <Card key={task.id} className="border-[#E2E8F0] bg-slate-50/50 shadow-2xs">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="success">Completed</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingTask(task)}
                        className="h-7 w-7 text-[#828283] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <h4 className="text-sm font-medium text-[#0A0A0A] line-through opacity-75">{task.title}</h4>
                    <p className="text-xs text-[#828283] line-clamp-2">{task.description}</p>
                    <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#828283]">
                      <span className="font-semibold text-[#0A0A0A]">{task.assignedToStudentName}</span>
                      <span>Completed</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      ) : (
        /* List View Table */
        <Card className="border-[#E2E8F0]">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F4F9FF] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-4 text-xs font-medium uppercase tracking-wider text-[#828283]">TASK</th>
                  <th className="p-4 text-xs font-medium uppercase tracking-wider text-[#828283]">PROJECT</th>
                  <th className="p-4 text-xs font-medium uppercase tracking-wider text-[#828283]">ASSIGNED TO</th>
                  <th className="p-4 text-xs font-medium uppercase tracking-wider text-[#828283]">PRIORITY</th>
                  <th className="p-4 text-xs font-medium uppercase tracking-wider text-[#828283]">STATUS</th>
                  <th className="p-4 text-xs font-medium uppercase tracking-wider text-[#828283]">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] bg-white">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-[#F8FAFA]">
                    <td className="p-4 text-xs font-medium text-[#0A0A0A]">{task.title}</td>
                    <td className="p-4 text-xs text-[#828283]">{task.projectTitle}</td>
                    <td className="p-4 text-xs font-medium text-[#0A0A0A]">{task.assignedToStudentName}</td>
                    <td className="p-4 text-xs">{getPriorityBadge(task.priority)}</td>
                    <td className="p-4 text-xs">
                      {task.status === 'completed' ? (
                        <Badge variant="success">Completed</Badge>
                      ) : task.status === 'in_progress' ? (
                        <Badge variant="default">In Progress</Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </td>
                    <td className="p-4 text-xs">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(task)} className="h-8 w-8">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeletingTask(task)} className="h-8 w-8 text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add Task Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Create Task</DialogTitle>
            <DialogDescription>Assign sprint deliverable to a student.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitAdd} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Title</label>
              <Input placeholder="e.g. Implement API Endpoint" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-[#E2E8F0] p-3 text-sm text-[#0A0A0A] focus:ring-2 focus:ring-[#2D69EB] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Project</label>
                <Select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  options={[
                    { value: '', label: 'Select Project...' },
                    ...projects.map((p) => ({ value: p.id, label: p.title })),
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Assign Student</label>
                <Select
                  value={assignedStudentId}
                  onChange={(e) => setAssignedStudentId(e.target.value)}
                  options={[
                    { value: '', label: 'Select Student...' },
                    ...students.map((s) => ({ value: s.id, label: s.name })),
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Priority</label>
                <Select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  options={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Due Date</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="bg-[#2D69EB]">
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Task
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Task Modal */}
      <Dialog open={!!editingTask} onOpenChange={(open) => !open && setEditingTask(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-[#E2E8F0] p-3 text-sm text-[#0A0A0A] focus:ring-2 focus:ring-[#2D69EB] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'in_progress', label: 'In Progress' },
                    { value: 'completed', label: 'Completed' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Priority</label>
                <Select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  options={[
                    { value: 'low', label: 'Low' },
                    { value: 'medium', label: 'Medium' },
                    { value: 'high', label: 'High' },
                  ]}
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingTask(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending} className="bg-[#2D69EB]">
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Task
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deletingTask}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title="Delete Task"
        description={`Are you sure you want to delete ${deletingTask?.title}?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deletingTask && deleteMutation.mutate(deletingTask.id)}
      />
    </div>
  );
}
