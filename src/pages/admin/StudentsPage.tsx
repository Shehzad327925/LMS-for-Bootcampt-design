import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiServices } from '../../services/apiServices';
import { Student, StudentStatus } from '../../types';
import {
  Plus,
  Search,
  MoreVertical,
  Edit2,
  Trash2,
  UserPlus,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { ConfirmDialog } from '../../components/ui/confirm-dialog';
import { Select } from '../../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../components/ui/dialog';
import { toast } from 'sonner';

// Zod schema for Student Form
const studentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Must be a valid email address'),
  batch: z.string().min(1, 'Please select a batch'),
  status: z.enum(['active', 'inactive', 'graduated']),
  teamName: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

export function StudentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');

  // Modal States
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  // Fetch Students with TanStack Query v5
  const { data: rawStudents = [], isLoading, isError } = useQuery({
    queryKey: ['students', { search, statusFilter, batchFilter }],
    queryFn: () => apiServices.getStudents({ search, status: statusFilter, batch: batchFilter }),
  });

  const students = Array.isArray(rawStudents) ? rawStudents : [];

  // React Hook Form for Add / Edit
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: '',
      email: '',
      batch: 'Batch 12 - Web Dev',
      status: 'active',
      teamName: '',
    },
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: apiServices.createStudent,
    onSuccess: () => {
      toast.success('Student added successfully!');
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setIsAddOpen(false);
      reset();
    },
    onError: () => toast.error('Failed to create student.'),
  });

  const updateMutation = useMutation({
    mutationFn: apiServices.updateStudent,
    onSuccess: () => {
      toast.success('Student updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['students'] });
      setEditingStudent(null);
      reset();
    },
    onError: () => toast.error('Failed to update student.'),
  });

  const deleteMutation = useMutation({
    mutationFn: apiServices.deleteStudent,
    onSuccess: () => {
      toast.success('Student removed from bootcamp.');
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      setDeletingStudent(null);
    },
    onError: () => toast.error('Failed to delete student.'),
  });

  // Handlers
  const handleOpenAdd = () => {
    reset({
      name: '',
      email: '',
      batch: 'Batch 12 - Web Dev',
      status: 'active',
      teamName: '',
    });
    setIsAddOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    reset({
      name: student.name,
      email: student.email,
      batch: student.batch,
      status: student.status,
      teamName: student.teamName || '',
    });
  };

  const onSubmitAdd = (data: StudentFormData) => {
    createMutation.mutate(data);
  };

  const onSubmitEdit = (data: StudentFormData) => {
    if (editingStudent) {
      updateMutation.mutate({ id: editingStudent.id, data });
    }
  };

  // TanStack Table Column Definitions
  const columns = useMemo<ColumnDef<Student, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'STUDENT',
        cell: ({ row }) => {
          const std = row.original;
          return (
            <div className="flex items-center gap-3">
              <img
                src={std.avatar}
                alt={std.name}
                className="h-9 w-9 rounded-full object-cover border border-[#2D69EB]/20 shrink-0"
              />
              <div>
                <p className="text-sm font-medium text-[#0A0A0A] leading-tight">{std.name}</p>
                <p className="text-xs text-[#828283]">{std.email}</p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'batch',
        header: 'BATCH',
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-[#0A0A0A]">{row.original.batch}</span>
        ),
      },
      {
        accessorKey: 'teamName',
        header: 'TEAM',
        cell: ({ row }) => (
          <span className="text-xs font-medium text-[#828283]">
            {row.original.teamName || 'Unassigned'}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'STATUS',
        cell: ({ row }) => {
          const status = row.original.status;
          if (status === 'active') return <Badge variant="success">Active</Badge>;
          if (status === 'graduated') return <Badge variant="active">Graduated</Badge>;
          return <Badge variant="destructive">Inactive</Badge>;
        },
      },
      {
        accessorKey: 'attendanceRate',
        header: 'ATTENDANCE',
        cell: ({ row }) => {
          const rate = row.original.attendanceRate;
          return (
            <div className="flex items-center gap-2">
              <div className="w-16 h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                <div
                  className={`h-full ${rate >= 90 ? 'bg-[#22C55E]' : rate >= 75 ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{ width: `${rate}%` }}
                />
              </div>
              <span className="text-xs font-medium text-[#0A0A0A]">{rate}%</span>
            </div>
          );
        },
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        cell: ({ row }) => {
          const student = row.original;
          return (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleOpenEdit(student)}
                className="h-8 w-8 text-[#828283] hover:text-[#2D69EB] hover:bg-[#F4F9FF]"
                title="Edit Student"
              >
                <Edit2 className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeletingStudent(student)}
                className="h-8 w-8 text-[#828283] hover:text-red-600 hover:bg-red-50"
                title="Delete Student"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </Button>
            </div>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data: students,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      pagination: { pageSize: 8 },
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-[#0A0A0A] tracking-tight">Student Roster</h1>
          <p className="text-sm text-[#828283]">
            Manage student enrollments, status, attendance ratings, and team assignments.
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="bg-[#2D69EB] hover:bg-[#0E3B9A] text-white">
          <UserPlus className="mr-2 h-4 w-4" strokeWidth={1.75} />
          Add New Student
        </Button>
      </div>

      {/* Filter Toolbar */}
      <Card className="border-[#E2E8F0] p-4 bg-white">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#828283]" strokeWidth={1.75} />
            <Input
              placeholder="Search student by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="w-40">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                  { value: 'graduated', label: 'Graduated' },
                ]}
              />
            </div>
            <div className="w-48">
              <Select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Batches' },
                  { value: 'Batch 12 - Web Dev', label: 'Batch 12 - Web Dev' },
                  { value: 'Batch 11 - Full Stack', label: 'Batch 11 - Full Stack' },
                ]}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* TanStack Table Container */}
      <Card className="border-[#E2E8F0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="bg-[#F4F9FF] border-b border-[#E2E8F0]">
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="p-4 text-xs font-medium uppercase tracking-wider text-[#828283]"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="p-4">
                      <Skeleton className="h-10 w-full" />
                    </td>
                  </tr>
                ))
              ) : table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <div className="h-12 w-12 rounded-full bg-[#F4F9FF] flex items-center justify-center text-[#2D69EB]">
                        <Search className="h-6 w-6" strokeWidth={1.75} />
                      </div>
                      <p className="text-sm font-medium text-[#0A0A0A]">No students found</p>
                      <p className="text-xs text-[#828283]">Try adjusting your search or filter keywords.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FAFA] transition-colors duration-150">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="p-4 text-sm">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-[#E2E8F0] bg-[#F4F9FF] flex items-center justify-between">
          <p className="text-xs text-[#828283]">
            Showing{' '}
            <span className="font-medium text-[#0A0A0A]">
              {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
            </span>{' '}
            to{' '}
            <span className="font-medium text-[#0A0A0A]">
              {Math.min(
                (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                students.length
              )}
            </span>{' '}
            of <span className="font-medium text-[#0A0A0A]">{students.length}</span> students
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="h-8 text-xs border-[#E2E8F0]"
            >
              <ChevronLeft className="h-4 w-4 mr-1" strokeWidth={1.75} />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="h-8 text-xs border-[#E2E8F0]"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Add Student Modal */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogDescription>
              Enroll a new student into the bootcamp roster with explicit batch setup.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitAdd)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                Full Name
              </label>
              <Input {...register('name')} placeholder="e.g. Maya Lin" />
              {errors.name && <p className="text-xs text-red-600 font-medium">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                Email Address
              </label>
              <Input {...register('email')} type="email" placeholder="maya.lin@student.dev" />
              {errors.email && <p className="text-xs text-red-600 font-medium">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                  Batch
                </label>
                <Select
                  {...register('batch')}
                  options={[
                    { value: 'Batch 12 - Web Dev', label: 'Batch 12 - Web Dev' },
                    { value: 'Batch 11 - Full Stack', label: 'Batch 11 - Full Stack' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                  Status
                </label>
                <Select
                  {...register('status')}
                  options={[
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                    { value: 'graduated', label: 'Graduated' },
                  ]}
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-[#2D69EB] hover:bg-[#0E3B9A]"
              >
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Student
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Student Modal */}
      <Dialog open={!!editingStudent} onOpenChange={(open) => !open && setEditingStudent(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Edit Student Profile</DialogTitle>
            <DialogDescription>Modify record details for {editingStudent?.name}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitEdit)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                Full Name
              </label>
              <Input {...register('name')} />
              {errors.name && <p className="text-xs text-red-600 font-medium">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                Email Address
              </label>
              <Input {...register('email')} type="email" />
              {errors.email && <p className="text-xs text-red-600 font-medium">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                  Batch
                </label>
                <Select
                  {...register('batch')}
                  options={[
                    { value: 'Batch 12 - Web Dev', label: 'Batch 12 - Web Dev' },
                    { value: 'Batch 11 - Full Stack', label: 'Batch 11 - Full Stack' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                  Status
                </label>
                <Select
                  {...register('status')}
                  options={[
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                    { value: 'graduated', label: 'Graduated' },
                  ]}
                />
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setEditingStudent(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="bg-[#2D69EB] hover:bg-[#0E3B9A]"
              >
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={!!deletingStudent}
        onOpenChange={(open) => !open && setDeletingStudent(null)}
        title="Delete Student Record"
        description={`Are you sure you want to remove ${deletingStudent?.name} from the bootcamp database? This action cannot be undone.`}
        confirmText="Remove Student"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deletingStudent && deleteMutation.mutate(deletingStudent.id)}
      />
    </div>
  );
}
