'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Loader2, Copy, Eye, EyeOff, Save, Trash2, AlertTriangle, RefreshCw, Send, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/use-toast';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AVAILABLE_SCOPES } from '@/lib/auth/scopes';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

export default function IntegrationDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showSecret, setShowSecret] = useState(false);
    const [showWebhookSecret, setShowWebhookSecret] = useState(false);
    const [isRegenerating, setIsRegenerating] = useState(false);
    const [isTestingWebhook, setIsTestingWebhook] = useState(false);

    const [integration, setIntegration] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        website: '',
        redirectUris: '',
        webhookUrl: '',
        toolUrl: '',
        isPublic: false,
        scopes: [] as string[],
        tools: [] as any[],
    });

    // Tool editing state
    const [isToolDialogOpen, setIsToolDialogOpen] = useState(false);
    const [currentTool, setCurrentTool] = useState({
        name: '',
        description: '',
        parameters: '{}'
    });

    useEffect(() => {
        const fetchIntegration = async () => {
            try {
                const response = await fetch(`/api/integrations/${params.id}`);
                if (!response.ok) throw new Error('Failed to fetch integration');

                const data = await response.json();
                setIntegration(data.integration);
                setFormData({
                    name: data.integration.name,
                    description: data.integration.description,
                    website: data.integration.website || '',
                    redirectUris: data.integration.redirectUris.join('\n'),
                    webhookUrl: data.integration.webhookUrl || '',
                    toolUrl: data.integration.toolUrl || '',
                    isPublic: data.integration.isPublic,
                    scopes: data.integration.scopes || [],
                    tools: data.integration.tools || [],
                });
            } catch (error) {
                toast({
                    title: 'Error',
                    description: 'Could not load integration details',
                    variant: 'destructive',
                });
                router.push('/developer');
            } finally {
                setIsLoading(false);
            }
        };

        fetchIntegration();
    }, [params.id, router, toast]);

    const handleSave = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setIsSaving(true);

        try {
            const payload = {
                ...formData,
                redirectUris: formData.redirectUris.split('\n').filter(uri => uri.trim() !== ''),
            };

            const response = await fetch(`/api/integrations/${params.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Failed to update integration');

            toast({
                title: 'Success',
                description: 'Integration updated successfully',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to save changes',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const response = await fetch(`/api/integrations/${params.id}`, {
                method: 'DELETE',
            });

            if (!response.ok) throw new Error('Failed to delete integration');

            toast({
                title: 'Success',
                description: 'Integration deleted successfully',
            });
            router.push('/developer');
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to delete integration',
                variant: 'destructive',
            });
            setIsDeleting(false);
        }
    };

    const handleRegenerateSecret = async () => {
        if (!confirm('Are you sure? This will invalidate the old secret immediately.')) return;

        setIsRegenerating(true);
        try {
            const response = await fetch(`/api/integrations/${params.id}/webhook`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'regenerate_secret' }),
            });

            if (!response.ok) throw new Error('Failed to regenerate secret');

            const data = await response.json();
            setIntegration({ ...integration, webhookSecret: data.secret });
            toast({
                title: 'Success',
                description: 'Webhook secret regenerated',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to regenerate secret',
                variant: 'destructive',
            });
        } finally {
            setIsRegenerating(false);
        }
    };

    const handleTestWebhook = async () => {
        setIsTestingWebhook(true);
        try {
            const response = await fetch(`/api/integrations/${params.id}/webhook`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'test_event' }),
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.error || 'Failed to send test event');

            toast({
                title: data.success ? 'Success' : 'Failed',
                description: `Webhook sent. Status: ${data.status}`,
                variant: data.success ? 'default' : 'destructive',
            });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsTestingWebhook(false);
        }
    };

    const handleScopeChange = (scopeId: string, checked: boolean) => {
        setFormData(prev => {
            const newScopes = checked
                ? [...prev.scopes, scopeId]
                : prev.scopes.filter(s => s !== scopeId);
            return { ...prev, scopes: newScopes };
        });
    };

    const handleAddTool = () => {
        try {
            const parameters = JSON.parse(currentTool.parameters);
            const newTool = {
                name: currentTool.name,
                description: currentTool.description,
                parameters
            };

            setFormData(prev => ({
                ...prev,
                tools: [...prev.tools, newTool]
            }));

            setIsToolDialogOpen(false);
            setCurrentTool({ name: '', description: '', parameters: '{}' });
        } catch (e) {
            toast({
                title: 'Invalid JSON',
                description: 'Parameters must be valid JSON Schema',
                variant: 'destructive'
            });
        }
    };

    const handleRemoveTool = (index: number) => {
        setFormData(prev => ({
            ...prev,
            tools: prev.tools.filter((_, i) => i !== index)
        }));
    };

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        toast({
            title: 'Copied',
            description: `${label} copied to clipboard`,
        });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="container mx-auto py-10 max-w-5xl space-y-8">
            <div className="flex items-center justify-between">
                <Link href="/developer" className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>
                <div className="flex items-center space-x-2">
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Integration
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete your integration
                                    and remove all associated data.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                    {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Delete
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-4">
                {/* Main Content */}
                <div className="md:col-span-3">
                    <Tabs defaultValue="general" className="w-full">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="general">General</TabsTrigger>
                            <TabsTrigger value="permissions">Permissions</TabsTrigger>
                            <TabsTrigger value="tools">Tools (Agent)</TabsTrigger>
                            <TabsTrigger value="advanced">OAuth & Webhooks</TabsTrigger>
                        </TabsList>

                        <TabsContent value="general" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>General Settings</CardTitle>
                                    <CardDescription>
                                        Configure how your integration appears in the marketplace.
                                    </CardDescription>
                                </CardHeader>
                                <form onSubmit={handleSave}>
                                    <CardContent className="space-y-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Name</Label>
                                            <Input
                                                id="name"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="description">Description</Label>
                                            <Textarea
                                                id="description"
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                required
                                                rows={4}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="website">Website</Label>
                                            <Input
                                                id="website"
                                                type="url"
                                                value={formData.website}
                                                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                            />
                                        </div>

                                        <div className="flex items-center justify-between rounded-lg border p-4">
                                            <div className="space-y-0.5">
                                                <Label className="text-base">Public Listing</Label>
                                                <p className="text-sm text-muted-foreground">
                                                    Make this integration visible in the public marketplace.
                                                </p>
                                            </div>
                                            <Switch
                                                checked={formData.isPublic}
                                                onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
                                            />
                                        </div>
                                    </CardContent>
                                    <CardFooter className="flex justify-end border-t pt-6">
                                        <Button type="submit" disabled={isSaving}>
                                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            <Save className="mr-2 h-4 w-4" />
                                            Save Changes
                                        </Button>
                                    </CardFooter>
                                </form>
                            </Card>
                        </TabsContent>

                        <TabsContent value="permissions" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Permissions</CardTitle>
                                    <CardDescription>
                                        Select the scopes your application needs to access.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {AVAILABLE_SCOPES.map((scope) => (
                                        <div key={scope.id} className="flex items-start space-x-3 space-y-0 rounded-md border p-4">
                                            <Checkbox
                                                id={scope.id}
                                                checked={formData.scopes.includes(scope.id)}
                                                onCheckedChange={(checked) => handleScopeChange(scope.id, checked as boolean)}
                                            />
                                            <div className="space-y-1 leading-none">
                                                <Label
                                                    htmlFor={scope.id}
                                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                                >
                                                    {scope.label}
                                                    <span className="ml-2 font-mono text-xs text-muted-foreground">({scope.id})</span>
                                                </Label>
                                                <p className="text-sm text-muted-foreground">
                                                    {scope.description}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                                <CardFooter className="flex justify-end border-t pt-6">
                                    <Button onClick={() => handleSave()} disabled={isSaving}>
                                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Permissions
                                    </Button>
                                </CardFooter>
                            </Card>
                        </TabsContent>

                        <TabsContent value="tools" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <CardTitle>Agent Tools</CardTitle>
                                            <CardDescription>
                                                Define tools that the AI can call on behalf of the user.
                                            </CardDescription>
                                        </div>
                                        <Dialog open={isToolDialogOpen} onOpenChange={setIsToolDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button size="sm">
                                                    <Plus className="mr-2 h-4 w-4" />
                                                    Add Tool
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-2xl">
                                                <DialogHeader>
                                                    <DialogTitle>Add New Tool</DialogTitle>
                                                    <DialogDescription>
                                                        Define the function signature using JSON Schema.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    <div className="space-y-2">
                                                        <Label>Function Name</Label>
                                                        <Input
                                                            placeholder="create_issue"
                                                            value={currentTool.name}
                                                            onChange={e => setCurrentTool({ ...currentTool, name: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Description</Label>
                                                        <Textarea
                                                            placeholder="Creates a new issue in the project tracker"
                                                            value={currentTool.description}
                                                            onChange={e => setCurrentTool({ ...currentTool, description: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Parameters (JSON Schema)</Label>
                                                        <Textarea
                                                            className="font-mono text-xs h-[200px]"
                                                            value={currentTool.parameters}
                                                            onChange={e => setCurrentTool({ ...currentTool, parameters: e.target.value })}
                                                        />
                                                        <p className="text-xs text-muted-foreground">
                                                            Must be a valid JSON Schema object defining the arguments.
                                                        </p>
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button onClick={handleAddTool}>Add Tool</Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="toolUrl">Tool Execution URL</Label>
                                        <Input
                                            id="toolUrl"
                                            type="url"
                                            placeholder="https://your-app.com/api/tools"
                                            value={formData.toolUrl}
                                            onChange={(e) => setFormData({ ...formData, toolUrl: e.target.value })}
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            We will POST tool execution requests to this endpoint.
                                        </p>
                                    </div>

                                    <div className="space-y-4">
                                        <Label>Defined Tools</Label>
                                        {formData.tools.length === 0 ? (
                                            <div className="text-center p-8 border rounded-lg border-dashed text-muted-foreground">
                                                No tools defined yet. Add one to let the AI use your app.
                                            </div>
                                        ) : (
                                            <div className="grid gap-4">
                                                {formData.tools.map((tool, index) => (
                                                    <div key={index} className="flex items-start justify-between p-4 border rounded-lg bg-muted/20">
                                                        <div>
                                                            <div className="font-medium font-mono text-sm">{tool.name}</div>
                                                            <div className="text-sm text-muted-foreground mt-1">{tool.description}</div>
                                                        </div>
                                                        <Button variant="ghost" size="sm" onClick={() => handleRemoveTool(index)}>
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-end border-t pt-6">
                                    <Button onClick={() => handleSave()} disabled={isSaving}>
                                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Tools
                                    </Button>
                                </CardFooter>
                            </Card>
                        </TabsContent>

                        <TabsContent value="advanced" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>OAuth & Webhooks</CardTitle>
                                    <CardDescription>
                                        Configure authentication redirects and event subscriptions.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="redirectUris">Redirect URIs</Label>
                                        <Textarea
                                            id="redirectUris"
                                            placeholder="https://your-app.com/callback"
                                            value={formData.redirectUris}
                                            onChange={(e) => setFormData({ ...formData, redirectUris: e.target.value })}
                                            className="font-mono text-sm"
                                            rows={3}
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            One URI per line. These are the allowed callback URLs for OAuth flows.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="webhookUrl">Webhook URL</Label>
                                        <div className="flex space-x-2">
                                            <Input
                                                id="webhookUrl"
                                                type="url"
                                                placeholder="https://your-app.com/webhooks"
                                                value={formData.webhookUrl}
                                                onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={handleTestWebhook}
                                                disabled={!formData.webhookUrl || isTestingWebhook}
                                                title="Send Test Event"
                                            >
                                                {isTestingWebhook ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            We'll send event notifications to this URL.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-xs font-medium text-muted-foreground uppercase">Webhook Secret</Label>
                                        <div className="flex space-x-2">
                                            <div className="flex-1 relative">
                                                <code className="block w-full rounded bg-muted px-2 py-1 font-mono text-sm border overflow-hidden text-ellipsis">
                                                    {showWebhookSecret ? (integration.webhookSecret || 'Not generated') : '••••••••••••••••••••••••••••••••'}
                                                </code>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                                            >
                                                {showWebhookSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={() => copyToClipboard(integration.webhookSecret || '', 'Webhook Secret')}
                                                disabled={!integration.webhookSecret}
                                            >
                                                <Copy className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8"
                                                onClick={handleRegenerateSecret}
                                                disabled={isRegenerating}
                                                title="Regenerate Secret"
                                            >
                                                {isRegenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            Use this secret to verify the `X-Signature` header in webhook requests.
                                        </p>
                                    </div>
                                </CardContent>
                                <CardFooter className="flex justify-end border-t pt-6">
                                    <Button onClick={() => handleSave()} disabled={isSaving}>
                                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        <Save className="mr-2 h-4 w-4" />
                                        <span className="ml-2">Save Configuration</span>
                                    </Button>
                                </CardFooter>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>

                {/* Sidebar - Credentials & Stats */}
                <div className="space-y-6">
                    <Card className="bg-muted/30">
                        <CardHeader>
                            <CardTitle>Credentials</CardTitle>
                            <CardDescription>
                                Use these keys to authenticate your application.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase">Client ID</Label>
                                <div className="flex space-x-2">
                                    <code className="flex-1 rounded bg-muted px-2 py-1 font-mono text-sm border">
                                        {integration.clientId}
                                    </code>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => copyToClipboard(integration.clientId, 'Client ID')}
                                    >
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-medium text-muted-foreground uppercase">Client Secret</Label>
                                <div className="flex space-x-2">
                                    <div className="flex-1 relative">
                                        <code className="block w-full rounded bg-muted px-2 py-1 font-mono text-sm border overflow-hidden text-ellipsis">
                                            {showSecret ? integration.clientSecret : '••••••••••••••••••••••••••••••••'}
                                        </code>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => setShowSecret(!showSecret)}
                                    >
                                        {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => copyToClipboard(integration.clientSecret, 'Client Secret')}
                                    >
                                        <Copy className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="rounded-md bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200 mt-2 flex items-start">
                                    <AlertTriangle className="h-4 w-4 mr-2 flex-shrink-0" />
                                    Keep this secret safe. Never expose it in client-side code.
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Stats</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{integration._count?.installs || 0}</div>
                            <p className="text-xs text-muted-foreground">Active Installations</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
