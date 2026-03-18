const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

/**
 * MinerU PDF to Obsidian Automation
 * Version: 2.7.1 - 完整資料夾複製版
 * Backend: CPU Pipeline Mode
 */

const CONFIG = {
    mineruPath: 'C:\\Users\\IDEA3C\\.openclaw\\tools\\mineru',
    defaultVault: 'D:\\Obsidian',
    tempOutput: 'C:\\Users\\IDEA3C\\.openclaw\\tools\\mineru\\output'
};

class MinerUParser {
    constructor() {
        this.checkInstallation();
    }

    checkInstallation() {
        const venvPython = path.join(CONFIG.mineruPath, 'venv', 'Scripts', 'python.exe');
        if (!fs.existsSync(venvPython)) {
            throw new Error('MinerU not found! Please run: install-python-and-mineru.ps1');
        }
    }

    async parsePDF(pdfPath, options = {}) {
        const vaultPath = options.vaultPath || CONFIG.defaultVault;
        const outputDir = options.outputDir || CONFIG.tempOutput;

        console.log('========================================');
        console.log('MinerU PDF to Obsidian Converter v2.7.1');
        console.log('========================================');
        console.log('');
        console.log(`📄 PDF: ${pdfPath}`);
        console.log(`📁 Vault: ${vaultPath}`);
        console.log('');

        // Validate inputs
        if (!fs.existsSync(pdfPath)) {
            throw new Error(`PDF file not found: ${pdfPath}`);
        }

        if (!fs.existsSync(vaultPath)) {
            throw new Error(`Vault path not found: ${vaultPath}`);
        }

        // Create output directory
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const pdfName = path.basename(pdfPath, '.pdf');
        const safeName = pdfName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '_');
        const startTime = Date.now();

        console.log('🔧 Step 1: Parsing PDF with MinerU...');
        console.log('   ⚠️  First run will download models (~2GB)');
        console.log('   ⏳  Processing... (this may take several minutes)');
        console.log('');

        // Build command
        const activateCmd = `cd /d "${CONFIG.mineruPath}" && venv\\Scripts\\activate.bat`;
        const mineruCmd = `mineru -p "${pdfPath}" -o "${outputDir}" -b pipeline`;
        const fullCommand = `${activateCmd} && ${mineruCmd}`;

