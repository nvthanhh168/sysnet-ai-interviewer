<#
.SYNOPSIS
  Zero-dependency local HTTP dev server for SysNet AI Interviewer (Windows PowerShell 5.1+).
  Serves static files (blocking dotfiles like .env.local) and provides a local `/api/interview`
  endpoint reading `.env.local` (if present).
#>
param(
  [int]$Port = 4173
)

$ErrorActionPreference = "Stop"
$RootDir = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

# Load optional .env.local into local dictionary (never printed to logs)
$EnvMap = @{}
$EnvFile = Join-Path $RootDir ".env.local"
if (Test-Path $EnvFile) {
  Get-Content $EnvFile -Encoding UTF8 | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
      $parts = $line.Split("=", 2)
      $k = $parts[0].Trim()
      $v = $parts[1].Trim().Trim('"').Trim("'")
      $EnvMap[$k] = $v
    }
  }
}

function Get-SecretValue($Name) {
  if ($EnvMap.ContainsKey($Name) -and $EnvMap[$Name]) { return $EnvMap[$Name] }
  $v = [Environment]::GetEnvironmentVariable($Name)
  if ($v) { return $v }
  return ""
}

function Detect-Provider($ApiKey, $Explicit) {
  if ($Explicit -and $Explicit -ne "auto") { return $Explicit.ToLowerInvariant() }
  if ($ApiKey.StartsWith("AIza") -or $ApiKey.StartsWith("AQ.")) { return "gemini" }
  if ($ApiKey.StartsWith("sk-") -or $ApiKey.StartsWith("gsk_") -or $ApiKey.StartsWith("xai-")) { return "openai" }
  return "gemini"
}

function Extract-JsonText($RawText) {
  $t = ([string]$RawText).Trim()
  if ($t -match '(?s)```(?:json)?\s*(.*?)\s*```') {
    $t = $Matches[1].Trim()
  }
  $start = $t.IndexOf("{")
  $end = $t.LastIndexOf("}")
  if ($start -ge 0 -and $end -gt $start) {
    return $t.Substring($start, $end - $start + 1)
  }
  return $t
}

