<#
.SYNOPSIS
  Install NICHOLS for TextPad: syntax files, clip libraries, document classes,
  and Windows file associations. Run it with every TextPad window closed.

.DESCRIPTION
  1. Copies the .syn and .tcl files into TextPad's Samples folder (asks for
     administrator rights only if that folder is not writable).
  2. Adds MCNP, Serpent, SCONE, and OpenMC document classes to TextPad's
     settings file with syntax highlighting turned on. A backup of the settings
     file is written next to it first.
  3. For the current Windows user only: .i .inp .mcnp .sss .serp .scone open in
     TextPad, and File Explorer gets New > MCNP / Serpent / SCONE input deck.

  TextPad saves its settings when it exits. If TextPad is open while this runs,
  it would write its old settings back over these on exit, so the script stops.

.PARAMETER OpenMCPython
  Put *.py in the OpenMC class. This colors OpenMC names in every Python file.
  Without it the OpenMC class has no file pattern and you pick it per file.

.PARAMETER NoFileAssociations
  Skip step 3.

.PARAMETER Uninstall
  Remove the classes, the file associations, and the copied files.

.PARAMETER ConfigPath
  Settings file to edit. Default: the newest
  %APPDATA%\Helios\TextPad\<version>\ConfigState.xml.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\install-textpad.ps1
#>
[CmdletBinding()]
param(
  [switch]$OpenMCPython,
  [switch]$NoFileAssociations,
  [switch]$Uninstall,
  [string]$ConfigPath
)

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

$classes = @(
  @{ Name = 'MCNP';    Syn = 'mcnp.syn';    Tcl = 'mcnp.tcl';    Members = @('*.i', '*.mcnp', '*.inp') },
  @{ Name = 'Serpent'; Syn = 'serpent.syn'; Tcl = 'serpent.tcl'; Members = @('*.sss', '*.serp') },
  @{ Name = 'SCONE';   Syn = 'scone.syn';   Tcl = 'scone.tcl';   Members = @('*.scone') },
  @{ Name = 'OpenMC';  Syn = 'openmc.syn';  Tcl = 'openmc.tcl';  Members = $(if ($OpenMCPython) { @('*.py') } else { @() }) }
)

# Per-user file associations. The first extension of each type gets the File Explorer "New" entry.
$fileTypes = @(
  @{ ProgId = 'NICHOLS.MCNP';    Label = 'MCNP input deck';    Exts = @('.i', '.inp', '.mcnp') },
  @{ ProgId = 'NICHOLS.Serpent'; Label = 'Serpent input deck'; Exts = @('.sss', '.serp') },
  @{ ProgId = 'NICHOLS.SCONE';   Label = 'SCONE input deck';   Exts = @('.scone') }
)

function Find-TextPad {
  $key = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\TextPad.exe'
  if (Test-Path $key) {
    $exe = (Get-ItemProperty $key).'(default)'
    if ($exe -and (Test-Path $exe)) { return $exe }
  }
  foreach ($root in @($env:ProgramFiles, ${env:ProgramFiles(x86)})) {
    if (-not $root) { continue }
    $hit = Get-ChildItem $root -Directory -Filter 'TextPad*' -ErrorAction SilentlyContinue |
      ForEach-Object { Join-Path $_.FullName 'TextPad.exe' } | Where-Object { Test-Path $_ } | Select-Object -First 1
    if ($hit) { return $hit }
  }
  throw 'TextPad.exe not found. Install TextPad first.'
}

function Find-Config {
  if ($ConfigPath) {
    if (-not (Test-Path $ConfigPath)) { throw "Settings file not found: $ConfigPath" }
    return $ConfigPath
  }
  $dir = Join-Path $env:APPDATA 'Helios\TextPad'
  $hit = Get-ChildItem $dir -Recurse -Filter 'ConfigState.xml' -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if (-not $hit) {
    throw "No TextPad settings file under $dir. Start TextPad once, close it, and run this again."
  }
  return $hit.FullName
}

function Test-Writable([string]$dir) {
  try {
    $probe = Join-Path $dir ('.nichols-probe-' + [guid]::NewGuid())
    [IO.File]::WriteAllText($probe, '')
    Remove-Item $probe
    return $true
  } catch { return $false }
}

function Invoke-Files([string]$samples, [string[]]$names, [bool]$remove) {
  $src = $names | ForEach-Object { Join-Path $here $_ }
  if (-not $remove) {
    $missing = $src | Where-Object { -not (Test-Path $_) }
    if ($missing) { throw "Missing next to this script: $($missing -join ', ')" }
  }
  if (Test-Writable $samples) {
    foreach ($n in $names) {
      if ($remove) { Remove-Item (Join-Path $samples $n) -ErrorAction SilentlyContinue }
      else { Copy-Item (Join-Path $here $n) $samples -Force }
    }
    return
  }
  # Program Files needs administrator rights: run only the copy elevated.
  $q = { param($s) "'" + ($s -replace "'", "''") + "'" }
  $cmd = if ($remove) {
    ($names | ForEach-Object { "Remove-Item -LiteralPath $(& $q (Join-Path $samples $_)) -ErrorAction SilentlyContinue" }) -join '; '
  } else {
    ($src | ForEach-Object { "Copy-Item -LiteralPath $(& $q $_) -Destination $(& $q $samples) -Force" }) -join '; '
  }
  Write-Host "Asking for administrator rights to write $samples ..."
  $p = Start-Process powershell -Verb RunAs -Wait -PassThru -ArgumentList @('-NoProfile', '-Command', $cmd)
  if ($p.ExitCode -ne 0) { throw "Copy to $samples failed (exit $($p.ExitCode))." }
}

