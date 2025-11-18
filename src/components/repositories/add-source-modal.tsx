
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Github, Upload } from 'lucide-react';
import { useState } from 'react';
import { Label } from '../ui/label';

const formSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid GitHub repository URL.' }),
});

type AddRepositoryFormValues = z.infer<typeof formSchema>;

interface AddSourceModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddRepository: (url: string) => void;
}

export function AddSourceModal({
  isOpen,
  onOpenChange,
  onAddRepository,
}: AddSourceModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<AddRepositoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: '',
    },
  });

  const onSubmit = (data: AddRepositoryFormValues) => {
    setIsLoading(true);
    onAddRepository(data.url);
    form.reset();
    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
            <DialogTitle>Add a Source</DialogTitle>
            <DialogDescription>
                Provide a repository URL or upload a zip file to start an analysis.
            </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="github" className="w-full">
            <TabsList className='grid w-full grid-cols-2'>
                <TabsTrigger value="github">
                    <Github className="mr-2" />
                    GitHub URL
                </TabsTrigger>
                <TabsTrigger value="zip">
                    <Upload className="mr-2" />
                    Upload Zip
                </TabsTrigger>
            </TabsList>
            <TabsContent value="github" className='pt-4'>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
                    <FormField
                        control={form.control}
                        name="url"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Repository URL</FormLabel>
                            <FormControl>
                            <Input
                                placeholder="https://github.com/vercel/next.js"
                                {...field}
                                disabled={isLoading}
                            />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            Connect
                        </Button>
                    </DialogFooter>
                </form>
                </Form>
            </TabsContent>
            <TabsContent value="zip" className='pt-4'>
                <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="zip-file">Zip File</Label>
                    <Input id="zip-file" type="file" accept=".zip" />
                </div>
                 <DialogFooter className='pt-4'>
                    <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button type="submit">
                        Upload
                    </Button>
                </DialogFooter>
            </TabsContent>
        </Tabs>
        
      </DialogContent>
    </Dialog>
  );
}
