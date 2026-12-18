import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useBlockchainSubmit } from '@/hooks/useBlockchainSubmit';
import { Loader2, AlertTriangle, Copy } from 'lucide-react';
import type { ProductEvent } from '@/types';
import { useState } from 'react';
import { generateEventHash } from '@/lib/ethers';

interface BlockchainSubmitButtonProps {
    event: ProductEvent;
    productLotId: string;
    onSuccess?: () => void;
    className?: string;
    disabled?: boolean;
}

const statusLabel: Record<string, string> = {
    idle: 'Preview',
    'fetching-hash': 'Fetching hash…',
    submitting: 'Submitting transaction…',
    'waiting-confirmation': 'Waiting for confirmation…',
    'saving-tx': 'Saving record…',
    success: 'Submitted',
    error: 'Retry Submission',
};

export function BlockchainSubmitButton({
    event,
    productLotId,
    onSuccess,
    className,
    disabled,
}: BlockchainSubmitButtonProps) {
    const { submit, reset, status, error, isPending } = useBlockchainSubmit();

    const [preview, setPreview] = useState<{
        payload: object;
        stringPayload: string;
        dataHash: string;
    } | null>(null);

    const handleClick = () => {
        const result = generateEventHash(event);
        setPreview(result);
    };

    const handleConfirm = async () => {
        if (!preview) return;

        const ok = await submit(
            event,
            productLotId,
            preview.dataHash
        );

        if (ok) {
            setPreview(null);
            onSuccess?.();
            reset();
        }
    };

    return (
        <div className={cn('flex flex-col gap-1', className)}>
            <Button
                id={`blockchain-preview-${event.id}`}
                onClick={() => void handleClick()}
                disabled={disabled || isPending}
                className="gap-2 transition-all"
            >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {status === 'error' && <AlertTriangle className="h-4 w-4" />}
                {statusLabel[status] ?? 'Preview'}
            </Button>

            {preview && (
                <div className="mt-4 space-y-4 rounded-lg border p-4">
                    <h3 className="font-semibold">
                        Blockchain Transaction Preview
                    </h3>
            
                    <div className="space-y-2">
                        <p className="text-sm font-medium">
                            Hash Payload
                        </p>

                        <div className="relative">
                            <pre className="overflow-x-auto rounded-md bg-muted p-3 pr-12 text-xs">
                                {JSON.stringify(preview.payload, null, 2)}
                            </pre>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-2 top-2 h-7 w-7"
                                title="Copy hash payload"
                                onClick={() =>
                                    void navigator.clipboard.writeText(
                                        preview.stringPayload
                                    )
                                }
                            >
                                <Copy className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
            
                    <div className="space-y-2">
                        <p className="text-sm font-medium">
                            Hash Result
                        </p>
                        <code className="block break-all rounded-md bg-muted p-3 text-xs">
                            {preview.dataHash}
                        </code>
                    </div>
            
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setPreview(null)}
                        >
                            Cancel
                        </Button>
            
                        <Button onClick={handleConfirm}>
                            Submit
                        </Button>
                    </div>
                </div>
            )}

            {error && (
                <p className="text-xs text-destructive">{error}</p>
            )}

            {status === 'waiting-confirmation' && (
                <p className="text-xs text-muted-foreground">
                    Transaction submitted. Waiting for blockchain confirmation...
                </p>
            )}
        </div>
    );
}
