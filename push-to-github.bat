@echo off
REM ===================================================================
REM  Pushes the Kulan project to GitHub.
REM  Double-click this file in File Explorer. It runs from its own
REM  folder, so it does not matter where the project lives.
REM ===================================================================
setlocal
cd /d "%~dp0"

echo.
echo ==========================================
echo   Pushing Kulan to GitHub
echo ==========================================
echo.

REM --- Is Git installed? ---
git --version >nul 2>&1
if errorlevel 1 (
  echo [X] Git is not installed, or Windows cannot find it.
  echo     Install it from https://git-scm.com/download/win
  echo     then run this file again.
  echo.
  pause
  exit /b 1
)

REM --- Create the local repository the first time only ---
if not exist ".git" (
  echo [1/5] Creating the local repository...
  git init
) else (
  echo [1/5] Local repository already exists - reusing it.
)

echo [2/5] Staging files...
git add .

REM --- Commit only if something actually changed ---
REM     "git diff --cached --quiet" exits 1 when there ARE staged changes.
git diff --cached --quiet
if errorlevel 1 (
  echo [3/5] Committing...
  git commit -m "Kulan: events, auth, registrations and Zustand store" -m "Built with AI assistance. See docs/zustand-store.md for the prompts used and what code review changed." -m "Co-Authored-By: Claude <noreply@anthropic.com>"
) else (
  echo [3/5] Nothing new to commit - skipping.
)

REM --- Rename the branch AFTER the first commit, or Git complains ---
git branch -M main

REM --- Point at the GitHub repo, whether or not it was set before ---
echo [4/5] Connecting to GitHub...
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  git remote add origin https://github.com/keyfsiad06-maker/Kulan-AI-Zustand.git
) else (
  git remote set-url origin https://github.com/keyfsiad06-maker/Kulan-AI-Zustand.git
)

echo.
echo ------------------------------------------
echo   If it asks you to sign in:
echo.
echo     Username: keyfsiad06-maker
echo     Password: paste your token
echo.
echo   Nothing appears while pasting the token.
echo   That is normal - just press Enter.
echo ------------------------------------------
echo.

echo [5/5] Pushing...
git push -u origin main

echo.
if errorlevel 1 (
  echo ==========================================
  echo   PUSH FAILED
  echo   Copy the message above and send it to
  echo   Claude - it will tell you what to fix.
  echo ==========================================
) else (
  echo ==========================================
  echo   DONE
  echo   https://github.com/keyfsiad06-maker/Kulan-AI-Zustand
  echo ==========================================
)
echo.
pause
