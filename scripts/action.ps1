$ErrorActionPreference = "Stop"
$raw = [Console]::In.ReadToEnd()
$data = $raw | ConvertFrom-Json
Add-Type -AssemblyName System.Windows.Forms
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class SurfaceInput {
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, uint data, UIntPtr extra);
}
"@
switch ($data.action) {
  "click" {
    $x = [int]$data.x; $y = [int]$data.y
    $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    if ($x -lt 0 -or $y -lt 0 -or $x -ge $bounds.Width -or $y -ge $bounds.Height) { throw "Click position is outside the primary screen." }
    [SurfaceInput]::SetCursorPos($x,$y) | Out-Null
    [SurfaceInput]::mouse_event(2,0,0,0,[UIntPtr]::Zero)
    [SurfaceInput]::mouse_event(4,0,0,0,[UIntPtr]::Zero)
  }
  "type" {
    $text = [string]$data.text
    if ($text.Length -gt 500) { throw "Text is too long." }
    $escaped = New-Object System.Text.StringBuilder
    $special = @{ "+"="{+}"; "^"="{^}"; "%"="{%}"; "~"="{~}"; "("="{(}"; ")"="{)}"; "{"="{{}"; "}"="{}}"; "["="{[}"; "]"="{]}" }
    foreach ($ch in $text.ToCharArray()) {
      if ($ch -eq "`r") { continue }
      if ($ch -eq "`n") { [void]$escaped.Append("{ENTER}"); continue }
      if ($ch -eq "`t") { [void]$escaped.Append("{TAB}"); continue }
      $s = [string]$ch
      if ($special.ContainsKey($s)) { [void]$escaped.Append($special[$s]) } else { [void]$escaped.Append($s) }
    }
    [System.Windows.Forms.SendKeys]::SendWait($escaped.ToString())
  }
  "key" {
    $keys = @{ ENTER="{ENTER}"; TAB="{TAB}"; ESC="{ESC}"; BACKSPACE="{BACKSPACE}"; UP="{UP}"; DOWN="{DOWN}"; LEFT="{LEFT}"; RIGHT="{RIGHT}" }
    $key = [string]$data.key
    if (-not $keys.ContainsKey($key)) { throw "Key is not allowed." }
    [System.Windows.Forms.SendKeys]::SendWait($keys[$key])
  }
  "scroll" {
    $amount = [int]$data.amount
    if ($amount -lt -5 -or $amount -gt 5 -or $amount -eq 0) { throw "Scroll amount is outside the allowed range." }
    $wheel = [Math]::Abs($amount) * 120
    if ($amount -lt 0) { $wheel = -$wheel }
    Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class SurfaceWheel {
 [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, int data, UIntPtr extra);
}
"@
    [SurfaceWheel]::mouse_event(0x0800,0,0,$wheel,[UIntPtr]::Zero)
  }
  default { throw "Action not allowed." }
}