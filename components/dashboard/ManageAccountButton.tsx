'use client';

import { useClerk } from '@clerk/nextjs';
import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ManageAccountButton() {
  const { openUserProfile } = useClerk();
  return (
    <Button variant="outline" className="w-full" onClick={() => openUserProfile()}>
      <Settings className="mr-2 h-4 w-4" />
      Manage account
    </Button>
  );
}
