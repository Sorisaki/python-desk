// Python Desk launcher for Windows: one double-click, a tray icon, no console.
//
// Build (the compiler ships with Windows, so no SDK is needed):
//   %WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /target:winexe /optimize+
//     /out:PythonDesk.exe /win32icon:python-desk.ico
//     /reference:System.Windows.Forms.dll /reference:System.Drawing.dll PythonDesk.cs
//
// What it does:
//   1. Run from anywhere else, it installs (or upgrades an older copy) in
//      %LOCALAPPDATA%\PythonDesk, adds Start menu and desktop shortcuts, and
//      starts that installed copy.
//   2. The first time, it downloads the bundled Node.js and the updater.
//   3. On every launch, on every shortcut re-launch while already running, on
//      manual "Check for Updates Now", and periodically in the background,
//      tools/desk-update.mjs brings app\ up to the latest GitHub release,
//      downloading only changed files. Offline, the copy on disk keeps running.
//      When this file changes in a release, the updater rebuilds PythonDesk.exe
//      and the launcher restarts into the new binary automatically.
//   4. It starts start.mjs (same 127.0.0.1 address, so saved progress stays) and
//      opens the browser. The tray icon offers Open, Check for Updates Now,
//      Open Update Log, and Quit.
//
// Keep to C# 5: the compiler that ships with Windows is that old.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Python Desk")]
[assembly: AssemblyProduct("Python Desk")]
[assembly: AssemblyDescription("Starts Python Desk and keeps it up to date from GitHub.")]
[assembly: AssemblyVersion("1.1.0.0")]
[assembly: AssemblyFileVersion("1.1.0.0")]

static class Launcher
{
    const string Repo = "Sorisaki/python-desk";
    const string Branch = "main";
    const string Subdir = "outputs/python-tutor";
    const int DefaultPollSeconds = 90;
    static readonly Version MinWakeVersion = new Version(1, 1, 0, 0);

    static readonly string CustomHome = Environment.GetEnvironmentVariable("PYTHON_DESK_HOME");

    public static readonly bool IsCustomHome = !string.IsNullOrWhiteSpace(CustomHome);

    public static readonly string Home = IsCustomHome
        ? Path.GetFullPath(CustomHome)
        : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PythonDesk");

    static readonly string InstanceSuffix = IsCustomHome ? "." + ShortHash(Home.ToLowerInvariant()) : "";

    public static string MutexName { get { return "Local\\PythonDesk.Launcher" + InstanceSuffix; } }
    public static string WakeEventName { get { return "Local\\PythonDesk.Wake" + InstanceSuffix; } }
    public static string QuitEventName { get { return "Local\\PythonDesk.Quit" + InstanceSuffix; } }

    public static string App { get { return Path.Combine(Home, "app"); } }
    public static string Node { get { return Path.Combine(App, "windows", "node.exe"); } }
    public static string UpdaterScript { get { return Path.Combine(App, "tools", "desk-update.mjs"); } }
    public static string Installed { get { return Path.Combine(Home, "PythonDesk.exe"); } }
    public static string LogFile { get { return Path.Combine(Home, "launcher.log"); } }

    public static bool SuppressBrowser
    {
        get { return Environment.GetEnvironmentVariable("PYTHON_DESK_NO_BROWSER") == "1"; }
    }

    public static int PollIntervalMs()
    {
        string raw = Environment.GetEnvironmentVariable("PYTHON_DESK_POLL_SECONDS");
        int seconds;
        if (!string.IsNullOrWhiteSpace(raw) && int.TryParse(raw.Trim(), out seconds))
        {
            if (seconds <= 0) return 0;
            return Math.Max(5, seconds) * 1000;
        }
        return DefaultPollSeconds * 1000;
    }

