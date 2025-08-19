'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, LogIn } from "lucide-react";
import { useToast } from '@/hooks/use-toast';

export default function AdminLoginPage() {
    const [passcode, setPasscode] = useState('');
    const router = useRouter();
    const { toast } = useToast();
    const correctPasscode = 'S@lman83';

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (passcode === correctPasscode) {
            localStorage.setItem('isAdminAuthenticated', 'true');
            router.replace('/admin');
        } else {
            toast({
                title: 'Error',
                description: 'Incorrect passcode. Please try again.',
                variant: 'destructive',
            });
        }
    };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleLogin}>
            <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <Shield className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline">Admin Access</CardTitle>
            <CardDescription>Enter the passcode to view the admin dashboard.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="passcode">Passcode</Label>
                <Input 
                    id="passcode" 
                    type="password" 
                    required 
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                />
            </div>
            </CardContent>
            <CardFooter>
                <Button type="submit" className="w-full">
                    <LogIn className="mr-2 h-4 w-4" />
                    Enter
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  );
}
