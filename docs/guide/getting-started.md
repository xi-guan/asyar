# Getting Started

> Install Asyar, finish first-run setup, and run your first search.

![The Asyar launcher open with a search query](../images/getting-started-hero.png)
_Figure: the Asyar launcher, opened with the global hotkey._

## Install

Download the latest release for your operating system from [asyar.org](https://asyar.org) and run the installer.

- **macOS:** Open the `.dmg`, drag Asyar to your Applications folder, then open it. Because Asyar is not yet on the Mac App Store, macOS may show a security prompt the first time — open **System Settings → Privacy & Security** and click **Open Anyway**.
- **Windows / Linux:** Run the downloaded installer and follow the on-screen steps.

Once Asyar starts, a small icon appears in the menu bar (macOS) or system tray (Windows/Linux) to confirm it is running.

## First-run setup (hotkey, accessibility)

Asyar starts in the background. Press the default hotkey `⌥Space` (`Alt+Space` on Windows and Linux) to open the launcher. Everything else is in Settings:

- **Global hotkey** — Change it in **Settings → General**.
- **Accessibility access (macOS only)** — Asyar uses the Accessibility API to paste text snippets and capture your selected text. Text expansion won't work until you grant it. The access rows are in **Settings → Privacy & Permissions**.
- **Theme and window mode** — Pick both in **Settings → Appearance**. More themes are in the extension store.
- **AI** — Connect a provider in **Settings → AI**.

If you're switching from Raycast, see [Import from Raycast](./features/raycast-import.md). To learn Asyar step by step, open the [Walkthrough](./features/walkthrough.md).

## Your global hotkey

The global hotkey shows or hides Asyar from anywhere on your computer — even when Asyar is not the active app. It works system-wide, so you do not need to switch apps first.

To change your hotkey, open **Settings → General** (or **Settings → Shortcuts**) and click inside the shortcut recorder. Press your new combination and click **Save**.

Asyar supports:

- **Modifier combinations**: For example `⌥Space`, `⌘Space`, or `Ctrl+Alt+Space`.
- **Hyper Key combinations (`✦`)**: Using all four modifiers (`Ctrl + Alt + Shift + Cmd/Super`) displays as the clean `✦` glyph.
- **Standalone function keys (`F1`–`F24`) & Copilot key**: Function keys (including extended function keys like `F13`–`F24` and the Windows Copilot key `F23`) can be assigned directly without any modifier keys. This allows you to use remapped keys (such as `Caps Lock` mapped to `F16` via Karabiner-Elements or PowerToys), hardware macro pads, or Stream Decks as dedicated one-tap launcher triggers.
- **Typing protection**: Standard alphanumeric characters (`A–Z`, `0–9`, space, punctuation) strictly require at least one modifier key so that normal typing in other applications is never intercepted.

> **Linux (Wayland) Users:** Wayland compositors do not allow background apps to capture global hotkeys directly. Instead, bind a custom shortcut in your desktop settings (GNOME, KDE Plasma, Hyprland, Sway) to run the `asyar` command. Re-running `asyar` automatically toggles the visibility of the running instance. See [Troubleshooting](./troubleshooting.md#the-hotkey-doesnt-open-asyar) for step-by-step instructions.

If the hotkey stops working, see [Troubleshooting](./troubleshooting.md) for common causes.

## Your first search

Press the hotkey you chose during setup. The Asyar window appears in the centre of your screen with the search bar ready.

Start typing anything — an app name, a command, a URL, or a calculation. Results appear instantly as you type. Use `↑` and `↓` to move between results, then press `Enter` to run the selected one.

A few things to try right away:

- Type an app name (for example, "Safari") and press `Enter` to launch it.
- Type a URL (for example, "github.com") and press `Enter` to open it in your browser.
- Type a simple calculation (for example, "12 * 7") and see the answer in the results list.
- Press `⌘K` with any result selected to open the **action panel** and see what else you can do with that item.
- Press `Esc` to step back: it clears your search, closes anything you've opened, and finally hides Asyar.

Once you are comfortable with the basics, explore [The Basics](./the-basics.md) to learn how results are ranked, how the action panel works, and how to use the AI chip.

## Related

- [The Basics](./the-basics.md)
- [Import from Raycast](./features/raycast-import.md)
- [Keyboard Shortcuts](./keyboard-shortcuts.md)
- [Settings](./settings.md)
- [Troubleshooting](./troubleshooting.md)
