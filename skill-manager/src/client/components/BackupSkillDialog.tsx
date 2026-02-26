import { X, Folder, FolderOpen, AlertCircle } from 'lucide-react'

interface BackupSkillDialogProps {
  isOpen: boolean
  onClose: () => void
  onBackupToOfficial: () => void
  onBackupToCustom: () => void
  skillName: string
}

export default function BackupSkillDialog({
  isOpen,
  onClose,
  onBackupToOfficial,
  onBackupToCustom,
  skillName
}: BackupSkillDialogProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-background-card rounded-lg w-full max-w-md mx-4 shadow-xl border border-border">
        {/* 标题 */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="text-lg font-semibold text-white">备份 Skill</h3>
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
            将 <span className="text-white font-medium">{skillName}</span> 备份到本地库：
          </p>

          {/* 官方选项 */}
          <button
            onClick={onBackupToOfficial}
            className="w-full p-4 bg-background rounded-lg border border-border hover:border-primary-light transition-colors mb-3 text-left group"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary-light/10 rounded-lg text-primary-light group-hover:bg-primary-light group-hover:text-white transition-colors">
                <Folder size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-white">官方 Skills</h4>
                <p className="text-sm text-slate-400 mt-1">
                  目录: data/skills/official/
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  存储官方维护的 Skills
                </p>
              </div>
            </div>
          </button>

          {/* 自定义选项 */}
          <button
            onClick={onBackupToCustom}
            className="w-full p-4 bg-background rounded-lg border border-border hover:border-primary-light transition-colors text-left group"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary-light/10 rounded-lg text-primary-light group-hover:bg-primary-light group-hover:text-white transition-colors">
                <FolderOpen size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-white">自定义 Skills</h4>
                <p className="text-sm text-slate-400 mt-1">
                  目录: data/skills/custom/
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  存储用户自定义的 Skills
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
