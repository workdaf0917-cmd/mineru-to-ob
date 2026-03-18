# GitHub 推送指令

## 方法 1：使用 GitHub Token（推薦）

1. 創建 GitHub Personal Access Token：
   - 訪問 https://github.com/settings/tokens
   - 點擊 "Generate new token (classic)"
   - 選擇 "repo" 權限
   - 生成並複製 token

2. 執行以下指令（將 YOUR_TOKEN 替換為你的 token）：

```bash
cd C:\Users\IDEA3C\.openclaw\workspace\mineru-to-obsidian

# 使用 token 推送
git remote set-url origin https://YOUR_TOKEN@github.com/workdaf0917-cmd/mineru-to-ob.git
git push -u origin main
```

## 方法 2：使用 GitHub CLI

```bash
# 安裝 GitHub CLI
winget install GitHub.cli

# 登入
git auth login

# 推送
git push -u origin main
```

## 方法 3：手動上傳

1. 在瀏覽器打開 https://github.com/workdaf0917-cmd/mineru-to-ob
2. 點擊 "Upload files"
3. 拖曳以下檔案上傳：
   - README.md
   - package.json
   - SKILL.md
   - install-mineru.ps1
   - scripts/parse-pdf.js

## 當前狀態

本地倉庫已準備就緒，檔案：
- ✅ README.md
- ✅ package.json
- ✅ SKILL.md
- ✅ install-mineru.ps1
- ✅ scripts/parse-pdf.js

提交訊息：Initial commit: MinerU to Obsidian Skill v1.0.0

只需完成推送即可！
