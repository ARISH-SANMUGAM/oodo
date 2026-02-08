@echo off
call npx tsc --noEmit > tsc_output.txt 2>&1
findstr "lucide-react" tsc_output.txt
if %errorlevel% equ 0 (
    echo Errors found for lucide-react
    type tsc_output.txt
) else (
    echo No errors found for lucide-react
)
