$ErrorActionPreference = 'Stop'
$gh = (Get-Command gh -CommandType Application -ErrorAction SilentlyContinue).Source
if (!$gh) { throw '请安装 GitHub CLI 并运行 gh auth login' }
function Get-PasteFlowData([string]$Endpoint) {
  $raw = & $gh api "repos/sdemiya7-beep/PasteFlow$Endpoint"
  if ($LASTEXITCODE) { throw "读取失败 $Endpoint，本次未写入" }
  $raw | ConvertFrom-Json
}
$repo = Get-PasteFlowData ''
$views = Get-PasteFlowData '/traffic/views'
$clones = Get-PasteFlowData '/traffic/clones'
$release = Get-PasteFlowData '/releases/latest'
$assets = @($release.assets | Where-Object name -Like '*offline*.zip')
if (!$assets.Count) { throw '最新版本未找到离线 ZIP' }
$row = [pscustomobject][ordered]@{
  '采集时间UTC' = [datetime]::UtcNow.ToString('s')+'Z'
  '仓库浏览14天' = $views.count
  '独立访客14天' = $views.uniques
  '克隆14天' = $clones.count
  '独立克隆者14天' = $clones.uniques
  'Star总数' = $repo.stargazers_count
  '最新版本' = $release.tag_name
  '该版本离线包累计下载' = ($assets | Measure-Object download_count -Sum).Sum
}
$row | Export-Csv (Join-Path $PSScriptRoot 'metrics.csv') -Append -NoTypeInformation -Encoding utf8BOM
$row
