
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Github, Search, BookCopy, Bot } from "lucide-react";
import { useUser } from "@/firebase";

export default function AppPage() {
    const { user } = useUser();

    return (
        <div className="container mx-auto py-4">
            <PageHeader title={`Welcome, ${user?.email || 'Developer'}!`} />
            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Get Started with Code Insights</CardTitle>
                        <CardDescription>Your AI-powered assistant for understanding any codebase.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-6">
                            You're all set up and ready to go. Here are a few things you can do to get started:
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Link href="/repositories" passHref>
                                <Button variant="outline" className="w-full h-full flex flex-col items-center justify-center p-4 gap-2 text-center">
                                    <Github className="w-8 h-8 text-primary" />
                                    <span>Connect Repositories</span>
                                </Button>
                            </Link>
                            <Link href="/analysis" passHref>
                                <Button variant="outline" className="w-full h-full flex flex-col items-center justify-center p-4 gap-2 text-center">
                                    <Search className="w-8 h-8 text-primary" />
                                    <span>Analyze a Repo</span>
                                </Button>
                            </Link>
                             <Link href="/documentation" passHref>
                                <Button variant="outline" className="w-full h-full flex flex-col items-center justify-center p-4 gap-2 text-center">
                                    <BookCopy className="w-8 h-8 text-primary" />
                                    <span>View Documentation</span>
                                </Button>
                            </Link>
                             <Link href="/q-and-a" passHref>
                                <Button variant="outline" className="w-full h-full flex flex-col items-center justify-center p-4 gap-2 text-center">
                                    <Bot className="w-8 h-8 text-primary" />
                                    <span>Ask the AI</span>
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
