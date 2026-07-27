'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Search, CheckCircle, XCircle, ExternalLink, Shield } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export default function AdminIntegrationsPage() {
    const { toast } = useToast();
    const [integrations, setIntegrations] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [processingId, setProcessingId] = useState<string | null>(null);

    const fetchIntegrations = useCallback(async () => {
        try {
            const response = await fetch('/api/super-admin/integrations');
            if (!response.ok) throw new Error('Failed to fetch integrations');
            const data = await response.json();
            setIntegrations(data.integrations);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to load integrations',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchIntegrations();
    }, [fetchIntegrations]);

    const handleStatusChange = async (id: string, isVerified: boolean) => {
        setProcessingId(id);
        try {
            const response = await fetch('/api/super-admin/integrations', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, isVerified }),
            });

            if (!response.ok) throw new Error('Failed to update status');

            setIntegrations(integrations.map(int =>
                int.id === id ? { ...int, isVerified } : int
            ));

            toast({
                title: 'Success',
                description: `Integration ${isVerified ? 'approved' : 'rejected'}`,
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to update status',
                variant: 'destructive',
            });
        } finally {
            setProcessingId(null);
        }
    };

    const filteredIntegrations = integrations.filter(int =>
        int.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        int.developer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        int.developer.company?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="container mx-auto py-10 space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Integration Review</h1>
                    <p className="text-muted-foreground">
                        Manage and verify third-party integrations.
                    </p>
                </div>
                <Link href="/super-admin">
                    <Button variant="outline">Back to Dashboard</Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>All Integrations</CardTitle>
                        <div className="relative w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search integrations..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Developer</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Installs</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredIntegrations.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        No integrations found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredIntegrations.map((integration) => (
                                    <TableRow key={integration.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center space-x-2">
                                                {integration.logoUrl && (
                                                    <img src={integration.logoUrl} alt="" className="h-6 w-6 rounded-md object-cover" />
                                                )}
                                                <span>{integration.name}</span>
                                                {integration.isPublic && (
                                                    <Badge variant="secondary" className="text-[10px]">Public</Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span>{integration.developer.company || integration.developer.name}</span>
                                                <span className="text-xs text-muted-foreground">{integration.developer.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {integration.isVerified ? (
                                                <Badge className="bg-green-500 hover:bg-green-600">Verified</Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-yellow-600 border-yellow-600">Pending</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell>{integration._count.installs}</TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {formatDistanceToNow(new Date(integration.createdAt), { addSuffix: true })}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end space-x-2">
                                                {!integration.isVerified ? (
                                                    <Button
                                                        size="sm"
                                                        className="bg-green-600 hover:bg-green-700"
                                                        onClick={() => handleStatusChange(integration.id, true)}
                                                        disabled={processingId === integration.id}
                                                    >
                                                        {processingId === integration.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-1" />}
                                                        Approve
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="destructive"
                                                        onClick={() => handleStatusChange(integration.id, false)}
                                                        disabled={processingId === integration.id}
                                                    >
                                                        {processingId === integration.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4 mr-1" />}
                                                        Reject
                                                    </Button>
                                                )}
                                                <Link href={`/marketplace/${integration.id}`} target="_blank">
                                                    <Button size="sm" variant="ghost">
                                                        <ExternalLink className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
