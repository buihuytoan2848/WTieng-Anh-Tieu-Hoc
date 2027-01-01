@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo ========================================================================
echo   BUOC 1: DONG GOI ^& DAY BAN THU NGHIEM BETA LEN GITHUB DE DUYET
echo   Link duyet tren iPad/Dien thoai: https://tienganhtieuhoc365.com/beta/
echo   (KHONG lam anh huong toi trang chu chinh thuc dang chay cho hoc sinh)
echo ========================================================================
echo.

echo [1/3] Dang dong bo ban cap nhat vao thu muc beta\ va gan nhan BETA...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop';" ^
  "$root = Get-Location;" ^
  "$beta = Join-Path $root 'beta';" ^
  "New-Item -ItemType Directory -Force -Path $beta | Out-Null;" ^
  "$ribbon = '<!-- BETA_RIBBON_START -->' + [Environment]::NewLine + '<div id=\"kv4-beta-ribbon\" onclick=\"this.style.opacity=this.style.opacity===''0.25''?''1'':''0.25''\" title=\"Bam de lam mo/hien nhan Beta\" style=\"position:fixed;top:6px;right:8px;z-index:99998;background:linear-gradient(135deg,#f59e0b,#ef4444);color:#fff;font-family:''Nunito'',sans-serif;font-weight:900;font-size:11px;padding:4px 10px;border-radius:999px;border:2px solid #fef08a;box-shadow:0 3px 10px rgba(239,68,68,0.45);letter-spacing:0.2px;cursor:pointer;max-width:calc(100vw - 16px);white-space:nowrap;\">&#129514; [B&#7842;N TH&#7916; NGHI&#7878;M BETA - &#272;ANG DUY&#7878;T]</div>' + [Environment]::NewLine + '<!-- BETA_RIBBON_END -->';" ^
  "$utf8 = New-Object System.Text.UTF8Encoding($false);" ^
  "$cnt = 0;" ^
  "Get-ChildItem -Path $root -File | Where-Object { $_.Extension -match '^\.(html|js|css|mp3|txt|xml|png|jpg|svg|ico|json)$' } | ForEach-Object {" ^
  "  $dst = Join-Path $beta $_.Name;" ^
  "  if ($_.Extension -eq '.html' -and $_.Name -ne 'googleb2f030a201e9d81d.html') {" ^
  "    $txt = [System.IO.File]::ReadAllText($_.FullName, $utf8);" ^
  "    $txt = [regex]::Replace($txt, '<!-- BETA_RIBBON_START -->.*?<!-- BETA_RIBBON_END -->\r?\n?', '', [System.Text.RegularExpressions.RegexOptions]::Singleline);" ^
  "    $txt = [regex]::Replace($txt, '(<body[^>]*>)', ('$1' + [Environment]::NewLine + $ribbon), 1);" ^
  "    [System.IO.File]::WriteAllText($dst, $txt, $utf8);" ^
  "  } else {" ^
  "    Copy-Item $_.FullName $dst -Force;" ^
  "  }" ^
  "  $cnt++;" ^
  "};" ^
  "Write-Host ('   -> Da dong bo ' + $cnt + ' file vao thu muc beta\ thanh cong!')"
if errorlevel 1 (
  echo [LOI] Dong bo thu muc beta\ that bai!
  pause
  exit /b 1
)

:: Tim Git tren may tinh
set "GIT_EXE="
where git >nul 2>&1 && set "GIT_EXE=git"
if not defined GIT_EXE if exist "C:\Program Files\Git\cmd\git.exe" set "GIT_EXE=C:\Program Files\Git\cmd\git.exe"
if not defined GIT_EXE if exist "C:\Program Files\Git\bin\git.exe" set "GIT_EXE=C:\Program Files\Git\bin\git.exe"
if not defined GIT_EXE if exist "C:\Program Files (x86)\Git\cmd\git.exe" set "GIT_EXE=C:\Program Files (x86)\Git\cmd\git.exe"
if not defined GIT_EXE if exist "%LOCALAPPDATA%\Programs\Git\cmd\git.exe" set "GIT_EXE=%LOCALAPPDATA%\Programs\Git\cmd\git.exe"

echo.
echo [2/3] Kiem tra ket noi GitHub...
if not defined GIT_EXE (
  echo [THONG BAO] May tinh nay chua cai dat Git CLI.
  echo   - Cach 1 ^(De day 1 cham tu lan sau^): Mo PowerShell va chay: winget install --id Git.Git -e
  echo   - Cach 2 ^(Upload ngay^): Thu muc beta\ da san sang 100%%, hay keo tha thu muc beta\ len kho GitHub.
  echo.
  echo Link duyet sau khi upload len GitHub:
  echo   - Trang chu Beta : https://tienganhtieuhoc365.com/beta/
  echo   - Xep Cau Beta   : https://tienganhtieuhoc365.com/beta/mau-cau-tieu-hoc.html#ord
  explorer "%~dp0beta"
  pause
  exit /b 0
)

if not exist ".git" (
  echo [THONG BAO] Thu muc du an chua lien ket voi kho GitHub ^(remote origin^).
  set /p REPO_URL=Dan duong link kho GitHub ^(VD: https://github.com/ten/repo.git^) hoac nhan Enter de mo thu muc beta\: 
  if "!REPO_URL!"=="" (
    explorer "%~dp0beta"
    pause
    exit /b 0
  )
  "%GIT_EXE%" init
  "%GIT_EXE%" branch -M main
  "%GIT_EXE%" remote add origin "!REPO_URL!"
  "%GIT_EXE%" fetch origin main
  "%GIT_EXE%" reset --soft origin/main 2>nul
)

echo.
echo [3/3] Dang day RIENG thu muc beta\ len GitHub ^(KHONG cham vao trang chinh^)...
"%GIT_EXE%" reset HEAD >nul 2>&1
"%GIT_EXE%" add beta/
"%GIT_EXE%" diff --cached --quiet
if errorlevel 1 (
  "%GIT_EXE%" commit -m "Update Beta preview [BAN THU NGHIEM BETA - DANG DUYET]"
  "%GIT_EXE%" push origin HEAD
  if errorlevel 1 (
    echo [CANH BAO] Khong the push tu dong. Vui long dang nhap GitHub hoac kiem tra mang roi thu lai.
  ) else (
    echo.
    echo ========================================================================
    echo   THANH CONG! DA DAY BAN BETA LEN GITHUB AN TOAN!
    echo   Cho 30-60 giay de GitHub Pages cap nhat, sau do mo tren iPad/Dien thoai:
    echo     - Trang chu Beta : https://tienganhtieuhoc365.com/beta/
    echo     - Xep Cau Beta   : https://tienganhtieuhoc365.com/beta/mau-cau-tieu-hoc.html#ord
    echo   (Trang chinh https://tienganhtieuhoc365.com/ VAN AN TOAN 100%%)
    echo ========================================================================
  )
) else (
  echo [THONG BAO] Thu muc beta\ khong co thay doi moi so voi lan push truoc.
)

echo.
pause
