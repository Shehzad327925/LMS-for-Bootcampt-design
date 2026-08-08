import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { toast } from 'sonner';
import { Camera } from 'lucide-react';

interface UserProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserProfileDialog({ open, onOpenChange }: UserProfileDialogProps) {
  const { user, updateProfile } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');

  const handleSave = () => {
    updateProfile({ name, email, avatar });
    toast.success('Profile updated successfully');
    onOpenChange(false);
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="relative group">
              <img
                src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={name}
                className="h-20 w-20 rounded-full object-cover border border-[#E2E8F0]"
              />
              <button 
                className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => toast.info('Avatar upload would open here')}
              >
                <Camera className="h-6 w-6 text-white" />
              </button>
            </div>
            <div className="text-center">
              <div className="text-xs font-semibold text-[#2D69EB] bg-[#F0F5FF] px-2 py-0.5 rounded uppercase tracking-wider inline-block mb-1">
                {user.role}
              </div>
              {user.batch && <div className="text-[10px] text-[#828283]">{user.batch}</div>}
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium text-[#0A0A0A]">
                Full Name
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="email" className="text-sm font-medium text-[#0A0A0A]">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
              />
            </div>
            
            {user.role === 'student' && (
              <div className="grid gap-2">
                <label className="text-sm font-medium text-[#0A0A0A]">
                  Batch
                </label>
                <Input
                  value={user.batch || ''}
                  disabled
                  className="bg-[#F8FAFA]"
                />
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
