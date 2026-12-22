"use client";

import { Check, Copy, Terminal } from "lucide-react";
import { landingMessages as messages } from "../../messages";
import { useClipboard } from "../../hooks/use-clipboard";

export function InstallCommand() {
  const { handleCopy, isCopied, feedback } = useClipboard(
    messages.install.command,
  );
  return (
    <div className="install-command">
      <div className="install-command__bar">
        <span>
          <Terminal size={15} aria-hidden="true" />
          {messages.install.terminal}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={messages.install.copy}
        >
          {isCopied ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Copy size={16} aria-hidden="true" />
          )}
          {isCopied ? messages.install.copied : messages.install.copy}
        </button>
      </div>
      <pre>
        <code>{messages.install.command}</code>
      </pre>
      <p className="install-command__feedback" role="status">
        {feedback}
      </p>
    </div>
  );
}
