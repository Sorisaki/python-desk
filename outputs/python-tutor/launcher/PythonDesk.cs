// Python Desk launcher for Windows: one double-click, a tray icon, no console.
//
// Build (the compiler ships with Windows, so no SDK is needed):
//   %WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /target:winexe /optimize+
//     /out:PythonDesk.exe /win32icon:python-desk.ico
//     /reference:System.Windows.Forms.dll /reference:System.Drawing.dll PythonDesk.cs
//
// What it does:
//   1. Run from anywhere else, it copies itself to %LOCALAPPDATA%\PythonDesk,
//      adds Start menu and desktop shortcuts, and starts that copy.
//   2. The first time, it downloads the bundled Node.js and the updater.
//   3. Every launch, tools/desk-update.mjs brings app\ up to the latest GitHub
//      release, downloading only changed files. Offline, the copy on disk starts.
//      When this file changes in a release, the updater rebuilds the launcher.
//   4. It starts start.mjs (same 127.0.0.1 address, so saved progress stays) and
//      opens the browser. The tray icon offers Open and Quit.
//
// Keep to C# 5: the compiler that ships with Windows is that old.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Python Desk")]
[assembly: AssemblyProduct("Python Desk")]
[assembly: AssemblyDescription("Starts Python Desk and keeps it up to date from GitHub.")]

static class Launcher
{
    const string Repo = "Sorisaki/python-desk";
    const string Branch = "main";
    const string Subdir = "outputs/python-tutor";

    public static readonly string Home = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PythonDesk");
    public static string App { get { return Path.Combine(Home, "app"); } }
    public static string Node { get { return Path.Combine(App, "windows", "node.exe"); } }
    public static string Installed { get { return Path.Combine(Home, "PythonDesk.exe"); } }