    static string ShortHash(string text)
    {
        using (SHA256 sha = SHA256.Create())
        {
            byte[] bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(text));
            StringBuilder hex = new StringBuilder(12);
            for (int i = 0; i < 6; i++) hex.Append(bytes[i].ToString("x2"));
            return hex.ToString();
        }
    }

    static Version GetExeVersion(string file)
    {
        try
        {
            FileVersionInfo info = FileVersionInfo.GetVersionInfo(file);
            if (!string.IsNullOrEmpty(info.FileVersion))
            {
                Version parsed;
                if (Version.TryParse(info.FileVersion.Trim(), out parsed)) return parsed;
            }
            return new Version(info.FileMajorPart, info.FileMinorPart, info.FileBuildPart, info.FilePrivatePart);
        }
        catch
        {
            return new Version(0, 0, 0, 0);
        }
    }

    [STAThread]
    static int Main(string[] args)
    {
        if (HasArg(args, "--version")) return 0;
        bool silent = HasArg(args, "--silent");
        bool waitRestart = HasArg(args, "--wait-restart");
        string notifyUpdated = ArgValue(args, "--notify-updated");

        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        string self = Application.ExecutablePath;
        if (!string.Equals(Path.GetFullPath(self), Path.GetFullPath(Installed), StringComparison.OrdinalIgnoreCase))
        {
            try
            {
                bool upgraded = Install(self);
                string forward = BuildForwardArgs(silent, upgraded || waitRestart, notifyUpdated);
                StartInstalled(forward);
            }
            catch (Exception error)
            {
                MessageBox.Show("Python Desk could not install itself in " + Home + ".\n\n" + error.Message,
                    "Python Desk", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }
            return 0;
        }

        using (Mutex mutex = new Mutex(false, MutexName))
        {
            bool acquired = false;
            try
            {
                acquired = mutex.WaitOne(waitRestart ? 10000 : 0, false);
            }
            catch (AbandonedMutexException)
            {
                acquired = true;
            }
            if (!acquired)
            {
                // Already running: wake a v1.1+ tray instance, or migrate a running legacy pre-1.1 launcher.
                if (TrySignalWake(500)) return 0;
                if (StopLegacyInstances())
                {
                    try
                    {
                        acquired = mutex.WaitOne(5000, false);
                    }
                    catch (AbandonedMutexException)
                    {
                        acquired = true;
                    }
                }
                if (!acquired)
                {
                    if (!SuppressBrowser && File.Exists(Node)) RunNode("start.mjs --open", false);
                    return 0;
                }
            }
            try
            {
                using (EventWaitHandle wakeEvent = new EventWaitHandle(false, EventResetMode.AutoReset, WakeEventName))
                using (EventWaitHandle quitEvent = new EventWaitHandle(false, EventResetMode.AutoReset, QuitEventName))
                {
                    SynchronizationContext.SetSynchronizationContext(new WindowsFormsSynchronizationContext());
                    using (Tray tray = new Tray(silent, notifyUpdated, wakeEvent, quitEvent))
                    {
                        Application.Run(tray);
                    }
                }
            }
            finally
            {
                try { mutex.ReleaseMutex(); } catch { }
            }
        }
        return 0;
    }

    static bool HasArg(string[] args, string flag)
    {
        for (int i = 0; i < args.Length; i++)
        {
            if (string.Equals(args[i], flag, StringComparison.OrdinalIgnoreCase)) return true;
        }
        return false;
    }

    static string ArgValue(string[] args, string flag)
    {
        for (int i = 0; i < args.Length - 1; i++)
        {
            if (string.Equals(args[i], flag, StringComparison.OrdinalIgnoreCase)) return args[i + 1];
        }
        return null;
    }

    public static string BuildForwardArgs(bool silent, bool waitRestart, string notifyUpdated)
    {
        StringBuilder sb = new StringBuilder();
        if (silent) sb.Append("--silent ");
        if (waitRestart) sb.Append("--wait-restart ");
        if (!string.IsNullOrEmpty(notifyUpdated))
        {
            sb.Append("--notify-updated \"");
            sb.Append(notifyUpdated.Replace("\"", ""));
            sb.Append("\" ");
        }
        return sb.ToString().Trim();
    }

    public static void StartInstalled(string arguments)
    {
        ProcessStartInfo info = new ProcessStartInfo(Installed, arguments ?? "");
        info.WorkingDirectory = Home;
        info.UseShellExecute = false;
        Process.Start(info);
    }

    static bool SignalEvent(string name)
    {
        try
        {
            using (EventWaitHandle handle = EventWaitHandle.OpenExisting(name))
            {
                handle.Set();
                return true;
            }
        }
        catch
        {
            return false;
        }
    }

    static bool EventExists(string name)
    {
        try
        {
            using (EventWaitHandle handle = EventWaitHandle.OpenExisting(name))
            {
                return handle != null;
            }
        }
        catch
        {
            return false;
        }
    }

    static bool TrySignalWake(int timeoutMs)
    {
        int waited = 0;
        while (true)
        {
            if (SignalEvent(WakeEventName)) return true;
            if (waited >= timeoutMs) return false;
            Thread.Sleep(50);
            waited += 50;
        }
    }

    static void WaitForMutexRelease(int timeoutMs)
    {
        try
        {
            using (Mutex probe = new Mutex(false, MutexName))
            {
                bool free = false;
                try { free = probe.WaitOne(timeoutMs, false); }
                catch (AbandonedMutexException) { free = true; }
                if (free)
                {
                    try { probe.ReleaseMutex(); } catch { }
                }
            }
        }
        catch { }
    }

    // Stops any running pre-1.1 PythonDesk.exe for this install directory that lacks
    // Wake/Quit events so an upgrade can replace it and take over the tray mutex.
    static bool StopLegacyInstances()
    {
        if (EventExists(WakeEventName) || EventExists(QuitEventName)) return false;
        bool stoppedAny = false;
        string installedPath = Path.GetFullPath(Installed);
        string oldPath = installedPath + ".old";
        bool legacyOldOnDisk = File.Exists(oldPath) && GetExeVersion(oldPath) < MinWakeVersion;
        int selfPid = Process.GetCurrentProcess().Id;
        Process[] all;
        try { all = Process.GetProcesses(); }
        catch { return false; }

        foreach (Process proc in all)
        {
            try
            {
                if (proc.Id == selfPid) continue;
                if (!proc.ProcessName.StartsWith("PythonDesk", StringComparison.OrdinalIgnoreCase)) continue;
                string exePath = proc.MainModule != null ? Path.GetFullPath(proc.MainModule.FileName) : "";
                if (!string.Equals(exePath, installedPath, StringComparison.OrdinalIgnoreCase) &&
                    !string.Equals(exePath, oldPath, StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }
                if (GetExeVersion(exePath) >= MinWakeVersion && !legacyOldOnDisk) continue;
                proc.Kill();
                proc.WaitForExit(5000);
                stoppedAny = true;
            }
            catch { }
            finally
            {
                try { proc.Dispose(); } catch { }
            }
        }
        if (stoppedAny && File.Exists(Node) && File.Exists(Path.Combine(App, "start.mjs")))
        {
            try
            {
                Process stop = RunNode("start.mjs --stop", false);
                stop.WaitForExit(10000);
            }
            catch { }
        }
        return stoppedAny;
    }

    static bool Install(string self)
    {
        Directory.CreateDirectory(Home);
        bool upgraded = false;
        bool shouldCopy = !File.Exists(Installed);
        if (!shouldCopy)
        {
            Version selfVer = GetExeVersion(self);
            Version installedVer = GetExeVersion(Installed);
            if (selfVer > installedVer) shouldCopy = true;
        }
        if (shouldCopy)
        {
            if (File.Exists(Installed))
            {
                // Ask any running v1.1+ copy to quit cleanly, or stop a running pre-1.1 legacy copy.
                if (SignalEvent(QuitEventName))
                {
                    WaitForMutexRelease(5000);
                }
                else if (StopLegacyInstances())
                {
                    WaitForMutexRelease(5000);
                }
                upgraded = true;
            }
            CopyReplacing(self, Installed);
            // The person already chose to run this download; don't warn again for the installed copy.
            DeleteFile(Installed + ":Zone.Identifier");
        }
        if (!IsCustomHome)
        {
            Shortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Python Desk.lnk"));
            Shortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Python Desk.lnk"));
        }
        return upgraded;
    }

    static void CopyReplacing(string source, string target)
    {
        try
        {
            File.Copy(source, target, true);
        }
        catch (Exception error)
        {
            if (!(error is IOException) && !(error is UnauthorizedAccessException)) throw;
            string old = target + ".old";
            try { if (File.Exists(old)) File.Delete(old); } catch { }
            File.Move(target, old);
            File.Copy(source, target, true);
        }
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    static extern bool DeleteFile(string name);

    static void Shortcut(string link)
    {
        try
        {
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            object shell = Activator.CreateInstance(shellType);
            object shortcut = shellType.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { link });
            Type type = shortcut.GetType();
            type.InvokeMember("TargetPath", BindingFlags.SetProperty, null, shortcut, new object[] { Installed });
            type.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, shortcut, new object[] { Home });
            type.InvokeMember("IconLocation", BindingFlags.SetProperty, null, shortcut, new object[] { Installed + ",0" });
            type.InvokeMember("Description", BindingFlags.SetProperty, null, shortcut, new object[] { "Study Python, C++, Maths and Physics" });
            type.InvokeMember("Save", BindingFlags.InvokeMethod, null, shortcut, null);
        }
        catch
        {
            // A missing shortcut is not worth stopping for.
        }
    }

    public static Process RunNode(string arguments, bool capture)
    {
        ProcessStartInfo info = new ProcessStartInfo(Node, arguments);
        info.WorkingDirectory = App;
        info.UseShellExecute = false;
        info.CreateNoWindow = true;
        if (capture)
        {
            info.RedirectStandardOutput = true;
            info.RedirectStandardError = true;
            info.StandardOutputEncoding = Encoding.UTF8;
            info.StandardErrorEncoding = Encoding.UTF8;
        }
        return Process.Start(info);
    }

    // First run only: fetch Node.js and the updater; the updater then checks every file.
    public static void Bootstrap(Action<string> status)
    {
        ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
        string rawBase = Environment.GetEnvironmentVariable("PYTHON_DESK_RAW");
        if (string.IsNullOrWhiteSpace(rawBase)) rawBase = "https://raw.githubusercontent.com";
        rawBase = rawBase.TrimEnd('/');
        string repo = Environment.GetEnvironmentVariable("PYTHON_DESK_REPO");
        if (string.IsNullOrWhiteSpace(repo)) repo = Repo;
        string branch = Environment.GetEnvironmentVariable("PYTHON_DESK_BRANCH");
        if (string.IsNullOrWhiteSpace(branch)) branch = Branch;

        string[] files = { "tools/desk-update.mjs", "windows/node.exe" };
        foreach (string file in files)
        {
            string target = Path.Combine(App, file.Replace('/', Path.DirectorySeparatorChar));
            if (File.Exists(target)) continue;
            status("Downloading Python Desk: " + Path.GetFileName(file));
            Directory.CreateDirectory(Path.GetDirectoryName(target));
            using (WebClient client = new WebClient())
            {
                client.Headers.Add("User-Agent", "python-desk-launcher");
                string url = rawBase + "/" + repo + "/" + branch + "/" + Subdir + "/" + file;
                client.DownloadFile(url, target + ".download");
            }
            if (File.Exists(target)) File.Delete(target);
            File.Move(target + ".download", target);
        }
    }

    public static void TrimLog()
    {
        try
        {
            FileInfo info = new FileInfo(LogFile);
            if (!info.Exists || info.Length <= 262144) return;
            string text = File.ReadAllText(LogFile, Encoding.UTF8);
            int keep = Math.Min(65536, text.Length);
            int start = text.IndexOf('\n', text.Length - keep);
            if (start < 0 || start + 1 >= text.Length) start = text.Length - keep;
            else start += 1;
            File.WriteAllText(LogFile, text.Substring(start), Encoding.UTF8);
        }
        catch { }
    }

    public static void CleanOld(string folder)
    {
        if (!Directory.Exists(folder)) return;
        foreach (string old in Directory.GetFiles(folder, "*.old", SearchOption.AllDirectories))
        {
            try { File.Delete(old); } catch { }
        }
    }
}

