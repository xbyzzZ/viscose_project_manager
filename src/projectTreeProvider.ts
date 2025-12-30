import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export interface ProjectItem {
    path: string;
    name: string;
    lastOpened: number;
}

export class ProjectTreeItem extends vscode.TreeItem {
    constructor(
        public readonly project: ProjectItem,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState
    ) {
        super(project.name, collapsibleState);
        
        this.tooltip = project.path;
        this.description = this.formatTimeAgo(new Date(project.lastOpened));
        this.iconPath = vscode.ThemeIcon.Folder;
        this.contextValue = 'projectItem';
        
        // 如果是当前打开的项目，添加标记
        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (workspaceFolders && workspaceFolders.length > 0) {
            const currentPath = workspaceFolders[0].uri.fsPath;
            if (currentPath === project.path) {
                this.description = `当前项目 • ${this.description}`;
                this.iconPath = new vscode.ThemeIcon('folder-opened');
            }
        }
    }

    private formatTimeAgo(date: Date): string {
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
}

export class ProjectTreeDataProvider implements vscode.TreeDataProvider<ProjectTreeItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<ProjectTreeItem | undefined | null | void> = new vscode.EventEmitter<ProjectTreeItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<ProjectTreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

    private historyFile: string;
    private outputChannel: vscode.OutputChannel;

    constructor(historyFile: string, outputChannel: vscode.OutputChannel) {
        this.historyFile = historyFile;
        this.outputChannel = outputChannel;
    }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: ProjectTreeItem): vscode.TreeItem {
        return element;
    }

    getChildren(element?: ProjectTreeItem): Thenable<ProjectTreeItem[]> {
        if (element) {
            return Promise.resolve([]);
        }

        const history = this.loadProjectHistory();
        const items = history.projects.map(project => 
            new ProjectTreeItem(project, vscode.TreeItemCollapsibleState.None)
        );

        return Promise.resolve(items);
    }

    private loadProjectHistory(): { projects: ProjectItem[] } {
        try {
            if (fs.existsSync(this.historyFile)) {
                const content = fs.readFileSync(this.historyFile, 'utf-8');
                return JSON.parse(content);
            }
        } catch (error) {
            this.outputChannel.appendLine(`加载项目历史失败: ${error}`);
        }
        return { projects: [] };
    }

    getProjectHistory(): ProjectItem[] {
        const history = this.loadProjectHistory();
        return history.projects;
    }

    async removeProject(projectPath: string): Promise<void> {
        const history = this.loadProjectHistory();
        history.projects = history.projects.filter(p => p.path !== projectPath);
        this.saveProjectHistory(history);
        this.refresh();
    }

    private saveProjectHistory(history: { projects: ProjectItem[] }): void {
        try {
            fs.writeFileSync(this.historyFile, JSON.stringify(history, null, 2), 'utf-8');
        } catch (error) {
            this.outputChannel.appendLine(`保存项目历史失败: ${error}`);
        }
    }
}

