import { useState } from 'react';

interface Props {
  id: string;
}

export default function CopyCommandButton({ id }: Props) {
  const command = `npx harness-100 add ${id}`;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Clipboard write failed', err);
    }
  };

  return (
    <div className="flex items-stretch border border-border rounded overflow-hidden font-mono text-sm">
      <code className="bg-bg-elevated px-3 py-2 text-accent-green flex-1">$ {command}</code>
      <button
        type="button"
        onClick={handleCopy}
        className="px-3 py-2 border-l border-border bg-bg-elevated text-text hover:bg-accent/10 transition-colors"
        title="Copy to clipboard"
      >
        {copied ? '✓ Copied' : '📋 Copy'}
      </button>
    </div>
  );
}
