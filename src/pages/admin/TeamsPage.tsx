import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { Team, Student } from '../../types';
import {
  Layers,
  Plus,
  Users,
  FolderGit2,
  Crown,
  Edit2,
  Trash2,
  Loader2,
  UserCheck,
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

export function TeamsPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [deletingTeam, setDeletingTeam] = useState<Team | null>(null);

  // Form State
  const [teamName, setTeamName] = useState('');
  const [teamBatch, setTeamBatch] = useState('Batch 12 - Web Dev');
  const [projectTitle, setProjectTitle] = useState('');
  const [leaderId, setLeaderId] = useState('');

  // Fetch Teams
  const { data: rawTeams = [], isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: apiServices.getTeams,
  });

  // Fetch Students for leader assignment
  const { data: rawStudents = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => apiServices.getStudents(),
  });

  const teams = Array.isArray(rawTeams) ? rawTeams : [];
  const students = Array.isArray(rawStudents) ? rawStudents : [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: apiServices.createTeam,
    onSuccess: () => {
      toast.success('Team created successfully!');
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setIsAddOpen(false);
      resetForm();
    },
    onError: () => toast.error('Failed to create team.'),
  });

  const updateMutation = useMutation({
    mutationFn: apiServices.updateTeam,
    onSuccess: () => {
      toast.success('Team updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setEditingTeam(null);
      resetForm();
    },
    onError: () => toast.error('Failed to update team.'),
  });

  const deleteMutation = useMutation({
    mutationFn: apiServices.deleteTeam,
    onSuccess: () => {
      toast.success('Team deleted successfully.');
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setDeletingTeam(null);
    },
    onError: () => toast.error('Failed to delete team.'),
  });

  const resetForm = () => {
    setTeamName('');
    setTeamBatch('Batch 12 - Web Dev');
    setProjectTitle('');
    setLeaderId('');
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleOpenEdit = (team: Team) => {
    setEditingTeam(team);
    setTeamName(team.name);
    setTeamBatch(team.batch);
    setProjectTitle(team.projectTitle);
    setLeaderId(team.leaderId);
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName) {
      toast.error('Team name is required');
      return;
    }
    const leader = students.find((s) => s.id === leaderId);
    createMutation.mutate({
      name: teamName,
      batch: teamBatch,
      projectTitle: projectTitle || 'Unassigned Project',
      leaderId,
      leaderName: leader ? leader.name : 'Unassigned',
    });
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeam) return;
    const leader = students.find((s) => s.id === leaderId);
    updateMutation.mutate({
      id: editingTeam.id,
      data: {
        name: teamName,
        batch: teamBatch,
        projectTitle,
        leaderId,
        leaderName: leader ? leader.name : editingTeam.leaderName,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">Team Formations</h1>
          <p className="text-sm text-[#828283]">
            Manage student teams, team leads, and project assignments.
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="bg-[#2D69EB] hover:bg-[#0E3B9A] text-white">
          <Plus className="mr-2 h-4 w-4" strokeWidth={1.75} />
          Create New Team
        </Button>
      </div>

      {/* Grid of Teams */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : teams.length === 0 ? (
        <Card className="border-[#E2E8F0] p-12 text-center">
          <div className="flex flex-col items-center justify-center space-y-2">
            <Layers className="h-10 w-10 text-[#828283]" strokeWidth={1.75} />
            <p className="text-sm font-medium text-[#0A0A0A]">No teams created yet</p>
            <p className="text-xs text-[#828283]">Click 'Create New Team' to form a student group.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {teams.map((team) => (
            <Card key={team.id} className="border-[#E2E8F0] shadow-2xs hover:border-[#2D69EB]/30 transition-colors">
              <CardHeader className="bg-[#F4F9FF] border-b border-[#E2E8F0] flex flex-row items-center justify-between">
                <div>
                  <Badge variant="active" className="mb-1">{team.batch}</Badge>
                  <CardTitle className="text-lg font-medium text-[#0A0A0A]">{team.name}</CardTitle>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenEdit(team)}
                    className="h-8 w-8 text-[#828283] hover:text-[#2D69EB] hover:bg-white"
                  >
                    <Edit2 className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeletingTeam(team)}
                    className="h-8 w-8 text-[#828283] hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                {/* Project Title */}
                <div className="p-3 rounded-lg bg-[#F8FAFA] border border-[#E2E8F0] flex items-center gap-3">
                  <FolderGit2 className="h-5 w-5 text-[#2D69EB] shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-[#828283]">Assigned Project</p>
                    <p className="text-xs font-medium text-[#0A0A0A]">{team.projectTitle}</p>
                  </div>
                </div>

                {/* Team Lead */}
                <div className="flex items-center gap-3">
                  <Crown className="h-4 w-4 text-amber-500 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-[#828283]">Team Leader</p>
                    <p className="text-xs font-medium text-[#0A0A0A]">{team.leaderName || 'Unassigned'}</p>
                  </div>
                </div>

                {/* Members List */}
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-[#828283] mb-2">
                    Team Roster ({team.members?.length || team.membersCount} Members)
                  </p>
                  <div className="space-y-2">
                    {team.members?.map((m) => (
                      <div key={m.id} className="flex items-center gap-3 text-xs">
                        <img
                          src={m.avatar}
                          alt={m.name}
                          className="h-7 w-7 rounded-full object-cover border border-[#2D69EB]/20 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="font-medium text-[#0A0A0A] block truncate">{m.name}</span>
                          <span className="text-[10px] text-[#828283] block truncate">{m.roleInTeam}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Team Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Create New Team</DialogTitle>
            <DialogDescription>Form a student team and assign project lead.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitAdd} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Team Name</label>
              <Input
                placeholder="e.g. Team Alpha (Nexus)"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Batch</label>
              <Select
                value={teamBatch}
                onChange={(e) => setTeamBatch(e.target.value)}
                options={[
                  { value: 'Batch 12 - Web Dev', label: 'Batch 12 - Web Dev' },
                  { value: 'Batch 11 - Full Stack', label: 'Batch 11 - Full Stack' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Project Title</label>
              <Input
                placeholder="e.g. AI Analytics Engine"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Select Team Leader</label>
              <Select
                value={leaderId}
                onChange={(e) => setLeaderId(e.target.value)}
                options={[
                  { value: '', label: 'Select a student...' },
                  ...students.map((s) => ({ value: s.id, label: `${s.name} (${s.email})` })),
                ]}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="bg-[#2D69EB]">
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Team
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Team Modal */}
      <Dialog open={!!editingTeam} onOpenChange={(open) => !open && setEditingTeam(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Edit Team</DialogTitle>
            <DialogDescription>Update team details and assigned leader.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Team Name</label>
              <Input value={teamName} onChange={(e) => setTeamName(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Batch</label>
              <Select
                value={teamBatch}
                onChange={(e) => setTeamBatch(e.target.value)}
                options={[
                  { value: 'Batch 12 - Web Dev', label: 'Batch 12 - Web Dev' },
                  { value: 'Batch 11 - Full Stack', label: 'Batch 11 - Full Stack' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Project Title</label>
              <Input value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">Select Team Leader</label>
              <Select
                value={leaderId}
                onChange={(e) => setLeaderId(e.target.value)}
                options={[
                  { value: '', label: 'Select a student...' },
                  ...students.map((s) => ({ value: s.id, label: `${s.name} (${s.email})` })),
                ]}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingTeam(null)}>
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

      {/* Confirm Delete */}
      <ConfirmDialog
        open={!!deletingTeam}
        onOpenChange={(open) => !open && setDeletingTeam(null)}
        title="Delete Team Formation"
        description={`Are you sure you want to delete ${deletingTeam?.name}?`}
        isLoading={deleteMutation.isPending}
        onConfirm={() => deletingTeam && deleteMutation.mutate(deletingTeam.id)}
      />
    </div>
  );
}
