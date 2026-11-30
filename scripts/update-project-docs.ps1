param(
    [string]$LogEntry,
    [string]$CompletedItem,
    [string]$PendingItem,
    [string]$ArchitectureNote,
    [string]$CapabilityNote
)

$projectRoot = Split-Path -Parent $PSScriptRoot
$documents = @{
    'project-log.md' = '# Project log'
    'project-checklist.md' = "# Project checklist`n`n## Completed`n`n## In Progress`n`n## Pending / Next Up`n`n## Recommended Improvements"
    'architecture-outline.md' = '# Architecture outline'
    'capabilities-and-features.md' = '# Capabilities and features'
}

foreach ($document in $documents.GetEnumerator()) {
    $path = Join-Path $projectRoot $document.Key
    if (-not (Test-Path -LiteralPath $path)) {
        Set-Content -LiteralPath $path -Value $document.Value -Encoding utf8
    }
}

if ($LogEntry) {
    $timestamp = [System.TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'Pacific Standard Time').ToString('yyyy-MM-dd HH:mm')
    Add-Content -LiteralPath (Join-Path $projectRoot 'project-log.md') -Value "`n## $timestamp`n`n- $LogEntry" -Encoding utf8
}

$checklistPath = Join-Path $projectRoot 'project-checklist.md'
$checklist = Get-Content -LiteralPath $checklistPath -Raw
foreach ($section in @('Completed', 'In Progress', 'Pending / Next Up', 'Recommended Improvements')) {
    if ($checklist -notmatch [regex]::Escape("## $section")) {
        $checklist += "`n`n## $section`n"
    }
}

if ($CompletedItem) {
    $escaped = [regex]::Escape($CompletedItem)
    $checklist = [regex]::Replace($checklist, "(?m)^- \[[ x]\] $escaped\r?\n?", '')
    $checklist = [regex]::Replace($checklist, '(?m)^## Completed\r?\n+', "## Completed`n`n- [x] $CompletedItem`n")
}
if ($PendingItem -and $checklist -notmatch [regex]::Escape($PendingItem)) {
    $checklist = [regex]::Replace($checklist, '(?m)^## Pending / Next Up\r?\n+', "## Pending / Next Up`n`n- [ ] $PendingItem`n")
}
Set-Content -LiteralPath $checklistPath -Value $checklist.TrimEnd() -Encoding utf8

if ($ArchitectureNote) {
    Add-Content -LiteralPath (Join-Path $projectRoot 'architecture-outline.md') -Value "`n- $ArchitectureNote" -Encoding utf8
}
if ($CapabilityNote) {
    Add-Content -LiteralPath (Join-Path $projectRoot 'capabilities-and-features.md') -Value "`n- $CapabilityNote" -Encoding utf8
}