class UpdateOutcome
{
    public int ExitCode;
    public string Result;
    public string Version;
    public bool LauncherRebuilt;
}

class Tray : ApplicationContext
{
    readonly NotifyIcon icon = new NotifyIcon();
    readonly SynchronizationContext ui = SynchronizationContext.Current;
    readonly StringBuilder log = new StringBuilder();
    readonly ToolStripMenuItem versionItem = new ToolStripMenuItem("Python Desk");
    readonly ToolStripMenuItem checkItem = new ToolStripMenuItem("Check for Updates Now");
    readonly EventWaitHandle wakeEvent;
    readonly EventWaitHandle quitEvent;
    readonly AutoResetEvent checkNowEvent = new AutoResetEvent(false);
    readonly bool startSilent;
    readonly string startupNotifyVersion;
    readonly Thread worker;

    Process server;
    Process updater;
    string currentVersion = "";
    string runningUrl = "";
    volatile bool quitting;
    volatile bool updating;
    volatile bool relaunchRequested;

    public Tray(bool silent, string notifyUpdated, EventWaitHandle wake, EventWaitHandle quit)
    {
        startSilent = silent;
        startupNotifyVersion = notifyUpdated;
        wakeEvent = wake;
        quitEvent = quit;

        icon.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        ContextMenuStrip menu = new ContextMenuStrip();
        versionItem.Enabled = false;
        menu.Items.Add(versionItem);

        ToolStripMenuItem openItem = new ToolStripMenuItem("Open Python Desk", null, delegate { Open(); });
        openItem.Font = new Font(openItem.Font, FontStyle.Bold);
        menu.Items.Add(openItem);

        checkItem.Click += delegate { checkNowEvent.Set(); };
        menu.Items.Add(checkItem);

        menu.Items.Add(new ToolStripSeparator());
        menu.Items.Add("Open Update Log", null, delegate { OpenLog(); });
        menu.Items.Add("Quit Python Desk", null, delegate { Quit(); });

        icon.ContextMenuStrip = menu;
        icon.DoubleClick += delegate { Open(); };
        icon.BalloonTipClicked += delegate { Open(); };
        SetStatus("Starting");
        icon.Visible = true;

        worker = new Thread(RunLoop);
        worker.IsBackground = true;
        worker.Start();
    }

