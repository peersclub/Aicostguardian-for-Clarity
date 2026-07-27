import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Search, Send, User } from 'lucide-react';
import { useThreads } from '../../hooks/query/useThreads';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useOrganizationMembers } from '../../hooks/useOrganizationMembers';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';

interface ForwardDialogProps {
    isOpen: boolean;
    onClose: () => void;
    messageId: string;
    currentThreadId: string;
}

export function ForwardDialog({ isOpen, onClose, messageId, currentThreadId }: ForwardDialogProps) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('threads');
    const [isForwarding, setIsForwarding] = useState(false);

    // Threads Data
    const { data: threads = [], isLoading: isLoadingThreads, error: threadsError } = useThreads({
        search: searchQuery,
        limit: 50
    });

    if (threadsError) {
        console.error('Error loading threads:', threadsError);
    }

    // Users Data
    const {
        organizationMembers,
        loadingOrgMembers,
        searchMembers
    } = useOrganizationMembers();

    const availableThreads = threads.filter(t => t.id !== currentThreadId);

    // Filtered users based on search
    const displayedMembers = searchQuery ? searchMembers(searchQuery) : organizationMembers;

    const handleForward = async () => {
        if (activeTab === 'threads' && !selectedThreadId) return;
        if (activeTab === 'users' && !selectedUserId) return;

        setIsForwarding(true);
        try {
            let targetId = selectedThreadId;

            // If forwarding to a user, find/create DM thread first
            if (activeTab === 'users' && selectedUserId) {
                const threadResponse = await fetch('/api/aioptimise/threads', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'dm',
                        participantIds: [selectedUserId]
                    })
                });

                if (!threadResponse.ok) {
                    throw new Error('Failed to resolve direct message thread');
                }

                const threadData = await threadResponse.json();
                targetId = threadData.thread?.id || threadData.id; // Handle variable response structure
            }

            if (!targetId) throw new Error('No target thread identified');

            const response = await fetch('/api/messages/forward', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messageId,
                    targetThreadId: targetId
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to forward message');
            }

            toast.success('Message forwarded successfully');
            onClose();
            // Redirect to the target thread
            router.push(`/aioptimise?thread=${targetId}`);
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsForwarding(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md dialog-surface text-white border-subtle">
                <DialogHeader>
                    <DialogTitle>Forward Message</DialogTitle>
                </DialogHeader>

                <Tabs defaultValue="threads" value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2 mb-4 bg-surface-2">
                        <TabsTrigger value="threads">Threads</TabsTrigger>
                        <TabsTrigger value="users">Users</TabsTrigger>
                    </TabsList>

                    <div className="flex items-center space-x-2 border-b border-subtle pb-4 mb-2">
                        <Search className="w-4 h-4 text-gray-400" />
                        <Input
                            placeholder={activeTab === 'threads' ? "Search threads..." : "Search users..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="border-none bg-transparent focus-visible:ring-0 text-sm h-8"
                        />
                    </div>

                    <TabsContent value="threads" className="mt-0">
                        <ScrollArea className="h-[300px] -mx-6 px-6">
                            {isLoadingThreads ? (
                                <div className="flex justify-center p-4">
                                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                                </div>
                            ) : availableThreads.length > 0 ? (
                                <div className="space-y-1">
                                    {availableThreads.map(thread => (
                                        <button
                                            key={thread.id}
                                            onClick={() => setSelectedThreadId(thread.id)}
                                            className={`w-full text-left px-3 py-2 rounded-md transition-colors flex items-center gap-3 ${selectedThreadId === thread.id
                                                ? 'bg-purple-900/30 border border-purple-500/30'
                                                : 'hover:bg-surface-2'
                                                }`}
                                        >
                                            <div className="w-8 h-8 rounded-full bg-surface-3 flex items-center justify-center flex-shrink-0">
                                                <User className="w-4 h-4 text-gray-400" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="text-sm font-medium truncate text-gray-200">
                                                    {thread.title || 'Untitled Thread'}
                                                </div>
                                                <div className="text-xs text-gray-500 truncate">
                                                    {thread.updatedAt && !isNaN(new Date(thread.updatedAt).getTime())
                                                        ? new Date(thread.updatedAt).toLocaleDateString()
                                                        : 'No date'}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <div className="text-gray-400 text-sm">No threads found</div>
                                    <div className="text-gray-600 text-xs mt-1">Try a different search term</div>
                                </div>
                            )}
                        </ScrollArea>
                    </TabsContent>

                    <TabsContent value="users" className="mt-0">
                        <ScrollArea className="h-[300px] -mx-6 px-6">
                            {loadingOrgMembers ? (
                                <div className="flex justify-center p-4">
                                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                                </div>
                            ) : displayedMembers.length > 0 ? (
                                <div className="space-y-1">
                                    {displayedMembers.map(member => (
                                        <button
                                            key={member.id}
                                            onClick={() => setSelectedUserId(member.id)}
                                            className={`w-full text-left px-3 py-2 rounded-md transition-colors flex items-center gap-3 ${selectedUserId === member.id
                                                ? 'bg-purple-900/30 border border-purple-500/30'
                                                : 'hover:bg-surface-2'
                                                }`}
                                        >
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage src={member.image} />
                                                <AvatarFallback>{member.name?.[0] || member.email[0]}</AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1">
                                                <div className="text-sm font-medium truncate text-gray-200">
                                                    {member.name || member.email}
                                                </div>
                                                <div className="text-xs text-gray-500 truncate">
                                                    {member.role || 'Member'}
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <div className="text-gray-400 text-sm">No users found</div>
                                    <div className="text-gray-600 text-xs mt-1">Try searching for a name or email</div>
                                </div>
                            )}
                        </ScrollArea>
                    </TabsContent>
                </Tabs>

                <DialogFooter className="pt-4 border-t border-subtle">
                    <Button variant="ghost" onClick={onClose} disabled={isForwarding}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleForward}
                        disabled={(activeTab === 'threads' && !selectedThreadId) || (activeTab === 'users' && !selectedUserId) || isForwarding}
                        className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                        {isForwarding ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Send className="w-4 h-4 mr-2" />
                        )}
                        Forward
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
