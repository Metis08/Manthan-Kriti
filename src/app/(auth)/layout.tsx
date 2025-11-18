
'use client'
import { useUser } from "@/firebase";
import { redirect } from "next/navigation";
import { useEffect } from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    const { user, isUserLoading } = useUser();

    useEffect(() => {
        if (!isUserLoading && user) {
            redirect('/repositories');
        }
    }, [user, isUserLoading]);

    if (isUserLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-background">
                <div className="text-lg animate-pulse">Loading...</div>
            </div>
        );
    }
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 animate-in fade-in duration-500">
      {children}
    </div>
  );
}
