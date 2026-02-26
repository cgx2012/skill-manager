import { X, Globe, FolderOpen, AlertCircle } from 'lucide-react'

interface AddSkillDialogProps {
  isOpen: boolean
  onClose: () => void
  onAddToGlobal: () => void
  onAddToProject: () => void
  hasProjectPath: boolean
  projectPath?: string
  agentType: string
  skillCount: number
}

export default function AddSkillDialog({
  isOpen,
  onClose,
  onAddToGlobal,
  onAddToProject,
  hasProjectPath,
  projectPath,
  agentType,
  skillCount
}: AddSkillDialogProps) {
  if (!isOpen) return null

  const agentNames: Record<string, string> = {
    'claude-code': 'Claude Code',
    'codex': 'Codex',
    'opencode': 'OpenCode'
  }

  const globalPaths: Record<string, string> = {
    'claude-code': '~/.claude/skills',
    'codex': '~/.codex/skills',
    'opencode': '~/.config/opencode/skills'
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background-card rounded-lg w-full max-w-md mx-4 shadow-xl border border-border">
        {/* 标题 */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-lg font-semibold text-white">添加 Skills</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 内容 */}
        <div className="p-4">
          <p className="text-slate-400 mb-4">
            已选择 {skillCount} 个 Skill(s)，请选择添加目标：
          </p>

          {/* 全局选项 */}
          <button
            onClick={onAddToGlobal}
            className="w-full p-4 bg-background rounded-lg border border-border hover:border-primary-light transition-colors mb-3 text-left group"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary-light/10 rounded-lg text-primary-light group-hover:bg-primary-light group-hover:text-white transition-colors">
                <Globe size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-white">添加到全局</h4>
                <p className="text-sm text-slate-400 mt-1">
                  全局目录: {globalPaths[agentType] || '未知'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  对所有 {agentNames[agentType] || agentType} 项目生效
                </p>
              </div>
            </div>
          </button>

          {/* 项目选项 */}
          <button
            onClick={onAddToProject}
            className={`w-full p-4 rounded-lg border transition-colors text-left ${
              hasProjectPath
                ? 'bg-background border-border hover:border-primary-light group'
                : 'bg-background/50 border-border opacity-60'
            }`}
            disabled={!hasProjectPath}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg transition-colors ${
                hasProjectPath
                  ? 'bg-primary-light/10 text-primary-light group-hover:bg-primary-light group-hover:text-white'
                  : 'bg-slate-700 text-slate-500'
              }`}>
                <FolderOpen size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-white">添加到项目</h4>
                {hasProjectPath && projectPath ? (
                  <>
                    <p className="text-sm text-slate-400 mt-1 truncate">
                      项目目录: {projectPath}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      仅对当前项目生效
                    </p>
                  </>
                ) : (
                  <div className="flex items-center gap-2 mt-1 text-amber-400">
                    <AlertCircle size={14} />
                    <p className="text-sm">未配置项目地址，请先在项目页面配置</p>
                  </div>
                )}
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
