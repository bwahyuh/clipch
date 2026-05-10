' ============================================
' ClipCash Silent Launcher
' Runs the app without showing console window
' ============================================

Option Explicit

Dim shell, fso, scriptPath
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

' Get current directory
scriptPath = fso.GetParentFolderName(WScript.ScriptFullName)

' Check if files exist
If Not fso.FileExists(scriptPath & "\bin\node.exe") Then
    MsgBox "ClipCash files not found!" & vbCrLf & "Please reinstall ClipCash.", 16, "Error"
    WScript.Quit 1
End If

If Not fso.FileExists(scriptPath & "\apps\web\server.js") Then
    MsgBox "ClipCash server not found!" & vbCrLf & "Please reinstall ClipCash.", 16, "Error"
    WScript.Quit 1
End If

' Open browser
shell.Run "http://localhost:3001"

' Start server (hidden)
' 0 = hide window, False = don't wait
shell.Run """" & scriptPath & "\bin\node.exe"" """ & scriptPath & "\apps\web\server.js"""" , 0, False

' Clean up
Set shell = Nothing
Set fso = Nothing
