# MinerU Installation Script for Windows
# Run this script to install MinerU 2.7.1

$ErrorActionPreference = "Stop"

Write-Host "======================================"
Write-Host "MinerU 2.7.1 Installation Script"
Write-Host "======================================"
Write-Host ""

# Configuration
$InstallDir = "C:\Users\$env:USERNAME\.openclaw\tools\mineru"
$PythonVersion = "3.11.9"

# Step 1: Check Python
Write-Host "Step 1: Checking Python..."
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "❌ Python not found!"
    Write-Host "Please install Python $PythonVersion from https://www.python.org/downloads/"
    exit 1
}

$pythonVersion = python --version 2>&1
Write-Host "✅ Found: $pythonVersion"
Write-Host ""

# Step 2: Create directory
Write-Host "Step 2: Creating installation directory..."
if (-not (Test-Path $InstallDir)) {
    New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
}
Set-Location $InstallDir
Write-Host "✅ Directory: $InstallDir"
Write-Host ""

# Step 3: Create virtual environment
Write-Host "Step 3: Creating virtual environment..."
python -m venv venv
Write-Host "✅ Virtual environment created"
Write-Host ""

# Step 4: Install dependencies
Write-Host "Step 4: Installing dependencies..."
Write-Host "   This may take 15-30 minutes..."
Write-Host ""

.\venv\Scripts\activate

# Upgrade pip
python -m pip install --upgrade pip

# Install PyTorch (CPU version)
python -m pip install torch==2.5.1 torchvision==0.20.1 torchaudio==2.5.1 --index-url https://download.pytorch.org/whl/cpu

# Install MinerU
python -m pip install "mineru==2.7.1"

# Install additional dependencies
python -m pip install transformers==4.49.0
python -m pip install doclayout-yolo ultralytics pycocotools
python -m pip install dill shapely pyclipper omegaconf ftfy

Write-Host ""
Write-Host "✅ MinerU installed successfully!"
Write-Host ""

# Step 5: Create launcher
Write-Host "Step 5: Creating launcher scripts..."

$batchLauncher = @"
@echo off
REM MinerU 2.7.1 CPU Mode Launcher
cd /d "$InstallDir"
call venv\Scripts\activate.bat
mineru %* -b pipeline
"@

$batchLauncher | Out-File -FilePath "$InstallDir\mineru-launch.bat" -Encoding ASCII

Write-Host "✅ Installation complete!"
Write-Host ""
Write-Host "Usage:"
Write-Host "  $InstallDir\mineru-launch.bat -p `"input.pdf`" -o `"output`""
