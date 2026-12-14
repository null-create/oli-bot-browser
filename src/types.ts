export type PermissionDecision = "once" | "session" | "deny";

export type OliEvent =
  | { type: "connected"; data: Record<string, never> }
  | {
      type: "text_chunk";
      data: { text: string; task_id?: string; agent_name?: string };
    }
  | {
      type: "thinking";
      data: { text: string; task_id?: string; agent_name?: string };
    }
  | {
      type: "tool_call_executing";
      data: {
        name: string;
        parameters: Record<string, unknown>;
        task_id?: string;
        agent_name?: string;
      };
    }
  | {
      type: "tool_call_result";
      data: {
        name: string;
        result: string;
        task_id?: string;
        agent_name?: string;
      };
    }
  | {
      type: "assistant_response";
      data: { content: string; task_id?: string; agent_name?: string };
    }
  | {
      type: "usage";
      data: {
        prompt_tokens: number;
        completion_tokens: number;
        estimated: boolean;
      };
    }
  | {
      type: "token_count";
      data: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
        estimated: boolean;
        phase: string;
      };
    }
  | { type: "error"; data: { message: string } }
  | {
      type: "done";
      data: { full_text: string; activity?: ServerActivity; interrupted?: boolean };
    }
  | { type: "interrupted"; data: { full_text?: string } }
  | { type: "cleared"; data: Record<string, never> }
  | { type: "session_created"; data: { session: SessionMeta } }
  | {
      type: "permission_request";
      data: {
        id: string;
        description: string;
        options: PermissionDecision[];
        default: PermissionDecision;
        timeout: number;
      };
    }
  | { type: "permission_timeout"; data: { id: string } }
  | {
      type: "sub_agent_started";
      data: {
        task_id: string;
        agent_name: string;
        pool_name: string;
        task: string;
        data_sensitivity?: string;
        egress?: string;
      };
    }
  | {
      type: "sub_agent_progress";
      data: {
        task_id: string;
        agent_name: string;
        activity: string;
        status: "running" | "done" | "error";
      };
    }
  | {
      type: "sub_agent_completed";
      data: {
        task_id: string;
        agent_name: string;
        status: "done" | "error";
        full_text: string;
        todos?: TodoItem[];
        data_sensitivity?: string;
        egress?: string;
        egress_withheld?: boolean;
        redactions?: Record<string, number>;
      };
    }
  | {
      type: "todo";
      data: {
        todos: TodoItem[];
        task_id?: string;
        agent_name?: string;
        data_sensitivity?: string;
        egress?: string;
      };
    };

export type OliView =
  | "chat"
  | "config"
  | "sessions"
  | "subagents"
  | "todos"
  | "mcp"
  | "workspace";

export type ProfileInfo = {
  name: string;
  active: boolean;
  description: string;
  version: string;
  default_model_tier: string;
  allow_tools: string[];
  deny_tools: string[];
};

export type AgentBackendInfo = {
  type: "openai" | "ollama" | "huggingface" | "transformers" | string;
  model: string | null;
  base_url: string | null;
  api_key: "set" | "unset";
};

export type AgentInfo = {
  name: string;
  profile: string;
  backend: AgentBackendInfo;
};

export type AgentPoolInfo = {
  name: string;
  agents: AgentInfo[];
};

export type AgentPoolConfig = {
  enabled: boolean;
  source: string | null;
  pools: AgentPoolInfo[];
};

export type MCPServerConfig = {
  name: string;
  transport: "stdio" | "http";
  command: string;
  args: string[];
  env: Record<string, string> | null;
  url: string;
  api_token?: string | null;
};

