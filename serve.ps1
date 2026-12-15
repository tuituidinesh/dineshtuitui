param([switch]$NoBrowser)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://127.0.0.1:8080/")

function Send-Response($Context, [int]$Status, [string]$ContentType, [string]$Body) {
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($Body)
    $Context.Response.StatusCode = $Status
    $Context.Response.ContentType = $ContentType
    $Context.Response.ContentLength64 = $bytes.Length
    $Context.Response.Headers["Cache-Control"] = "no-store"
    $Context.Response.Headers["X-Content-Type-Options"] = "nosniff"
    $Context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $Context.Response.Close()
}

try {
    $listener.Start()
}
catch {
    Write-Host "Could not start the local profile server: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "If another copy is running, close its server window and try again."
    Read-Host "Press Enter to close"
    exit 1
}

$homeUrl = "http://127.0.0.1:8080/"
Write-Host "Profile site: $homeUrl" -ForegroundColor Green
Write-Host "Hidden editor: http://127.0.0.1:8080/cms" -ForegroundColor Green
Write-Host "This server listens on this computer only. Press Ctrl+C to stop it."
if (-not $NoBrowser) {
    Start-Process $homeUrl
}

$routes = @{
    "/" = "index.html"
    "/index.html" = "index.html"
    "/cms" = "cms.html"
    "/cms.html" = "cms.html"
    "/profile.xml" = "profile.xml"
    "/profile.js" = "profile.js"
}
$contentTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".js" = "text/javascript; charset=utf-8"
    ".xml" = "application/xml; charset=utf-8"
}

while ($listener.IsListening) {
    $context = $null
    try {
        $context = $listener.GetContext()
        $path = $context.Request.Url.AbsolutePath

        if ($context.Request.HttpMethod -eq "PUT" -and $path -eq "/api/profile") {
            if ($context.Request.ContentLength64 -gt 1048576) {
                Send-Response $context 413 "text/plain; charset=utf-8" "Profile XML exceeds the 1 MB limit."
                continue
            }
            if ($context.Request.ContentLength64 -lt 1) {
                Send-Response $context 400 "text/plain; charset=utf-8" "Request body is empty."
                continue
            }

            $reader = [System.IO.StreamReader]::new($context.Request.InputStream, $context.Request.ContentEncoding)
            $body = $reader.ReadToEnd()
            $reader.Dispose()

            $xmlSettings = [System.Xml.XmlReaderSettings]::new()
            $xmlSettings.DtdProcessing = [System.Xml.DtdProcessing]::Prohibit
            $xmlSettings.XmlResolver = $null
            $xmlReader = [System.Xml.XmlReader]::Create([System.IO.StringReader]::new($body), $xmlSettings)
            $document = [System.Xml.XmlDocument]::new()
            $document.XmlResolver = $null
            try {
                $document.Load($xmlReader)
            }
            catch {
                $xmlReader.Dispose()
                Send-Response $context 400 "text/plain; charset=utf-8" "Invalid XML: $($_.Exception.Message)"
                continue
            }
            $xmlReader.Dispose()

            if ($document.DocumentElement.LocalName -ne "profile") {
                Send-Response $context 400 "text/plain; charset=utf-8" "XML root element must be <profile>."
                continue
            }

            $target = Join-Path $root "profile.xml"
            $temporary = Join-Path $root "profile.xml.tmp"
            $writerSettings = [System.Xml.XmlWriterSettings]::new()
            $writerSettings.Encoding = [System.Text.UTF8Encoding]::new($false)
            $writerSettings.Indent = $true
            $writer = [System.Xml.XmlWriter]::Create($temporary, $writerSettings)
            try {
                $document.Save($writer)
            }
            finally {
                $writer.Dispose()
            }
            if (Test-Path -LiteralPath $target) {
                $backup = Join-Path $root "profile.xml.bak"
                if (Test-Path -LiteralPath $backup) {
                    Remove-Item -LiteralPath $backup -Force
                }
                [System.IO.File]::Replace($temporary, $target, $backup)
                Remove-Item -LiteralPath $backup -Force
            }
            else {
                [System.IO.File]::Move($temporary, $target)
            }

            Send-Response $context 200 "application/xml; charset=utf-8" ([System.IO.File]::ReadAllText($target))
            continue
        }

        if ($context.Request.HttpMethod -ne "GET") {
            Send-Response $context 405 "text/plain; charset=utf-8" "Method not allowed."
            continue
        }
        if (-not $routes.ContainsKey($path)) {
            Send-Response $context 404 "text/plain; charset=utf-8" "Not found."
            continue
        }

        $file = Join-Path $root $routes[$path]
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) {
            Send-Response $context 404 "text/plain; charset=utf-8" "Requested site file was not found."
            continue
        }
        $contentType = $contentTypes[[System.IO.Path]::GetExtension($file)]
        $body = [System.IO.File]::ReadAllText($file)
        Send-Response $context 200 $contentType $body
    }
    catch {
        Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor Red
        if ($null -ne $context -and -not $context.Response.OutputStream.CanWrite) {
            continue
        }
        if ($null -ne $context) {
            try {
                Send-Response $context 500 "text/plain; charset=utf-8" "The server could not process the request. Check the local server window for details."
            }
            catch {
                Write-Host "Could not send an error response: $($_.Exception.Message)" -ForegroundColor DarkRed
            }
        }
    }
}

$listener.Stop()
$listener.Close()
