import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield, User, Lock, ArrowRight, CheckCircle2, GraduationCap } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { toast } from 'sonner';
import { BootcampLogo } from '../../components/BootcampLogo';
import { USER_STUDENT_AVATAR, ADMIN_AVATAR } from '../../assets/branding';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'student']),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@saylani.org',
      password: 'password123',
      role: 'admin',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (data: LoginFormData) => {
    try {
      // Simulate API call
      await new Promise((res) => setTimeout(res, 400));

      const isStudent = data.role === 'student';
      const mockUser = {
        id: isStudent ? 'std-1' : 'usr-admin-1',
        name: isStudent ? 'Marcus Chen' : 'Alex Rivera',
        email: data.email,
        role: data.role,
        avatar: isStudent ? USER_STUDENT_AVATAR : ADMIN_AVATAR,
        batch: isStudent ? 'SMIT Batch 12 - Web Dev' : undefined,
      };

      login(mockUser, 'mock-jwt-token-' + Date.now());
      toast.success(`Welcome back, ${mockUser.name}!`);

      if (isStudent) {
        navigate('/student/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error('Invalid credentials. Please try again.');
    }
  };

  const setPresetRole = (role: 'admin' | 'student') => {
    setValue('role', role);
    if (role === 'admin') {
      setValue('email', 'admin@saylani.org');
    } else {
      setValue('email', 'marcus.chen@student.saylani.org');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFA] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header Logo */}
        <div className="text-center space-y-3 flex flex-col items-center">
          <BootcampLogo size="xl" variant="stacked" />
        </div>

        {/* Quick Demo Presets */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPresetRole('admin')}
            className={`p-3 rounded-xl border text-left transition-colors duration-150 flex items-center justify-between cursor-pointer ${
              selectedRole === 'admin'
                ? 'border-[#294683] bg-[#F0F5FF] text-[#294683] font-semibold'
                : 'border-[#E2E8F0] bg-white text-[#474B53] hover:border-[#294683]/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 shrink-0 text-current" strokeWidth={1.8} />
              <div>
                <p className="text-xs font-medium text-[#0A0A0A]">Admin Demo</p>
                <p className="text-[10px] text-[#828283]">Full Access</p>
              </div>
            </div>
            {selectedRole === 'admin' && <CheckCircle2 className="h-4 w-4 text-[#294683]" />}
          </button>

          <button
            type="button"
            onClick={() => setPresetRole('student')}
            className={`p-3 rounded-xl border text-left transition-colors duration-150 flex items-center justify-between cursor-pointer ${
              selectedRole === 'student'
                ? 'border-[#294683] bg-[#F0F5FF] text-[#294683] font-semibold'
                : 'border-[#E2E8F0] bg-white text-[#474B53] hover:border-[#294683]/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 shrink-0 text-current" strokeWidth={1.8} />
              <div>
                <p className="text-xs font-medium text-[#0A0A0A]">Student Demo</p>
                <p className="text-[10px] text-[#828283]">Student View</p>
              </div>
            </div>
            {selectedRole === 'student' && <CheckCircle2 className="h-4 w-4 text-[#294683]" />}
          </button>
        </div>

        {/* Form Card */}
        <Card className="border-[#E2E8F0] shadow-sm">
          <CardHeader className="p-5 border-b border-[#E2E8F0] bg-[#F4F9FF]">
            <CardTitle className="text-lg">Sign In</CardTitle>
            <CardDescription className="text-xs">
              Enter your bootcamp credentials to access your dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                  Email Address
                </label>
                <div className="relative">
                  <Input
                    {...register('email')}
                    type="email"
                    placeholder="name@bootcamp.dev"
                    className="pl-9"
                  />
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#828283]" strokeWidth={1.75} />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-600 font-medium">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-[#828283]">
                  Password
                </label>
                <div className="relative">
                  <Input
                    {...register('password')}
                    type="password"
                    placeholder="••••••••"
                    className="pl-9"
                  />
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#828283]" strokeWidth={1.75} />
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600 font-medium">{errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#2D69EB] hover:bg-[#0E3B9A] text-white font-semibold min-h-[44px] shadow-xs"
              >
                {isSubmitting ? 'Authenticating...' : `Sign In as ${selectedRole === 'admin' ? 'Admin' : 'Student'}`}
                <ArrowRight className="ml-2 h-4 w-4" strokeWidth={1.75} />
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[#828283]">
          Bootcamp OS v2.4 • Strict Architectural Contract Enforced
        </p>
      </div>
    </div>
  );
}