export type PendingAttachment = {
  id: string;
  kind: "image" | "file";
  name: string;
  mediaType: string;
  dataUrl: string;
  size: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  timestamp: number;
  subAgentId?: string;
  agentName?: string;
  attachments?: PendingAttachment[];
  activity?: TurnActivity;
  /** Tool calls requested by an assistant message (persisted transcripts). */
  toolCalls?: ToolCallRequest[];
  /** Id of the tool call a persisted tool message answers. */
  toolCallId?: string;
  /** Raw turn activity attached by the server to the message closing a turn. */
  serverActivity?: ServerActivity;
  interrupted?: boolean;
};

export type ChatLine = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  attachments?: PendingAttachment[];
  activity?: TurnActivity;
  interrupted?: boolean;
};

export type ToolCall = {
  id: string;
  name: string;
  parameters: Record<string, unknown>;
  startTime: number;
  result?: string;
  elapsed?: number;
};

/** A tool call as requested by the model, before it ran. */
export type ToolCallRequest = {
  id: string;
  name: string;
  parameters: Record<string, unknown>;
};

export type TurnActivity = {
  toolCalls: ToolCall[];
  thinking: string;
  elapsed?: number;
};

/** A tool call as recorded by the server for a finished turn. */
export type ServerToolCall = {
  id: string;
  name: string;
  parameters: Record<string, unknown>;
  result?: string;
  elapsed?: number;
};

/** A dispatched sub-agent run as recorded by the server for a finished turn. */
export type ServerSubAgent = {
  task_id: string;
  agent_name: string;
  pool_name: string;
  task: string;
  status: "running" | "done" | "error";
  activity: string;
  full_text: string;
  text: string;
  tool_calls: ServerToolCall[];
  todos: TodoItem[];
  data_sensitivity?: string;
  egress?: string;
  egress_withheld?: boolean;
  redactions?: Record<string, number>;
};

/** Everything that happened during a turn, as recorded by the server. */
export type ServerActivity = {
  thinking: string;
  elapsed?: number;
  tool_calls: ServerToolCall[];
  sub_agents: ServerSubAgent[];
};

export type LiveSegment =
  | { kind: "thinking"; id: string; text: string }
  | {
      kind: "text";
      id: string;
      text: string;
      timestamp: number;
      sealed?: boolean;
    }
  | { kind: "tool"; id: string; call: ToolCall };

export type SubAgentRun = {
  task_id: string;
  agent_name: string;
  pool_name: string;
  task: string;
  status: "running" | "done" | "error";
  activity: string;
  messages: ChatMessage[];
  toolCalls: ToolCall[];
  todos?: TodoItem[];
  dataSensitivity?: string;
  egress?: string;
  egressWithheld?: boolean;
  redactions?: Record<string, number>;
};

export type TodoItem = {
  content: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  priority: "high" | "medium" | "low";
};

export type SessionMeta = {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  server: string;
  model: string;
  profile: string;
  total_tokens: number;
  total_tokens_estimated: boolean;
};

export type Session = {
  id: string;
  name: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt?: string;
  server?: string;
  model?: string;
  profile?: string;
  totalTokens?: number;
  totalTokensEstimated?: boolean;
  msgCount?: number;
  todos?: TodoItem[];
};

export type FsEntry = {
  name: string;
  path: string;
  type: "dir" | "file";
  sensitive: boolean;
};

export type DirectoryListing = {
  path: string;
  sensitive: boolean;
  entries: FsEntry[];
};

export type WorkspaceState = {
  current: string | null;
  sensitive: boolean;
  workspaces: string[];
};

