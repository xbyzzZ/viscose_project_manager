# 项目切换器 (Project Switcher)

一个 VS Code 插件，提供类似 PyCharm 的项目快速切换功能。

## 功能特性

- 📁 **项目历史记录**: 自动记录最近打开的 20 个项目
- 🎯 **侧边栏视图**: 在资源管理器中显示"最近项目"列表，点击即可切换
- ⚡ **快速切换**: 使用快捷键快速打开项目切换界面
- 🔍 **智能搜索**: 支持按项目名称和路径搜索
- 📅 **时间显示**: 显示每个项目的最后打开时间
- 🗂️ **路径提示**: 显示完整的项目路径信息
- ✨ **当前项目标记**: 自动标记当前打开的项目
- 🗑️ **项目管理**: 支持从列表中移除项目

## 使用方法

### 侧边栏视图（推荐）

1. 在 VS Code 左侧资源管理器面板中，找到 **"最近项目"** 视图
2. 点击任意项目即可切换到该项目
3. 右键点击项目可以：
   - **打开项目**: 切换到该项目
   - **从列表中移除**: 从历史记录中删除该项目
4. 点击视图标题栏的按钮可以：
   - **刷新**: 刷新项目列表
   - **打开其他文件夹**: 浏览并打开新项目

### 快捷键

- **Windows/Linux**: `Ctrl+Alt+P`
- **macOS**: `Cmd+Alt+P`

### 命令面板

1. 按 `F1` 或 `Cmd+Shift+P` (macOS) / `Ctrl+Shift+P` (Windows/Linux) 打开命令面板
2. 输入 "切换项目" 或 "Switch Project"
3. 选择要切换的项目

## 功能说明

- 插件会自动记录你打开的项目
- 最多保存 20 个最近打开的项目
- 如果项目路径已不存在，会自动从历史记录中移除
- 支持通过文件夹选择对话框打开新项目

## 开发

```bash
# 安装依赖
npm install

# 编译
npm run compile

# 监听模式编译
npm run watch
```

## 打包插件

```bash
# 安装 vsce
npm install -g @vscode/vsce

# 打包
vsce package
```

## 发布到市场

详细的发布步骤请参考 [PUBLISH.md](./PUBLISH.md)

快速发布步骤：

1. **创建发布者账号**
   - 访问 https://marketplace.visualstudio.com/manage
   - 使用 Microsoft 账号登录并创建发布者

2. **更新 package.json**
   - 修改 `publisher` 字段为你的发布者 ID
   - 更新 `repository`、`bugs`、`homepage` 字段（如果有 GitHub 仓库）

3. **登录并发布**
   ```bash
   # 安装 vsce
   npm install -g @vscode/vsce
   
   # 登录
   vsce login your-publisher-name
   
   # 发布
   vsce publish
   ```

## 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件

