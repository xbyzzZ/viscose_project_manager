# 发布到 VS Code 市场指南

## 准备工作

### 1. 创建 Azure DevOps 账号

VS Code 市场使用 Azure DevOps 来管理发布者账号。

1. 访问 https://marketplace.visualstudio.com/manage
2. 使用 Microsoft 账号登录
3. 创建发布者（Publisher）账号
   - 发布者 ID 必须是唯一的（例如：`your-publisher-name`）
   - 填写发布者信息

### 2. 更新 package.json

在发布前，需要更新 `package.json` 中的以下字段：

- `publisher`: 你的发布者 ID（必须与 Azure DevOps 中的一致）
- `repository`: 你的 GitHub 仓库地址（可选但推荐）
- `bugs`: 问题反馈地址
- `homepage`: 项目主页

### 3. 安装 vsce（VS Code Extension Manager）

```bash
npm install -g @vscode/vsce
```

## 发布步骤

### 步骤 1: 登录到发布者账号

```bash
vsce login your-publisher-name
```

这会打开浏览器让你登录 Microsoft 账号并授权。

### 步骤 2: 打包插件

```bash
vsce package
```

这会创建一个 `.vsix` 文件，这是插件的安装包。

### 步骤 3: 发布插件

#### 方法 1: 直接发布（推荐）

```bash
vsce publish
```

这会：
1. 自动打包插件
2. 验证 package.json
3. 上传到市场
4. 发布插件

#### 方法 2: 手动上传

如果直接发布失败，可以：

1. 先打包：
```bash
vsce package
```

2. 访问 https://marketplace.visualstudio.com/manage
3. 点击 "New extension"
4. 选择 "Visual Studio Code"
5. 上传生成的 `.vsix` 文件

### 步骤 4: 更新版本

每次更新插件时：

1. 更新 `package.json` 中的 `version`（例如：`0.0.1` -> `0.0.2`）
2. 运行 `vsce publish` 发布新版本

## 版本号规则

遵循语义化版本（Semantic Versioning）：
- `主版本号.次版本号.修订号`（例如：`1.0.0`）
- 主版本号：不兼容的 API 修改
- 次版本号：向下兼容的功能性新增
- 修订号：向下兼容的问题修正

## 发布检查清单

- [ ] 更新 `package.json` 中的版本号
- [ ] 更新 `README.md` 中的功能说明
- [ ] 确保所有代码已编译（`npm run compile`）
- [ ] 测试插件功能正常
- [ ] 检查 `.vscodeignore` 确保不包含不必要的文件
- [ ] 更新 `publisher` 字段
- [ ] 更新 `repository`、`bugs`、`homepage` 字段（如果有）

## 常见问题

### Q: 发布时提示 "Extension name not found"
A: 确保 `package.json` 中的 `publisher` 字段与登录的发布者 ID 一致。

### Q: 如何撤销发布？
A: 访问 https://marketplace.visualstudio.com/manage，找到你的扩展，点击 "Unpublish"。

### Q: 发布后多久可以在市场搜索到？
A: 通常几分钟内就可以搜索到，但可能需要等待索引更新。

### Q: 如何更新已发布的插件？
A: 更新版本号后运行 `vsce publish` 即可。

## 发布后的操作

1. 访问你的扩展页面，检查信息是否正确
2. 添加扩展的截图（可选，但推荐）
3. 添加扩展的徽章（可选）
4. 在 README 中添加市场链接

## 市场链接格式

发布后，你的扩展链接格式为：
```
https://marketplace.visualstudio.com/items?itemName=publisher-name.extension-name
```

安装命令：
```
ext install publisher-name.extension-name
```

