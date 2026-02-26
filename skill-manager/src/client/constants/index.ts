import type { AgentConfig } from '@/types'

// Agent 配置
export const AGENT_CONFIGS: AgentConfig[] = [
  {
    type: 'claude-code',
    name: 'Claude Code',
    icon: '🤖',
    globalPath: '~/.claude/skills',
    projectPath: '.claude/skills',
  },
  {
    type: 'codex',
    name: 'Codex',
    icon: '💻',
    globalPath: '~/.codex/skills',
    projectPath: '.codex/skills',
  },
  {
    type: 'opencode',
    name: 'OpenCode',
    icon: '⚡',
    globalPath: '~/.config/opencode/skill (~/.config/opencode/skills)',
    projectPath: '.opencode/skill (.opencode/skills)',
  },
]

// 获取 Agent 配置
export function getAgentConfig(type: string): AgentConfig | undefined {
  return AGENT_CONFIGS.find(config => config.type === type)
}

// 本地库路径
export const LOCAL_SKILL_PATH = '~/SkillManager'

// API 端点
export const API_ENDPOINTS = {
  skillhub: 'https://api.skillhub.club',
  playbooks: 'https://api.playbooks.com',
}