function Invoke-GoogleGemini($ApiKey, $Model, $SystemPrompt, $UserPrompt) {
  $EncModel = [Uri]::EscapeDataString($Model)
  $EncKey = [Uri]::EscapeDataString($ApiKey)
  $BodyObj = @{
    systemInstruction = @{ parts = @(@{ text = $SystemPrompt }) }
    contents          = @(@{ role = "user"; parts = @(@{ text = $UserPrompt }) })
    generationConfig  = @{ temperature = 0.45; responseMimeType = "application/json" }
  }
  $ReqBytes = [System.Text.Encoding]::UTF8.GetBytes(($BodyObj | ConvertTo-Json -Depth 8 -Compress))

  $Endpoints = if ($ApiKey.StartsWith("AQ.")) {
    @(
      "https://generativelanguage.googleapis.com/v1beta/models/${EncModel}:generateContent?key=${EncKey}",
      "https://aiplatform.googleapis.com/v1/publishers/google/models/${EncModel}:generateContent?key=${EncKey}"
    )
  } else {
    @(
      "https://generativelanguage.googleapis.com/v1beta/models/${EncModel}:generateContent?key=${EncKey}"
    )
  }

  $LastErr = $null
  foreach ($Uri in $Endpoints) {
    try {
      $Up = Invoke-RestMethod -Uri $Uri -Method Post `
        -Headers @{ "x-goog-api-key" = $ApiKey } `
        -ContentType "application/json; charset=utf-8" `
        -Body $ReqBytes
      return $Up.candidates[0].content.parts[0].text
    } catch {
      $LastErr = $_
      $StatusCode = 0
      try { $StatusCode = [int]$_.Exception.Response.StatusCode } catch {}
      if ($StatusCode -notin @(400, 401, 403, 404)) { throw }
    }
  }
  if ($LastErr) { throw $LastErr }
  throw "Gemini request failed."
}

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".ico"  = "image/x-icon"
  ".md"   = "text/markdown; charset=utf-8"
}

$Listener = New-Object System.Net.HttpListener
$Prefix = "http://localhost:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Output "SysNet AI Interviewer running at $Prefix"
Write-Output "Workspace root: $RootDir"
Write-Output "Press Ctrl+C to stop."

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response
    $RawPath = $Req.Url.AbsolutePath

    try {
      if ($RawPath -eq "/api/interview") {
        $Res.ContentType = "application/json; charset=utf-8"
        $Res.Headers.Add("Cache-Control", "no-store")
        $ApiKey = Get-SecretValue "INTERVIEWER_API_KEY"
        if (-not $ApiKey) { $ApiKey = Get-SecretValue "GEMINI_API_KEY" }
        if (-not $ApiKey) { $ApiKey = Get-SecretValue "OPENAI_API_KEY" }
        $Configured = ($ApiKey.Length -ge 10 -and $ApiKey -ne "YOUR_API_KEY_HERE")
        $Provider = Detect-Provider $ApiKey (Get-SecretValue "INTERVIEWER_PROVIDER")
        $DefaultModel = Get-SecretValue "INTERVIEWER_MODEL"
        if (-not $DefaultModel) {
          $DefaultModel = if ($Provider -eq "openai") { "gpt-4o-mini" } else { "gemini-3.5-flash-lite" }
        }

        if ($Req.HttpMethod -eq "GET") {
          $Payload = @{
            ok         = $true
            configured = $Configured
            provider   = $(if ($Configured) { $Provider } else { $null })
            model      = $(if ($Configured) { $DefaultModel } else { $null })
            runtime    = "local-powershell-dev"
          } | ConvertTo-Json -Compress
          $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Payload)
          $Res.StatusCode = 200
          $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
          $Res.Close()
          continue
        }

        if (-not $Configured) {
          $ErrPayload = '{"error":"Server INTERVIEWER_API_KEY is not configured in .env.local.","code":"NO_SERVER_KEY"}'
          $Bytes = [System.Text.Encoding]::UTF8.GetBytes($ErrPayload)
          $Res.StatusCode = 503
          $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
          $Res.Close()
          continue
        }

        $Reader = New-Object System.IO.StreamReader($Req.InputStream, [System.Text.Encoding]::UTF8)
        $BodyText = $Reader.ReadToEnd()
        $BodyObj = $BodyText | ConvertFrom-Json
        $Model = if ($BodyObj.modelOverride) { [string]$BodyObj.modelOverride } else { $DefaultModel }

        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        if ($Provider -eq "openai") {
          $BaseUrl = Get-SecretValue "INTERVIEWER_BASE_URL"
          if (-not $BaseUrl) { $BaseUrl = "https://api.openai.com/v1" }
          $Uri = ($BaseUrl.TrimEnd("/")) + "/chat/completions"
          $ReqJson = @{
            model           = $Model
            temperature     = 0.45
            response_format = @{ type = "json_object" }
            messages        = @(
              @{ role = "system"; content = $BodyObj.systemPrompt },
              @{ role = "user"; content = $BodyObj.userPrompt }
            )
          } | ConvertTo-Json -Depth 8 -Compress
          $Up = Invoke-RestMethod -Uri $Uri -Method Post `
            -Headers @{ Authorization = "Bearer $ApiKey" } `
            -ContentType "application/json; charset=utf-8" `
            -Body ([System.Text.Encoding]::UTF8.GetBytes($ReqJson))
          $RawModelText = $Up.choices[0].message.content
        } else {
          $RawModelText = Invoke-GoogleGemini $ApiKey $Model $BodyObj.systemPrompt $BodyObj.userPrompt
        }

        $CleanJsonText = Extract-JsonText $RawModelText
        $ParsedData = $CleanJsonText | ConvertFrom-Json
        $OutPayload = @{
          ok       = $true
          provider = $Provider
          model    = $Model
          data     = $ParsedData
        } | ConvertTo-Json -Depth 12 -Compress
        $Bytes = [System.Text.Encoding]::UTF8.GetBytes($OutPayload)
        $Res.StatusCode = 200
        $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
        $Res.Close()
        continue
      }

      # Static file resolution with path-traversal and dotfile (.env / .git) protection
      $RelPath = $RawPath.TrimStart("/")
      if (-not $RelPath) { $RelPath = "index.html" }
      if ($RelPath -match '(^|/)\.' -or $RelPath -match '(^|/)api/' -or $RelPath -match '(^|/)scripts/') {
        $Res.StatusCode = 403
        $Forbidden = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden")
        $Res.OutputStream.Write($Forbidden, 0, $Forbidden.Length)
        $Res.Close()
        continue
      }

      $Candidate = [System.IO.Path]::GetFullPath((Join-Path $RootDir $RelPath))
      if (-not $Candidate.StartsWith($RootDir, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $Candidate -PathType Leaf)) {
        $Res.StatusCode = 404
        $NotFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $Res.OutputStream.Write($NotFound, 0, $NotFound.Length)
        $Res.Close()
        continue
      }

      $Ext = [System.IO.Path]::GetExtension($Candidate).ToLowerInvariant()
      $Res.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $FileBytes = [System.IO.File]::ReadAllBytes($Candidate)
      $Res.StatusCode = 200
      $Res.ContentLength64 = $FileBytes.Length
      $Res.OutputStream.Write($FileBytes, 0, $FileBytes.Length)
      $Res.Close()
    } catch {
      $StatusCode = 502
      try {
        $HttpStatus = [int]$_.Exception.Response.StatusCode
        if ($HttpStatus -ge 400 -and $HttpStatus -lt 600) { $StatusCode = $HttpStatus }
      } catch {}
      $ErrCode = if ($StatusCode -in @(401, 403)) { "INVALID_KEY" } elseif ($StatusCode -eq 429) { "QUOTA_EXCEEDED" } else { "UPSTREAM_ERROR" }
      $Res.StatusCode = $StatusCode
      $Res.ContentType = "application/json; charset=utf-8"
      $ErrJson = @{ error = $_.Exception.Message; code = $ErrCode } | ConvertTo-Json -Compress
      $ErrBytes = [System.Text.Encoding]::UTF8.GetBytes($ErrJson)
      $Res.OutputStream.Write($ErrBytes, 0, $ErrBytes.Length)
      $Res.Close()
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
