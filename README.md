# MinerU to Obsidian Skill

Convert PDF files to Obsidian-ready Markdown using MinerU 2.7.1 with complete asset management.

## Features

- ✅ PDF parsing with MinerU 2.7.1 (CPU mode)
- ✅ Automatic folder creation in Obsidian vault
- ✅ Copies all assets (images, JSON files, PDF visualizations)
- ✅ Fixes image links for Obsidian compatibility
- ✅ Adds Obsidian frontmatter with metadata

## Installation

### Prerequisites

1. **Python 3.11** installed
2. **MinerU 2.7.1** installed at `C:\Users\{username}\.openclaw\tools\mineru`
3. **Node.js** for the automation script

### Install MinerU

```powershell
# Run the installation script
powershell -ExecutionPolicy Bypass -File install-mineru.ps1
```

### Install Skill

Copy this skill folder to your OpenClaw skills directory:
```
C:\Users\{username}\AppData\Roaming\npm\node_modules\openclaw\skills\mineru-to-obsidian\
```

## Usage

### Command Line

```bash
node scripts/parse-pdf.js "path/to/your.pdf" "path/to/obsidian/vault"
```

### Via OpenClaw

Say:
- "Parse this PDF file"
- "Convert PDF to Obsidian"
- "Use MinerU to process my document"

## Output Structure

```
ObsidianVault/
└── {filename}_mineru/
    ├── {filename}.md          # Main markdown file
    ├── images/                 # Extracted images
    │   ├── image1.jpg
    │   └── ...
    ├── {filename}_layout.pdf   # Layout visualization
    ├── {filename}_span.pdf     # Span visualization
    └── *.json                  # Structured data files
```

## Configuration

Edit `config.json` to customize:

```json
{
  "mineruPath": "C:\\Users\\USERNAME\\.openclaw\\tools\\mineru",
  "defaultVault": "D:\\Obsidian",
  "outputFormat": "markdown"
}
```

## Dependencies

- MinerU 2.7.1
- PyTorch 2.5.1 (CPU)
- transformers 4.49.0
- Node.js 18+

## License

MIT
