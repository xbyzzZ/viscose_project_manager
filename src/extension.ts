import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { ProjectTreeDataProvider, ProjectTreeItem } from './projectTreeProvider';

interface ProjectHistory {
    projects: Array<{
        path: string;
        name: string;
        lastOpened: number;
    }>;
}

export function activate(context: vscode.ExtensionContext) {
    // 创建输出通道用于调试
    const outputChannel = vscode.window.createOutputChannel('项目切换器');
    outputChannel.appendLine('项目切换器插件已激活！');
    
    const storagePath = context.globalStoragePath;
    const historyFile = path.join(storagePath, 'project-history.json');
    outputChannel.appendLine(`项目历史文件路径: ${historyFile}`);

    // 确保存储目录存在
    if (!fs.existsSync(storagePath)) {
        fs.mkdirSync(storagePath, { recursive: true });
        outputChannel.appendLine(`创建存储目录: ${storagePath}`);
    }

    // 加载项目历史
    function loadProjectHistory(): ProjectHistory {
        try {
            if (fs.existsSync(historyFile)) {
                const content = fs.readFileSync(historyFile, 'utf-8');
                return JSON.parse(content);
            }
        } catch (error) {
            console.error('加载项目历史失败:', error);
        }
        return { projects: [] };
    }

    // 保存项目历史
    function saveProjectHistory(history: ProjectHistory) {
        try {
            fs.writeFileSync(historyFile, JSON.stringify(history, null, 2), 'utf-8');
        } catch (error) {
            console.error('保存项目历史失败:', error);
        }
    }

    // 记录当前项目
    function recordCurrentProject() {
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders && workspaceFolders.length > 0) {
            const currentPath = workspaceFolders[0].uri.fsPath;
            outputChannel.appendLine(`记录当前项目: ${currentPath}`);
            const history = loadProjectHistory();
            
            // 移除已存在的相同路径项目
            history.projects = history.projects.filter(p => p.path !== currentPath);
            
            // 添加到列表开头
            history.projects.unshift({
                path: currentPath,
                name: path.basename(currentPath),
                lastOpened: Date.now()
            });

            // 限制历史记录数量（最多保留20个）
            history.projects = history.projects.slice(0, 20);

            saveProjectHistory(history);
            outputChannel.appendLine(`已保存项目历史，共 ${history.projects.length} 个项目`);
        }
    }

    // 创建项目树视图（提前创建，以便在命令中使用）
    const projectTreeDataProvider = new ProjectTreeDataProvider(historyFile, outputChannel);
    const projectTreeView = vscode.window.createTreeView('projectSwitcher.projectList', {
        treeDataProvider: projectTreeDataProvider,
        showCollapseAll: false
    });

    // 获取项目显示名称
    function getProjectDisplayName(projectPath: string): string {
        const basename = path.basename(projectPath);
        // 如果路径太长，显示相对路径
        if (projectPath.length > 60) {
            const parts = projectPath.split(path.sep);
            if (parts.length > 3) {
                return `...${path.sep}${parts.slice(-3).join(path.sep)}`;
            }
        }
        return basename;
    }

    // 切换项目命令
    const switchProjectCommand = vscode.commands.registerCommand('projectSwitcher.switchProject', async () => {
        outputChannel.appendLine('触发项目切换命令');
        const history = loadProjectHistory();
        outputChannel.appendLine(`加载到 ${history.projects.length} 个项目历史`);
        
        if (history.projects.length === 0) {
            vscode.window.showInformationMessage('暂无项目历史记录');
            outputChannel.appendLine('项目历史为空');
            return;
        }

        // 创建快速选择列表
        interface QuickPickItemWithProject extends vscode.QuickPickItem {
            project: { path: string; name: string; lastOpened: number } | null;
        }

        const items: QuickPickItemWithProject[] = history.projects.map((project, index) => {
            const displayName = getProjectDisplayName(project.path);
            const lastOpened = new Date(project.lastOpened);
            const timeAgo = formatTimeAgo(lastOpened);
            
            return {
                label: `$(folder) ${displayName}`,
                description: project.path,
                detail: `最后打开: ${timeAgo}`,
                project: project
            };
        });

        // 添加"打开其他文件夹"选项
        items.push({
            label: '$(folder-opened) 打开其他文件夹...',
            description: '',
            detail: '浏览并打开新的项目文件夹',
            project: null
        });

        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: '选择要切换的项目',
            matchOnDescription: true,
            matchOnDetail: true
        });

        if (selected) {
            if (selected.project === null) {
                // 打开文件夹选择对话框
                const folderUri = await vscode.window.showOpenDialog({
                    canSelectFiles: false,
                    canSelectFolders: true,
                    canSelectMany: false,
                    openLabel: '打开项目'
                });

                if (folderUri && folderUri.length > 0) {
                    await vscode.commands.executeCommand('vscode.openFolder', folderUri[0], false);
                }
            } else {
                const projectPath = selected.project.path;
                
                // 检查项目路径是否存在
                if (!fs.existsSync(projectPath)) {
                    vscode.window.showWarningMessage(`项目路径不存在: ${projectPath}`);
                    // 从历史记录中移除
                    history.projects = history.projects.filter(p => p.path !== projectPath);
                    saveProjectHistory(history);
                    return;
                }

                // 更新最后打开时间
                const projectIndex = history.projects.findIndex(p => p.path === projectPath);
                if (projectIndex !== -1) {
                    history.projects[projectIndex].lastOpened = Date.now();
                    // 移到列表开头
                    const project = history.projects.splice(projectIndex, 1)[0];
                    history.projects.unshift(project);
                    saveProjectHistory(history);
                    // 刷新树视图
                    projectTreeDataProvider.refresh();
                }

                // 打开项目
                outputChannel.appendLine(`切换到项目: ${projectPath}`);
                const uri = vscode.Uri.file(projectPath);
                await vscode.commands.executeCommand('vscode.openFolder', uri, false);
            }
        }
    });

    // 格式化时间差
    function formatTimeAgo(date: Date): string {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
            return '刚刚';
        } else if (diffMins < 60) {
            return `${diffMins} 分钟前`;
        } else if (diffHours < 24) {
            return `${diffHours} 小时前`;
        } else if (diffDays < 7) {
            return `${diffDays} 天前`;
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }

    // 打开项目命令（从树视图）
    const openProjectCommand = vscode.commands.registerCommand('projectSwitcher.openProject', async (item: ProjectTreeItem) => {
        if (!item || !item.project) {
            return;
        }

        const projectPath = item.project.path;
        
        // 检查项目路径是否存在
        if (!fs.existsSync(projectPath)) {
            vscode.window.showWarningMessage(`项目路径不存在: ${projectPath}`);
            await projectTreeDataProvider.removeProject(projectPath);
            return;
        }

        // 更新最后打开时间并刷新
        const history = loadProjectHistory();
        const projectIndex = history.projects.findIndex(p => p.path === projectPath);
        if (projectIndex !== -1) {
            history.projects[projectIndex].lastOpened = Date.now();
            // 移到列表开头
            const project = history.projects.splice(projectIndex, 1)[0];
            history.projects.unshift(project);
            saveProjectHistory(history);
            projectTreeDataProvider.refresh();
        }

        // 打开项目
        outputChannel.appendLine(`切换到项目: ${projectPath}`);
        const uri = vscode.Uri.file(projectPath);
        await vscode.commands.executeCommand('vscode.openFolder', uri, false);
    });

    // 移除项目命令
    const removeProjectCommand = vscode.commands.registerCommand('projectSwitcher.removeProject', async (item: ProjectTreeItem) => {
        if (!item || !item.project) {
            return;
        }

        const projectPath = item.project.path;
        const result = await vscode.window.showWarningMessage(
            `确定要从列表中移除项目 "${item.project.name}" 吗？`,
            '确定',
            '取消'
        );

        if (result === '确定') {
            await projectTreeDataProvider.removeProject(projectPath);
            outputChannel.appendLine(`已移除项目: ${projectPath}`);
        }
    });

    // 刷新项目列表命令
    const refreshProjectsCommand = vscode.commands.registerCommand('projectSwitcher.refreshProjects', () => {
        projectTreeDataProvider.refresh();
        outputChannel.appendLine('刷新项目列表');
    });

    // 打开新文件夹命令
    const openNewFolderCommand = vscode.commands.registerCommand('projectSwitcher.openNewFolder', async () => {
        const folderUri = await vscode.window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: '打开项目'
        });

        if (folderUri && folderUri.length > 0) {
            await vscode.commands.executeCommand('vscode.openFolder', folderUri[0], false);
        }
    });

    // 监听工作区变化，记录项目并刷新树视图
    const onDidChangeWorkspaceFolders = vscode.workspace.onDidChangeWorkspaceFolders(() => {
        recordCurrentProject();
        // 延迟刷新，确保项目已保存
        setTimeout(() => {
            projectTreeDataProvider.refresh();
        }, 100);
    });

    // 初始化时记录当前项目
    recordCurrentProject();
    // 延迟刷新树视图
    setTimeout(() => {
        projectTreeDataProvider.refresh();
    }, 500);

    context.subscriptions.push(
        switchProjectCommand,
        openProjectCommand,
        removeProjectCommand,
        refreshProjectsCommand,
        openNewFolderCommand,
        onDidChangeWorkspaceFolders,
        projectTreeView
    );
}

export function deactivate() {}