        try {
            const { stdout, stderr } = await execPromise(fullCommand, { 
                timeout: 600000,
                windowsHide: true
            });

            const duration = ((Date.now() - startTime) / 1000).toFixed(1);
            console.log(`   ✅ Parsing completed in ${duration}s`);
            console.log('');

            // Process output
            return await this.processOutput(pdfPath, pdfName, safeName, outputDir, vaultPath, duration);

        } catch (error) {
            console.error('❌ MinerU execution failed:', error.message);
            if (error.stderr) console.error('stderr:', error.stderr);
            throw error;
        }
    }

    async processOutput(pdfPath, pdfName, safeName, outputDir, vaultPath, duration) {
        console.log('🔧 Step 2: Processing output files...');

        // 尋找 MinerU 輸出目錄（可能是 auto 子目錄）
        let outputSubdir = path.join(outputDir, pdfName, 'auto');
        if (!fs.existsSync(outputSubdir)) {
            outputSubdir = path.join(outputDir, pdfName);
        }
        
        if (!fs.existsSync(outputSubdir)) {
            throw new Error(`Output directory not found: ${outputSubdir}`);
        }

        // 在 Obsidian 中創建專屬資料夾
        const vaultFolder = path.join(vaultPath, `${safeName}_mineru`);
        if (!fs.existsSync(vaultFolder)) {
            fs.mkdirSync(vaultFolder, { recursive: true });
        }

        console.log(`   📁 Created vault folder: ${safeName}_mineru/`);

        // 複製所有檔案到 Obsidian 資料夾
        const files = fs.readdirSync(outputSubdir);
        let copiedCount = 0;
        let imageCount = 0;

        for (const file of files) {
            const srcPath = path.join(outputSubdir, file);
            const destPath = path.join(vaultFolder, file);

            if (fs.statSync(srcPath).isDirectory()) {
                // 複製整個目錄（如 images）
                this.copyDirectory(srcPath, destPath);
                if (file === 'images') {
                    const images = fs.readdirSync(destPath);
                    imageCount = images.length;
                    console.log(`   ✅ Copied images folder: ${images.length} images`);
                }
            } else {
                // 複製檔案
                fs.copyFileSync(srcPath, destPath);
                copiedCount++;
            }
        }

        console.log(`   ✅ Copied ${copiedCount} files to vault folder`);

        // 處理 Markdown 檔案 - 更新圖片連結
        const mdFile = path.join(vaultFolder, `${pdfName}.md`);
        const vaultMdFile = path.join(vaultFolder, `${safeName}.md`);

        if (fs.existsSync(mdFile)) {
            let markdownContent = fs.readFileSync(mdFile, 'utf8');
            
            // 更新圖片連結路徑（確保使用相對路徑）
            markdownContent = this.fixImageLinks(markdownContent, pdfName);

            // 添加 Obsidian frontmatter
            const enhancedContent = `---
title: ${pdfName}
date: ${new Date().toISOString().split('T')[0]}
tags:
  - pdf-parsed
  - mineru
  - document
source: ${path.basename(pdfPath)}
parser: MinerU 2.7.1
---

# ${pdfName}

> [!info] 解析資訊
> - **來源 PDF**: ${path.basename(pdfPath)}
> - **解析工具**: MinerU 2.7.1 (CPU Pipeline)
> - **解析時間**: ${new Date().toLocaleString()}
> - **處理耗時**: ${duration} 秒
> - **檔案大小**: ${(fs.statSync(pdfPath).size / 1024 / 1024).toFixed(2)} MB

---

${markdownContent}

---

*本文件由 MinerU 2.7.1 自動解析生成*
`;

            // 寫入最終檔案（使用安全檔名）
            fs.writeFileSync(vaultMdFile, enhancedContent, 'utf8');
            
            // 刪除原始的未處理檔案（如果有不同的檔名）
            if (mdFile !== vaultMdFile && fs.existsSync(mdFile)) {
                fs.unlinkSync(mdFile);
            }

            console.log(`   ✅ Enhanced markdown saved: ${safeName}.md`);
        }

        console.log('');
        console.log('========================================');
        console.log('✅ Conversion Complete!');
        console.log('========================================');
        console.log('');
        console.log('📁 All files saved to:');
        console.log(`   ${vaultFolder}`);
        console.log('');
        console.log('Files:');
        console.log(`  📄 Markdown: ${safeName}.md`);
        console.log(`  🖼️  Images: ${imageCount} files in images/`);
        console.log(`  📊 Other: ${copiedCount - 1} support files`);
        console.log('');
        console.log('📝 Open Obsidian to view your parsed document!');
        console.log(`   Folder: ${safeName}_mineru/`);

        return {
            originalPDF: pdfPath,
            vaultFolder: vaultFolder,
            markdownFile: vaultMdFile,
            imageCount: imageCount,
            processingTime: duration
        };
    }

    copyDirectory(src, dest) {
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }

        const entries = fs.readdirSync(src, { withFileTypes: true });

        for (const entry of entries) {
            const srcPath = path.join(src, entry.name);
            const destPath = path.join(dest, entry.name);

            if (entry.isDirectory()) {
                this.copyDirectory(srcPath, destPath);
            } else {
                fs.copyFileSync(srcPath, destPath);
            }
        }
    }

    fixImageLinks(content, pdfName) {
        // MinerU 生成的圖片連結格式可能是: ![description](images/image_name.png)
        // 需要確保這個相對路徑在 Obsidian 中正確工作
        
        // 將絕對路徑轉為相對路徑（如果有的話）
        // 格式: ![desc](file:///C:/...) → ![desc](images/...)
        
        // 確保圖片連結使用相對路徑 ./images/ 或直接 images/
        content = content.replace(/!\[([^\]]*)\]\(file:\/\/\/[^)]+\)/g, (match, alt) => {
            // 如果是絕對路徑，嘗試提取檔名
            const match2 = match.match(/\/([^\/]+\.png|\.jpg|\.jpeg|\.gif)/i);
            if (match2) {
                return `![${alt}](images/${match2[1]})`;
            }
            return match;
        });

        // 確保圖片連結指向正確的相對路徑
        // 如果連結是 ./images/xxx，保持不變
        // 如果連結是 /images/xxx，改為 ./images/xxx
        content = content.replace(/!\[([^\]]*)\]\(\/images\//g, '![$1](images/');

        return content;
    }
}

// CLI interface
async function main() {
    const pdfPath = process.argv[2];
    const vaultPath = process.argv[3] || CONFIG.defaultVault;

    if (!pdfPath) {
        console.log('Usage: node mineru-to-obsidian.js "input.pdf" [vault_path]');
        console.log('');
        console.log('Examples:');
        console.log('  node mineru-to-obsidian.js "D:\\工程文件.pdf"');
        console.log('  node mineru-to-obsidian.js "D:\\工程文件.pdf" "D:\\Obsidian"');
        console.log('');
        console.log('Output:');
        console.log('  Creates a folder in Obsidian: {pdf_name}_mineru/');
        console.log('  Contains: markdown, images, and all supporting files');
        process.exit(1);
    }

    try {
        const parser = new MinerUParser();
        const result = await parser.parsePDF(pdfPath, { vaultPath });
        
        const summary = {
            status: 'success',
            pdf: path.basename(pdfPath),
            vaultFolder: path.basename(result.vaultFolder),
            markdown: path.basename(result.markdownFile),
            images: result.imageCount,
            time: result.processingTime + 's'
        };
        
        console.log('');
        console.log('Summary:', JSON.stringify(summary, null, 2));
        
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = { MinerUParser, CONFIG };
