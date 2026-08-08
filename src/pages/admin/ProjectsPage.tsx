import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { Project, ProjectStatus, Team } from '../../types';
import {
  FolderGit2,
  Plus,
  Calendar,
  CheckSquare,
  Edit2,
  Trash2,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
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

export function ProjectsPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [teamId, setTeamId] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('in_progress');
  const [startDate, setStartDate] = useState('2026-02-01');
  const [dueDate, setDueDate] = useState('2026-03-31');
  const [progress, setProgress] = useState(50);

  // Fetch Projects
  const { data: rawProjects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: apiServices.getProjects,
  });

  // Fetch Teams
  const { data: rawTeams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: apiServices.getTeams,
  });

  const projects = Array.isArray(rawProjects) ? rawProjects : [];
  const teams = Array.isArray(rawTeams) ? rawTeams : [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: apiServices.createProject,
    onSuccess: () => {
      toast.success('Project created successfully!');
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsAddOpen(false);
      resetForm();
    },
    onError: () => toast.error('Failed to create project.'),
  });

  const updateMutation = useMutation({
    mutationFn: apiServices.updateProject,
    onSuccess: () => {
      toast.success('Project updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setEditingProject(null);
      resetForm();
    },
    onError: () => toast.error('Failed to update project.'),
  });

  const deleteMutation = useMutation({
    mutationFn: apiServices.deleteProject,
    onSuccess: () => {
      toast.success('Project deleted.');
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setDeletingProject(null);
    },
    onError: () => toast.error('Failed to delete project.'),
  });

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setTeamId('');
    setStatus('in_progress');
    setStartDate('2026-02-01');
    setDueDate('2026-03-31');
    setProgress(50);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleOpenEdit = (project: Project) => {
    setEditingProject(project);
    setTitle(project.title);
    setDescription(project.description);
    setTeamId(project.teamId);
    setStatus(project.status);
    setStartDate(project.startDate);
    setDueDate(project.dueDate);
    setProgress(project.progress);
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      toast.error('Project title is required');
      return;
    }
    const team = teams.find((t) => t.id === teamId);
    createMutation.mutate({
      title,
      description,
      teamId,
      teamName: team ? team.name : 'Unassigned',
      status,
      startDate,
      dueDate,
      progress,
    });
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    const team = teams.find((t) => t.id === teamId);
    updateMutation.mutate({
      id: editingProject.id,
      data: {
        title,
        description,
        teamId,
        teamName: team ? team.name : editingProject.teamName,
        status,
        startDate,
        dueDate,
        progress: Number(progress),
      },
    });
  };

  const getStatusBadge = (st: ProjectStatus) => {
    if (st === 'completed') return <Badge variant="success">Completed</Badge>;
    if (st === 'in_progress') return <Badge variant="default">In Progress</Badge>;
    if (st === 'under_review') return <Badge variant="warning">Under Review</Badge>;
    return <Badge variant="outline">Planning</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">Capstones & Projects</h1>
          <p className="text-sm text-[#828283]">
            Track team deliverables, task milestones, and sprint progress.
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="bg-[#2D69EB] hover:bg-[#0E3B9A] text-white">
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.75} />
          Create New Project
        </Button>
      </div>

      {/* Projects List */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
        </div>
      ) : projects.length === 0 ? (
        <Card className="border-[#E2E8F0] p-12 text-center">
          <FolderGit2 className="mx-auto h-10 w-10 text-[#828283]" strokeWidth={1.75} />
          <p className="text-sm font-medium text-[#0A0A0A] mt-2">No projects created yet</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((proj) => (
            <Card key={proj.id} className="border-[#E2E8F0] shadow-2xs hover:border-[#2D69EB]/30 transition-colors">
              <CardHeader className="bg-[#F4F9FF] border-b border-[#E2E8F0] flex flex-row items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {getStatusBadge(proj.status)}
                    <span className="text-xs text-[#828283]">• {proj.teamName}</span>
                  </div>
                  <CardTitle className="text-lg font-medium text-[#0A0A0A]">{proj.title}</CardTitle>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenEdit(proj)}
                    className="h-8 w-8 text-[#828283] hover:text-[#2D69EB] hover:bg-white"
                  >
                    <Edit2 className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingProject(proj)}
                    className="h-8 w-8 text-[#828283] hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <p className="text-xs text-[#828283] line-clamp-2">{proj.description}</p>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-[#0A0A0A]">Progress</span>
                    <span className="font-medium text-[#2D69EB]">{proj.progress}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2D69EB] transition-all duration-300"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>
                </div>

                {/* Dates & Deliverables */}
                <div className="flex items-center justify-between pt-2 text-xs border-t border-[#E2E8F0] text-[#828283]">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#2D69EB]" strokeWidth={1.75} />
                    <span>Due {proj.dueDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckSquare className="h-3.5 w-3.5 text-[#22C55E]" strokeWidth={1.75} />
                    <span>{proj.completedTasks} / {proj.totalTasks || 5} Tasks</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>Define capstone goals and assign to a team.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitAdd} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Project Title</label>
              <Input
                placeholder="e.g. AI Analytics Engine"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-[#E2E8F0] p-3 text-sm text-[#0A0A0A] focus:ring-2 focus:ring-[#2D69EB] outline-none"
                placeholder="Brief project summary..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Assigned Team</label>
                <Select
                  value={teamId}
                  onChange={(e) => setTeamId(e.target.value)}
                  options={[
                    { value: '', label: 'Select Team...' },
                    ...teams.map((t) => ({ value: t.id, label: t.name })),
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  options={[
                    { value: 'planning', label: 'Planning' },
                    { value: 'in_progress', label: 'In Progress' },
                    { value: 'under_review', label: 'Under Review' },
                    { value: 'completed', label: 'Completed' },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Due Date</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Initial Progress (%)</label>
                <Input type="number" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="bg-[#2D69EB]">
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Project
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editingProject} onOpenChange={(open) => !open && setEditingProject(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>Modify milestone info and team allocation.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Project Title</label>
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
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Assigned Team</label>
                <Select
                  value={teamId}
                  onChange={(e) => setTeamId(e.target.value)}
                  options={[
                    { value: '', label: 'Select Team...' },
                    ...teams.map((t) => ({ value: t.id, label: t.name })),
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  options={[
                    { value: 'planning', label: 'Planning' },
                    { value: 'in_progress', label: 'In Progress' },
                    { value: 'under_review', label: 'Under Review' },
                    { value: 'completed', label: 'Completed' },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Due Date</label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Progress (%)</label>
                <Input type="number" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingProject(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updateMutation.isPending} className="bg-[#2D69EB]">
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deletingProject}
        onOpenChange={(open) => !open && setDeletingProject(null)}
        title="Delete Project"
        description={`Are you sure you want to delete ${deletingProject?.title}?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deletingProject && deleteMutation.mutate(deletingProject.id)}
      />
    </div>
  );
}
