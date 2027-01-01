@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo ========================================================================
echo   BUOC 2: DUYET OK - GO NHAN BETA ^& XUAT BAN LEN TRANG CHU CHINH THUC
echo   Website chinh thuc: https://tienganhtieuhoc365.com/
echo ========================================================================
echo.
if not exist "beta\index.html" (
  echo [LOI] Khong tim thay ban Beta trong thu muc beta\!
  echo Hay chay file 1_DAY_LEN_BETA_DE_DUYET.bat truoc.
  pause
  exit /b 1
)

set /p CONFIRM=Ban da duyet ky ban Beta tren iPad/Dien thoai chua? Go OK roi nhan Enter de xuat ban: 
if /i not "!CONFIRM!"=="OK" (
  echo Da huy thao tac xuat ban. Trang chu chinh thuc chua bi thay doi.
  pause
  exit /b 0
)

echo.
echo [1/3] Dang go nhan BETA va dong bo ban chinh thuc ra thu muc goc + release\...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference='Stop';" ^
  "$root = Get-Location;" ^
  "$beta = Join-Path $root 'beta';" ^
  "$rel  = Join-Path $root 'release';" ^
  "New-Item -ItemType Directory -Force -Path $rel | Out-Null;" ^
  "$utf8 = New-Object System.Text.UTF8Encoding($false);" ^
  "$cnt = 0;" ^
  "Get-ChildItem -Path $beta -File | Where-Object { $_.Extension -match '^\.(html|js|css|mp3|txt|xml|png|jpg|svg|ico|json)$' } | ForEach-Object {" ^
  "  $dst = Join-Path $root $_.Name;" ^
  "  $rdst = Join-Path $rel $_.Name;" ^
  "  if ($_.Extension -eq '.html') {" ^
  "    $txt = [System.IO.File]::ReadAllText($_.FullName, $utf8);" ^
  "    $txt = [regex]::Replace($txt, '<!-- BETA_RIBBON_START -->.*?<!-- BETA_RIBBON_END -->\r?\n?', '', [System.Text.RegularExpressions.RegexOptions]::Singleline);" ^
  "    [System.IO.File]::WriteAllText($dst, $txt, $utf8);" ^
  "    [System.IO.File]::WriteAllText($rdst, $txt, $utf8);" ^
  "  } else {" ^
  "    Copy-Item $_.FullName $dst -Force;" ^
  "    Copy-Item $_.FullName $rdst -Force;" ^
  "  }" ^
  "  $cnt++;" ^
  "};" ^
  "$left = @(Get-ChildItem -Path $root -Filter '*.html' | Where-Object { (Get-Content $_.FullName -Raw) -match 'kv4-beta-ribbon' });" ^
  "if ($left.Count -gt 0) { throw ('Con sot nhan Beta o: ' + ($left.Name -join ', ')) }" ^
  "Write-Host ('   -> Da go sach nhan BETA & dong bo ' + $cnt + ' file chinh thuc thanh cong!')"
if errorlevel 1 (
  echo [LOI] Khong the go nhan Beta hoac sao chep file!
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
  echo   Toan bo file chinh thuc ^(DA GO NHAN BETA^) da san sang trong thu muc goc va release\.
  echo   Hay upload cac file trong thu muc goc len kho GitHub chinh de cap nhat tienganhtieuhoc365.com.
  explorer "%~dp0"
  pause
  exit /b 0
)

if not exist ".git" (
  echo [THONG BAO] Thu muc chua lien ket Git remote.
  set /p REPO_URL=Dan duong link kho GitHub ^(VD: https://github.com/ten/repo.git^) hoac nhan Enter de mo thu muc: 
  if "!REPO_URL!"=="" (
    explorer "%~dp0"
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
echo [3/3] Dang xuat ban ban chinh thuc len GitHub ^(https://tienganhtieuhoc365.com/^)...
"%GIT_EXE%" add *.html *.js *.css *.mp3 robots.txt sitemap.xml .gitignore 2>nul
"%GIT_EXE%" diff --cached --quiet
if errorlevel 1 (
  "%GIT_EXE%" commit -m "Release v4: Fix Xep Cau, Kids UI/UX, Daily Quests, Badges & Combos"
  "%GIT_EXE%" push origin HEAD
  if errorlevel 1 (
    echo [CANH BAO] Khong the push tu dong. Vui long dang nhap GitHub hoac kiem tra mang roi thu lai.
  ) else (
    echo.
    echo ========================================================================
    echo   CHUC MUNG! DA XUAT BAN CHINH THUC LEN https://tienganhtieuhoc365.com/
    echo   Cho 30-60 giay de GitHub Pages cap nhat hoan tat cho hoc sinh!
    echo ========================================================================
  )
) else (
  echo [THONG BAO] Khong co thay doi moi de push len trang chu.
)

echo.
pause
