'use client';

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Gamepad2, User, Mail, Phone, Users, LogOut, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';
import Link from 'next/link';

export default function ProfilePage() {
    const router = useRouter();
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [name, setName] = useState('');
    const [bgmiId, setBgmiId] = useState('');
    const [phone, setPhone] = useState('');
    const [teamName, setTeamName] = useState('');

    useEffect(() => {
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            const user: UserProfile = JSON.parse(userStr);
            setCurrentUser(user);
            setName(user.name || '');
            setBgmiId(user.bgmiId || '');
            setPhone(user.phone || '');
            setTeamName(user.teamName || '');
        } else {
            router.push('/login');
        }
    }, [router]);

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser) return;

        const updatedUser: UserProfile = {
            ...currentUser,
            name,
            bgmiId,
            phone,
            teamName,
        };
        
        // Update user in the main users list
        const users: UserProfile[] = JSON.parse(localStorage.getItem('users') || '[]');
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex > -1) {
            // Preserve password from original user object
            updatedUser.password = users[userIndex].password;
            users[userIndex] = updatedUser;
            localStorage.setItem('users', JSON.stringify(users));
        }

        // Update current user in localStorage (without password)
        const { password, ...userToStore } = updatedUser;
        localStorage.setItem('currentUser', JSON.stringify(userToStore));
        setCurrentUser(userToStore);

        toast({
            title: 'Profile Updated',
            description: 'Your profile information has been saved.',
        });
    }
    
    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        toast({
            title: 'Logged Out',
            description: 'You have been successfully logged out.',
        });
        router.push('/');
    }

    if (!currentUser) {
        return null; // Or a loading spinner
    }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="container flex items-center justify-between h-14">
             <Button variant="ghost" size="icon" asChild>
                <Link href="/">
                    <ArrowLeft />
                    <span className="sr-only">Back to Home</span>
                </Link>
             </Button>
             <h1 className="font-headline text-lg">My Profile</h1>
             <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut />
                <span className="sr-only">Log Out</span>
             </Button>
          </div>
       </header>

       <main className="flex-1 flex items-center justify-center py-12">
            <Card className="w-full max-w-md">
                <form onSubmit={handleUpdate}>
                    <CardHeader className="text-center">
                        <div className="flex justify-center mb-4">
                            <User className="h-16 w-16 text-primary p-3 border-2 border-primary rounded-full" />
                        </div>
                        <CardTitle className="text-2xl font-headline">{currentUser.name || 'User Profile'}</CardTitle>
                        <CardDescription>Update your game profile and personal details.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="email" type="email" value={currentUser.email} disabled className="pl-9" />
                            </div>
                        </div>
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
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full">Save Changes</Button>
                    </CardFooter>
                </form>
            </Card>
       </main>
    </div>
  );
}