function Get-ClassBlock($c) {
  $members = ($c.Members | ForEach-Object { "`t`t`t`t<element>$_</element>" }) -join "`n"
  $membersXml = if ($members) { "`t`t`t<value name=`"Members`" type=`"collection`"> `n$members`n`t`t`t</value>`n" } else { '' }
  return "`t`t<class name=`"$($c.Name)`" type=`"2`"> `n" +
    $membersXml +
    "`t`t`t<value name=`"Properties`" type=`"blob`">46000000010000000100000001000000</value>`n" +
    "`t`t`t<value name=`"SyntaxProps`" type=`"blob`">01000000</value>`n" +
    "`t`t`t<value name=`"SyntaxFile`" type=`"string`">$($c.Syn)</value>`n" +
    "`t`t`t<value name=`"WordChars`" type=`"string`">_</value>`n" +
    "`t`t</class>`n"
}

function Update-Config([string]$path, [bool]$remove) {
  $utf8 = New-Object System.Text.UTF8Encoding($true)
  $text = [IO.File]::ReadAllText($path, $utf8)
  if ($text -notmatch '</Document-Classes>') { throw "No <Document-Classes> section in $path; not a TextPad settings file this script knows." }
  foreach ($c in $classes) {
    $pattern = '(?s)[ \t]*<class name="' + [regex]::Escape($c.Name) + '" type="2">.*?</class>\r?\n?'
    $text = [regex]::Replace($text, $pattern, '')
  }
  if (-not $remove) {
    $blocks = ($classes | ForEach-Object { Get-ClassBlock $_ }) -join ''
    $text = $text -replace '([ \t]*)</Document-Classes>', ($blocks.Replace('$', '$$') + '$1</Document-Classes>')
  }
  $backup = "$path.nichols-backup-" + (Get-Date -Format 'yyyyMMdd-HHmmss')
  Copy-Item $path $backup
  [IO.File]::WriteAllText($path, $text, $utf8)
  Write-Host "Settings updated: $path (backup: $(Split-Path -Leaf $backup))"
}

function Update-Associations([string]$exe, [bool]$remove) {
  $base = 'HKCU:\Software\Classes'
  foreach ($t in $fileTypes) {
    if ($remove) {
      foreach ($e in $t.Exts) {
        $k = "$base\$e"
        if ((Test-Path $k) -and (Get-ItemProperty $k).'(default)' -eq $t.ProgId) {
          Remove-Item $k -Recurse -Force
        } elseif (Test-Path "$k\OpenWithProgids") {
          Remove-ItemProperty "$k\OpenWithProgids" -Name $t.ProgId -ErrorAction SilentlyContinue
        }
      }
      Remove-Item "$base\$($t.ProgId)" -Recurse -Force -ErrorAction SilentlyContinue
      continue
    }
    New-Item "$base\$($t.ProgId)\shell\open\command" -Force | Out-Null
    Set-ItemProperty "$base\$($t.ProgId)" -Name '(default)' -Value $t.Label
    Set-ItemProperty "$base\$($t.ProgId)\shell\open\command" -Name '(default)' -Value "`"$exe`" `"%1`""
    New-Item "$base\$($t.ProgId)\DefaultIcon" -Force | Out-Null
    Set-ItemProperty "$base\$($t.ProgId)\DefaultIcon" -Name '(default)' -Value "`"$exe`",0"
    foreach ($e in $t.Exts) {
      New-Item "$base\$e\OpenWithProgids" -Force | Out-Null
      Set-ItemProperty "$base\$e" -Name '(default)' -Value $t.ProgId
      New-ItemProperty "$base\$e\OpenWithProgids" -Name $t.ProgId -Value '' -PropertyType String -Force | Out-Null
    }
    New-Item "$base\$($t.Exts[0])\ShellNew" -Force | Out-Null
    New-ItemProperty "$base\$($t.Exts[0])\ShellNew" -Name 'NullFile' -Value '' -PropertyType String -Force | Out-Null
  }
  Add-Type -Namespace NicholsShell -Name Notify -MemberDefinition '[DllImport("shell32.dll")] public static extern void SHChangeNotify(int e, int f, System.IntPtr a, System.IntPtr b);' -ErrorAction SilentlyContinue
  [NicholsShell.Notify]::SHChangeNotify(0x08000000, 0, [IntPtr]::Zero, [IntPtr]::Zero)
  Write-Host $(if ($remove) { 'File associations removed.' } else { 'File associations set for this Windows user.' })
}

if (Get-Process TextPad -ErrorAction SilentlyContinue) {
  throw 'TextPad is running. Close every TextPad window and run this again: TextPad writes its settings on exit and would undo these changes.'
}

$exe = Find-TextPad
$samples = Join-Path (Split-Path -Parent $exe) 'Samples'
if (-not (Test-Path $samples)) { throw "TextPad Samples folder not found: $samples" }
$config = Find-Config
$files = $classes | ForEach-Object { $_.Syn; $_.Tcl }

Invoke-Files $samples $files $Uninstall.IsPresent
Write-Host $(if ($Uninstall) { "Removed NICHOLS files from $samples" } else { "Copied $($files.Count) files to $samples" })
Update-Config $config $Uninstall.IsPresent
if (-not $NoFileAssociations) { Update-Associations $exe $Uninstall.IsPresent }

if (-not $Uninstall) {
  Write-Host ''
  Write-Host 'Done. Start TextPad and open a deck. Snippets: View > Clip Library, pick NICHOLS MCNP (or Serpent, SCONE, OpenMC).'
  if (-not $OpenMCPython) { Write-Host 'OpenMC: choose the OpenMC class for a .py file from the document class list, or rerun with -OpenMCPython.' }
}