export type OliConfig = {
  backend: string;
  openai_api_key: string;
  openai_base_url: string;
  openai_model: string;
  openai_small_model: string;
  openai_vision_style: string;
  openai_optional_headers: Record<string, unknown>;
  openai_responses_enabled: boolean;
  ollama_base_url: string;
  ollama_model: string;
  ollama_small_model: string;
  ollama_context_window: number;
  huggingface_base_url: string;
  huggingface_api_key: string;
  huggingface_model: string;
  huggingface_small_model: string;
  huggingface_remote: boolean;
  transformers_model: string;
  transformers_small_model: string;
  transformers_device: string;
  transformers_dtype: string;
  transformers_is_multi_model: boolean;
  voice_whisper_model: string;
  voice_piper_model: string;
  voice_sample_rate: number;
  voice_frame_duration_ms: number;
  voice_vad_aggressiveness: number;
  voice_silence_timeout_ms: number;
  voice_max_record_seconds: number;
  max_tokens: number;
  temperature: number;
  max_retries: number;
  retry_delay: number;
  request_timeout: number;
  max_messages: number;
  max_tool_iterations: number;
  stream_timeout: number;
  first_chunk_timeout: number;
  model_filters: string;
  truncation_max_chars_small: number;
  truncation_max_chars_large: number;
  max_write_chars: number;
  dry_run: boolean;
  offline_mode: boolean;
  egress_trusted_hosts: string;
  egress_redactors: string;
  egress_max_chars: number;
  egress_scan_max_chars: number;
  egress_audit_enabled: boolean;
  use_oauth: boolean;
  use_agent_pool: boolean;
  agent_pool_size: number;
  agents_yaml: string;
  log_level: string;
  log_file: string;
  profiles_dir: string;
  logs_dir: string;
  api_host: string;
  api_port: number;
  api_profile: string;
  api_mode: string;
  api_permission_mode: "prompt" | "auto";
  api_permission_timeout: number;
  default_profile: string;
  session_auto_save: boolean;
  session_resume_prompt: boolean;
  workspace_max_workspaces: number;
};



export const INITIAL_CONFIG: OliConfig = {
  backend: "ollama",
  openai_api_key: "",
  openai_base_url: "https://api.openai.com/v1",
  openai_model: "",
  openai_small_model: "",
  openai_vision_style: "openai",
  openai_optional_headers: {},
  openai_responses_enabled: false,
  ollama_base_url: "http://localhost:11434",
  ollama_model: "",
  ollama_small_model: "",
  ollama_context_window: 8192,
  huggingface_base_url: "https://api-inference.huggingface.co",
  huggingface_api_key: "",
  huggingface_model: "",
  huggingface_small_model: "",
  huggingface_remote: false,
  transformers_model: "",
  transformers_small_model: "",
  transformers_device: "auto",
  transformers_dtype: "auto",
  transformers_is_multi_model: false,
  voice_whisper_model: "base",
  voice_piper_model: "en_US-lessac-medium.onnx",
  voice_sample_rate: 16000,
  voice_frame_duration_ms: 30,
  voice_vad_aggressiveness: 2,
  voice_silence_timeout_ms: 800,
  voice_max_record_seconds: 15,
  max_tokens: 2048,
  temperature: 0.7,
  max_retries: 3,
  retry_delay: 1.0,
  request_timeout: 30.0,
  max_messages: 100,
  max_tool_iterations: 25,
  stream_timeout: 240.0,
  first_chunk_timeout: 600.0,
  model_filters: "",
  truncation_max_chars_small: 4000,
  truncation_max_chars_large: 100000,
  max_write_chars: 100000,
  dry_run: false,
  offline_mode: true,
  egress_trusted_hosts: "",
  egress_redactors: "secrets,pii,paths",
  egress_max_chars: 4000,
  egress_scan_max_chars: 2000000,
  egress_audit_enabled: true,
  use_oauth: false,
  use_agent_pool: false,
  agent_pool_size: 5,
  agents_yaml: "",
  log_level: "INFO",
  log_file: "logs/backend.ndjson",
  profiles_dir: "profiles",
  logs_dir: "logs",
  api_host: "0.0.0.0",
  api_port: 9734,
  api_profile: "default",
  api_mode: "agent",
  api_permission_mode: "prompt",
  api_permission_timeout: 120.0,
  default_profile: "default",
  session_auto_save: true,
  session_resume_prompt: true,
  workspace_max_workspaces: 20,
};
