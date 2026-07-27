import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Mail, Calendar, User as UserIcon, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { Collaborator } from '../../types';
import { getUserColorStyles } from '@/lib/color-utils';

interface UserProfileDialogProps {
    isOpen: boolean;
    onClose: () => void;
    user: Collaborator | null;
}

export function UserProfileDialog({ isOpen, onClose, user }: UserProfileDialogProps) {
    if (!user) return null;

    // Handles both direct user object and nested user object structures
    const displayUser = {
        name: user.user?.name || user.name || 'Unknown User',
        email: user.user?.email || user.email || '',
        image: user.user?.image || user.avatar || undefined,
        id: user.userId || user.id,
        role: user.role
    };

    const colorStyles = getUserColorStyles(displayUser.id);

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md bg-gray-900 border-gray-800 text-gray-100">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                        <UserIcon className="w-5 h-5 text-indigo-400" />
                        User Profile
                    </DialogTitle>
                </DialogHeader>

                <div className="flex flex-col items-center py-6 space-y-4">
                    <div className={`p-1 rounded-full border-2 ${colorStyles.border}`}>
                        <Avatar className="h-24 w-24">
                            <AvatarImage src={displayUser.image} />
                            <AvatarFallback className={`text-2xl ${colorStyles.bg} ${colorStyles.text}`}>
                                {displayUser.name[0]?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                    </div>

                    <div className="text-center space-y-1">
                        <h2 className="text-2xl font-bold">{displayUser.name}</h2>
                        <Badge variant="outline" className="bg-gray-800/50 border-gray-700 text-gray-400">
                            <Shield className="w-3 h-3 mr-1" />
                            {displayUser.role || 'Member'}
                        </Badge>
                    </div>

                    <div className="w-full space-y-4 mt-4 bg-gray-800/30 p-4 rounded-xl border border-gray-800">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-800 rounded-lg">
                                <Mail className="w-4 h-4 text-gray-400" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Email Address</p>
                                <p className="text-sm font-medium">{displayUser.email}</p>
                            </div>
                        </div>

                        {/* Additional fields can be added here */}
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gray-800 rounded-lg">
                                <Calendar className="w-4 h-4 text-gray-400" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Member Since</p>
                                <p className="text-sm font-medium">
                                    {/* Assuming there might be a date field, otherwise show generic or omit */}
                                    Joined recently
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
