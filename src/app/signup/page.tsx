'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Gamepad2, KeyRound, User, Mail, Phone, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';

export default function SignupPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [bgmiId, setBgmiId] = useState('');
    const [phone, setPhone] = useState('');
    const [teamName, setTeamName] = useState('');

    const handleSignup = (e: React.FormEvent) => {
        e.preventDefault();
        const users: UserProfile[] = JSON.parse(localStorage.getItem('users') || '[]');
        const userExists = users.some(u => u.email === email);

        if (userExists) {
            toast({
                title: 'Signup Failed',
                description: 'A user with this email already exists.',
                variant: 'destructive',
            });
            return;
        }

        const newUser: UserProfile = {
            id: crypto.randomUUID(),
            email,
            password,
            name,
            bgmiId,
            phone,
            teamName,
        };

        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        // Automatically log in the new user
        const { password: _, ...userToStore } = newUser;
        localStorage.setItem('currentUser', JSON.stringify(userToStore));


        toast({
            title: 'Account Created!',
            description: 'You have been successfully signed up and logged in.',
        });
        router.push('/profile');
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background py-12">
      <Card className="w-full max-w-md">
        <form onSubmit={handleSignup}>
            <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <Gamepad2 className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
            <CardDescription>Join the battlegrounds! It's quick and easy.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="name" placeholder="John Doe" required className="pl-9" value={name} onChange={e => setName(e.target.value)}/>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="teamName">Team Name</Label>
                    <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="teamName" placeholder="Your Team" required className="pl-9" value={teamName} onChange={e => setTeamName(e.target.value)}/>
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="bgmiId">BGMI ID</Label>
                    <div className="relative">
                        <Gamepad2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="bgmiId" placeholder="YourBGMI_ID" required className="pl-9" value={bgmiId} onChange={e => setBgmiId(e.target.value)}/>
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="phone" type="tel" placeholder="9876543210" required className="pl-9" value={phone} onChange={e => setPhone(e.target.value)}/>
                    </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="email" type="email" placeholder="m@example.com" required className="pl-9" value={email} onChange={e => setEmail(e.target.value)}/>
                    </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="password" type="password" required className="pl-9" value={password} onChange={e => setPassword(e.target.value)}/>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full">Sign Up</Button>
                <p className="text-xs text-center text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/login" className="text-primary hover:underline">
                        Sign In
                    </Link>
                </p>
            </CardFooter>
        </form>
      </Card>
    </div>
  );
}
