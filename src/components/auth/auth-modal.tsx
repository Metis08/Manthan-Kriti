
'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SignInForm } from './sign-in-form';
import { SignUpForm } from './sign-up-form';
import { useState } from 'react';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState('sign-in');
  const [initialSignUpEmail, setInitialSignUpEmail] = useState('');

  const handleSwitchToSignUp = (email: string) => {
    setInitialSignUpEmail(email);
    setActiveTab('sign-up');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-center text-2xl">
                Welcome
            </DialogTitle>
            <DialogDescription className="text-center">
                Sign in or create an account to get started.
            </DialogDescription>
            <TabsList className="grid w-full grid-cols-2 mt-4">
              <TabsTrigger value="sign-in">Sign In</TabsTrigger>
              <TabsTrigger value="sign-up">Sign Up</TabsTrigger>
            </TabsList>
          </DialogHeader>
          <TabsContent value="sign-in">
            <SignInForm onSwitchToSignUp={handleSwitchToSignUp} />
          </TabsContent>
          <TabsContent value="sign-up">
            <SignUpForm initialEmail={initialSignUpEmail} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
