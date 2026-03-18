---
name: mineru-pdf-parser
description: Parse PDF files using MinerU 2.7.1 and convert to Obsidian-ready Markdown. Supports long documents, tables, formulas, OCR, and automatic integration with Obsidian vault. Use when the user wants to extract content from PDF files, convert engineering documents to Markdown, or process documents with complex layouts.
triggers:
  - "parse pdf"
  - "extract pdf"
  - "convert pdf to markdown"
  - "pdf to obsidian"
  - "mineru"
  - "處理 pdf"
  - "解析 pdf"
---

# MinerU PDF Parser Skill

Parse PDF files using MinerU 2.7.1 with professional document structure extraction.

## Prerequisites

MinerU 2.7.1 must be installed at:
```
C:\Users\IDEA3C\.openclaw\tools\mineru
```

Installation script: `install-python-and-mineru.ps1`

## Capabilities

- ✅ Long document support (100+ pages)
- ✅ Table extraction (converts to HTML/Markdown)
- ✅ Formula recognition (converts to LaTeX)
- ✅ OCR for scanned pages (109 languages)
- ✅ Image extraction with descriptions
- ✅ Multi-column layout support
- ✅ Direct integration with Obsidian vault

## Usage

### Command Line

```bash
# Parse PDF and save to default vault (D:\Obsidian)
node mineru-to-obsidian.js "D:\\工程文件.pdf"

# Parse to specific vault
node mineru-to-obsidian.js "D:\\工程文件.pdf" "D:\\MyVault"

# Using PowerShell
.\start-mineru.ps1 -PdfPath "D:\\工程文件.pdf"
```

### Natural Language

User can say:
- "幫我解析這個 PDF 文件"
- "把這個工程文件轉換成 Obsidian 筆記"
- "用 MinerU 處理 D:\\文件.pdf"
- "提取這個 PDF 的內容"

## Workflow

1. **Receive PDF path** from user
2. **Validate** file exists and is accessible
3. **Execute MinerU** with CPU pipeline backend
4. **Process output**: Extract markdown, images, tables
5. **Enhance content**: Add Obsidian frontmatter
6. **Save to vault**: Create `.md` file in Obsidian
7. **Return results**: File location and summary

## Output Format

Generated Markdown includes:
- YAML frontmatter with metadata
- Source PDF reference
- Processing information
- Parsed content with structure
- Links to extracted images

## Notes

- **First run**: Downloads models (~2GB), takes 10-20 minutes
- **Processing speed**: ~1-3 pages/minute (CPU mode)
- **Memory usage**: Requires 8GB+ RAM
- **Supported formats**: PDF with text, scanned PDFs (OCR), engineering documents

## Error Handling

Common issues:
- "MinerU not found" → Run installation script first
- "Out of memory" → Close other applications
- "Model download failed" → Check internet connection
- "Permission denied" → Ensure write access to vault

## Example

Input: Engineering specification PDF (50 pages, Chinese)

Output:
- `工程文件_parsed.md` (Obsidian-ready)
- `attachments/工程文件_images/` (extracted figures)
- Frontmatter with parsing metadata

---
*Skill for OpenClaw - MinerU 2.7.1 Integration*
