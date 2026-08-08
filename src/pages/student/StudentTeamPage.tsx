import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import { useAuthStore } from '../../store/useAuthStore';
import { Users, Crown, FolderGit2, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';

export function StudentTeamPage() {
  const { user } = useAuthStore();

  const { data: rawTeams = [], isLoading: isLoadingTeams } = useQuery({
    queryKey: ['teams'],
    queryFn: apiServices.getTeams,
  });

  const { data: rawProjects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: apiServices.getProjects,
  });

  const teams = Array.isArray(rawTeams) ? rawTeams : [];
  const projects = Array.isArray(rawProjects) ? rawProjects : [];

  const myTeam =
    teams.find(
      (t) =>
        t.id === user?.teamId ||
        t.leaderId === user?.id ||
        t.members?.some((m) => m.id === user?.id)
    ) || teams[0];

  const myProject =
    projects.find((p) => p.teamId === myTeam?.id || p.id === myTeam?.projectId) ||
    projects[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">My Team Workspace</h1>
        <p className="text-sm text-[#828283]">
          Collaborate with team members on your assigned capstone project.
        </p>
      </div>

      {isLoadingTeams ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : !myTeam ? (
        <Card className="border-[#E2E8F0] p-12 text-center">
          <div className="flex flex-col items-center justify-center space-y-3">
            <Users className="h-10 w-10 text-[#828283]" strokeWidth={1.75} />
            <p className="text-sm font-medium text-[#0A0A0A]">No Team Assigned Yet</p>
            <p className="text-xs text-[#828283]">
              You have not been assigned to a bootcamp team yet. Please check back later or contact your instructor.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Team Overview Card */}
          <Card className="md:col-span-2 border-[#E2E8F0]">
            <CardHeader className="bg-[#F0F5FF] border-b border-[#E2E8F0]">
              <div className="flex items-center justify-between">
                <div>
                  <Badge variant="active" className="mb-1">{myTeam.batch || 'Batch 12'}</Badge>
                  <CardTitle className="text-xl font-medium text-[#0A0A0A]">{myTeam.name || 'My Team'}</CardTitle>
                </div>
                <Users className="h-6 w-6 text-[#294683]" />
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283] mb-3">
                  Team Members ({myTeam.members?.length || myTeam.membersCount || 0})
                </p>
                {myTeam.members && myTeam.members.length > 0 ? (
                  <div className="space-y-3">
                    {myTeam.members.map((member) => (
                      <div key={member.id} className="p-3 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={member.avatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'}
                            alt={member.name || 'Member'}
                            className="h-9 w-9 rounded-full object-cover border border-[#294683]/20"
                          />
                          <div>
                            <p className="text-sm font-medium text-[#0A0A0A]">{member.name}</p>
                            <p className="text-xs text-[#828283]">{member.roleInTeam || 'Team Member'}</p>
                          </div>
                        </div>
                        {member.id === myTeam.leaderId && (
                          <Badge variant="warning" className="gap-1">
                            <Crown className="h-3 w-3 text-amber-600" /> Team Lead
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#828283]">No members listed for this team yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Project Deliverable Card */}
          <Card className="border-[#E2E8F0]">
            <CardHeader className="bg-[#F0F5FF] border-b border-[#E2E8F0]">
              <CardTitle className="text-base font-medium">Capstone Deliverable</CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <div className="p-3 rounded-lg bg-[#F8FAFA] border border-[#E2E8F0] flex items-center gap-2.5">
                <FolderGit2 className="h-5 w-5 text-[#294683] shrink-0" />
                <span className="text-sm font-medium text-[#0A0A0A]">{myProject?.title || myTeam.projectTitle || 'Capstone Project'}</span>
              </div>
              <p className="text-xs text-[#828283]">{myProject?.description || 'Bootcamp capstone project deliverable.'}</p>

              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs font-medium">
                  <span>Sprint Completion</span>
                  <span className="text-[#294683]">{myProject?.progress || 75}%</span>
                </div>
                <div className="w-full h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div className="h-full bg-[#294683]" style={{ width: `${myProject?.progress || 75}%` }} />
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#828283] pt-2">
                <Calendar className="h-4 w-4 text-[#294683]" />
                <span>Deadline: {myProject?.dueDate || '2026-03-15'}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
