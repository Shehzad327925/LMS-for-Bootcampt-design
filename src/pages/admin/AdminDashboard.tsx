import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiServices } from '../../services/apiServices';
import {
  Users,
  CalendarCheck,
  Layers,
  CheckSquare,
  TrendingUp,
  Award,
  Clock,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const attendanceChartData = [
  { day: 'Mon', attendance: 98 },
  { day: 'Tue', attendance: 95 },
  { day: 'Wed', attendance: 92 },
  { day: 'Thu', attendance: 97 },
  { day: 'Fri', attendance: 96 },
  { day: 'Sat', attendance: 94 },
];

const projectDistribution = [
  { name: 'Completed', value: 4, color: '#22C55E' },
  { name: 'In Progress', value: 5, color: '#2D69EB' },
  { name: 'Planning', value: 2, color: '#828283' },
];

export function AdminDashboard() {
  const navigate = useNavigate();

  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: apiServices.getDashboardStats,
  });

  return (
    <div className="space-y-6">
      {/* Top Banner / Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#0277BD]/10 text-[#0277BD]">
              Saylani Mass IT Training (SMIT)
            </span>
          </div>
          <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">SMIT Bootcamp Overview</h1>
          <p className="text-sm text-[#828283]">
            Real-time SMIT batch performance, attendance rates, and active team progress.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => navigate('/students')}
            className="bg-[#2D69EB] hover:bg-[#0E3B9A] text-white text-xs font-semibold"
          >
            <Plus className="mr-1.5 h-4 w-4" strokeWidth={1.75} />
            Add Student
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/attendance')}
            className="border-[#E2E8F0] text-xs"
          >
            Mark Attendance
          </Button>
        </div>
      </div>

      {/* 4 Core StatCards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        {isLoading ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : (
          <Card className="border-[#E2E8F0]">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283]">Total Students</p>
                <h2 className="text-2xl font-medium text-[#0A0A0A] mt-1">{stats?.totalStudents || 0}</h2>
                <div className="flex items-center gap-1 text-[11px] text-[#22C55E] font-medium mt-1.5">
                  <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>+{stats?.studentGrowthTrend || 12}% this month</span>
                </div>
              </div>
              <div className="h-12 w-12 rounded-xl bg-[#F4F9FF] border border-[#2D69EB]/20 flex items-center justify-center text-[#2D69EB]">
                <Users className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Attendance % */}
        {isLoading ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : (
          <Card className="border-[#E2E8F0]">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283]">Attendance Rate</p>
                <h2 className="text-2xl font-medium text-[#0A0A0A] mt-1">{stats?.attendancePercentage || 0}%</h2>
                <div className="flex items-center gap-1 text-[11px] text-[#22C55E] font-medium mt-1.5">
                  <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>+{stats?.attendanceTrend || 2.1}% vs last week</span>
                </div>
              </div>
              <div className="h-12 w-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#22C55E]">
                <CalendarCheck className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Teams */}
        {isLoading ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : (
          <Card className="border-[#E2E8F0]">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283]">Active Teams</p>
                <h2 className="text-2xl font-medium text-[#0A0A0A] mt-1">{stats?.activeTeams || 0}</h2>
                <p className="text-[11px] text-[#828283] mt-1.5">Across 2 Active Batches</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-indigo-50 border border-[#2F2B70]/20 flex items-center justify-center text-[#2F2B70]">
                <Layers className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pending Tasks */}
        {isLoading ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : (
          <Card className="border-[#E2E8F0]">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#828283]">Pending Tasks</p>
                <h2 className="text-2xl font-medium text-[#0A0A0A] mt-1">{stats?.pendingTasks || 0}</h2>
                <p className="text-[11px] text-amber-600 font-medium mt-1.5">Requires Student Review</p>
              </div>
              <div className="h-12 w-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                <CheckSquare className="h-6 w-6" strokeWidth={1.75} />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Trend Chart */}
        <Card className="lg:col-span-2 border-[#E2E8F0]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Attendance Trend (This Week)</CardTitle>
                <CardDescription>Average daily attendance rate percentage</CardDescription>
              </div>
              <Badge variant="success">96.2% Avg</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4">
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={attendanceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="attendanceColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2D69EB" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#2D69EB" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" stroke="#828283" fontSize={12} tickLine={false} />
                    <YAxis domain={[80, 100]} stroke="#828283" fontSize={12} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '600',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="attendance"
                      stroke="#2D69EB"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#attendanceColor)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Project Breakdown Pie Chart */}
        <Card className="border-[#E2E8F0]">
          <CardHeader>
            <CardTitle>Project Status</CardTitle>
            <CardDescription>Overall bootcamp deliverables</CardDescription>
          </CardHeader>
          <CardContent className="p-4 flex flex-col items-center justify-center">
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={projectDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {projectDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-full space-y-2 mt-2">
                  {projectDistribution.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="font-medium text-[#0A0A0A]">{item.name}</span>
                      </div>
                      <span className="font-medium text-[#828283]">{item.value} Projects</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Quick Table */}
      <Card className="border-[#E2E8F0]">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Bootcamp Activity</CardTitle>
            <CardDescription>Latest task completions and team submissions</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/tasks')} className="text-xs text-[#2D69EB]">
            View All Tasks
            <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-[#E2E8F0]">
            <div className="p-4 flex items-center justify-between hover:bg-[#F8FAFA] transition-colors">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-emerald-100 text-[#22C55E] flex items-center justify-center">
                  <Award className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#0A0A0A]">Marcus Chen completed "Setup TanStack Query Cache"</p>
                  <p className="text-[10px] text-[#828283]">Team Alpha (Nexus) • AI Analytics Dashboard</p>
                </div>
              </div>
              <Badge variant="success">Completed</Badge>
            </div>

            <div className="p-4 flex items-center justify-between hover:bg-[#F8FAFA] transition-colors">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-blue-100 text-[#2D69EB] flex items-center justify-center">
                  <Clock className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#0A0A0A]">Sophia Vance moved "Design Attendance Heatmap" to In Progress</p>
                  <p className="text-[10px] text-[#828283]">Batch 12 - Web Dev</p>
                </div>
              </div>
              <Badge variant="default">In Progress</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
