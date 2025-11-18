
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Github, Loader2 } from 'lucide-react';

const formSchema = z.object({
  username: z.string().min(1, { message: 'Please enter a GitHub username.' }),
});

type AddRepositoryFormValues = z.infer<typeof formSchema>;

interface AddRepositoryModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddRepository: (username: string) => void;
  isLoading: boolean;
}

export function AddRepositoryModal({
  isOpen,
  onOpenChange,
  onAddRepository,
  isLoading,
}: AddRepositoryModalProps) {
  const form = useForm<AddRepositoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
    },
  });

  const onSubmit = (data: AddRepositoryFormValues) => {
    onAddRepository(data.username);
    form.reset();
    // Keep the modal open during loading, it will be closed by the parent component
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Github /> Connect GitHub Account
              </DialogTitle>
              <DialogDescription>
                Enter your GitHub username to import your public repositories.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GitHub Username</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., 'vercel'"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Connecting...' : 'Connect'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
