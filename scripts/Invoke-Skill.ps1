<#
.SYNOPSIS
PowerShell runner for standalone skill repository tst-property-based-fuzz-testing.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/tst-property-based-fuzz-testing'
)

$ErrorActionPreference = 'Stop'
$SkillId = '106'
$SkillSlug = 'tst-property-based-fuzz-testing'
$RepoUrl = 'https://github.com/vbc-official/tst-property-based-fuzz-testing.git'

$RequiredInputs = @(
    @{ Field = 'Target Function/System'; Detail = 'Pure function, parser, serializer, or stateful model under test.' },
    @{ Field = 'Invariants'; Detail = 'Properties that must always hold (e.g., `decode(encode(x)) == x`, `total >= 0`, `sorted(xs)`).' },
    @{ Field = 'Input Domain'; Detail = 'Valid types, ranges, character sets, and structural constraints for generators.' },
    @{ Field = 'PBT Library'; Detail = '`fast-check` (JS/TS), `hypothesis` (Python), `proptest` (Rust), or `rapid` (Go).' }
)
$Checklist = @(
    'Property-based test suite covering key domain invariants.',
    'Custom domain generators modeling valid and boundary inputs.',
    'Explicit regression examples for any counterexamples discovered.',
    'Bounded CI runtime configuration with deterministic seed logging.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Finding Edge-Case Bugs with Property-Based and Fuzz Testing'
            Category = 'Testing, Debugging & Quality'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
