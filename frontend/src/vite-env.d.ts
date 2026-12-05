/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_AI_API_URL?: string;
  /** 'true' skips login and lands on the demo lot. */
  readonly VITE_DEMO_MODE?: string;
  /** Overrides the Claude model id used by src/services/claude.ts. */
  readonly VITE_CLAUDE_MODEL?: string;
  /** Overrides the model id used by the chat agent (CLAUDE_CHAT_MODEL). */
  readonly VITE_CLAUDE_CHAT_MODEL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