    [STAThread]
    static int Main(string[] args)
    {
        if (args.Length > 0 && args[0] == "--version") return 0;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        string self = Application.ExecutablePath;
        if (!string.Equals(Path.GetFullPath(self), Path.GetFullPath(Installed), StringComparison.OrdinalIgnoreCase))
        {
            try
            {
                Install(self);
                Process.Start(Installed);
            }
            catch (Exception error)
            {
                MessageBox.Show("Python Desk could not install itself in " + Home + ".\n\n" + error.Message,
                    "Python Desk", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }
            return 0;
        }
        bool first;
        using (Mutex mutex = new Mutex(true, "Local\\PythonDesk.Launcher", out first))
        {
            if (!first)
            {
                // Already running: just open the browser at the running app.
                if (File.Exists(Node)) RunNode("start.mjs --open", false);
                return 0;
            }
            SynchronizationContext.SetSynchronizationContext(new WindowsFormsSynchronizationContext());
            Application.Run(new Tray());
        }
        return 0;
    }

    static void Install(string self)
    {
        Directory.CreateDirectory(Home);
        // Keep a launcher that the updater rebuilt; a download only fills a missing one.
        if (!File.Exists(Installed))
        {
            File.Copy(self, Installed);
            // The person already chose to run this download; don't warn again for the installed copy.
            DeleteFile(Installed + ":Zone.Identifier");
        }
        Shortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Python Desk.lnk"));
        Shortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Python Desk.lnk"));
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
        string[] files = { "tools/desk-update.mjs", "windows/node.exe" };
        foreach (string file in files)
        {
            status("Downloading Python Desk: " + Path.GetFileName(file));
            string target = Path.Combine(App, file.Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(target));
            using (WebClient client = new WebClient())
            {
                client.Headers.Add("User-Agent", "python-desk-launcher");
                string url = "https://raw.githubusercontent.com/" + Repo + "/" + Branch + "/" + Subdir + "/" + file;
                client.DownloadFile(url, target + ".download");
            }
            if (File.Exists(target)) File.Delete(target);
            File.Move(target + ".download", target);
        }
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

class Tray : ApplicationContext
{
    readonly NotifyIcon icon = new NotifyIcon();
    readonly SynchronizationContext ui = SynchronizationContext.Current;
    readonly StringBuilder log = new StringBuilder();
    Process server;
    Process updater;
    volatile bool quitting;

    public Tray()
    {
        icon.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        ContextMenuStrip menu = new ContextMenuStrip();
        menu.Items.Add("Open Python Desk", null, delegate { Open(); });
        menu.Items.Add("Quit Python Desk", null, delegate { Quit(); });
        icon.ContextMenuStrip = menu;
        icon.DoubleClick += delegate { Open(); };
        SetStatus("Starting");
        icon.Visible = true;
        Thread worker = new Thread(Start);
        worker.IsBackground = true;
        worker.Start();
    }

    void SetStatus(string text)
    {
        string label = "Python Desk: " + text;
        if (label.Length > 63) label = label.Substring(0, 60) + "...";
        ui.Post(delegate { icon.Text = label; }, null);
    }

    void Record(string line)
    {
        if (line == null) return;
        lock (log)
        {
            log.AppendLine(line);
            if (log.Length > 8000) log.Remove(0, log.Length - 8000);
        }
        try { File.AppendAllText(Path.Combine(Launcher.Home, "launcher.log"), DateTime.Now.ToString("s") + " " + line + Environment.NewLine); } catch { }
    }

    void Fail(string message)
    {
        string details;
        lock (log) details = log.ToString();
        ui.Post(delegate
        {
            MessageBox.Show(message + (details.Length > 0 ? "\n\n" + details : ""), "Python Desk",
                MessageBoxButtons.OK, MessageBoxIcon.Error);
            Exit();
        }, null);
    }

    void Start()
    {
        try
        {
            Launcher.CleanOld(Launcher.Home);
            if (!File.Exists(Launcher.Node))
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
            SetStatus("Checking for updates");
            updater = Launcher.RunNode("\"tools\\desk-update.mjs\" --dir \"" + Launcher.Home + "\"", true);
            updater.ErrorDataReceived += delegate(object sender, DataReceivedEventArgs e) { Record(e.Data); };
            updater.BeginErrorReadLine();
            string line;
            while ((line = updater.StandardOutput.ReadLine()) != null)
            {
                Record(line);
                if (line.StartsWith("status: ")) SetStatus(line.Substring(8));
            }
            updater.WaitForExit();
            if (quitting) return;
            if (updater.ExitCode != 0 || !File.Exists(Path.Combine(Launcher.App, "start.mjs")))
            {
                Fail("Python Desk could not be downloaded. Check the internet connection and start it again.");
                return;
            }
            Launcher.CleanOld(Launcher.App);
            SetStatus("Opening");
            if (quitting) return;
            server = Launcher.RunNode("start.mjs --open", true);
            server.EnableRaisingEvents = true;
            server.OutputDataReceived += delegate(object sender, DataReceivedEventArgs e)
            {
                Record(e.Data);
                if (e.Data != null && (e.Data.StartsWith("Python Desk is ready at ") || e.Data.StartsWith("Python Desk is already running at ")))
                    SetStatus("Running at " + e.Data.Substring(e.Data.LastIndexOf(' ') + 1));
            };
            server.ErrorDataReceived += delegate(object sender, DataReceivedEventArgs e) { Record(e.Data); };
            server.Exited += delegate
            {
                // Exit code 0 means another copy was already serving; the tray stays to Open or Quit it.
                if (!quitting && server.ExitCode != 0) Fail("Python Desk stopped unexpectedly.");
            };
            server.BeginOutputReadLine();
            server.BeginErrorReadLine();
        }
        catch (Exception error)
        {
            Record(error.ToString());
            Fail("Python Desk could not start.");
        }
    }

    void Open()
    {
        if (File.Exists(Launcher.Node)) Launcher.RunNode("start.mjs --open", false);
    }

    void Quit()
    {
        quitting = true;
        icon.Visible = false;
        try
        {
            if (File.Exists(Launcher.Node))
            {
                Process stop = Launcher.RunNode("start.mjs --stop", false);
                stop.WaitForExit(10000);
            }
            if (server != null && !server.HasExited) server.Kill();
            // The updater only swaps files after every download is verified, and the next run
            // re-downloads anything whose hash still differs, so stopping it is safe. Wait for it
            // to be gone before the single-instance guard is released.
            if (updater != null && !updater.HasExited)
            {
                updater.Kill();
                updater.WaitForExit(10000);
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
}