    void SetStatus(string text)
    {
        string label = "Python Desk: " + text;
        if (label.Length > 63) label = label.Substring(0, 60) + "...";
        ui.Post(delegate
        {
            if (!quitting) icon.Text = label;
        }, null);
    }

    void SetVersion(string version)
    {
        if (string.IsNullOrEmpty(version)) return;
        currentVersion = version;
        ui.Post(delegate
        {
            if (!quitting) versionItem.Text = "Python Desk " + version;
        }, null);
    }

    void SetChecking(bool busy)
    {
        ui.Post(delegate
        {
            if (!quitting)
            {
                checkItem.Enabled = !busy;
                checkItem.Text = busy ? "Checking for Updates..." : "Check for Updates Now";
            }
        }, null);
    }

    void Notify(string title, string text)
    {
        if (Launcher.SuppressBrowser) return;
        ui.Post(delegate
        {
            if (!quitting && icon.Visible)
            {
                try { icon.ShowBalloonTip(5000, title, text, ToolTipIcon.Info); } catch { }
            }
        }, null);
    }

    void RestoreRunningStatus()
    {
        if (!string.IsNullOrEmpty(runningUrl))
        {
            string suffix = string.IsNullOrEmpty(currentVersion) ? runningUrl : currentVersion + " at " + runningUrl;
            SetStatus(suffix);
        }
        else if (!string.IsNullOrEmpty(currentVersion))
        {
            SetStatus(currentVersion);
        }
        else
        {
            SetStatus("Running");
        }
    }

