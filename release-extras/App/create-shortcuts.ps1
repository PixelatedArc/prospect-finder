# Creates the ZFR Cold Reachout Agent desktop shortcut for whichever folder this app lives in.
$ErrorActionPreference = 'Stop'
$appDir = $PSScriptRoot
$exe = Join-Path $appDir 'ZFR Cold Reachout Agent.exe'
if (-not (Test-Path $exe)) { throw "ZFR Cold Reachout Agent.exe not found in $appDir" }

# Files copied from another PC or a downloaded zip can be flagged by Windows; clear that so the app opens normally.
Get-ChildItem -Path $appDir -Recurse -File | Unblock-File

$desktop = [Environment]::GetFolderPath('Desktop')
# The app used to be called Prospect Finder: remove that old shortcut so only the new one is left.
$old = Join-Path $desktop 'Prospect Finder.lnk'
if (Test-Path $old) { Remove-Item $old -Force }
$shell = New-Object -ComObject WScript.Shell
$main = $shell.CreateShortcut((Join-Path $desktop 'ZFR Cold Reachout Agent.lnk'))
$main.TargetPath = $exe
$main.WorkingDirectory = $appDir
$main.IconLocation = "$exe,0"
$main.Description = 'Open ZFR Cold Reachout Agent'
$main.Save()

Write-Host ''
Write-Host ' Done! A "ZFR Cold Reachout Agent" icon was added to your desktop.'
Write-Host ''



