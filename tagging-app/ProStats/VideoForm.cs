using System;
using System.Drawing;
using System.Windows.Forms;

namespace ProStats
{
    public partial class VideoForm : Form, IMessageFilter
    {
        private const int WM_MOUSEWHEEL = 0x020A;
        private const int WM_KEYDOWN = 0x0100;
        private const int WM_SYSKEYDOWN = 0x0104;
        private const double WheelSeekStepSeconds = 2.0; // per wheel notch

        public Form1 MainForm { get; set; }

        public VideoForm()
        {
            InitializeComponent();
            this.KeyPreview = true;
            Application.AddMessageFilter(this);
        }

        public AxWMPLib.AxWindowsMediaPlayer VideoPlayer => axWindowsMediaPlayer1;

        private void axWindowsMediaPlayer1_Enter(object sender, EventArgs e)
        {
        }

        protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
        {
            // Kept as-is: still handles keys for any plain WinForms control on
            // this form. It will NOT fire while the WMP ActiveX control itself
            // has focus — see PreFilterKeyMessage below for why, and for the
            // actual fix for that case.
            if (MainForm != null && MainForm.HandleGlobalShortcut(keyData))
                return true;
            return base.ProcessCmdKey(ref msg, keyData);
        }

        public bool PreFilterMessage(ref Message m)
        {
            if (m.Msg == WM_KEYDOWN || m.Msg == WM_SYSKEYDOWN)
            {
                return PreFilterKeyMessage(ref m);
            }

            if (m.Msg != WM_MOUSEWHEEL) return false;
            Rectangle videoScreenBounds = new Rectangle(this.PointToScreen(Point.Empty), this.ClientSize);
            if (!videoScreenBounds.Contains(Cursor.Position)) return false;
            if (VideoPlayer == null || string.IsNullOrEmpty(VideoPlayer.URL)) return true;
            int wParam = unchecked((int)(long)m.WParam);
            short wheelDelta = (short)(wParam >> 16);
            double newTime = VideoPlayer.Ctlcontrols.currentPosition +
                (wheelDelta > 0 ? WheelSeekStepSeconds : -WheelSeekStepSeconds);
            VideoPlayer.Ctlcontrols.currentPosition = Math.Max(0, newTime);
            return true; // consumed — prevents WMP's own default wheel behavior (e.g. volume)
        }

        /// <summary>
        /// WMP is a hosted ActiveX control. While it (or its internal child window)
        /// is UI-active, keystrokes are intercepted by the ActiveX control's own
        /// IOleInPlaceActiveObject.TranslateAccelerator handling before they ever
        /// reach VideoForm.ProcessCmdKey — so MainForm.HandleGlobalShortcut is
        /// silently never called for as long as the video has focus. This is the
        /// exact same reason the mouse-wheel handler above can't use a normal
        /// MouseWheel event and has to use this Application-level IMessageFilter
        /// instead: PreFilterMessage runs earlier in the message pump than the
        /// ActiveX control's own interception.
        ///
        /// So we intercept WM_KEYDOWN/WM_SYSKEYDOWN here the same way, scoped to
        /// this form, and route them through the SAME HandleGlobalShortcut used
        /// by Form1 and VideoForm.ProcessCmdKey — no shortcut logic is duplicated.
        /// </summary>
        private bool PreFilterKeyMessage(ref Message m)
        {
            if (MainForm == null) return false;

            // Only handle keys aimed at this VideoForm (its own controls or the
            // WMP ActiveX's internal child window) — never swallow keys meant
            // for some other top-level window.
            Control target = Control.FromChildHandle(m.HWnd);
            if (target == null || target.FindForm() != this) return false;

            Keys keyCode = (Keys)m.WParam.ToInt32();
            Keys keyData = keyCode | Control.ModifierKeys;

            // Returning true here tells the message pump the message has been
            // fully handled, so it is never dispatched further — meaning it
            // never reaches WMP's TranslateAccelerator, and ProcessCmdKey is
            // never called a second time for it.
            return MainForm.HandleGlobalShortcut(keyData);
        }

        protected override void OnFormClosed(FormClosedEventArgs e)
        {
            Application.RemoveMessageFilter(this);
            base.OnFormClosed(e);
        }
    }
}