    void Record(string line)
    {
        if (line == null) return;
        lock (log)
        {
            log.AppendLine(line);
            if (log.Length > 8000) log.Remove(0, log.Length - 8000);
        }
        try { File.AppendAllText(Launcher.LogFile, DateTime.Now.ToString("s") + " " + line + Environment.NewLine); } catch { }
    }

    void Fail(string message)
    {
        string details;
        lock (log) details = log.ToString();
        ui.Post(delegate
        {
            if (!Launcher.SuppressBrowser)
            {
                MessageBox.Show(message + (details.Length > 0 ? "\n\n" + details : ""), "Python Desk",
                    MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
            Exit();
        }, null);
    }

    void RunLoop()
    {
        try
        {
            Launcher.TrimLog();
            Launcher.CleanOld(Launcher.Home);
            if (!File.Exists(Launcher.Node) || !File.Exists(Launcher.UpdaterScript))
            {
                try
                {
                    Launcher.Bootstrap(SetStatus);
                }
                catch (Exception error)
                {
                    Record(error.Message);
                    Fail("Python Desk needs an internet connection the first time it starts, to download the app from GitHub.");
                    return;
                }
            }

            if (!RunUpdateCycle(!startSilent, false, true)) return;
            if (relaunchRequested) return;

            if (!string.IsNullOrEmpty(startupNotifyVersion))
            {
                Notify("Python Desk updated",
                    "Now running " + startupNotifyVersion + ". Reload your browser tab to use the latest version.");
            }

            WaitHandle[] handles = new WaitHandle[] { quitEvent, wakeEvent, checkNowEvent };
            int pollMs = Launcher.PollIntervalMs();
            int timeout = pollMs > 0 ? pollMs : Timeout.Infinite;
            while (!quitting && !relaunchRequested)
            {
                int signaled = WaitHandle.WaitAny(handles, timeout);
                if (quitting) break;
                if (signaled == 0)
                {
                    ui.Post(delegate { Quit(); }, null);
                    break;
                }
                if (signaled == 1)
                {
                    // User re-launched the shortcut or executable: check for updates and open the browser.
                    RunUpdateCycle(true, false, false);
                }
                else if (signaled == 2)
                {
                    // User clicked "Check for Updates Now" in the tray menu.
                    RunUpdateCycle(false, true, false);
                }
                else if (signaled == WaitHandle.WaitTimeout)
                {
                    // Automatic background check for newly merged PR releases.
                    RunUpdateCycle(false, false, false);
                }
            }
        }
        catch (Exception error)
        {
            if (quitting || relaunchRequested) return;
            Record(error.ToString());
            Fail("Python Desk could not start.");
        }
    }

    UpdateOutcome ExecuteUpdater()
    {
        UpdateOutcome outcome = new UpdateOutcome();
        Process proc = Launcher.RunNode("\"tools\\desk-update.mjs\" --dir \"" + Launcher.Home + "\"", true);
        updater = proc;
        proc.ErrorDataReceived += delegate(object sender, DataReceivedEventArgs e) { Record(e.Data); };
        proc.BeginErrorReadLine();
        string line;
        while ((line = proc.StandardOutput.ReadLine()) != null)
        {
            Record(line);
            if (line.StartsWith("status: ")) SetStatus(line.Substring(8));
            else if (line.StartsWith("version: ")) outcome.Version = line.Substring(9).Trim();
            else if (line == "launcher-rebuilt: true") outcome.LauncherRebuilt = true;
            else if (line.StartsWith("result: ")) outcome.Result = line.Substring(8).Trim();
        }
        proc.WaitForExit();
        outcome.ExitCode = proc.ExitCode;
        if (ReferenceEquals(updater, proc)) updater = null;
        return outcome;
    }

    bool RunUpdateCycle(bool openBrowser, bool notifyIfCurrent, bool initialStart)
    {
        updating = true;
        SetChecking(true);
        if (initialStart || openBrowser || notifyIfCurrent) SetStatus("Checking for updates");

        UpdateOutcome outcome;
        try
        {
            outcome = ExecuteUpdater();
        }
        catch (Exception error)
        {
            Record("Updater error: " + error.Message);
            outcome = new UpdateOutcome { ExitCode = 2, Result = "failed" };
        }
        finally
        {
            SetChecking(false);
        }

        if (quitting)
        {
            updating = false;
            return false;
        }

        if (!string.IsNullOrEmpty(outcome.Version)) SetVersion(outcome.Version);
        Launcher.CleanOld(Launcher.App);

        if (initialStart && (outcome.ExitCode != 0 || !File.Exists(Path.Combine(Launcher.App, "start.mjs"))))
        {
            updating = false;
            Fail("Python Desk could not be downloaded. Check the internet connection and start it again.");
            return false;
        }

        if (outcome.LauncherRebuilt)
        {
            Record("Launcher rebuilt; restarting into the new PythonDesk.exe.");
            relaunchRequested = true;
            StopServer();
            updating = false;
            string notifyVer = (!initialStart && outcome.Result == "updated") ? outcome.Version : null;
            string args = Launcher.BuildForwardArgs(!openBrowser, true, notifyVer);
            try
            {
                Launcher.StartInstalled(args);
            }
            catch (Exception error)
            {
                Record("Could not relaunch rebuilt PythonDesk.exe: " + error.Message);
            }
            ui.Post(delegate { Exit(); }, null);
            return false;
        }

        if (outcome.Result == "updated")
        {
            // desk-update.mjs already stopped start.mjs before swapping files; clear any stale handle.
            StopServer();
            StartServer(openBrowser);
            updating = false;
            if (!initialStart)
            {
                string verLabel = string.IsNullOrEmpty(currentVersion) ? "the latest release" : currentVersion;
                Notify("Python Desk updated",
                    "Updated to " + verLabel + ". Reload your browser tab to use the latest version.");
            }
            return true;
        }

        // No new files installed: keep the running server untouched, or start it if not running yet.
        bool serverAlive = server != null && !server.HasExited;
        if (!serverAlive)
        {
            StartServer(openBrowser);
        }
        else if (openBrowser && !Launcher.SuppressBrowser)
        {
            Launcher.RunNode("start.mjs --open", false);
        }
        updating = false;
        RestoreRunningStatus();

        if (notifyIfCurrent)
        {
            if (outcome.Result == "current")
            {
                string verLabel = string.IsNullOrEmpty(currentVersion) ? "Python Desk" : "Python Desk " + currentVersion;
                Notify("Up to date", verLabel + " is already on the latest release.");
            }
            else
            {
                Notify("Could not check for updates", "GitHub could not be reached. Python Desk is still running locally.");
            }
        }
        return true;
    }

    void StartServer(bool openBrowser)
    {
        if (quitting) return;
        bool shouldOpen = openBrowser && !Launcher.SuppressBrowser;
        SetStatus(shouldOpen ? "Opening" : "Starting");
        Process proc = Launcher.RunNode(shouldOpen ? "start.mjs --open" : "start.mjs", true);
        server = proc;
        proc.EnableRaisingEvents = true;
        proc.OutputDataReceived += delegate(object sender, DataReceivedEventArgs e)
        {
            Record(e.Data);
            if (e.Data != null && (e.Data.StartsWith("Python Desk is ready at ") || e.Data.StartsWith("Python Desk is already running at ")))
            {
                runningUrl = e.Data.Substring(e.Data.LastIndexOf(' ') + 1);
                RestoreRunningStatus();
            }
        };
        proc.ErrorDataReceived += delegate(object sender, DataReceivedEventArgs e) { Record(e.Data); };
        proc.Exited += delegate
        {
            // Exit code 0 means another copy was already serving; ignore stops during updates or shutdown.
            if (!quitting && !updating && ReferenceEquals(server, proc) && proc.ExitCode != 0)
            {
                Fail("Python Desk stopped unexpectedly.");
            }
        };
        proc.BeginOutputReadLine();
        proc.BeginErrorReadLine();
    }

    void StopServer()
    {
        Process proc = server;
        server = null;
        try
        {
            if (File.Exists(Launcher.Node) && File.Exists(Path.Combine(Launcher.App, "start.mjs")))
            {
                Process stop = Launcher.RunNode("start.mjs --stop", false);
                stop.WaitForExit(10000);
            }
        }
        catch { }
        try
        {
            if (proc != null && !proc.HasExited)
            {
                proc.Kill();
                proc.WaitForExit(5000);
            }
        }
        catch { }
    }

    void Open()
    {
        if (!Launcher.SuppressBrowser && File.Exists(Launcher.Node)) Launcher.RunNode("start.mjs --open", false);
    }

    void OpenLog()
    {
        try
        {
            if (File.Exists(Launcher.LogFile))
            {
                ProcessStartInfo info = new ProcessStartInfo(Launcher.LogFile);
                info.UseShellExecute = true;
                Process.Start(info);
            }
        }
        catch { }
    }

    void Quit()
    {
        if (quitting) return;
        quitting = true;
        icon.Visible = false;
        try { quitEvent.Set(); } catch { }
        try
        {
            StopServer();
            // The updater only swaps files after every download is verified, and the next run
            // re-downloads anything whose hash still differs, so stopping it is safe. Wait for it
            // to be gone before the single-instance guard is released.
            Process runningUpdater = updater;
            if (runningUpdater != null && !runningUpdater.HasExited)
            {
                runningUpdater.Kill();
                runningUpdater.WaitForExit(10000);
            }
            if (worker != null && worker.IsAlive && Thread.CurrentThread != worker)
            {
                worker.Join(3000);
            }
        }
        catch { }
        Exit();
    }

    void Exit()
    {
        icon.Visible = false;
        icon.Dispose();
        ExitThread();
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing)
        {
            try { icon.Dispose(); } catch { }
            try { checkNowEvent.Dispose(); } catch { }
        }
        base.Dispose(disposing);
    }
}
