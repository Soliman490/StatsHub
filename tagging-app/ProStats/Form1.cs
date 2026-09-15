using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System.Diagnostics;

namespace ProStats
{
    public partial class Form1 : Form
    {
        #region Constants

        private static class EventActions
        {
            public const string PassSuccess = "Pass Success";
            public const string PassFailed = "Pass Failed";
            public const string ReceiveSuccess = "Receive Success";
            public const string ReceiveFailed = "Receive Failed";
            public const string RecoverySuccess = "Recovery Success";
            public const string RecoveryFailed = "Recovery Failed";
            public const string LongPassSuccess = "Long Pass Success";
            public const string LongPassFailed = "Long Pass Failed";
            public const string CrossSuccess = "Cross Success";
            public const string CrossFailed = "Cross Failed";
            public const string ThrowInSuccess = "Throw-in Success";
            public const string ThrowInFailed = "Throw-in Failed";
            public const string AerialWon = "Aerial Won";
            public const string AerialLost = "Aerial Lost";
            public const string InterceptionWon = "Interception Won";
            public const string InterceptionClear = "Interception Clear";
            public const string TackleWon = "Tackle Won";
            public const string TackleFailed = "Tackle Failed";
            public const string TackleClear = "Tackle Clear";
            public const string Clearance = "Clearance";
            public const string BlockedShot = "Blocked Shot";
            public const string PenaltyConceded = "Penalty Conceded";
            public const string PenaltyAwarded = "Penalty Awarded";
            public const string PenaltyAwardedHandball = "Penalty Awarded (Handball)";
            public const string FoulCommitted = "Foul Committed";
            public const string FoulWon = "Foul Won";
            public const string Handball = "Handball";
            public const string DribbleSuccess = "Dribble Success";
            public const string DribbleFailed = "Dribble Failed";
            public const string BallLost = "Ball Lost";
            public const string SideLine = "Side Line";
            public const string FreeKick = "Free Kick";
            public const string Corner = "Corner";
            public const string GoalKick = "Goal Kick";
            public const string Offside = "Offside";
            public const string PenaltyGoal = "Penalty Goal";
            public const string PenaltySaved = "Penalty Saved";
            public const string PenaltyMissed = "Penalty Missed";
            public const string OwnGoal = "Own Goal";
            public const string KeyPass = "Key Pass";
            public const string EndOfFirstHalf = "End of First Half";
            public const string StartOfSecondHalf = "Start of Second Half";
            public const string ReceivePrefix = "Receive";
        }

        private static class JsonKeys
        {
            public const string Time = "time";
            public const string PlayerInfo = "playerInfo";
            public const string Action = "action";
            public const string X = "x";
            public const string Y = "y";
            public const string Half = "half";
            public const string EventTimeSeconds = "eventTimeSeconds";
            public const string MatchId = "matchId";
            public const string EventType = "eventType";
            public const string Success = "success";
            public const string Minute = "minute";
            public const string Second = "second";
            public const string VideoTime = "videoTime";
            public const string Sequence = "sequence";
            public const string Location = "location";
            public const string NormalizedLocation = "normalizedLocation";
            public const string Attributes = "attributes";
        }

        // Centralized dark theme palette for the whole tagging interface.
        // Keeping this in one place makes it trivial to re-skin later.
        private static class Theme
        {
            public static readonly Color Background = Color.FromArgb(16, 16, 19);
            public static readonly Color PanelBg = Color.FromArgb(24, 24, 28);
            public static readonly Color CardBg = Color.FromArgb(20, 20, 24);
            public static readonly Color PanelBorder = Color.FromArgb(46, 46, 52);
            public static readonly Color TextPrimary = Color.FromArgb(240, 240, 242);
            public static readonly Color TextSecondary = Color.FromArgb(150, 150, 160);
            public static readonly Color TextMuted = Color.FromArgb(110, 110, 120);

            public static readonly Color AccentBlue = Color.FromArgb(45, 156, 219);
            public static readonly Color AccentGreen = Color.FromArgb(39, 201, 128);
            public static readonly Color AccentRed = Color.FromArgb(232, 84, 84);
            public static readonly Color AccentAmber = Color.FromArgb(240, 180, 41);
            public static readonly Color AccentPurple = Color.FromArgb(150, 120, 230);

            public static readonly Color ButtonBg = Color.FromArgb(34, 34, 40);
            public static readonly Color ButtonHover = Color.FromArgb(48, 48, 56);

            public static readonly Color ScoreboardTop = Color.FromArgb(26, 26, 31);
            public static readonly Color ScoreboardBottom = Color.FromArgb(14, 14, 17);
        }

        private const string DefaultSelectionWarning = "Select a player and location first!";
        private const string ApiBaseUrl = "http://localhost:5000/api";
        private const double DebounceThresholdMs = 300;
        private const double VideoSeekStepSeconds = 0.1;
        private const double PitchLength = 105.0;
        private const double PitchWidth = 68.0;
        private const double PenaltyBoxLength = 16.5;
        private const double PenaltyBoxWidth = 40.32;
        private const double SixYardBoxLength = 5.5;
        private const double SixYardBoxWidth = 18.32;
        private const double CenterCircleRadius = 9.15;
        private const double PenaltySpotDistance = 11.0;
        private const double GoalWidth = 7.32;
        private const double CornerArcRadius = 1.0;
        // Half the boundary-line pen width (2f), rounded up with a little
        // slack for anti-aliasing — keeps the drawn pitch (and its outer
        // stroke) fully inside pictureBoxPitch's clip area instead of being
        // split across its edge and clipped at the corners.
        private const float PitchLineInset = 8f;
        private const int ShotTargetHitTolerance = 8;

        // Real-world pitch aspect ratio (width:height) used to keep BOTH pitch
        // controls proportioned correctly, regardless of the space they're given.
        private const double PitchAspectRatio = PitchLength / PitchWidth; // ≈ 1.544

        // Shared inner padding for every "card" panel, so the space we reserve
        // for content (CalculateActionsHeight, etc.) always matches the space
        // we actually lay controls out in (ArrangeActionsPanel, etc.).
        private const int CardMargin = 10; // tightened from 14 — less inner padding on every card panel
        private const int CardCornerRadius = 10;
        private const int ButtonCornerRadius = 8;

        // Category card sizing — buttons wrap into a new column once they'd
        // exceed this height, instead of growing the panel taller or clipping.
        private const int CategoryCardPadding = 6;
        private const int CategoryHeaderHeight = 14;
        private const int CategoryButtonAreaHeight = 96; // ≈3 buttons tall before wrapping sideways
        private static readonly Color CategoryCardBg = Color.FromArgb(28, 28, 33);
        private static readonly Color CategoryCardBorder = Color.FromArgb(52, 52, 60);
        private const int PlayerTokenSize = 70;           // default circle diameter
        private const int PlayerTokenSelectedSize = 54;   // selected circle diameter
        private const int PlayerTokenShadowPadding = 12;  // enough room for 10px shadow + 2px buffer
        // No longer static/readonly — these are per-match instance state now,
        // starting at their #2D6CDF / #E74C3C defaults and changeable via the
        // new Team Colors dialog. PlayerToken_Paint already reads them as
        // instance fields, so no change is needed there.
        private Color TokenHomeColor = Color.FromArgb(0x2D, 0x6C, 0xDF); // #2D6CDF (Team 1 default)
        private Color TokenAwayColor = Color.FromArgb(0xE7, 0x4C, 0x3C); // #E74C3C (Team 2 default)
        private static readonly Color TokenBorderColor = Color.Black;
        private static readonly Color TokenNumberColor = Color.Black;
        #endregion

        #region Fields

        private readonly ApiClient _apiClient;
        private DateTime lastEventTime = DateTime.MinValue;
        private int currentHalf = 1;
        private VideoForm videoForm;
        private MatchEvent lastPassEvent = null;
        private MatchEvent _focusedUndoEvent = null; // set via double-click on an Event Log row; targeted by Ctrl+Z instead of the latest event
        private string lastPassPlayer = "";
        private string pendingPlayerName = "";
        private bool isAwaitingReceive = false;
        private string lastPasserTeam = "";
        private Point lastClickLocation = new Point(-1, -1);
        private double lastClickedX = 0;
        private double lastClickedY = 0;
        private double targetMeterX = -1;
        private double targetMeterY = -1;
        private Point targetClickLocation = new Point(-1, -1);
        private Dictionary<string, string> playerNumbers = new Dictionary<string, string>();
        private Dictionary<string, string> playerTeams = new Dictionary<string, string>();
        private string currentMatchId = "";
        private Dictionary<string, string> _playerIds = new Dictionary<string, string>();
        private string _homeTeamId;
        private string _awayTeamId;
        private enum PitchSide { Left, Right }

        // Which side Home starts the match on (1st half). Away is always the
        // opposite — never stored separately, so it can't drift out of sync.
        // Set once via ShowStartingSideDialog(); 2nd half is derived, not re-stored.
        private PitchSide _homeSideFirstHalf;
        private FlowLayoutPanel panelActions;      // FlowLayoutPanel so buttons wrap into rows
        private Panel panelMatchControls;
        private Panel panelScoreboard;
        private FlowLayoutPanel flowMatchButtons;  // small button row inside panelMatchControls
        private Label lblHomeTeam;
        private Label lblScore;
        private Label lblAwayTeam;
        private Label lblEventCount;
        private ApiMatch _currentMatch;
        private EventLogStore _eventLog = new EventLogStore();
        private SyncManager _syncManager;
        private SyncState _syncState;
        private int _homeScore = 0;
        private int _awayScore = 0;

        // Pitch / Bench tracking for Starting XI filter and Substitutions
        private List<Player> _pitchPlayers = new List<Player>();
        private List<Player> _benchPlayers = new List<Player>();
        private Dictionary<string, Button> _playerButtons = new Dictionary<string, Button>();

        // Drag-and-drop state
        private Player _draggedPlayer;
        private bool _isDragging;
        private Point _dragStartOffset;

        // Layout-only fields (visual redesign)
        private Panel panelActionsContainer;   // card wrapper around panelActions
        private Label lblActionsHeader;
        private Label lblMatchControlsHeader;
        private Label lblEventLogHeader;
        private Label lblEventLogEmpty;        // "No events logged yet" placeholder
        private Panel panelPitchCard;          // aspect-correct frame around pictureBox1
        private Panel panelCoordPitchCard;     // aspect-correct frame around pictureBoxPitch
        private Label lblHalfBadge;
        private Label lblLiveDot;
        private ToolTip actionToolTips;
        private string _lastTaggedPlayerName = "";
        private Button btnTeamColors; // replaces the old, unused Match ID bar in Match Controls

        // App-close flush guard: FormClosing cancels itself once, performs a
        // bounded force-flush, then re-invokes Close() for real. Without this
        // guard the second Close() would re-enter FormClosing and loop.
        private bool _closeFlushInProgress = false;

        #endregion

        #region Properties

        private TimeSpan CurrentMatchTime
        {
            get
            {
                if (videoForm != null && videoForm.VideoPlayer != null && !string.IsNullOrEmpty(videoForm.VideoPlayer.URL))
                {
                    return TimeSpan.FromSeconds(videoForm.VideoPlayer.Ctlcontrols.currentPosition);
                }
                return TimeSpan.Zero;
            }
        }

        #endregion

        #region Constructor & Form Lifecycle

        public Form1()
        {
            InitializeComponent();
            _apiClient = new ApiClient("http://localhost:5000/api");

            this.BackColor = Theme.Background;
            this.Font = new Font("Segoe UI", 9F);
        }

        private void Form1_Load(object sender, EventArgs e)
        {
            button1.Parent = pictureBox1;
            button1.BackColor = Color.Transparent;
            videoForm = new VideoForm();
            videoForm.MainForm = this;
            videoForm.Show();

            InitializeQuadrantLayout();
            this.Resize += Form1_Resize;
            ArrangeQuadrants();
            this.FormClosing += Form1_FormClosing;
        }

        private async void Form1_FormClosing(object sender, FormClosingEventArgs e)
        {
            if (_closeFlushInProgress)
            {
                // Re-entrant call from our own Close() below — let it proceed.
                return;
            }

            if (_syncManager == null)
            {
                return;
            }

            // Cancel this close first: we need to await a flush, and
            // FormClosing can't be safely awaited in-place without risking
            // the form tearing down mid-flush.
            e.Cancel = true;

            // Stop scheduling any further auto-syncs from this point on —
            // only the final flush below is allowed to run.
            _syncManager.PrepareForShutdown();

            try
            {
                var flushTask = _syncManager.TriggerSyncNow();
                var completed = await Task.WhenAny(flushTask, Task.Delay(TimeSpan.FromSeconds(8)))
                    .ConfigureAwait(true);

                if (completed != flushTask)
                {
                    System.Diagnostics.Debug.WriteLine(
                        "[Sync] Final flush on close timed out after 8s; remaining events stay in the local JSONL backup and will sync next launch.");
                }
                // If flushTask itself completed with Success = false (e.g. batch
                // failed after retries), that's fine too — the local log is the
                // source of truth and nothing here has been lost.
            }
            catch (Exception ex)
            {
                System.Diagnostics.Debug.WriteLine($"[Sync] Final flush on close threw: {ex}");
            }
            finally
            {
                _syncManager?.Dispose();
                _syncManager = null;
            }

            _closeFlushInProgress = true;
            this.Close();
        }

        private void Form1_Resize(object sender, EventArgs e)
        {
            ArrangeQuadrants();
        }

        private void InitializeQuadrantLayout()
        {
            actionToolTips = new ToolTip
            {
                BackColor = Color.FromArgb(28, 28, 32),
                ForeColor = Theme.TextPrimary,
                InitialDelay = 300
            };

            // ---- Scoreboard: modern sports-broadcast style with 3 labels ----
            panelScoreboard = new Panel
            {
                BorderStyle = BorderStyle.None,
                BackColor = Theme.ScoreboardTop
            };
            panelScoreboard.Paint += PanelScoreboard_Paint;
            this.Controls.Add(panelScoreboard);

            lblLiveDot = new Label
            {
                Text = "●",
                ForeColor = Theme.AccentRed,
                Font = new Font("Segoe UI", 10, FontStyle.Bold),
                AutoSize = true,
                BackColor = Color.Transparent
            };
            panelScoreboard.Controls.Add(lblLiveDot);

            lblHalfBadge = new Label
            {
                Text = "1ST HALF",
                ForeColor = Theme.TextSecondary,
                Font = new Font("Segoe UI", 8.5f, FontStyle.Bold),
                AutoSize = true,
                BackColor = Color.Transparent
            };
            panelScoreboard.Controls.Add(lblHalfBadge);

            lblTimer.Parent = panelScoreboard;
            lblTimer.ForeColor = Theme.TextPrimary;
            lblTimer.BackColor = Color.Transparent;
            lblTimer.Font = new Font("Consolas", 20, FontStyle.Bold);
            lblTimer.AutoSize = true;

            lblHomeTeam = new Label
            {
                Text = "Home",
                ForeColor = Color.FromArgb(210, 210, 215),
                BackColor = Color.Transparent,
                Font = new Font("Segoe UI", 15, FontStyle.Bold),
                AutoSize = true,
                TextAlign = ContentAlignment.MiddleRight
            };
            panelScoreboard.Controls.Add(lblHomeTeam);

            lblScore = new Label
            {
                Text = "0 - 0",
                ForeColor = Theme.TextPrimary,
                BackColor = Color.Transparent,
                Font = new Font("Segoe UI", 26, FontStyle.Bold),
                AutoSize = true,
                TextAlign = ContentAlignment.MiddleCenter
            };
            panelScoreboard.Controls.Add(lblScore);

            lblAwayTeam = new Label
            {
                Text = "Away",
                ForeColor = Color.FromArgb(210, 210, 215),
                BackColor = Color.Transparent,
                Font = new Font("Segoe UI", 15, FontStyle.Bold),
                AutoSize = true,
                TextAlign = ContentAlignment.MiddleLeft
            };
            panelScoreboard.Controls.Add(lblAwayTeam);

            // ---- Top-Left: tagging action buttons, grid-like via FlowLayoutPanel ----
            panelActionsContainer = new Panel
            {
                BackColor = Theme.PanelBg,
                BorderStyle = BorderStyle.None
            };
            panelActionsContainer.Paint += CardBorder_Paint;
            this.Controls.Add(panelActionsContainer);

            lblActionsHeader = new Label
            {
                Text = "MATCH EVENTS",
                ForeColor = Theme.TextSecondary,
                Font = new Font("Segoe UI", 8.5f, FontStyle.Bold),
                AutoSize = true,
                BackColor = Color.Transparent
            };
            panelActionsContainer.Controls.Add(lblActionsHeader);

            panelActions = new FlowLayoutPanel
            {
                BorderStyle = BorderStyle.None,
                BackColor = Theme.PanelBg,
                AutoScroll = false,
                FlowDirection = FlowDirection.LeftToRight,
                WrapContents = false // columns side by side, no wrapping
            };
            panelActionsContainer.Controls.Add(panelActions);

            var shortcutMap = new Dictionary<string, string>
            {
                { "btnPass", "S" }, { "btnReceive", "D" }, { "btnLongPassSuccess", "A" },
                { "btnCrossSuccess", "F" }, { "btnThrowInSuccess", "T" }, { "btnAerial", "W" },
                { "btnInterceptionClear", "X" }, { "btnTackle", "C" }, { "btnFoulWon", "V" },
                { "btnDribbleSuccess", "Z" }, { "btnBlock", "B" }, { "btnRecovery", "R" },
                { "btnShoot", "G" }, { "btnHands", "H" }, { "btnBallLost", "E" }, { "btnSideLine", "Q" }
            };

            var categories = new (string Header, Control[] Buttons)[]
 {
                // PASSING merged into POSSESSION — one combined possession/passing category
                ("POSSESSION", new Control[] { btnPass, btnReceive, btnLongPassSuccess, btnCrossSuccess, btnThrowInSuccess, btnDribbleSuccess, btnRecovery, btnBallLost }),
                ("ATTACKING", new Control[] { btnShoot, btnPenalty, btnOwnGoal }),
                ("DEFENSIVE", new Control[] { btnInterceptionClear, btnTackle, btnClear, btnAerial, btnBlock, btnHands }),
                // DISCIPLINE merged into SET PIECES — one combined set-piece/discipline category
                ("SET PIECES", new Control[] { btnFreeKick, btnOffside, btnCorner, btnGoalKick, btnSideLine, btnSubstitute, btnFoulWon, btnCard })
 };

            foreach (var category in categories)
            {
                // Card container: subtle background + thin border, wraps one category.
                var card = new Panel
                {
                    BackColor = CategoryCardBg,
                    Margin = new Padding(0, 0, 10, 0)
                };
                card.Paint += CategoryCard_Paint;

                var header = new Label
                {
                    Text = category.Header,
                    ForeColor = Theme.TextMuted,
                    Font = new Font("Segoe UI", 7f, FontStyle.Bold),
                    AutoSize = false,
                    Height = CategoryHeaderHeight,
                    TextAlign = ContentAlignment.MiddleCenter,
                    BackColor = Color.Transparent,
                    Location = new Point(CategoryCardPadding, 3)
                };
                card.Controls.Add(header);

                // Buttons flow top-down and wrap into a new column, rather than
                // growing the card (or the whole panel) taller than CategoryButtonAreaHeight.
                // MaximumSize.Height is what forces the wrap; Width=0 there means "unbounded",
                // so the flow panel is free to grow sideways to fit however many columns it needs.
                var buttonsFlow = new FlowLayoutPanel
                {
                    FlowDirection = FlowDirection.TopDown,
                    WrapContents = true,
                    AutoScroll = false,
                    BackColor = Color.Transparent,
                    Location = new Point(CategoryCardPadding, CategoryHeaderHeight + 4), // tightened from +8
                    AutoSize = true,
                    AutoSizeMode = AutoSizeMode.GrowAndShrink,
                    MaximumSize = new Size(0, CategoryButtonAreaHeight)
                };
                card.Controls.Add(buttonsFlow);

                foreach (var btn in category.Buttons)
                {
                    btn.Parent = buttonsFlow;
                    btn.Margin = new Padding(2);
                    btn.Width = 76;
                    btn.Height = 28;
                    StyleActionButton(btn as Button);
                    ApplyRoundedRegion(btn, 4);

                    if (shortcutMap.TryGetValue(btn.Name, out var key))
                    {
                        actionToolTips.SetToolTip(btn, $"{btn.Text}  •  Shortcut: {key}  (Shift = fail/alt outcome)");
                    }
                }

                // Measure the flow panel now that all buttons are added, then size the
                // card and header to exactly match — this is what lets the card expand
                // horizontally to fit however many columns the wrap produced.
                buttonsFlow.PerformLayout();
                header.Width = Math.Max(buttonsFlow.Width, 70);
                card.Width = buttonsFlow.Right + CategoryCardPadding;
                card.Height = buttonsFlow.Bottom + CategoryCardPadding;

                panelActions.Controls.Add(card);
            }

            // ---- Top-Right: match controls + events list ----
            panelMatchControls = new Panel { BorderStyle = BorderStyle.None, BackColor = Theme.PanelBg };
            panelMatchControls.Paint += CardBorder_Paint;
            this.Controls.Add(panelMatchControls);

            lblMatchControlsHeader = new Label
            {
                Text = "MATCH CONTROLS",
                ForeColor = Theme.TextSecondary,
                Font = new Font("Segoe UI", 8.5f, FontStyle.Bold),
                AutoSize = true,
                BackColor = Color.Transparent
            };
            panelMatchControls.Controls.Add(lblMatchControlsHeader);
            lblEventCount = new Label
            {
                Text = "0 events",
                ForeColor = Theme.TextMuted,
                Font = new Font("Segoe UI", 8.5f, FontStyle.Regular),
                AutoSize = true,
                BackColor = Color.Transparent
            };
            panelMatchControls.Controls.Add(lblEventCount);

            flowMatchButtons = new FlowLayoutPanel
            {
                FlowDirection = FlowDirection.LeftToRight,
                WrapContents = true,
                BackColor = Color.Transparent
            };
            flowMatchButtons.Parent = panelMatchControls;

            // Match ID bar removed: currentMatchId is set when a match is loaded via
            // LoadSquadIntoTaggingInterface, not from this field — txtMatchId.Text was
            // never read anywhere, so hiding it (rather than deleting the designer
            // control) is enough to fully remove it from the UI with zero functional risk.
            txtMatchId.Visible = false;

            btnTeamColors = new Button { Text = "TEAM KIT", Name = "btnTeamColors" };
            btnTeamColors.Click += BtnTeamColors_Click;
            // StyleActionButton (called below) already sets TextAlign = MiddleCenter,
            // but Button controls default to a small non-zero Padding, which can visibly
            // nudge short text off-center. Zeroing it out here guarantees perfect centering
            // regardless of what the default WinForms button padding happens to be.
            btnTeamColors.Padding = new Padding(0);
            btnTeamColors.TextAlign = ContentAlignment.MiddleCenter;

            var matchButtons = new Control[]
            {
                btnStart, btnPause, btnOpenVideo, btnSecondHalf, btnLoadMatch,
                btnTeamColors, btnSendEvents, btnEndMatch
            };

            foreach (var btn in matchButtons)
            {
                btn.Parent = flowMatchButtons;
                btn.Margin = new Padding(4);

                if (btn is Button b)
                {
                    StyleActionButton(b);
                    b.Height = 32;
                    b.Width = Math.Max(b.Width, 88);
                    ApplyRoundedRegion(b, ButtonCornerRadius);
                }
            }

            lblEventLogHeader = new Label
            {
                Text = "EVENT LOG",
                ForeColor = Theme.TextSecondary,
                Font = new Font("Segoe UI", 8.5f, FontStyle.Bold),
                AutoSize = true,
                BackColor = Color.Transparent
            };
            panelMatchControls.Controls.Add(lblEventLogHeader);

            listBoxEvents.Parent = panelMatchControls;
            listBoxEvents.Anchor = AnchorStyles.None;
            listBoxEvents.BorderStyle = BorderStyle.None;
            listBoxEvents.BackColor = Theme.CardBg;
            listBoxEvents.ForeColor = Theme.TextPrimary;
            listBoxEvents.DrawMode = DrawMode.OwnerDrawFixed;
            listBoxEvents.ItemHeight = 32;
            listBoxEvents.DrawItem += ListBoxEvents_DrawItem;
            listBoxEvents.MouseDoubleClick += ListBoxEvents_MouseDoubleClick;

            // Placeholder shown when there are no events yet — purely visual,
            // toggled by UpdateEventLogEmptyState() wherever Items changes.
            lblEventLogEmpty = new Label
            {
                Text = "No events logged yet",
                ForeColor = Theme.TextMuted,
                Font = new Font("Segoe UI", 9f, FontStyle.Italic),
                BackColor = Color.Transparent,
                AutoSize = true
            };
            panelMatchControls.Controls.Add(lblEventLogEmpty);
            lblEventLogEmpty.BringToFront();

            // ---- Pitch cards: fixed-aspect frames around the two PictureBoxes ----
            // NOTE: the two PictureBoxes must be re-parented AFTER these card
            // panels exist. Doing it earlier silently no-ops, because assigning
            // .Parent to a not-yet-created (null) panel just clears the control's
            // parent instead of throwing.
            panelPitchCard = new Panel { BackColor = Theme.CardBg, BorderStyle = BorderStyle.None };
            panelPitchCard.Paint += CardBorder_Paint;
            this.Controls.Add(panelPitchCard);

            panelCoordPitchCard = new Panel { BackColor = Theme.CardBg, BorderStyle = BorderStyle.None };
            panelCoordPitchCard.Paint += CardBorder_Paint;
            this.Controls.Add(panelCoordPitchCard);

            pictureBox1.Parent = panelPitchCard;
            pictureBox1.Dock = DockStyle.Fill;
            pictureBox1.SizeMode = PictureBoxSizeMode.StretchImage; // safe: card is aspect-correct

            pictureBoxPitch.Parent = panelCoordPitchCard;
            pictureBoxPitch.Dock = DockStyle.Fill;

            UpdateEventLogEmptyState();
        }

        #endregion

        #region Styling Helpers

        private void StyleActionButton(Button b)
        {
            if (b == null) return;
            b.FlatStyle = FlatStyle.Flat;
            b.FlatAppearance.BorderSize = 1;
            // Visible but restrained border — clearly an interactive control
            b.FlatAppearance.BorderColor = Color.FromArgb(62, 62, 72);
            // Neutral hover: gentle brightness lift, no color tint
            b.FlatAppearance.MouseOverBackColor = Color.FromArgb(50, 50, 58);
            // Neutral pressed: slightly brighter confirmation
            b.FlatAppearance.MouseDownBackColor = Color.FromArgb(58, 58, 68);
            // Strong contrast against panel background (#181813) for fast scanning
            b.BackColor = Color.FromArgb(44, 44, 52);
            b.ForeColor = Theme.TextPrimary;
            b.Font = new Font("Segoe UI", 8.25f, FontStyle.Regular);
            b.Cursor = Cursors.Hand;
            b.TextAlign = ContentAlignment.MiddleCenter;
            b.UseVisualStyleBackColor = false;
        }

        private Color GetActionAccentColor(Control btn)
        {
            switch (btn.Name)
            {
                // Possession / passing — muted slate (barely perceptible blue-gray)
                case "btnPass":
                case "btnReceive":
                case "btnLongPassSuccess":
                case "btnCrossSuccess":
                case "btnThrowInSuccess":
                case "btnDribbleSuccess":
                case "btnRecovery":
                    return Color.FromArgb(55, 70, 85);

                // Defensive actions — muted ochre (barely perceptible warm gray)
                case "btnInterceptionClear":
                case "btnTackle":
                case "btnClear":
                case "btnBlock":
                case "btnAerial":
                case "btnHands":
                    return Color.FromArgb(82, 75, 60);

                // Attacking / scoring — muted sage (barely perceptible green-gray)
                case "btnShoot":
                case "btnPenalty":
                    return Color.FromArgb(55, 78, 65);

                // Discipline / negative events — muted brick (barely perceptible red-gray)
                case "btnOwnGoal":
                case "btnCard":
                case "btnBallLost":
                    return Color.FromArgb(82, 58, 58);

                // Dead-ball / set pieces / substitution — muted lavender (barely perceptible cool gray)
                default:
                    return Color.FromArgb(68, 62, 78);
            }
        }

        /// <summary>Subtle category tint so event buttons/rows are recognizable by
        /// group at a glance, without turning the UI into a wall of color.</summary>
        private static Color BlendWithAccent(Color baseColor, Color accent, float amount)
        {
            int r = (int)(baseColor.R + (accent.R - baseColor.R) * amount);
            int g = (int)(baseColor.G + (accent.G - baseColor.G) * amount);
            int b = (int)(baseColor.B + (accent.B - baseColor.B) * amount);
            return Color.FromArgb(r, g, b);
        }

        /// <summary>Subtle background + thin border for a single Match Events
        /// category card — visually groups its buttons without being heavy.</summary>
        private void CategoryCard_Paint(object sender, PaintEventArgs e)
        {
            var p = sender as Panel;
            if (p == null || p.Width <= 1 || p.Height <= 1) return;

            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            Rectangle rect = new Rectangle(0, 0, p.Width - 1, p.Height - 1);

            using (var path = RoundedRect(rect, 6))
            using (var pen = new Pen(CategoryCardBorder))
            {
                e.Graphics.DrawPath(pen, path);
            }
        }

        private void CardBorder_Paint(object sender, PaintEventArgs e)
        {
            var p = sender as Panel;
            if (p == null || p.Width <= 1 || p.Height <= 1) return;

            e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
            Rectangle rect = new Rectangle(0, 0, p.Width - 1, p.Height - 1);

            using (var path = RoundedRect(rect, CardCornerRadius))
            using (var pen = new Pen(Theme.PanelBorder))
            {
                e.Graphics.DrawPath(pen, path);
            }
        }

        private void PanelScoreboard_Paint(object sender, PaintEventArgs e)
        {
            using (var brush = new LinearGradientBrush(
                panelScoreboard.ClientRectangle, Theme.ScoreboardTop, Theme.ScoreboardBottom, LinearGradientMode.Vertical))
            {
                e.Graphics.FillRectangle(brush, panelScoreboard.ClientRectangle);
            }

            using (var pen = new Pen(Theme.PanelBorder))
            {
                e.Graphics.DrawLine(pen, 0, panelScoreboard.Height - 1, panelScoreboard.Width, panelScoreboard.Height - 1);
            }
        }

        /// <summary>
        /// Returns the largest rectangle with the given width:height aspect ratio
        /// that fits centered inside 'bounds', without stretching or exceeding it.
        /// Used to keep both pitches at the correct 105:68 proportion while
        /// respecting their existing allocated screen space.
        /// </summary>
        private Rectangle FitAspect(Rectangle bounds, double aspectWidthToHeight)
        {
            if (bounds.Width <= 0 || bounds.Height <= 0) return bounds;

            double boundsAspect = (double)bounds.Width / bounds.Height;
            int w, h;

            if (boundsAspect > aspectWidthToHeight)
            {
                h = bounds.Height;
                w = (int)Math.Round(h * aspectWidthToHeight);
            }
            else
            {
                w = bounds.Width;
                h = (int)Math.Round(w / aspectWidthToHeight);
            }

            int x = bounds.X + (bounds.Width - w) / 2;
            int y = bounds.Y + (bounds.Height - h) / 2;
            return new Rectangle(x, y, Math.Max(1, w), Math.Max(1, h));
        }

        private static GraphicsPath RoundedRect(Rectangle rect, int radius)
        {
            int d = radius * 2;
            var path = new GraphicsPath();
            path.AddArc(rect.X, rect.Y, d, d, 180, 90);
            path.AddArc(rect.Right - d, rect.Y, d, d, 270, 90);
            path.AddArc(rect.Right - d, rect.Bottom - d, d, d, 0, 90);
            path.AddArc(rect.X, rect.Bottom - d, d, d, 90, 90);
            path.CloseFigure();
            return path;
        }

        /// <summary>Clips a control to a rounded-rectangle region (cards, buttons).</summary>
        private static void ApplyRoundedRegion(Control c, int radius)
        {
            if (c == null || c.Width <= 0 || c.Height <= 0) return;
            var path = RoundedRect(new Rectangle(0, 0, c.Width, c.Height), radius);
            c.Region?.Dispose();
            c.Region = new Region(path);
            path.Dispose();
        }

        /// <summary>Clips a control to a circle (player tokens on the pitch).</summary>
        private static void ApplyCircularRegion(Control c)
        {
            if (c == null || c.Width <= 0 || c.Height <= 0) return;
            var path = new GraphicsPath();
            path.AddEllipse(0, 0, c.Width, c.Height);
            c.Region?.Dispose();
            c.Region = new Region(path);
            path.Dispose();
        }

        #endregion

        #region Layout Arrangement

        private void ArrangeQuadrants()
        {
            const int gap = 8;
            const int scoreboardHeight = 66; // tightened from 88 — trims dead space around the score

            int contentTop = scoreboardHeight + gap;
            int contentHeight = this.ClientSize.Height - contentTop - gap;

            int leftWidth = (int)(this.ClientSize.Width * 0.66);
            int rightX = gap + leftWidth + gap;
            int rightWidth = this.ClientSize.Width - rightX - gap;

            // Scoreboard
            panelScoreboard.Location = new Point(gap, gap);
            panelScoreboard.Size = new Size(
                this.ClientSize.Width - gap * 2,
                scoreboardHeight - gap);

            ArrangeScoreboardLabels();

            // Left column: actions + main pitch
            int actionsHeight = CalculateActionsHeight(leftWidth);
            int pitchHeight = Math.Max(380, contentHeight - actionsHeight - gap);

            panelActionsContainer.Location = new Point(gap, contentTop);
            panelActionsContainer.Size = new Size(leftWidth, actionsHeight);

            ArrangeActionsPanel();

            // Main pitch: locked to 105:68 aspect ratio
            // Main pitch card: full width of left column, height from aspect ratio (capped)
            // Main pitch card: full width of left column, height from aspect ratio (capped)
            int mainCardX = gap;
            int mainCardW = leftWidth;
            int mainCardH = (int)(mainCardW / PitchAspectRatio);
            int mainMaxH = contentHeight - actionsHeight - gap;

            if (mainCardH > mainMaxH)
                mainCardH = mainMaxH;

            int mainCardY = contentTop + actionsHeight + gap + (mainMaxH - mainCardH) / 2;

            panelPitchCard.Location = new Point(mainCardX, mainCardY);
            panelPitchCard.Size = new Size(mainCardW, mainCardH);

            pictureBox1.Dock = DockStyle.Fill;

            // Coordinate pitch card: full width of right column, height from aspect ratio (capped)
            int coordCardX = rightX;
            int coordCardW = rightWidth;
            int coordCardH = (int)(coordCardW / PitchAspectRatio);
            int coordMaxH = Math.Min((int)(contentHeight * 0.44), 320);

            if (coordCardH > coordMaxH)
                coordCardH = coordMaxH;

            int coordCardY = contentTop + contentHeight - coordMaxH + (coordMaxH - coordCardH) / 2;

            panelCoordPitchCard.Location = new Point(coordCardX, coordCardY);
            panelCoordPitchCard.Size = new Size(coordCardW, coordCardH);

            pictureBoxPitch.Dock = DockStyle.Fill;

            // Match controls panel
            int matchControlsHeight =
                contentHeight - coordMaxH - gap;

            panelMatchControls.Location =
                new Point(rightX, contentTop);

            panelMatchControls.Size =
                new Size(rightWidth, matchControlsHeight);

            ArrangeMatchControlsPanel();

            // Keep players inside the formation pitch after resizing
            ClampPlayerButtonsToPitch();

            // Rounded corners re-clipped every resize since these panels change size
            ApplyRoundedRegion(panelActionsContainer, CardCornerRadius);
            ApplyRoundedRegion(panelMatchControls, CardCornerRadius);
            ApplyRoundedRegion(panelPitchCard, CardCornerRadius);
            ApplyRoundedRegion(panelCoordPitchCard, CardCornerRadius);
        }

        /// <summary>
        /// Measures the FlowLayoutPanel's own preferred height for a given width
        /// instead of hand-counting rows. The previous manual row math assumed a
        /// buttons-per-row count that didn't match what the FlowLayoutPanel
        /// actually rendered, which is what caused the action card's border to
        /// cut through the button grid and leave dead space below it.
        /// </summary>
        private int CalculateActionsHeight(int containerWidth)
        {
            const int headerHeight = 22;

            int availableWidth = Math.Max(50, containerWidth - CardMargin * 2);
            Size preferred = panelActions.GetPreferredSize(new Size(availableWidth, 0));
            int contentHeight = preferred.Height > 0 ? preferred.Height : 200;

            return headerHeight + contentHeight + CardMargin;
        }

        private void ClampPlayerButtonsToPitch()
        {
            if (pictureBox1 == null || _playerButtons == null)
                return;

            int maxX = Math.Max(0, pictureBox1.ClientSize.Width - 35);
            int maxY = Math.Max(0, pictureBox1.ClientSize.Height - 35);

            foreach (var kvp in _playerButtons)
            {
                Button btn = kvp.Value;
                if (btn == null)
                    continue;

                int newX = Math.Max(0, Math.Min(btn.Left, maxX));
                int newY = Math.Max(0, Math.Min(btn.Top, maxY));

                if (btn.Left != newX || btn.Top != newY)
                {
                    btn.Location = new Point(newX, newY);

                    if (btn.Tag is Player p)
                    {
                        p.X = newX;
                        p.Y = newY;
                    }
                }
            }
        }

        private void ArrangeActionsPanel()
        {
            const int headerHeight = 22; // tightened from 34 — must match CalculateActionsHeight's headerHeight
            lblActionsHeader.Location = new Point(CardMargin, 6);
            panelActions.Location = new Point(CardMargin, headerHeight);
            panelActions.Size = new Size(
                Math.Max(50, panelActionsContainer.Width - CardMargin * 2),
                Math.Max(50, panelActionsContainer.Height - headerHeight - CardMargin));
        }

        private void ArrangeScoreboardLabels()
        {
            int centerX = panelScoreboard.ClientSize.Width / 2;

            lblLiveDot.Location = new Point(16, 8);
            lblHalfBadge.Location = new Point(lblLiveDot.Right + 6, 10);

            // Timer pinned top-right as a secondary readout
            lblTimer.Location = new Point(panelScoreboard.ClientSize.Width - lblTimer.Width - 18, 6);

            // Score is the visual focus: same size as before, just pulled up
            // close to the top of the shorter header instead of centered with
            // large margins above/below it.
            int scoreLineY = 8;
            lblScore.Location = new Point(centerX - lblScore.Width / 2, scoreLineY);

            int teamY = scoreLineY + (lblScore.Height - lblHomeTeam.Height) / 2;
            int teamSpacing = 28;
            lblHomeTeam.Location = new Point(lblScore.Left - lblHomeTeam.Width - teamSpacing, teamY);
            lblAwayTeam.Location = new Point(lblScore.Right + teamSpacing, teamY);
        }

        /// <summary>
        /// Same fix as CalculateActionsHeight: flowMatchButtons used to be given
        /// a hardcoded 76px height, which was too short for 3 rows of controls —
        /// Send Events / End Match were silently clipped off-screen. Sizing it
        /// from its own GetPreferredSize guarantees every button is visible.
        /// </summary>
        private void ArrangeMatchControlsPanel()
        {
            const int headerHeight = 28;

            lblMatchControlsHeader.Location = new Point(CardMargin, 8);

            int flowWidth = Math.Max(50, panelMatchControls.ClientSize.Width - CardMargin * 2);
            Size flowPreferred = flowMatchButtons.GetPreferredSize(new Size(flowWidth, 0));
            int flowHeight = Math.Max(40, flowPreferred.Height);

            flowMatchButtons.Location = new Point(CardMargin, headerHeight);
            flowMatchButtons.Size = new Size(flowWidth, flowHeight);

            int headerTop = flowMatchButtons.Bottom + 10;
            lblEventLogHeader.Location = new Point(CardMargin, headerTop);
            lblEventCount.Location = new Point(
    panelMatchControls.ClientSize.Width - CardMargin - lblEventCount.Width, headerTop);

            int listTop = headerTop + 20;
            listBoxEvents.Location = new Point(CardMargin, listTop);
            listBoxEvents.Size = new Size(
                panelMatchControls.ClientSize.Width - CardMargin * 2,
                Math.Max(50, panelMatchControls.ClientSize.Height - listTop - CardMargin));

            if (lblEventLogEmpty != null)
            {
                lblEventLogEmpty.Location = new Point(
                    listBoxEvents.Left + Math.Max(0, (listBoxEvents.Width - lblEventLogEmpty.Width) / 2),
                    listBoxEvents.Top + Math.Max(0, (listBoxEvents.Height - lblEventLogEmpty.Height) / 2));
            }
        }

        private void UpdateScoreboard()
        {
            string homeName = _currentMatch?.HomeTeam?.Name ?? "Home";
            string awayName = _currentMatch?.AwayTeam?.Name ?? "Away";
            lblHomeTeam.Text = homeName.ToUpper();
            lblScore.Text = $"{_homeScore} - {_awayScore}";
            lblAwayTeam.Text = awayName.ToUpper();
            lblHalfBadge.Text = currentHalf == 1 ? "1ST HALF" : "2ND HALF";
            ArrangeScoreboardLabels(); // recenter — text lengths changed
        }

        private bool IsGoalEvent(MatchEvent evt, out string scoringTeamLabel)
        {
            scoringTeamLabel = null;
            if (evt == null) return false;

            string scorerTeam = GetPlayerTeam(ExtractPlayerName(evt.PlayerInfo));

            if (evt.Action == EventActions.PenaltyGoal)
            {
                scoringTeamLabel = scorerTeam;
                return true;
            }
            if (evt.Action == EventActions.OwnGoal)
            {
                // Own goal credits the OPPOSING team, not the scorer's own team.
                scoringTeamLabel = scorerTeam == "Home" ? "Away" : scorerTeam == "Away" ? "Home" : null;
                return scoringTeamLabel != null;
            }
            if (evt.Action.StartsWith("Shot (Goal)"))
            {
                scoringTeamLabel = scorerTeam;
                return true;
            }
            return false;
        }

        private void ApplyGoalDelta(string teamLabel, int delta)
        {
            if (teamLabel == "Home") _homeScore = Math.Max(0, _homeScore + delta);
            else if (teamLabel == "Away") _awayScore = Math.Max(0, _awayScore + delta);
            else return;
            UpdateScoreboard();
        }

        #endregion

        #region Event Log Empty State

        /// <summary>Shows/hides the "No events logged yet" placeholder. Purely visual.</summary>
        private void UpdateEventLogEmptyState()
        {
            if (lblEventLogEmpty != null)
            {
                lblEventLogEmpty.Visible = listBoxEvents.Items.Count == 0;
            }
        }

        private void UpdateEventCounter()
        {
            if (lblEventCount == null) return;
            int count = listBoxEvents.Items.Count;
            lblEventCount.Text = $"{count} event{(count == 1 ? "" : "s")}";
        }

        private void SyncManager_StatusChanged(object sender, SyncStatusChangedEventArgs e)
        {
            if (this.InvokeRequired)
            {
                this.Invoke(new Action(() => SyncManager_StatusChanged(sender, e)));
                return;
            }

            System.Diagnostics.Debug.WriteLine($"[Sync] {e.Status}: {e.Message} (pending={e.PendingEventCount})");
        }

        #endregion

        #region Event Log Rendering

        // Professional "analytics timeline" rendering for the event list
        private void ListBoxEvents_DrawItem(object sender, DrawItemEventArgs e)
        {
            if (e.Index < 0 || e.Index >= listBoxEvents.Items.Count) return;

            MatchEvent evt = listBoxEvents.Items[e.Index] as MatchEvent;
            if (evt == null) return;

            Graphics g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;

            bool isSelected = (e.State & DrawItemState.Selected) == DrawItemState.Selected;
            bool isLatestEvent = e.Index == 0;
            bool isFocusedForUndo = evt == _focusedUndoEvent;
            Color rowBg = isFocusedForUndo
                ? BlendWithAccent(Theme.CardBg, Theme.AccentAmber, 0.30f)
                : (isSelected
                    ? Theme.ButtonHover
                    : (isLatestEvent ? BlendWithAccent(Theme.CardBg, Theme.AccentBlue, 0.16f) : Theme.CardBg));
            using (var bgBrush = new SolidBrush(rowBg))
            {
                g.FillRectangle(bgBrush, e.Bounds);
            }
            if (isFocusedForUndo)
            {
                using (var focusPen = new Pen(Theme.AccentAmber, 2))
                {
                    g.DrawRectangle(focusPen, e.Bounds.X + 1, e.Bounds.Y + 1, e.Bounds.Width - 3, e.Bounds.Height - 3);
                }
            }

            // Half markers ("End of First Half" / "Start of Second Half") get a centered pill
            if (evt.PlayerInfo == "—")
            {
                using (var font = new Font("Segoe UI", 8.5f, FontStyle.Bold))
                using (var brush = new SolidBrush(Theme.AccentAmber))
                {
                    string text = evt.Action.ToUpper();
                    SizeF sz = g.MeasureString(text, font);
                    float x = e.Bounds.X + (e.Bounds.Width - sz.Width) / 2f;
                    float y = e.Bounds.Y + (e.Bounds.Height - sz.Height) / 2f;
                    g.DrawString(text, font, brush, x, y);
                }
                using (var pen = new Pen(Theme.PanelBorder))
                {
                    g.DrawLine(pen, e.Bounds.X, e.Bounds.Bottom - 1, e.Bounds.Right, e.Bounds.Bottom - 1);
                }
                return;
            }

            string actionLower = evt.Action.ToLowerInvariant();
            string displayAction = evt.Action;
            Color accent = Theme.TextSecondary;

            if (evt.IsAssist)
            {
                accent = Theme.AccentAmber;
                displayAction = $"{evt.Action} ★ ASSIST";
            }
            else if (evt.Action == EventActions.KeyPass)
            {
                accent = Theme.AccentAmber;
                displayAction = $"★ {evt.Action}";
            }
            else if (actionLower.Contains("success") || actionLower.Contains(" won") || actionLower.EndsWith("won") ||
                     (actionLower.Contains("goal") && !actionLower.Contains("own")))
            {
                accent = Theme.AccentGreen;
            }
            else if (actionLower.Contains("failed") || actionLower.Contains("lost") ||
                     actionLower.Contains("missed") || actionLower.Contains("card") || actionLower.Contains("own goal"))
            {
                accent = Theme.AccentRed;
            }
            // Left accent bar (full height) — slightly thicker on the latest event row
            int accentBarWidth = isLatestEvent ? 3 : 2;
            using (var accentBrush = new SolidBrush(accent))
            {
                g.FillRectangle(accentBrush, e.Bounds.X, e.Bounds.Y, accentBarWidth, e.Bounds.Height);
            }

            // Time column: centered vertically in its own fixed-width area, left side
            const int timeColumnWidth = 62;
            using (var timeFont = new Font("Consolas", 9f, FontStyle.Bold))
            using (var timeBrush = new SolidBrush(Theme.TextMuted))
            {
                SizeF timeSz = g.MeasureString(evt.Time, timeFont);
                float timeX = e.Bounds.X + 8 + (timeColumnWidth - timeSz.Width) / 2f;
                float timeY = e.Bounds.Y + (e.Bounds.Height - timeSz.Height) / 2f;
                g.DrawString(evt.Time, timeFont, timeBrush, timeX, timeY);
            }

            // Player name: centered vertically, positioned after time column
            using (var playerFont = new Font("Segoe UI", isLatestEvent ? 9.5f : 9f, FontStyle.Bold))
            using (var playerBrush = new SolidBrush(Theme.TextPrimary))
            {
                SizeF playerSz = g.MeasureString(evt.PlayerInfo, playerFont);
                float playerY = e.Bounds.Y + (e.Bounds.Height - playerSz.Height) / 2f;
                g.DrawString(evt.PlayerInfo, playerFont, playerBrush, e.Bounds.X + 78, playerY);
            }

            // Action: centered vertically, right-aligned, accent-colored
            using (var actionFont = new Font("Segoe UI", 8.5f, isLatestEvent ? FontStyle.Bold : FontStyle.Regular))
            using (var actionBrush = new SolidBrush(accent))
            {
                SizeF actionSz = g.MeasureString(displayAction, actionFont);
                float actionY = e.Bounds.Y + (e.Bounds.Height - actionSz.Height) / 2f;
                float actionX = e.Bounds.Right - actionSz.Width - 10;
                g.DrawString(displayAction, actionFont, actionBrush, actionX, actionY);
            }

            using (var pen = new Pen(Theme.PanelBorder))
            {
                g.DrawLine(pen, e.Bounds.X, e.Bounds.Bottom - 1, e.Bounds.Right, e.Bounds.Bottom - 1);
            }

            e.DrawFocusRectangle();
        }

        /// <summary>Double-click focuses a specific event for targeted Ctrl+Z undo,
        /// instead of always undoing the latest event. Focus is visual only
        /// (highlighted row) until Ctrl+Z removes it or another event is
        /// double-clicked.</summary>
        private void ListBoxEvents_MouseDoubleClick(object sender, MouseEventArgs e)
        {
            int index = listBoxEvents.IndexFromPoint(e.Location);
            if (index < 0 || index >= listBoxEvents.Items.Count) return;

            MatchEvent evt = listBoxEvents.Items[index] as MatchEvent;
            if (evt == null) return;

            // Toggle: double-clicking the already-focused event clears focus.
            // Double-clicking a different event moves focus to it.
            _focusedUndoEvent = (evt == _focusedUndoEvent) ? null : evt;
            listBoxEvents.Invalidate();
        }

        #endregion

        #region API Communication (Backend Sync)

        private async Task TestApiConnection()
        {
            try
            {
                using (HttpClient client = new HttpClient())
                {
                    HttpResponseMessage response = await client.GetAsync($"{ApiBaseUrl}/matches");
                    string jsonResult = await response.Content.ReadAsStringAsync();
                    JArray matches = JArray.Parse(jsonResult);
                    MessageBox.Show(
                        $"Connection successful! Found {matches.Count} match(es) in the database.",
                        "API Test",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information);
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    $"Connection failed: {ex.Message}",
                    "API Error",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error);
            }
        }


        #endregion

        #region Local Backup



        #endregion

        #region Event Action Parsing
        // All action strings that represent a *successful* pass of any kind.
        // Used to drive the pass/receive validation sequence uniformly across
        // Pass, Long Pass, Cross, and Throw-in.
        private static readonly HashSet<string> SuccessfulPassActions = new HashSet<string>
{
    EventActions.PassSuccess,
    EventActions.LongPassSuccess,
    EventActions.CrossSuccess,
    EventActions.ThrowInSuccess
};

        // Actions by the current ball-holder that do NOT break an in-progress
        // Assist/Key Pass candidacy — the holder keeps the ball, so the chain
        // back to the originating pass stays alive. Recovery Success is
        // deliberately excluded: it implies possession was lost before it.
        private static readonly HashSet<string> PossessionPreservingActions = new HashSet<string>
{
    EventActions.ReceiveSuccess,
    EventActions.DribbleSuccess
};



        private string ExtractPlayerName(string playerInfo)
        {
            int spaceIndex = playerInfo.IndexOf(' ');
            return spaceIndex >= 0 ? playerInfo.Substring(spaceIndex + 1) : playerInfo;
        }

        /// <summary>Blocks any Receive (Success or Failed) immediately following
        /// another Receive (Success or Failed). referenceEvent is the event this
        /// new one would be recorded right after — listBoxEvents.Items[0] for
        /// live tagging, or the focused event for historical insertion.</summary>
        private bool IsConsecutiveReceive(string actionDescription, MatchEvent referenceEvent)
        {
            if (!actionDescription.StartsWith(EventActions.ReceivePrefix)) return false;
            if (referenceEvent == null) return false;
            return referenceEvent.Action != null && referenceEvent.Action.StartsWith(EventActions.ReceivePrefix);
        }

        // Actions that grant the tagged player possession of the ball.
        private static readonly HashSet<string> PossessionGainActions = new HashSet<string>
        {
            EventActions.ReceiveSuccess,
            EventActions.RecoverySuccess,
            EventActions.InterceptionWon,
            EventActions.TackleWon
        };

        // Actions that end whoever currently has possession (possession becomes
        // "nobody"), regardless of which player/team is tagged on the event.
        private static readonly HashSet<string> PossessionLoseActions = new HashSet<string>
        {
            EventActions.PassSuccess, EventActions.PassFailed,
            EventActions.LongPassSuccess, EventActions.LongPassFailed,
            EventActions.CrossSuccess, EventActions.CrossFailed,
            EventActions.ThrowInSuccess, EventActions.ThrowInFailed,
            EventActions.DribbleFailed,
            EventActions.Clearance,
            EventActions.Offside,
            EventActions.FoulCommitted, EventActions.FoulWon,
            EventActions.Handball,
            EventActions.SideLine,
            EventActions.BallLost,
            EventActions.TackleClear,
            EventActions.InterceptionClear,
            EventActions.PenaltyGoal, EventActions.PenaltySaved, EventActions.PenaltyMissed,
            EventActions.OwnGoal
        };

        // Actions that require the tagged player to currently hold possession
        // (or nobody currently does) — blocked otherwise in LogMatchEvent.
        // Pure defensive/contest actions (Tackle*, Interception*, Aerial*,
        // Blocked Shot) and stoppage events tagged for either side (Offside,
        // Foul, Handball) are deliberately NOT included here, since the tagged
        // player in those cases is not necessarily the ball holder.
        private static readonly HashSet<string> PossessionGatedActions = new HashSet<string>
        {
            EventActions.PassSuccess, EventActions.PassFailed,
            EventActions.LongPassSuccess, EventActions.LongPassFailed,
            EventActions.CrossSuccess, EventActions.CrossFailed,
            EventActions.ThrowInSuccess, EventActions.ThrowInFailed,
            EventActions.DribbleSuccess, EventActions.DribbleFailed,
            EventActions.Clearance,
            EventActions.BallLost,
            EventActions.SideLine,
            EventActions.ReceiveSuccess, EventActions.ReceiveFailed,
            EventActions.RecoverySuccess, EventActions.RecoveryFailed
        };

        // Defensive contest actions: gated by TEAM, not by exact player identity —
        // any opposing-team player may attempt these against the current
        // possessor, but the possessor's own team may not. Checked separately
        // from PossessionGatedActions, which requires an exact player match.
        private static readonly HashSet<string> PossessionDefensiveGatedActions = new HashSet<string>
        {
            EventActions.TackleWon, EventActions.TackleClear, EventActions.TackleFailed,
            EventActions.InterceptionWon, EventActions.InterceptionClear
        };

        /// <summary>Derives who currently has possession (or null if nobody
        /// does) by scanning listBoxEvents.Items — the live, current-order
        /// event list — from the most recent event backward, stopping at the
        /// first event that sets or clears possession, or at a half marker.
        /// Fully derived from the log itself, so Undo and resume stay correct
        /// automatically with no separate possession field to roll back.</summary>
        /// <summary>Scans listBoxEvents.Items forward from startIndex (default 0,
        /// i.e. "now") to derive who holds the ball at that point in the timeline.
        /// Passing a focused event's index lets historical insertion validate
        /// possession as of that point, instead of always using the live state.</summary>
        private string GetCurrentPossessor(int startIndex = 0)
        {
            for (int i = startIndex; i < listBoxEvents.Items.Count; i++)
            {
                MatchEvent evt = listBoxEvents.Items[i] as MatchEvent;
                if (evt == null) continue;

                if (evt.PlayerInfo == "—") return null; // half boundary resets possession

                if (PossessionGainActions.Contains(evt.Action))
                    return ExtractPlayerName(evt.PlayerInfo);

                if (PossessionLoseActions.Contains(evt.Action) || evt.Action.StartsWith("Shot ("))
                    return null;

                // Neutral action (Tackle Failed, Aerial, Dribble Success, cards,
                // substitutions, etc.) — doesn't change the possessor, keep
                // scanning further back.
            }
            return null;
        }

        #endregion

        #region Core Event Logging Pipeline

        /// <summary>True if a valid Focus exists and is still present in the
        /// event log (a stale/removed focus falls back to live tagging).</summary>
        private bool HasValidFocus()
        {
            return _focusedUndoEvent != null && listBoxEvents.Items.Contains(_focusedUndoEvent);
        }

        private bool LogMatchEvent(string playerName, string actionDescription, double x = -1, double y = -1)
        {
            if (IsDuplicateEvent())
            {
                return false;
            }

            lastEventTime = DateTime.Now;
            System.Media.SystemSounds.Beep.Play();

            // Establish insertion context: historical (Focus set) vs. live
            // (append at the top, as before). Every existing validation rule
            // below is reused unchanged — only the reference points differ.
            bool isFocusedInsertion = HasValidFocus();
            int insertIndex;
            MatchEvent previousBoundEvent; // lower time bound
            MatchEvent nextBoundEvent;     // upper time bound, or null if none
            int targetHalf;

            if (isFocusedInsertion)
            {
                int focusedIndex = listBoxEvents.Items.IndexOf(_focusedUndoEvent);
                previousBoundEvent = _focusedUndoEvent;
                MatchEvent candidateNext = focusedIndex > 0 ? listBoxEvents.Items[focusedIndex - 1] as MatchEvent : null;
                // Only treat the neighbor as an upper bound if it's in the same
                // half — crossing a half boundary (e.g. into "Start of Second
                // Half") means there's no later event in THIS half to bound against.
                nextBoundEvent = (candidateNext != null && candidateNext.Half == previousBoundEvent.Half) ? candidateNext : null;
                insertIndex = focusedIndex;
                targetHalf = previousBoundEvent.Half;
            }
            else
            {
                previousBoundEvent = listBoxEvents.Items.Count > 0 ? listBoxEvents.Items[0] as MatchEvent : null;
                nextBoundEvent = null;
                insertIndex = 0;
                targetHalf = currentHalf;
            }

            TimeSpan ts = CurrentMatchTime;

            if (isFocusedInsertion)
            {
                bool tooEarly = ts <= previousBoundEvent.EventTime;
                bool tooLate = nextBoundEvent != null && ts >= nextBoundEvent.EventTime;
                if (tooEarly || tooLate)
                {
                    MessageBox.Show(
                        "This event's time must fall strictly between the focused event and the next event in the timeline.",
                        "Invalid Time",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning);
                    return false; // Focus remains — analyst can correct and retry
                }
            }
            else
            {
                if (IsPastEvent(ts))
                {
                    return false;
                }
            }

            if (IsConsecutiveReceive(actionDescription, previousBoundEvent))
            {
                MessageBox.Show("Cannot log a Receive immediately after another Receive!", "Invalid Sequence", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return false;
            }

            string currentTeam = GetPlayerTeam(playerName);
            int possessionScanStart = isFocusedInsertion ? insertIndex : 0;

            if (PossessionGatedActions.Contains(actionDescription) || actionDescription.StartsWith("Shot ("))
            {
                string currentPossessor = GetCurrentPossessor(possessionScanStart);
                if (currentPossessor != null && currentPossessor != playerName)
                {
                    MessageBox.Show(
                        $"{currentPossessor} currently has possession — only they can record this event.",
                        "Invalid Sequence",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning);
                    return false;
                }
            }
            else if (PossessionDefensiveGatedActions.Contains(actionDescription))
            {
                string currentPossessor = GetCurrentPossessor(possessionScanStart);
                if (currentPossessor != null && GetPlayerTeam(currentPossessor) == currentTeam)
                {
                    MessageBox.Show(
                        "This defensive event cannot be recorded against your own team's possession.",
                        "Invalid Sequence",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning);
                    return false;
                }
            }

            // HandlePassReceiveSequence is a LIVE-only convenience: it mutates
            // global "what's pending right now" state (isAwaitingReceive,
            // lastPassPlayer) and can synthesize an auto-Receive event. Per "no
            // retroactive replay," historical insertion validates the single
            // event being inserted and does not run or affect this live state.
            if (!isFocusedInsertion)
            {
                if (!HandlePassReceiveSequence(playerName, actionDescription, currentTeam, ts, x, y))
                {
                    return false;
                }
            }

            InsertMatchEventAt(insertIndex, playerName, actionDescription, ts, x, y, targetHalf);

            if (!isFocusedInsertion)
            {
                UpdateReceiveAwaitingState(playerName, actionDescription, currentTeam);
            }
            else
            {
                // Success clears Focus, per spec.
                _focusedUndoEvent = null;
                listBoxEvents.Invalidate();
            }

            return true;
        }
        private bool IsDuplicateEvent()
        {
            TimeSpan timeSinceLastEvent = DateTime.Now - lastEventTime;
            return timeSinceLastEvent.TotalMilliseconds < DebounceThresholdMs;
        }

        private bool IsPastEvent(TimeSpan ts)
        {
            if (listBoxEvents.Items.Count == 0)
            {
                return false;
            }

            MatchEvent lastLoggedEvent = listBoxEvents.Items[0] as MatchEvent;

            if (lastLoggedEvent == null || lastLoggedEvent.Half != currentHalf)
            {
                return false;
            }

            if (ts >= lastLoggedEvent.EventTime)
            {
                return false;
            }

            if (videoForm != null && videoForm.VideoPlayer != null)
            {
                videoForm.VideoPlayer.Ctlcontrols.pause();
            }
            timer1.Stop();

            MessageBox.Show(
                "Cannot record an event in the past.",
                "Time Error",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error);

            return true;
        }

        private bool HandlePassReceiveSequence(string playerName, string actionDescription, string currentTeam, TimeSpan ts, double x, double y)
        {
            if (!isAwaitingReceive)
            {
                return true;
            }

            bool isReceiveAction = actionDescription.StartsWith(EventActions.ReceivePrefix);
            bool isSamePlayerAsPasser = playerName == lastPassPlayer;

            if (isSamePlayerAsPasser)
            {
                MessageBox.Show("This player cannot log an event right after their own pass!", "Invalid Sequence", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return false;
            }

            if (currentTeam != lastPasserTeam)
            {
                MessageBox.Show("The next event after a successful pass must belong to a player on the same team as the passer!", "Invalid Sequence", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return false;
            }

            if (isReceiveAction)
            {
                isAwaitingReceive = false;
                lastPasserTeam = "";
                lastPassPlayer = "";
                return true;
            }

            // Any other same-team event implicitly means the pass was received —
            // auto-insert the Receive Success before logging the actual event.
            InsertAutoReceiveEvent(playerName, ts, x, y);

            isAwaitingReceive = false;
            lastPasserTeam = "";
            lastPassPlayer = "";
            return true;
        }

        /// <summary>Builds and durably appends/syncs a new event, inserting it
        /// into the ListBox at the given index (0 = top/latest, matching the
        /// existing newest-first display), using the given half for both the
        /// event's stored Half and coordinate normalization — NOT currentHalf,
        /// so historical insertion into an older half is correct.</summary>
        private void InsertMatchEventAt(int index, string playerName, string actionDescription, TimeSpan ts, double x, double y, int half)
        {
            string formattedTime = $"{ts.Minutes:D2}:{ts.Seconds:D2}.{ts.Milliseconds:D3}";
            string playerNumber = playerNumbers.ContainsKey(playerName) ? playerNumbers[playerName] : "?";

            var normalized = NormalizeCoordinatesForHalf(x, y, half);

            MatchEvent newEvent = new MatchEvent
            {
                EventTime = ts,
                Time = formattedTime,
                PlayerInfo = $"#{playerNumber} {playerName}",
                Action = actionDescription,
                X = normalized.x,
                Y = normalized.y,
                Half = half
            };

            if (playerName != "—")
            {
                newEvent.PlayerId = _playerIds.ContainsKey(playerName) ? _playerIds[playerName] : null;
                string teamLabel = playerTeams.ContainsKey(playerName) ? playerTeams[playerName] : null;
                newEvent.TeamId = teamLabel == "Home" ? _homeTeamId : teamLabel == "Away" ? _awayTeamId : null;
            }

            _eventLog.Append(newEvent);
            _syncManager?.NotifyEventAppended(newEvent);
            listBoxEvents.Items.Insert(index, newEvent);
            if (IsGoalEvent(newEvent, out string scoringTeam)) ApplyGoalDelta(scoringTeam, +1);
            UpdateEventLogEmptyState();
            UpdateEventCounter();
        }

        // Thin wrapper preserving the original live-tagging call shape (always
        // top-of-list, always currentHalf) for callers that only ever operate
        // live: InsertAutoReceiveEvent and (post-fix, below) half markers.
        private void InsertMatchEvent(string playerName, string actionDescription, TimeSpan ts, double x, double y)
        {
            InsertMatchEventAt(0, playerName, actionDescription, ts, x, y, currentHalf);
        }

        private void InsertAutoReceiveEvent(string playerName, TimeSpan ts, double x, double y)
        {
            InsertMatchEvent(playerName, EventActions.ReceiveSuccess, ts, x, y);
        }

        private void InsertHalfMarkerEvent(string action, TimeSpan ts, int half)
        {
            string formattedTime = $"{ts.Minutes:D2}:{ts.Seconds:D2}.{ts.Milliseconds:D3}";

            MatchEvent markerEvent = new MatchEvent
            {
                EventTime = ts,
                Time = formattedTime,
                PlayerInfo = "—",
                Action = action,
                X = -1,
                Y = -1,
                Half = half
            };

            // FIX: half markers were previously ListBox-only — never durably
            // logged or synced, so they'd vanish on resume and never reach the
            // backend (even though EventPayloadMapper already maps them to
            // eventType "HalfMarker").
            _eventLog.Append(markerEvent);
            _syncManager?.NotifyEventAppended(markerEvent);

            listBoxEvents.Items.Insert(0, markerEvent);
            UpdateEventLogEmptyState();
            UpdateEventCounter();
        }

        private void UpdateReceiveAwaitingState(string playerName, string actionDescription, string currentTeam)
        {
            if (SuccessfulPassActions.Contains(actionDescription))
            {
                isAwaitingReceive = true;
                lastPassPlayer = playerName;
                lastPasserTeam = currentTeam;

                // Any successful pass type can become a Key Pass or Assist
                // if the next valid event is a shot.
                lastPassEvent = listBoxEvents.Items[0] as MatchEvent;
            }
            else if (actionDescription.StartsWith(EventActions.ReceivePrefix))
            {
                isAwaitingReceive = false;
                lastPasserTeam = "";
                lastPassPlayer = "";
            }
        }

        #endregion

        #region Team & Player Setup

        public void CreateTeamButtons(List<Player> players)
        {
            pictureBox1.Controls.Clear();
            _playerButtons.Clear();

            foreach (var player in players)
            {
                Button btnPlayer = new Button();
                btnPlayer.Width = PlayerTokenSize;
                btnPlayer.Height = PlayerTokenSize;
                btnPlayer.Text = ""; // number is custom-painted in PlayerToken_Paint for pixel-accurate centering
                btnPlayer.Tag = player;
                btnPlayer.Location = new Point(player.X, player.Y);
                btnPlayer.FlatStyle = FlatStyle.Flat;
                btnPlayer.FlatAppearance.BorderSize = 0; // border is custom-painted (fill/border/number all drawn manually)
                btnPlayer.FlatAppearance.MouseOverBackColor = Color.Transparent;
                btnPlayer.FlatAppearance.MouseDownBackColor = Color.Transparent;
                btnPlayer.Font = new Font("Segoe UI", 20f, FontStyle.Bold); // closest system bold sans-serif to Inter/Roboto
                btnPlayer.Cursor = Cursors.Hand;
                btnPlayer.BackColor = Color.Transparent;
                // The circle itself is fully custom-painted (fill + border + number) in
                // PlayerToken_Paint, so we no longer clip the control to a circular Region —
                // that clip would also cut off the selected-state shadow, which needs room
                // around the visible circle to render. Leaving the hit-box as the full square
                // bounds is a side benefit too: a slightly larger, easier click target.
                actionToolTips?.SetToolTip(btnPlayer, $"{player.Name} (#{player.Number})");
                btnPlayer.Paint += PlayerToken_Paint;

                btnPlayer.MouseDown += PlayerButton_MouseDown;
                btnPlayer.MouseMove += PlayerButton_MouseMove;
                btnPlayer.MouseUp += PlayerButton_MouseUp;

                pictureBox1.Controls.Add(btnPlayer);
                _playerButtons[player.Name] = btnPlayer;
            }
        }

        /// <summary>Borders a player token green while it's the pending selection,
        /// amber for the most recently tagged player, white otherwise. Purely visual —
        /// does not affect pendingPlayerName or any selection/logging logic.</summary>
        private void RefreshPlayerTokenBorder(string playerName)
        {
            if (string.IsNullOrEmpty(playerName) || !_playerButtons.TryGetValue(playerName, out var btn)) return;

            var player = btn.Tag as Player;
            bool isSelected = playerName == pendingPlayerName;

            // Fill, border, shadow, and jersey number are all driven by pendingPlayerName
            // inside PlayerToken_Paint — this just resizes the canvas and brings the
            // selected token above its neighbors so the shadow isn't hidden underneath them.
            ApplyPlayerTokenSize(btn, player, isSelected);
            if (isSelected) btn.BringToFront();

            btn.Invalidate();
        }

        /// <summary>Resizes a player token around its stored base position (Player.X/Y)
        /// without ever writing back to Player.X/Y — the coordinate used for event
        /// logging, selection, and the API stays untouched; only what's drawn changes.</summary>
        private void ApplyPlayerTokenSize(Button btn, Player player, bool isSelected)
        {
            int diameter = isSelected ? PlayerTokenSelectedSize : PlayerTokenSize;
            int padding = isSelected ? PlayerTokenShadowPadding : 0; // extra canvas room for the shadow only
            int canvas = diameter + padding * 2;

            if (btn.Width == canvas && btn.Height == canvas) return;

            int baseX = player?.X ?? btn.Left;
            int baseY = player?.Y ?? btn.Top;
            int centerOffset = canvas / 2 - PlayerTokenSize / 2; // keeps the token visually centered on Player.X/Y

            btn.Size = new Size(canvas, canvas);
            btn.Location = new Point(baseX - centerOffset, baseY - centerOffset);

            // Clip the button to a circle — square corners are never rendered
            using (var path = new GraphicsPath())
            {
                path.AddEllipse(0, 0, canvas, canvas);
                btn.Region = new Region(path);
            }
        }
        /// <summary>
        /// Fully custom-paints the player token per spec: team-color fill, black stroke,
        /// centered bold black jersey number, and — only while selected — a soft drop
        /// shadow. Painting everything here (instead of relying on native button
        /// borders/backgrounds) is what makes the border width, shadow, and number
        /// position pixel-accurate and independent of WinForms' default button chrome.
        /// </summary>
        private void PlayerToken_Paint(object sender, PaintEventArgs e)
        {
            if (!(sender is Button btn) || !(btn.Tag is Player player)) return;

            bool isSelected = player.Name == pendingPlayerName;
            int diameter = isSelected ? PlayerTokenSelectedSize : PlayerTokenSize;
            int padding = isSelected ? PlayerTokenShadowPadding : 0;

            Graphics g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;

            Rectangle circleBounds = new Rectangle(padding, padding, diameter, diameter);

            if (isSelected)
            {
                // Soft drop shadow, offset down 4px — approximated with concentric
                // low-opacity ellipses (~rgba(0,0,0,0.35), blur 12px) since GDI+ has
                // no native blur filter.
                Rectangle shadowBase = new Rectangle(circleBounds.X, circleBounds.Y + 4, circleBounds.Width, circleBounds.Height);
                for (int i = 5; i >= 1; i--)
                {
                    int alpha = Math.Max(6, (int)(30 * (i / 5f)));
                    int grow = i * 2;
                    using (var shadowBrush = new SolidBrush(Color.FromArgb(alpha, 0, 0, 0)))
                    {
                        g.FillEllipse(shadowBrush, Rectangle.Inflate(shadowBase, grow, grow));
                    }
                }
            }

            int strokeWidth = isSelected ? 1 : 2; // spec: 2px default, thinner 1px while selected
            Rectangle circleRect = Rectangle.Inflate(circleBounds, -strokeWidth, -strokeWidth);

            Color fill = player.TeamLabel == "Home" ? TokenHomeColor : TokenAwayColor;
            using (var fillBrush = new SolidBrush(fill))
                g.FillEllipse(fillBrush, circleRect);

            using (var borderPen = new Pen(TokenBorderColor, strokeWidth))
                g.DrawEllipse(borderPen, circleRect);

            using (var numberBrush = new SolidBrush(TokenNumberColor))
            {
                var format = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center };
                g.DrawString(player.Number.ToString(), btn.Font, numberBrush, circleBounds, format);
            }
        }



        private void PlayerButton_MouseDown(object sender, MouseEventArgs e)
        {
            if (e.Button != MouseButtons.Left) return;

            Button btn = (Button)sender;
            _draggedPlayer = btn.Tag as Player;
            _isDragging = false;
            _dragStartOffset = e.Location;
        }

        private void PlayerButton_MouseMove(object sender, MouseEventArgs e)
        {
            if (_draggedPlayer == null || e.Button != MouseButtons.Left) return;

            Button btn = (Button)sender;

            // Ignore tiny jitters so a plain click still works as "select player"
            if (!_isDragging &&
                Math.Abs(e.X - _dragStartOffset.X) < 4 &&
                Math.Abs(e.Y - _dragStartOffset.Y) < 4)
            {
                return;
            }

            _isDragging = true;

            int newX = btn.Left + (e.X - _dragStartOffset.X);
            int newY = btn.Top + (e.Y - _dragStartOffset.Y);

            newX = Math.Max(0, Math.Min(newX, pictureBox1.Width - btn.Width));
            newY = Math.Max(0, Math.Min(newY, pictureBox1.Height - btn.Height));

            btn.Location = new Point(newX, newY);
        }

        private void PlayerButton_MouseUp(object sender, MouseEventArgs e)
        {
            if (e.Button != MouseButtons.Left) return;

            Button btn = (Button)sender;

            if (_isDragging && _draggedPlayer != null)
            {
                _draggedPlayer.X = btn.Left;
                _draggedPlayer.Y = btn.Top;
            }
            else if (_draggedPlayer != null)
            {
                // No movement = normal selection click
                string previousPlayer = pendingPlayerName;
                pendingPlayerName = _draggedPlayer.Name;

                if (!string.IsNullOrEmpty(previousPlayer))
                    RefreshPlayerTokenBorder(previousPlayer);
                RefreshPlayerTokenBorder(pendingPlayerName);
            }

            _draggedPlayer = null;
            _isDragging = false;
        }

        // Positions both teams using the analyst-selected side mapping (GetTeamSide),
        // instead of hardcoding Home=left/Away=right. Reuses the existing
        // PositionPlayersOnPitch grid layout unchanged — only which list goes
        // to which startX changes.
        private void PositionTeamsBySide(List<Player> pitchPlayers, int half)
        {
            int pitchW = pictureBox1.ClientSize.Width > 0 ? pictureBox1.ClientSize.Width : 800;
            int pitchH = pictureBox1.ClientSize.Height > 0 ? pictureBox1.ClientSize.Height : 500;

            var homePlayers = pitchPlayers.Where(p => p.TeamLabel == "Home").ToList();
            var awayPlayers = pitchPlayers.Where(p => p.TeamLabel == "Away").ToList();

            var leftPlayers = GetTeamSide("Home", half) == PitchSide.Left ? homePlayers : awayPlayers;
            var rightPlayers = GetTeamSide("Home", half) == PitchSide.Left ? awayPlayers : homePlayers;

            PositionPlayersOnPitch(leftPlayers, startX: 50, startY: 50, pitchW / 2 - 40, pitchH - 80);
            PositionPlayersOnPitch(rightPlayers, startX: pitchW / 2 + 40, startY: 50, pitchW / 2 - 80, pitchH - 80);
        }

        // Re-lays out existing player tokens for the new half's sides. Only
        // moves buttons already on pictureBox1 — does not recreate them.
        private void SwapSidesForSecondHalf()
        {
            PositionTeamsBySide(_pitchPlayers, currentHalf);
            foreach (var p in _pitchPlayers)
            {
                if (_playerButtons.TryGetValue(p.Name, out var btn))
                    btn.Location = new Point(p.X, p.Y);
            }
            pictureBox1.Invalidate();
        }
        private void PositionPlayersOnPitch(List<Player> players, int startX, int startY, int pitchWidth, int pitchHeight)
        {
            // Spread players in a formation grid with proper spacing
            int cols = 4;
            int rows = (int)Math.Ceiling((double)players.Count / cols);
            int spacingX = Math.Max(45, (pitchWidth - 100) / cols);
            int spacingY = Math.Max(35, (pitchHeight - 60) / Math.Max(rows, 3));

            for (int i = 0; i < players.Count; i++)
            {
                int col = i % cols;
                int row = i / cols;
                players[i].X = startX + (col * spacingX);
                players[i].Y = startY + (row * spacingY);
            }
        }

        private string GetPlayerTeam(string playerName)
        {
            return playerTeams.ContainsKey(playerName) ? playerTeams[playerName] : "Unknown";
        }

        #endregion

        #region Team Colors

        private static readonly (string Name, Color Value)[] TeamColorPalette = new (string, Color)[]
        {
            ("Red", Color.FromArgb(0xE7, 0x4C, 0x3C)),
            ("Blue", Color.FromArgb(0x2D, 0x6C, 0xDF)),
            ("Green", Color.FromArgb(0x27, 0xAE, 0x60)),
            ("Yellow", Color.FromArgb(0xF1, 0xC4, 0x0F)),
            ("Orange", Color.FromArgb(0xE6, 0x7E, 0x22)),
            ("Purple", Color.FromArgb(0x8E, 0x44, 0xAD)),
            ("Black", Color.FromArgb(0x1A, 0x1A, 0x1A)),
            ("White", Color.FromArgb(0xF5, 0xF5, 0xF5)),
            ("Gray", Color.FromArgb(0x95, 0x9A, 0x9E)),
            ("Light Blue", Color.FromArgb(0x5D, 0xAD, 0xE2)),
            ("Dark Blue", Color.FromArgb(0x1B, 0x2A, 0x4A)),
            ("Pink", Color.FromArgb(0xE8, 0x4C, 0x9C)),
        };

        private void BtnTeamColors_Click(object sender, EventArgs e)
        {
            var result = ShowTeamColorsDialog();
            if (result == null) return;

            TokenHomeColor = result.Value.team1Color;
            TokenAwayColor = result.Value.team2Color;

            // Scoreboard club-name labels intentionally stay their original white/gray —
            // only the player tokens on the pitch should reflect the selected team colors.

            // Repaint every existing player token so the pitch updates immediately,
            // without touching any player's stored X/Y or selection state.
            foreach (var btn in _playerButtons.Values)
            {
                btn.Invalidate();
            }
        }

        /// <summary>Compact color-picker dialog for the two team colors. Reuses the
        /// existing team names (lblHomeTeam/lblAwayTeam text) and the existing
        /// TokenHomeColor/TokenAwayColor fields as the single source of truth —
        /// no separate team-color state is introduced.</summary>
        private (Color team1Color, Color team2Color)? ShowTeamColorsDialog()
        {
            Color selectedTeam1 = TokenHomeColor;
            Color selectedTeam2 = TokenAwayColor;
            (Color team1Color, Color team2Color)? dialogResult = null;

            using (Form colorForm = new Form())
            {
                colorForm.Text = "Team Colors";
                // ClientSize (not Size) guarantees the usable content area is exactly this
                // tall — Size would include the title bar/borders on top, silently shrinking
                // the space available to controls, which is what clipped Apply/Cancel before.
                colorForm.ClientSize = new Size(480, 330);
                colorForm.StartPosition = FormStartPosition.CenterParent;
                colorForm.FormBorderStyle = FormBorderStyle.FixedDialog;
                colorForm.MaximizeBox = false;
                colorForm.MinimizeBox = false;
                colorForm.BackColor = Theme.PanelBg;

                string team1Name = string.IsNullOrWhiteSpace(lblHomeTeam.Text) ? "Team 1" : lblHomeTeam.Text;
                string team2Name = string.IsNullOrWhiteSpace(lblAwayTeam.Text) ? "Team 2" : lblAwayTeam.Text;

                Label lblTeam1 = new Label
                {
                    Text = team1Name,
                    ForeColor = Theme.TextPrimary,
                    Font = new Font("Segoe UI", 10f, FontStyle.Bold),
                    Location = new Point(20, 15),
                    AutoSize = true
                };
                Label lblTeam2 = new Label
                {
                    Text = team2Name,
                    ForeColor = Theme.TextPrimary,
                    Font = new Font("Segoe UI", 10f, FontStyle.Bold),
                    Location = new Point(20, 140),
                    AutoSize = true
                };
                Label lblWarning = new Label
                {
                    Text = "",
                    ForeColor = Theme.AccentAmber,
                    Font = new Font("Segoe UI", 8f, FontStyle.Italic),
                    Location = new Point(20, 250),
                    AutoSize = true
                };

                var team1Swatches = new Dictionary<Color, Button>();
                var team2Swatches = new Dictionary<Color, Button>();

                // Disables a color in one team's palette while the other team has it
                // selected — the "prevent identical colors" requirement, satisfied by
                // disabling rather than allowing-with-a-warning.
                void RefreshSwatchVisuals()
                {
                    foreach (var kvp in team1Swatches)
                    {
                        bool isSelected = kvp.Key.ToArgb() == selectedTeam1.ToArgb();
                        kvp.Value.FlatAppearance.BorderSize = isSelected ? 3 : 1;
                        kvp.Value.FlatAppearance.BorderColor = isSelected ? Theme.AccentGreen : Color.FromArgb(80, 80, 90);
                        kvp.Value.Enabled = kvp.Key.ToArgb() != selectedTeam2.ToArgb();
                    }
                    foreach (var kvp in team2Swatches)
                    {
                        bool isSelected = kvp.Key.ToArgb() == selectedTeam2.ToArgb();
                        kvp.Value.FlatAppearance.BorderSize = isSelected ? 3 : 1;
                        kvp.Value.FlatAppearance.BorderColor = isSelected ? Theme.AccentGreen : Color.FromArgb(80, 80, 90);
                        kvp.Value.Enabled = kvp.Key.ToArgb() != selectedTeam1.ToArgb();
                    }
                    lblWarning.Text = "";
                }

                const int swatchSize = 28;
                const int swatchGap = 6;

                int col = 0;
                foreach (var color in TeamColorPalette)
                {
                    var swatch = new Button
                    {
                        Size = new Size(swatchSize, swatchSize),
                        Location = new Point(20 + col * (swatchSize + swatchGap), 45),
                        BackColor = color.Value,
                        FlatStyle = FlatStyle.Flat
                    };
                    swatch.FlatAppearance.BorderSize = 1;
                    swatch.FlatAppearance.BorderColor = Color.FromArgb(80, 80, 90);
                    actionToolTips?.SetToolTip(swatch, color.Name);
                    Color thisColor = color.Value;
                    swatch.Click += (s, args) => { selectedTeam1 = thisColor; RefreshSwatchVisuals(); };
                    colorForm.Controls.Add(swatch);
                    team1Swatches[color.Value] = swatch;
                    col++;
                }

                col = 0;
                foreach (var color in TeamColorPalette)
                {
                    var swatch = new Button
                    {
                        Size = new Size(swatchSize, swatchSize),
                        Location = new Point(20 + col * (swatchSize + swatchGap), 170),
                        BackColor = color.Value,
                        FlatStyle = FlatStyle.Flat
                    };
                    swatch.FlatAppearance.BorderSize = 1;
                    swatch.FlatAppearance.BorderColor = Color.FromArgb(80, 80, 90);
                    actionToolTips?.SetToolTip(swatch, color.Name);
                    Color thisColor = color.Value;
                    swatch.Click += (s, args) => { selectedTeam2 = thisColor; RefreshSwatchVisuals(); };
                    colorForm.Controls.Add(swatch);
                    team2Swatches[color.Value] = swatch;
                    col++;
                }

                Button btnApply = new Button
                {
                    Text = "Apply",
                    Size = new Size(90, 30),
                    Location = new Point(270, 284), // 16px clear of the 330px client bottom
                    BackColor = Theme.AccentGreen,
                    ForeColor = Color.Black,
                    FlatStyle = FlatStyle.Flat
                };
                btnApply.Click += (s, args) =>
                {
                    if (selectedTeam1.ToArgb() == selectedTeam2.ToArgb())
                    {
                        lblWarning.Text = "Teams cannot share the same color.";
                        return;
                    }
                    dialogResult = (selectedTeam1, selectedTeam2);
                    colorForm.DialogResult = DialogResult.OK;
                };

                Button btnCancel = new Button
                {
                    Text = "Cancel",
                    Size = new Size(90, 30),
                    Location = new Point(370, 284), // matches btnApply's Y for alignment
                    BackColor = Theme.ButtonBg,
                    ForeColor = Theme.TextPrimary,
                    FlatStyle = FlatStyle.Flat
                };
                btnCancel.Click += (s, args) => colorForm.DialogResult = DialogResult.Cancel;

                colorForm.Controls.AddRange(new Control[] { lblTeam1, lblTeam2, lblWarning, btnApply, btnCancel });

                RefreshSwatchVisuals();
                colorForm.ShowDialog(this);
            }

            return dialogResult;
        }

        #endregion

        #region Pitch & Coordinates



        /// <summary>
        /// The rectangle actually used to draw/map the 105x68 pitch inside a
        /// control of the given size — inset by PitchLineInset on all sides so
        /// the boundary pen stroke and corner geometry never straddle the
        /// control's clip edge. Both axes are inset by the same fixed pixel
        /// amount, so the 105:68 aspect ratio is preserved to within a
        /// fraction of a percent — not an arbitrary shrink.
        /// </summary>
        private static RectangleF GetPitchDrawBounds(Size controlSize)
        {
            float w = Math.Max(1, controlSize.Width - PitchLineInset * 2);
            float h = Math.Max(1, controlSize.Height - PitchLineInset * 2);
            return new RectangleF(PitchLineInset, PitchLineInset, w, h);
        }
        /// <summary>
        /// Draws a regulation pitch scaled to exactly fill 'bounds', using the
        /// SAME meter constants (PitchLength/PitchWidth/PenaltyBoxLength/
        /// PenaltyBoxWidth/etc.) that GetPenaltyBoxSide and the rest of the
        /// tagging logic already use. Because drawing and hit-testing share one
        /// source of truth, the visual box and the logical box can never disagree.
        /// Used ONLY by pictureBoxPitch (the coordinate/tagging pitch) — NOT
        /// applied to pictureBox1 (the formation pitch), which keeps its
        /// existing bitmap and behavior unchanged.
        /// </summary>
        /// 

        private void DrawPitchLines(Graphics g, RectangleF bounds)
        {
            if (bounds.Width <= 0 || bounds.Height <= 0) return;

            g.SmoothingMode = SmoothingMode.AntiAlias;
            float sx = bounds.Width / (float)PitchLength;
            float sy = bounds.Height / (float)PitchWidth;

            PointF Pt(double xM, double yM) =>
                new PointF(bounds.X + (float)xM * sx, bounds.Y + (float)yM * sy);

            void DrawRect(Pen pen, double x1, double y1, double x2, double y2)
            {
                PointF p1 = Pt(x1, y1), p2 = Pt(x2, y2);
                g.DrawRectangle(pen, Math.Min(p1.X, p2.X), Math.Min(p1.Y, p2.Y),
                    Math.Abs(p2.X - p1.X), Math.Abs(p2.Y - p1.Y));
            }

            void DrawArcDeg(Pen pen, double cx, double cy, double radiusM, float startDeg, float sweepDeg)
            {
                PointF c1 = Pt(cx - radiusM, cy - radiusM), c2 = Pt(cx + radiusM, cy + radiusM);
                g.DrawArc(pen, Math.Min(c1.X, c2.X), Math.Min(c1.Y, c2.Y),
                    Math.Abs(c2.X - c1.X), Math.Abs(c2.Y - c1.Y), startDeg, sweepDeg);
            }

            void DrawSpot(double xM, double yM)
            {
                PointF p = Pt(xM, yM);
                using (var b = new SolidBrush(Color.White))
                    g.FillEllipse(b, p.X - 2f, p.Y - 2f, 4f, 4f);
            }

            using (var grass = new SolidBrush(Color.FromArgb(0x1E, 0x5B, 0x2E)))
                g.FillRectangle(grass, bounds);

            using (var pen = new Pen(Color.FromArgb(230, 255, 255, 255), 2f))
            {
                g.DrawRectangle(pen, bounds.X, bounds.Y, bounds.Width, bounds.Height);

                g.DrawLine(pen, Pt(PitchLength / 2, 0), Pt(PitchLength / 2, PitchWidth));
                DrawArcDeg(pen, PitchLength / 2, PitchWidth / 2, CenterCircleRadius, 0, 360);
                DrawSpot(PitchLength / 2, PitchWidth / 2);

                double boxYMin = PitchWidth / 2 - PenaltyBoxWidth / 2;
                double boxYMax = PitchWidth / 2 + PenaltyBoxWidth / 2;
                double sixYMin = PitchWidth / 2 - SixYardBoxWidth / 2;
                double sixYMax = PitchWidth / 2 + SixYardBoxWidth / 2;
                double dOffset = Math.Acos((PenaltyBoxLength - PenaltySpotDistance) / CenterCircleRadius) * 180.0 / Math.PI;

                foreach (int side in new[] { -1, 1 }) // -1 = left goal (x=0), +1 = right goal (x=PitchLength)
                {
                    double goalX = side < 0 ? 0 : PitchLength;
                    double boxFrontX = side < 0 ? PenaltyBoxLength : PitchLength - PenaltyBoxLength;
                    double sixFrontX = side < 0 ? SixYardBoxLength : PitchLength - SixYardBoxLength;
                    double spotX = side < 0 ? PenaltySpotDistance : PitchLength - PenaltySpotDistance;

                    DrawRect(pen, goalX, boxYMin, boxFrontX, boxYMax);
                    DrawRect(pen, goalX, sixYMin, sixFrontX, sixYMax);
                    DrawSpot(spotX, PitchWidth / 2);

                    float arcCenterDeg = side < 0 ? 0f : 180f;
                    DrawArcDeg(pen, spotX, PitchWidth / 2, CenterCircleRadius,
                        arcCenterDeg - (float)dOffset, (float)dOffset * 2f);

                    double goalMouthMin = PitchWidth / 2 - GoalWidth / 2;
                    double goalMouthMax = PitchWidth / 2 + GoalWidth / 2;
                    double goalBackX = side < 0 ? -2.0 : PitchLength + 2.0; // decorative, clipped at control edge
                    DrawRect(pen, goalX, goalMouthMin, goalBackX, goalMouthMax);
                }

                DrawArcDeg(pen, 0, 0, CornerArcRadius, 0, 90);
                DrawArcDeg(pen, PitchLength, 0, CornerArcRadius, 90, 90);
                DrawArcDeg(pen, 0, PitchWidth, CornerArcRadius, 270, 90);
                DrawArcDeg(pen, PitchLength, PitchWidth, CornerArcRadius, 180, 90);
            }
        }

        // Reports WHICH box was hit (not just whether one was) so the caller
        // can resolve its owning team. Still consumes raw click coordinates —
        // NormalizeCoordinatesForHalf is untouched and unused here.
        private PitchSide? GetPenaltyBoxSide(double x, double y)
        {
            double yMin = (PitchWidth / 2) - (PenaltyBoxWidth / 2);
            double yMax = (PitchWidth / 2) + (PenaltyBoxWidth / 2);
            bool inBoxWidth = y >= yMin && y <= yMax;

            bool inLeftBox = x >= 0 && x <= PenaltyBoxLength && inBoxWidth;
            bool inRightBox = x <= PitchLength && x >= (PitchLength - PenaltyBoxLength) && inBoxWidth;

            if (inLeftBox) return PitchSide.Left;
            if (inRightBox) return PitchSide.Right;
            return null;
        }

        private static string OpponentTeam(string team) =>
         team == "Home" ? "Away" : team == "Away" ? "Home" : team;

        private static PitchSide Opposite(PitchSide side) =>
        side == PitchSide.Left ? PitchSide.Right : PitchSide.Left;

        // Raw pitch-meter half check — uses un-normalized click coordinates,
        // same convention as GetPenaltyBoxSide (NormalizeCoordinatesForHalf is
        // applied later, at InsertMatchEvent, only for storage/display).
        private bool IsInHalf(double x, PitchSide side)
        {
            double halfLine = PitchLength / 2;
            return side == PitchSide.Left ? x < halfLine : x > halfLine;
        }

        // Half 2 is always the mirror of half 1 — computed, never stored, so
        // StartSecondHalf() needs no extra bookkeeping.
        private PitchSide GetTeamSide(string team, int half)
        {
            PitchSide homeSideThisHalf = half == 2 ? Opposite(_homeSideFirstHalf) : _homeSideFirstHalf;
            return team == "Home" ? homeSideThisHalf : Opposite(homeSideThisHalf);
        }

        /// <summary>The half a new event's pre-checks should reason about: the
        /// focused event's half during historical insertion, otherwise the live
        /// currentHalf. Used by handlers (Foul/Hands/Offside) that need to know
        /// which side is "own half" BEFORE calling LogMatchEvent.</summary>
        private int GetEffectiveHalfForInsertion()
        {
            return HasValidFocus() ? _focusedUndoEvent.Half : currentHalf;
        }

        private bool IsOwnPenaltyBox(PitchSide boxSide, string foulingTeam)
        {
            if (foulingTeam != "Home" && foulingTeam != "Away") return false;
            return GetTeamSide(foulingTeam, GetEffectiveHalfForInsertion()) == boxSide;
        }

        private (double x, double y) NormalizeCoordinatesForHalf(double x, double y, int half)
        {
            if (x == -1 || y == -1)
            {
                return (x, y);
            }

            if (half == 2)
            {
                double flippedX = PitchLength - x;
                double flippedY = PitchWidth - y;
                return (flippedX, flippedY);
            }

            return (x, y);
        }

        // FIX (root cause): e.X/e.Y from MouseEventArgs are always relative to
        // whichever control actually raised the event — NOT necessarily
        // pictureBox1. This handler is wired to the pitch used for picking
        // event coordinates, so dividing by a hard-coded control's Width/Height
        // (rather than the real sender's) mismatches the coordinate space and
        // skews the fraction, which is what pushed the marker left. Reading the
        // size from 'sender' itself keeps the fraction self-consistent no
        // matter which pitch control is attached, and no matter how big it is
        // after a resize.
        private void pictureBox1_MouseClick(object sender, MouseEventArgs e)
        {
            PictureBox clickedPitch = sender as PictureBox;
            if (clickedPitch == null || clickedPitch.Width == 0 || clickedPitch.Height == 0) return;

            // pictureBox1 is unchanged — its drawable area is still its full
            // ClientSize. pictureBoxPitch's drawable area is now the inset
            // rect DrawPitchLines actually renders into, so the click math
            // must match that same rect or the two would drift apart again.
            RectangleF clickedBounds = clickedPitch == pictureBoxPitch
                ? GetPitchDrawBounds(clickedPitch.ClientSize)
                : new RectangleF(0, 0, clickedPitch.Width, clickedPitch.Height);

            double xFraction = (e.X - clickedBounds.X) / clickedBounds.Width;
            double yFraction = (e.Y - clickedBounds.Y) / clickedBounds.Height;

            // Defensive clamp — a click right on the control's edge can land
            // a pixel outside due to rounding; keep it on the pitch.
            xFraction = Math.Max(0.0, Math.Min(1.0, xFraction));
            yFraction = Math.Max(0.0, Math.Min(1.0, yFraction));

            lastClickedX = xFraction * PitchLength;
            lastClickedY = yFraction * PitchWidth;

            // The preview marker is always drawn on pictureBoxPitch (see
            // pictureBoxPitch_Paint), so project the fraction into that
            // control's own inset drawable rect — the same rect the pitch
            // itself is rendered into.
            RectangleF markerBounds = GetPitchDrawBounds(pictureBoxPitch.ClientSize);
            lastClickLocation = new Point(
                (int)Math.Round(markerBounds.X + xFraction * markerBounds.Width),
                (int)Math.Round(markerBounds.Y + yFraction * markerBounds.Height));

            pictureBoxPitch.Invalidate();
        }

        private void pictureBoxPitch_Paint(object sender, PaintEventArgs e)
        {
            DrawPitchLines(e.Graphics, GetPitchDrawBounds(pictureBoxPitch.ClientSize));

            if (lastClickLocation.X != -1)
            {
                e.Graphics.SmoothingMode = SmoothingMode.AntiAlias;
                const int dotSize = 10;
                using (var haloPen = new Pen(Color.White, 2))
                {
                    e.Graphics.DrawEllipse(haloPen,
                        lastClickLocation.X - dotSize / 2 - 1, lastClickLocation.Y - dotSize / 2 - 1,
                        dotSize + 2, dotSize + 2);
                }
                using (var brush = new SolidBrush(Theme.AccentRed))
                {
                    e.Graphics.FillEllipse(brush,
                        lastClickLocation.X - dotSize / 2, lastClickLocation.Y - dotSize / 2,
                        dotSize, dotSize);
                }
            }
        }

        private void pictureBox1_Click(object sender, EventArgs e)
        {
        }

        #endregion

        #region Video & Timer Controls

        private void timer1_Tick(object sender, EventArgs e)
        {
            TimeSpan ts = CurrentMatchTime;
            lblTimer.Text = $"{ts.Minutes:D2}:{ts.Seconds:D2}.{ts.Milliseconds:D3}";
        }

        private void btnStart_Click(object sender, EventArgs e)
        {
            if (videoForm != null) videoForm.VideoPlayer.Ctlcontrols.play();
            timer1.Start();
        }

        private void btnPause_Click(object sender, EventArgs e)
        {
            if (videoForm != null) videoForm.VideoPlayer.Ctlcontrols.pause();
            timer1.Stop();
        }

        private void btnOpenVideo_Click(object sender, EventArgs e)
        {
            using (OpenFileDialog ofd = new OpenFileDialog())
            {
                ofd.Filter = "Video Files|*.mp4;*.avi;*.mkv;*.wmv;*.ts";
                if (ofd.ShowDialog() == DialogResult.OK)
                {
                    if (videoForm != null) videoForm.VideoPlayer.URL = ofd.FileName;
                    timer1.Start();
                }
            }
        }

        private void lblTimer_Click(object sender, EventArgs e)
        {
        }

        #endregion

        #region Half Management

        private async void StartSecondHalf()
        {
            if (currentHalf == 2)
            {
                MessageBox.Show("Second half already started!", "Info", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }

            TimeSpan firstHalfEndTime = CurrentMatchTime;

            using (OpenFileDialog ofd = new OpenFileDialog())
            {
                ofd.Filter = "Video Files|*.mp4;*.avi;*.mkv;*.wmv;*.ts";
                ofd.Title = "Select Second Half Video";

                if (ofd.ShowDialog() != DialogResult.OK)
                {
                    return;
                }

                if (videoForm != null)
                {
                    videoForm.VideoPlayer.URL = ofd.FileName;
                }
            }

            InsertHalfMarkerEvent(EventActions.EndOfFirstHalf, firstHalfEndTime, half: 1);
            if (_syncManager != null)
            {
                await _syncManager.TriggerSyncNow();
            }

            currentHalf = 2;
            SwapSidesForSecondHalf();
            isAwaitingReceive = false;
            lastPasserTeam = "";
            lastPassPlayer = "";
            lastPassEvent = null;

            InsertHalfMarkerEvent(EventActions.StartOfSecondHalf, TimeSpan.Zero, half: 2);
            timer1.Start();

            UpdateScoreboard();
            MessageBox.Show("Second half started.", "Info", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }

        private void btnSecondHalf_Click(object sender, EventArgs e)
        {
            StartSecondHalf();
        }

        #endregion

        #region Selection & Logging Helpers

        private bool HasPendingSelection()
        {
            return !string.IsNullOrEmpty(pendingPlayerName) && lastClickLocation.X != -1;
        }

        private bool ValidateSelection(string warningMessage = DefaultSelectionWarning)
        {
            if (!HasPendingSelection())
            {
                MessageBox.Show(warningMessage, "Warning", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return false;
            }
            return true;
        }

        private void ResetPendingSelection()
        {
            string previousPlayer = pendingPlayerName;
            pendingPlayerName = "";
            lastClickLocation = new Point(-1, -1);
            pictureBoxPitch.Invalidate();

            if (!string.IsNullOrEmpty(previousPlayer))
                RefreshPlayerTokenBorder(previousPlayer);
        }

        private bool IsShiftPressed() => (Control.ModifierKeys & Keys.Shift) == Keys.Shift;
        private bool IsCtrlPressed() => (Control.ModifierKeys & Keys.Control) == Keys.Control;

        private void LogOutcomeEvent(string successAction, string failAction, string warningMessage = DefaultSelectionWarning)
        {
            if (!ValidateSelection(warningMessage)) return;

            string eventOutcome = IsShiftPressed() ? failAction : successAction;
            LogMatchEvent(pendingPlayerName, eventOutcome, lastClickedX, lastClickedY);

            ResetPendingSelection();
        }

        private void LogSimpleEvent(string action, string warningMessage = DefaultSelectionWarning)
        {
            if (!ValidateSelection(warningMessage)) return;

            LogMatchEvent(pendingPlayerName, action, lastClickedX, lastClickedY);
            ResetPendingSelection();
        }

        #endregion

        #region Event Button Handlers

        private void btnPass_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            string eventOutcome = IsShiftPressed() ? EventActions.PassFailed : EventActions.PassSuccess;
            LogMatchEvent(pendingPlayerName, eventOutcome, lastClickedX, lastClickedY);

            ResetPendingSelection();
        }

        private void btnReceive_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            // The consecutive-Receive check now happens centrally inside
            // LogMatchEvent (using the correct reference event for either live
            // or historical/Focus insertion) — not here, so the historical path
            // can't bypass it.
            string eventOutcome = IsShiftPressed() ? EventActions.ReceiveFailed : EventActions.ReceiveSuccess;
            LogMatchEvent(pendingPlayerName, eventOutcome, lastClickedX, lastClickedY);

            ResetPendingSelection();
        }

        private void btnRecovery_Click(object sender, EventArgs e)
        {
            LogOutcomeEvent(EventActions.RecoverySuccess, EventActions.RecoveryFailed);
        }

        private void btnLongPass_Click(object sender, EventArgs e)
        {
            LogOutcomeEvent(EventActions.LongPassSuccess, EventActions.LongPassFailed);
        }

        private void btnCross_Click(object sender, EventArgs e)
        {
            LogOutcomeEvent(EventActions.CrossSuccess, EventActions.CrossFailed);
        }

        private void btnThrowIn_Click(object sender, EventArgs e)
        {
            LogOutcomeEvent(EventActions.ThrowInSuccess, EventActions.ThrowInFailed);
        }

        private void btnAerial_Click(object sender, EventArgs e)
        {
            LogOutcomeEvent(EventActions.AerialWon, EventActions.AerialLost);
        }

        private void btnInterception_Click(object sender, EventArgs e)
        {
            LogOutcomeEvent(EventActions.InterceptionWon, EventActions.InterceptionClear);
        }

        private void btnTackle_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            string eventOutcome;
            if (IsShiftPressed())
            {
                eventOutcome = EventActions.TackleFailed;
            }
            else if (IsCtrlPressed())
            {
                eventOutcome = EventActions.TackleClear;
            }
            else
            {
                eventOutcome = EventActions.TackleWon;
            }

            LogMatchEvent(pendingPlayerName, eventOutcome, lastClickedX, lastClickedY);
            ResetPendingSelection();
        }

        private void btnClear_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.Clearance);
        }

        private void btnBlock_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.BlockedShot, "Select a player and block location first!");
        }

        private void btnFoul_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            bool isShiftPressed = IsShiftPressed();

            PitchSide? foulBoxSide = GetPenaltyBoxSide(lastClickedX, lastClickedY);
            // pendingPlayerName is the FOULER only on the Shift ("Committed") click.
            // On the paired non-Shift ("Won") click, pendingPlayerName is the victim,
            // so the true fouling team is the opponent's.
            string selectedTeam = GetPlayerTeam(pendingPlayerName);
            string foulingTeam = isShiftPressed ? selectedTeam : OpponentTeam(selectedTeam);

            if (foulBoxSide.HasValue && IsOwnPenaltyBox(foulBoxSide.Value, foulingTeam))
            {
                string penaltyOutcome = isShiftPressed ? EventActions.PenaltyConceded : EventActions.PenaltyAwarded;
                LogMatchEvent(pendingPlayerName, penaltyOutcome, lastClickedX, lastClickedY);
                ResetPendingSelection();
                return;
            }

            string foulOutcome = isShiftPressed ? EventActions.FoulCommitted : EventActions.FoulWon;
            LogMatchEvent(pendingPlayerName, foulOutcome, lastClickedX, lastClickedY);
            ResetPendingSelection();
        }

        private void btnHands_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            PitchSide? handsBoxSide = GetPenaltyBoxSide(lastClickedX, lastClickedY);
            string handsTeam = GetPlayerTeam(pendingPlayerName);

            if (handsBoxSide.HasValue && IsOwnPenaltyBox(handsBoxSide.Value, handsTeam))
            {
                LogMatchEvent(pendingPlayerName, EventActions.PenaltyAwardedHandball, lastClickedX, lastClickedY);
                ResetPendingSelection();
                return;
            }

            LogMatchEvent(pendingPlayerName, EventActions.Handball, lastClickedX, lastClickedY);
            ResetPendingSelection();
        }

        private void btnDribble_Click(object sender, EventArgs e)
        {
            LogOutcomeEvent(EventActions.DribbleSuccess, EventActions.DribbleFailed);
        }

        private void btnBallLost_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.BallLost);
        }

        private void btnSideLine_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.SideLine);
        }

        private void btnFreeKick_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.FreeKick);
        }

        private void btnCorner_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.Corner);
        }

        private void btnGoalKick_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.GoalKick);
        }

        private void btnOffside_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            string offsideTeam = GetPlayerTeam(pendingPlayerName);
            PitchSide ownSide = GetTeamSide(offsideTeam, GetEffectiveHalfForInsertion());
            PitchSide opponentSide = Opposite(ownSide);

            if (!IsInHalf(lastClickedX, opponentSide))
            {
                MessageBox.Show(
                    "Offside must be in the opponent's half.",
                    "Invalid Location",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Warning);
                return;
            }

            LogMatchEvent(pendingPlayerName, EventActions.Offside, lastClickedX, lastClickedY);
            ResetPendingSelection();
        }

        private void btnOwnGoal_Click(object sender, EventArgs e)
        {
            LogSimpleEvent(EventActions.OwnGoal);
        }

        #endregion

        #region Dialog Builders
        private PitchSide? ShowStartingSideDialog(ApiMatch match)
        {
            string homeName = match.HomeTeam?.Name ?? "Home";
            string awayName = match.AwayTeam?.Name ?? "Away";
            PitchSide? result = null;

            using (Form sideForm = new Form())
            {
                sideForm.Text = "Starting Sides";
                sideForm.Size = new Size(340, 220);
                sideForm.StartPosition = FormStartPosition.CenterParent;
                sideForm.FormBorderStyle = FormBorderStyle.FixedDialog;
                sideForm.MaximizeBox = false;
                sideForm.MinimizeBox = false;
                sideForm.BackColor = Color.White;

                Label lblPrompt = new Label { Text = "Select starting sides (1st half):", Location = new Point(20, 15), AutoSize = true };
                RadioButton radHomeLeft = new RadioButton { Text = $"{homeName} ⬅ Left  |  {awayName} ➡ Right", Location = new Point(30, 50), Checked = true, AutoSize = true };
                RadioButton radHomeRight = new RadioButton { Text = $"{homeName} ➡ Right  |  {awayName} ⬅ Left", Location = new Point(30, 80), AutoSize = true };
                Label lblNote = new Label { Text = "Sides swap automatically at 2nd half.", ForeColor = Color.DimGray, Font = new Font("Segoe UI", 8f, FontStyle.Italic), Location = new Point(20, 120), AutoSize = true };
                Button btnConfirm = new Button { Text = "Confirm", Location = new Point(110, 150), Size = new Size(100, 30), BackColor = Color.LightGreen };
                btnConfirm.Click += (s, args) =>
                {
                    result = radHomeLeft.Checked ? PitchSide.Left : PitchSide.Right;
                    sideForm.DialogResult = DialogResult.OK;
                };

                sideForm.Controls.AddRange(new Control[] { lblPrompt, radHomeLeft, radHomeRight, lblNote, btnConfirm });
                if (sideForm.ShowDialog(this) != DialogResult.OK) return null;
            }
            return result;
        }
        private void btnPenalty_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            string penaltyOutcome = ShowPenaltyOutcomeDialog();
            if (penaltyOutcome == null) return;

            LogMatchEvent(pendingPlayerName, penaltyOutcome, lastClickedX, lastClickedY);
            ResetPendingSelection();
        }

        private string ShowPenaltyOutcomeDialog()
        {
            string penaltyOutcome = null;

            using (Form penaltyForm = new Form())
            {
                penaltyForm.Text = "Penalty Outcome";
                penaltyForm.Size = new Size(300, 200);
                penaltyForm.StartPosition = FormStartPosition.CenterParent;
                penaltyForm.FormBorderStyle = FormBorderStyle.FixedDialog;
                penaltyForm.MaximizeBox = false;
                penaltyForm.MinimizeBox = false;
                penaltyForm.BackColor = Color.White;

                RadioButton radGoal = new RadioButton() { Text = "Goal ⚽", Location = new Point(40, 20), Checked = true, AutoSize = true };
                RadioButton radSaved = new RadioButton() { Text = "Saved by Keeper 🧤", Location = new Point(40, 50), AutoSize = true };
                RadioButton radMissed = new RadioButton() { Text = "Missed ❌", Location = new Point(40, 80), AutoSize = true };

                Button btnSave = new Button() { Text = "Confirm", Location = new Point(85, 120), Size = new Size(100, 30), BackColor = Color.LightGreen };
                btnSave.Click += (s, args) =>
                {
                    if (radGoal.Checked)
                    {
                        penaltyOutcome = EventActions.PenaltyGoal;
                    }
                    else if (radSaved.Checked)
                    {
                        penaltyOutcome = EventActions.PenaltySaved;
                    }
                    else
                    {
                        penaltyOutcome = EventActions.PenaltyMissed;
                    }

                    penaltyForm.DialogResult = DialogResult.OK;
                };

                penaltyForm.Controls.AddRange(new Control[] { radGoal, radSaved, radMissed, btnSave });

                if (penaltyForm.ShowDialog() != DialogResult.OK)
                {
                    return null;
                }
            }

            return penaltyOutcome;
        }

        private void btnCard_Click(object sender, EventArgs e)
        {
            if (string.IsNullOrEmpty(pendingPlayerName))
            {
                MessageBox.Show("Select a player first!", "Warning", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }

            string cardText = ShowCardDialog();
            if (cardText == null) return;

            LogMatchEvent(pendingPlayerName, cardText);
            ResetPendingSelection();
        }

        private string ShowCardDialog()
        {
            string cardText = null;

            using (Form cardForm = new Form())
            {
                cardForm.Text = "Record Card";
                cardForm.Size = new Size(300, 220);
                cardForm.StartPosition = FormStartPosition.CenterParent;
                cardForm.FormBorderStyle = FormBorderStyle.FixedDialog;
                cardForm.MaximizeBox = false;
                cardForm.MinimizeBox = false;
                cardForm.BackColor = Color.White;

                RadioButton radYellow = new RadioButton() { Text = "Yellow Card 🟨", Location = new Point(30, 20), Checked = true, AutoSize = true };
                RadioButton radRed = new RadioButton() { Text = "Direct Red 🟥", Location = new Point(30, 50), AutoSize = true };

                Label lblReason = new Label() { Text = "Reason:", Location = new Point(30, 90), AutoSize = true };
                ComboBox cmbReason = new ComboBox() { Location = new Point(90, 86), Size = new Size(160, 25), DropDownStyle = ComboBoxStyle.DropDownList };
                cmbReason.Items.AddRange(new string[] { "Tactical Foul", "Deliberate Handball", "Dissent / Misconduct", "Time Wasting", "Other" });
                cmbReason.SelectedIndex = 0;

                Button btnSave = new Button() { Text = "Save Card", Location = new Point(95, 135), Size = new Size(100, 30), BackColor = Color.LightCoral };

                btnSave.Click += (s, args) => cardForm.DialogResult = DialogResult.OK;
                cardForm.Controls.AddRange(new Control[] { radYellow, radRed, lblReason, cmbReason, btnSave });

                if (cardForm.ShowDialog() == DialogResult.OK)
                {
                    cardText = radYellow.Checked
                        ? $"Yellow Card ({cmbReason.SelectedItem})"
                        : $"Red Card ({cmbReason.SelectedItem})";
                }
            }

            return cardText;
        }

        // Real Squad-Aware Substitution Workflow
        private void btnSubstitute_Click(object sender, EventArgs e)
        {
            var substitution = ShowSquadSubstituteDialog();
            if (substitution == null) return;

            var (playerOut, playerIn) = substitution.Value;

            LogMatchEvent(playerOut.Name, $"Substituted Out (Replaced by: {playerIn.Name})");
            LogMatchEvent(playerIn.Name, $"Substituted In (Replaces: {playerOut.Name})");

            SwapPlayerOnPitch(playerOut, playerIn);
            ResetPendingSelection();
        }

        private (Player playerOut, Player playerIn)? ShowSquadSubstituteDialog()
        {
            using (Form subForm = new Form())
            {
                subForm.Text = "Player Substitution 🔄";
                subForm.Size = new Size(360, 300);
                subForm.StartPosition = FormStartPosition.CenterParent;
                subForm.FormBorderStyle = FormBorderStyle.FixedDialog;
                subForm.MaximizeBox = false;
                subForm.MinimizeBox = false;
                subForm.BackColor = Color.White;

                // --- Team Selection ---
                Label lblTeam = new Label() { Text = "Select Team:", Location = new Point(20, 15), AutoSize = true, Font = new Font(Font.FontFamily, Font.Size, FontStyle.Bold) };
                RadioButton radHome = new RadioButton() { Text = "Home", Location = new Point(110, 13), Checked = true, AutoSize = true };
                RadioButton radAway = new RadioButton() { Text = "Away", Location = new Point(180, 13), AutoSize = true };

                // --- Player Going Off ---
                Label lblOut = new Label() { Text = "Player Going Off (from pitch):", Location = new Point(20, 50), AutoSize = true };
                ComboBox cmbOut = new ComboBox() { Location = new Point(20, 75), Size = new Size(300, 25), DropDownStyle = ComboBoxStyle.DropDownList, DisplayMember = "Name" };

                // --- Substitute ---
                Label lblIn = new Label() { Text = "Substitute (from bench):", Location = new Point(20, 110), AutoSize = true };
                ComboBox cmbIn = new ComboBox() { Location = new Point(20, 135), Size = new Size(300, 25), DropDownStyle = ComboBoxStyle.DropDownList, DisplayMember = "Name" };

                Button btnConfirm = new Button() { Text = "Confirm Substitution", Location = new Point(110, 185), Size = new Size(130, 35), BackColor = Color.LightBlue };

                // Helper: get currently selected team label
                string GetSelectedTeam() => radHome.Checked ? "Home" : "Away";

                // Helper: refresh both dropdowns based on selected team
                void RefreshPlayersByTeam()
                {
                    string team = GetSelectedTeam();

                    // Refresh "Going Off" dropdown
                    cmbOut.Items.Clear();
                    foreach (var p in _pitchPlayers)
                    {
                        if (p.TeamLabel == team)
                            cmbOut.Items.Add(p);
                    }
                    if (cmbOut.Items.Count > 0) cmbOut.SelectedIndex = 0;

                    // Refresh "Substitute" dropdown
                    cmbIn.Items.Clear();
                    foreach (var p in _benchPlayers)
                    {
                        if (p.TeamLabel == team)
                            cmbIn.Items.Add(p);
                    }
                    if (cmbIn.Items.Count > 0) cmbIn.SelectedIndex = 0;
                }

                radHome.CheckedChanged += (s, args) => { if (radHome.Checked) RefreshPlayersByTeam(); };
                radAway.CheckedChanged += (s, args) => { if (radAway.Checked) RefreshPlayersByTeam(); };
                RefreshPlayersByTeam(); // initial population

                (Player playerOut, Player playerIn)? result = null;

                btnConfirm.Click += (s, args) =>
                {
                    if (cmbOut.SelectedItem == null || cmbIn.SelectedItem == null)
                    {
                        MessageBox.Show("Please select both players!", "Warning", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                        return;
                    }
                    result = ((Player)cmbOut.SelectedItem, (Player)cmbIn.SelectedItem);
                    subForm.DialogResult = DialogResult.OK;
                };

                subForm.Controls.AddRange(new Control[] { lblTeam, radHome, radAway, lblOut, cmbOut, lblIn, cmbIn, btnConfirm });

                return subForm.ShowDialog() == DialogResult.OK ? result : null;
            }
        }

        private void SwapPlayerOnPitch(Player playerOut, Player playerIn)
        {
            playerIn.X = playerOut.X;
            playerIn.Y = playerOut.Y;
            playerIn.TeamLabel = playerOut.TeamLabel;
            playerIn.IsStarting = true;
            playerOut.IsStarting = false;

            _pitchPlayers.Remove(playerOut);
            _pitchPlayers.Add(playerIn);

            _benchPlayers.Remove(playerIn);
            _benchPlayers.Add(playerOut);

            playerNumbers[playerIn.Name] = playerIn.Number.ToString();
            playerTeams[playerIn.Name] = playerIn.TeamLabel;

            CreateTeamButtons(_pitchPlayers); // redraw with the new lineup
        }

        private void btnShoot_Click(object sender, EventArgs e)
        {
            if (!ValidateSelection()) return;

            var shotResult = ShowShotDialog();
            if (shotResult == null) return;

            // Snapshot BEFORE logging the shot: the scan reads listBoxEvents.Items
            // as it stands right now, walking back through any possession-preserving
            // actions (Receive/Dribble) by the shooter to find the pass that put the
            // ball at their feet — or null if possession changed hands or was lost.
            MatchEvent assistCandidate = FindAssistCandidateEvent(pendingPlayerName);

            bool shotLogged = LogMatchEvent(pendingPlayerName, $"Shot ({shotResult.Value.outcome}) - {shotResult.Value.foot}", lastClickedX, lastClickedY);

            if (shotLogged && assistCandidate != null)
            {
                bool isGoal = shotResult.Value.outcome == "Goal";
                UpgradeLastPassToKeyPassOrAssist(assistCandidate, isGoal);
            }

            ResetPendingSelection();

            targetClickLocation = new Point(-1, -1);
            targetMeterX = -1;
            targetMeterY = -1;
        }

        /// <summary>
        /// Converts the tracked plain Pass Success into either a Key Pass (shot missed/saved/etc.)
        /// or leaves it as Pass Success but flags it as an Assist (shot was a Goal). Only ever
        /// called when the shot has already been confirmed to be the immediate next event after
        /// the pass (see btnShoot_Click) — so this never reaches back across unrelated events.
        /// </summary>
        /// <summary>
        /// Walks backward from the shot, starting at the current holder (the
        /// shooter), through possession-preserving actions by that same player
        /// (Receive Success, Dribble Success), until either:
        ///   - a different player's successful pass is found → that pass is the
        ///     Assist/Key Pass candidate (the ball reached the holder via it), or
        ///   - the chain is broken (a non-preserving action by the holder, an
        ///     action by a different player that isn't a pass in, or a half
        ///     marker) → no candidate.
        /// Reads directly from listBoxEvents.Items, which always reflects the
        /// current, live event history (Undo already removes items from it
        /// immediately) — so this needs no separate invalidation bookkeeping
        /// for Undo or Receive; both fall out of the scan naturally.
        /// </summary>
        private MatchEvent FindAssistCandidateEvent(string shooterName)
        {
            string currentHolder = shooterName;

            foreach (var item in listBoxEvents.Items)
            {
                MatchEvent evt = item as MatchEvent;
                if (evt == null) continue;

                // Half markers break the chain — an assist/key pass must not
                // carry across halves.
                if (evt.PlayerInfo == "—") return null;

                string eventPlayer = ExtractPlayerName(evt.PlayerInfo);

                if (eventPlayer == currentHolder)
                {
                    if (PossessionPreservingActions.Contains(evt.Action))
                    {
                        continue; // holder unchanged, keep walking back
                    }
                    return null; // holder's own non-preserving action — chain broken
                }
                else
                {
                    if (SuccessfulPassActions.Contains(evt.Action))
                    {
                        return evt; // this pass brought the ball to currentHolder
                    }
                    if (evt.Action == EventActions.TackleFailed)
                    {
                        continue; // opponent's tackle failed — currentHolder kept the ball
                    }
                    return null; // different player, not a pass in — chain broken
                }
            }

            return null;
        }

        /// <summary>
        /// Converts the given pass event into either a Key Pass (shot missed/saved/etc.)
        /// or leaves its Action but flags it as an Assist (shot was a Goal). Only ever
        /// called with a candidate found by FindAssistCandidateEvent, which already
        /// confirms the possession chain back to this pass is unbroken.
        /// </summary>
        private void UpgradeLastPassToKeyPassOrAssist(MatchEvent passEvent, bool isGoal)
        {
            if (passEvent == null) return;

            if (SuccessfulPassActions.Contains(passEvent.Action) && listBoxEvents.Items.Contains(passEvent))
            {
                if (isGoal)
                {
                    passEvent.IsAssist = true;
                }
                else
                {
                    passEvent.Action = EventActions.KeyPass;
                }

                // Persist the upgrade so it survives resume — EventLogStore is
                // append-only, so we record an amendment rather than rewriting
                // the original line (mirrors the existing tombstone pattern).
                _eventLog.Append(MatchEvent.CreateAmendment(
                    passEvent.EventId,
                    passEvent.IsAssist,
                    passEvent.Action));

                // If this Pass was already synced to the backend, the next normal
                // sync cycle will never pick it up again (its LocalSeq is already
                // behind the cursor) — push the amendment directly instead.
                // Otherwise, do nothing extra: the next sync cycle already reads
                // the amended state via ReplayLiveEvents.
                if (passEvent.LocalSeq <= _syncState.LastSyncedLocalSeq)
                {
                    var eventToSync = passEvent;
                    _ = Task.Run(async () =>
                    {
                        try
                        {
                            await _syncManager.SyncAmendmentAsync(eventToSync).ConfigureAwait(false);
                        }
                        catch (Exception ex)
                        {
                            System.Diagnostics.Debug.WriteLine($"[Sync] Failed to sync late amendment: {ex}");
                        }
                    });
                }

                listBoxEvents.Invalidate(); // mutated in place — force that row to redraw
            }
        }

        private (bool hitWoodwork, bool isInsideGoal) ClassifyShotClick(int clickX, int clickY, Point goalOrigin, int goalDrawWidth, int goalDrawHeight)
        {
            bool hitCrossbar = clickY >= (goalOrigin.Y - ShotTargetHitTolerance) && clickY <= (goalOrigin.Y + ShotTargetHitTolerance)
                && clickX >= (goalOrigin.X - ShotTargetHitTolerance) && clickX <= (goalOrigin.X + goalDrawWidth + ShotTargetHitTolerance);

            bool hitLeftPost = clickX >= (goalOrigin.X - ShotTargetHitTolerance) && clickX <= (goalOrigin.X + ShotTargetHitTolerance)
                && clickY >= (goalOrigin.Y - ShotTargetHitTolerance) && clickY <= (goalOrigin.Y + goalDrawHeight);

            bool hitRightPost = clickX >= (goalOrigin.X + goalDrawWidth - ShotTargetHitTolerance) && clickX <= (goalOrigin.X + goalDrawWidth + ShotTargetHitTolerance)
                && clickY >= (goalOrigin.Y - ShotTargetHitTolerance) && clickY <= (goalOrigin.Y + goalDrawHeight);

            bool isInsideX = clickX > (goalOrigin.X + ShotTargetHitTolerance) && clickX < (goalOrigin.X + goalDrawWidth - ShotTargetHitTolerance);
            bool isInsideY = clickY > (goalOrigin.Y + ShotTargetHitTolerance) && clickY <= (goalOrigin.Y + goalDrawHeight);

            bool hitWoodwork = hitCrossbar || hitLeftPost || hitRightPost;
            bool isInsideGoal = isInsideX && isInsideY;

            return (hitWoodwork, isInsideGoal);
        }

        private (string outcome, string foot)? ShowShotDialog()
        {
            string shotOutcome = null;
            string shotFoot = null;

            using (Form shotForm = new Form())
            {
                shotForm.Text = "Shot Details - Set Target (meters)";
                shotForm.Size = new Size(620, 420);
                shotForm.StartPosition = FormStartPosition.CenterParent;
                shotForm.FormBorderStyle = FormBorderStyle.FixedDialog;
                shotForm.MaximizeBox = false;
                shotForm.MinimizeBox = false;
                shotForm.BackColor = Color.White;

                Panel targetPanel = new Panel() { Location = new Point(15, 15), Size = new Size(400, 300), BorderStyle = BorderStyle.FixedSingle };

                int goalDrawWidth = 270;
                int goalDrawHeight = 90;
                Point goalOrigin = new Point(65, 120);

                targetPanel.Paint += (s, args) =>
                {
                    Graphics g = args.Graphics;
                    g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;

                    g.FillRectangle(Brushes.LightGreen, 0, goalOrigin.Y + goalDrawHeight, 400, 300 - (goalOrigin.Y + goalDrawHeight));

                    Pen goalPen = new Pen(targetPanel.Enabled ? Color.Black : Color.LightGray, 6);

                    g.DrawLine(goalPen, goalOrigin.X, goalOrigin.Y, goalOrigin.X, goalOrigin.Y + goalDrawHeight);
                    g.DrawLine(goalPen, goalOrigin.X + goalDrawWidth, goalOrigin.Y, goalOrigin.X + goalDrawWidth, goalOrigin.Y + goalDrawHeight);
                    g.DrawLine(goalPen, goalOrigin.X, goalOrigin.Y, goalOrigin.X + goalDrawWidth, goalOrigin.Y);

                    Pen netPen = new Pen(Color.FromArgb(targetPanel.Enabled ? 70 : 20, Color.DimGray), 1);
                    for (int x = 0; x <= 15; x++) g.DrawLine(netPen, goalOrigin.X + (x * goalDrawWidth / 15), goalOrigin.Y, goalOrigin.X + (x * goalDrawWidth / 15), goalOrigin.Y + goalDrawHeight);
                    for (int y = 0; y <= 5; y++) g.DrawLine(netPen, goalOrigin.X, goalOrigin.Y + (y * goalDrawHeight / 5), goalOrigin.X + goalDrawWidth, goalOrigin.Y + (y * goalDrawHeight / 5));

                    if (targetClickLocation.X != -1 && targetPanel.Enabled)
                    {
                        int dotSize = 10;
                        g.FillEllipse(Brushes.Red, targetClickLocation.X - dotSize / 2, targetClickLocation.Y - dotSize / 2, dotSize, dotSize);
                    }
                };

                RadioButton radGoal = new RadioButton() { Text = "Goal ⚽", Location = new Point(15, 25), Checked = true };
                RadioButton radSaved = new RadioButton() { Text = "Saved 🧤", Location = new Point(15, 50) };
                RadioButton radMiss = new RadioButton() { Text = "Missed ❌", Location = new Point(15, 75) };
                RadioButton radWoodwork = new RadioButton() { Text = "Woodwork 💥", Location = new Point(15, 100) };
                RadioButton radBlocked = new RadioButton() { Text = "Blocked 🛡️", Location = new Point(15, 125) };

                targetPanel.MouseClick += (s, args) =>
                {
                    if (!targetPanel.Enabled) return;

                    int finalY = Math.Min(args.Y, goalOrigin.Y + goalDrawHeight);
                    targetClickLocation = new Point(args.X, finalY);

                    double relativeX = (double)(args.X - goalOrigin.X) / goalDrawWidth;
                    double relativeY = (double)((goalOrigin.Y + goalDrawHeight) - finalY) / goalDrawHeight;

                    targetMeterX = relativeX * 7.32;
                    targetMeterY = relativeY * 2.44;

                    var (hitWoodwork, isInsideGoal) = ClassifyShotClick(args.X, finalY, goalOrigin, goalDrawWidth, goalDrawHeight);

                    if (hitWoodwork)
                    {
                        radWoodwork.Checked = true;
                    }
                    else if (isInsideGoal)
                    {
                        if (!radSaved.Checked) radGoal.Checked = true;
                    }
                    else
                    {
                        radMiss.Checked = true;
                    }

                    targetPanel.Invalidate();
                };

                GroupBox grpTarget = new GroupBox() { Text = "Click inside or outside the goal to set shot target", Location = new Point(15, 15), Size = new Size(430, 330) };
                grpTarget.Controls.Add(targetPanel);

                GroupBox grpOutcome = new GroupBox() { Text = "Shot Outcome", Location = new Point(460, 15), Size = new Size(130, 155) };
                grpOutcome.Controls.AddRange(new Control[] { radGoal, radSaved, radMiss, radWoodwork, radBlocked });

                radBlocked.CheckedChanged += (s, args) =>
                {
                    if (radBlocked.Checked)
                    {
                        targetPanel.Enabled = false;
                        targetClickLocation = new Point(-1, -1);
                        targetMeterX = -1;
                        targetMeterY = -1;
                        targetPanel.Invalidate();
                    }
                    else
                    {
                        targetPanel.Enabled = true;
                        targetPanel.Invalidate();
                    }
                };

                GroupBox grpFoot = new GroupBox() { Text = "Foot Used", Location = new Point(460, 180), Size = new Size(130, 75) };
                RadioButton radRight = new RadioButton() { Text = "Right 🥾", Location = new Point(15, 25), Checked = true };
                RadioButton radLeft = new RadioButton() { Text = "Left 👟", Location = new Point(15, 50) };
                grpFoot.Controls.AddRange(new Control[] { radRight, radLeft });

                Button btnSave = new Button() { Text = "Save Event", Location = new Point(475, 270), Size = new Size(100, 30), BackColor = Color.LightGreen };
                btnSave.Click += (s, args) =>
                {
                    if (!radBlocked.Checked && targetClickLocation.X == -1)
                    {
                        MessageBox.Show("Select the shot target location first!", "Warning", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                        return;
                    }

                    shotOutcome = radGoal.Checked ? "Goal" :
                                  radSaved.Checked ? "Shot Saved" :
                                  radMiss.Checked ? "Shot Missed" :
                                  radWoodwork.Checked ? "Shot Woodwork" : "Shot Blocked";

                    shotFoot = radRight.Checked ? "Right Foot" : "Left Foot";

                    shotForm.DialogResult = DialogResult.OK;
                };

                shotForm.Controls.AddRange(new Control[] { grpTarget, grpOutcome, grpFoot, btnSave });

                if (shotForm.ShowDialog() != DialogResult.OK)
                {
                    return null;
                }
            }

            return (shotOutcome, shotFoot);
        }

        #endregion

        #region Undo

        private void btnUndo_Click(object sender, EventArgs e)
        {
            if (listBoxEvents.Items.Count == 0)
            {
                MessageBox.Show("Nothing to undo!", "Info", MessageBoxButtons.OK, MessageBoxIcon.Information);
                return;
            }

            // A double-clicked row stays targeted until it's removed or another
            // row is double-clicked. If it's gone from the list for any reason,
            // fall back to the default latest-event behavior instead of failing.
            bool isFocusedUndo = _focusedUndoEvent != null && listBoxEvents.Items.Contains(_focusedUndoEvent);
            MatchEvent targetEvent = isFocusedUndo ? _focusedUndoEvent : (listBoxEvents.Items[0] as MatchEvent);
            if (targetEvent == null) return;

            int targetIndex = listBoxEvents.Items.IndexOf(targetEvent);
            bool isLatest = targetIndex == 0;

            string confirmText = isFocusedUndo
                ? $"Are you sure you want to delete this event: {targetEvent.Action}?"
                : $"Are you sure you want to delete the last event: {targetEvent.Action}?";

            var confirmResult = MessageBox.Show(confirmText,
                                                "Confirm Undo",
                                                MessageBoxButtons.YesNo,
                                                MessageBoxIcon.Question);

            if (confirmResult == DialogResult.Yes)
            {
                if (IsGoalEvent(targetEvent, out string undoScoringTeam)) ApplyGoalDelta(undoScoringTeam, -1);
                listBoxEvents.Items.RemoveAt(targetIndex);

                // Write a tombstone to the durable log so this event is
                // excluded from ReplayLiveEvents and will never be synced
                // (covers the not-yet-synced case).
                if (targetEvent.EventId != Guid.Empty)
                {
                    _eventLog.AppendTombstone(targetEvent.EventId);

                    // Already synced — a tombstone alone only affects future local
                    // syncs, so void it directly by (matchId, sequence) instead.
                    // Never touches any other event's LocalSeq/sequence and never
                    // resends the batch.
                    if (_syncManager != null && _syncManager.IsAlreadySynced(targetEvent.LocalSeq))
                    {
                        _ = _syncManager.SyncUndoAsync(targetEvent);
                    }
                }

                // Only reset current pass-awaiting state if the event removed was
                // actually the latest one — an older targeted removal (e.g. event
                // #267 of 450) has no bearing on what's pending right now.
                if (isLatest && SuccessfulPassActions.Contains(targetEvent.Action))
                {
                    isAwaitingReceive = false;
                    lastPasserTeam = "";
                    lastPassPlayer = "";
                }
                if (ReferenceEquals(targetEvent, lastPassEvent))
                {
                    lastPassEvent = null;
                }

                if (isFocusedUndo)
                {
                    _focusedUndoEvent = null;
                }

                UpdateEventLogEmptyState();
                UpdateEventCounter();
                pictureBoxPitch.Invalidate();
                listBoxEvents.Invalidate();
            }
        }

        #endregion

        #region Keyboard Shortcuts

        public bool HandleGlobalShortcut(Keys keyData)
        {
            if (keyData == Keys.Space)
            {
                bool isShiftPressed = (Control.ModifierKeys & Keys.Shift) == Keys.Shift;
                if (isShiftPressed)
                {
                    btnClear_Click(null, null);
                }
                else
                {
                    if (videoForm != null && videoForm.VideoPlayer != null)
                    {
                        if (videoForm.VideoPlayer.playState == WMPLib.WMPPlayState.wmppsPlaying)
                            btnPause_Click(null, null);
                        else
                            btnStart_Click(null, null);
                    }
                }
                return true;
            }

            if (keyData == Keys.Right)
            {
                if (videoForm != null && videoForm.VideoPlayer != null)
                {
                    videoForm.VideoPlayer.Ctlcontrols.currentPosition += VideoSeekStepSeconds;
                    timer1_Tick(null, null);
                }
                return true;
            }
            else if (keyData == Keys.Left)
            {
                if (videoForm != null && videoForm.VideoPlayer != null)
                {
                    double newTime = videoForm.VideoPlayer.Ctlcontrols.currentPosition - VideoSeekStepSeconds;
                    videoForm.VideoPlayer.Ctlcontrols.currentPosition = newTime < 0 ? 0 : newTime;
                    timer1_Tick(null, null);
                }
                return true;
            }
            else if (keyData == (Keys.Control | Keys.Z))
            {
                btnUndo_Click(null, null);
                return true;
            }

            if (!string.IsNullOrEmpty(pendingPlayerName) && lastClickLocation.X != -1)
            {
                switch (keyData & Keys.KeyCode)
                {
                    case Keys.S: btnPass_Click(null, null); break;
                    case Keys.D: btnReceive_Click(null, null); break;
                    case Keys.A: btnLongPass_Click(null, null); break;
                    case Keys.F: btnCross_Click(null, null); break;
                    case Keys.T: btnThrowIn_Click(null, null); break;
                    case Keys.W: btnAerial_Click(null, null); break;
                    case Keys.X: btnInterception_Click(null, null); break;
                    case Keys.C: btnTackle_Click(null, null); break;
                    case Keys.V: btnFoul_Click(null, null); break;
                    case Keys.Z: btnDribble_Click(null, null); break;
                    case Keys.B: btnBlock_Click(null, null); break;
                    case Keys.R: btnRecovery_Click(null, null); break;
                    case Keys.G: btnShoot_Click(null, null); break;
                    case Keys.H: btnHands_Click(null, null); break;
                    case Keys.E: btnBallLost_Click(null, null); break;
                    case Keys.Q: btnSideLine_Click(null, null); break;
                }
            }

            return false;
        }

        protected override bool ProcessCmdKey(ref Message msg, Keys keyData)
        {
            return HandleGlobalShortcut(keyData) || base.ProcessCmdKey(ref msg, keyData);
        }

        #endregion

        #region Match Loading & API Trigger Buttons

        private void button1_Click(object sender, EventArgs e)
        {
            HandleTestApiConnectionClick();
        }

        private async void HandleTestApiConnectionClick()
        {
            await TestApiConnection();
        }

        // Match List → Squad Selection → Tagging Workflow
        // Event handler wired to your Load Match button - must NOT be async
        private void btnLoadMatch_Click(object sender, EventArgs e)
        {
            HandleLoadMatchClick();
        }

        // Orchestrates the workflow - synchronous because ShowDialog() blocks
        private void HandleLoadMatchClick()
        {
            // Step 1: Show Match List
            ApiMatch selectedMatch;
            using (var matchList = new MatchListForm(_apiClient))
            {
                if (matchList.ShowDialog(this) != DialogResult.OK)
                    return;
                selectedMatch = matchList.SelectedMatch;
            }

            if (selectedMatch == null) return;

            // Step 2: Show Squad Selection
            List<ApiMatchSquad> finalSquad;
            using (var squadForm = new SquadSelectionForm(_apiClient, selectedMatch))
            {
                if (squadForm.ShowDialog(this) != DialogResult.OK)
                    return;
                finalSquad = squadForm.FinalSquad;
            }

            // Step 3: Starting sides (Home/Away Left/Right)
            PitchSide? homeSideFirstHalf = ShowStartingSideDialog(selectedMatch);
            if (homeSideFirstHalf == null) return;

            // Step 4: Build tagging interface
            LoadSquadIntoTaggingInterface(selectedMatch, finalSquad, homeSideFirstHalf.Value);
        }

        private void LoadSquadIntoTaggingInterface(ApiMatch match, List<ApiMatchSquad> squads, PitchSide homeSideFirstHalf)
        {
            playerNumbers.Clear();
            playerTeams.Clear();
            _playerIds.Clear();
            _homeTeamId = match.HomeTeam?.Id;
            _awayTeamId = match.AwayTeam?.Id;
            _homeSideFirstHalf = homeSideFirstHalf;
            _pitchPlayers.Clear();
            _benchPlayers.Clear();

            string homeTeamId = match.HomeTeam?.Id;
            string awayTeamId = match.AwayTeam?.Id;

            List<Player> homeStarters = new List<Player>();
            List<Player> awayStarters = new List<Player>();
            List<string> unmatched = new List<string>();

            foreach (var entry in squads)
            {
                string playerName = entry.Player?.Name ?? "Unknown";
                int shirtNumber = entry.ShirtNumber;
                string teamId = entry.Team?.Id;

                string teamLabel;
                if (teamId == homeTeamId)
                    teamLabel = "Home";
                else if (teamId == awayTeamId)
                    teamLabel = "Away";
                else
                {
                    unmatched.Add($"{playerName} (teamId={teamId})");
                    continue; // don't silently misclassify — skip and report
                }

                playerNumbers[playerName] = shirtNumber.ToString();
                playerTeams[playerName] = teamLabel;
                _playerIds[playerName] = entry.PlayerId;

                Player playerObj = new Player
                {
                    Name = playerName,
                    Number = shirtNumber,
                    TeamLabel = teamLabel,
                    Position = entry.Position,
                    IsStarting = entry.IsStarting
                };

                if (!entry.IsStarting)
                {
                    _benchPlayers.Add(playerObj);
                    continue;
                }

                if (teamLabel == "Home")
                    homeStarters.Add(playerObj);
                else
                    awayStarters.Add(playerObj);
            }

            if (unmatched.Count > 0)
            {
                MessageBox.Show(
                    $"{unmatched.Count} player(s) didn't match Home ({homeTeamId}) or Away ({awayTeamId}):\n\n{string.Join("\n", unmatched)}",
                    "Team Matching Warning",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Warning);
            }

            _pitchPlayers.AddRange(homeStarters);
            _pitchPlayers.AddRange(awayStarters);

            PositionTeamsBySide(_pitchPlayers, currentHalf);

            CreateTeamButtons(_pitchPlayers);

            currentMatchId = match.Id;
            _eventLog.InitializeForMatch(match.Id);
            _syncState = SyncState.LoadOrCreate(match.Id);

            // Dispose any previous SyncManager before creating a new one.
            _syncManager?.Dispose();
            _syncManager = new SyncManager(
                _eventLog,
                _syncState,
                ApiBaseUrl,
                match.Id,
                new EventPayloadMapper().Map);
            _syncManager.StatusChanged += SyncManager_StatusChanged;

            this.Text = $"ProStats Tagging - {match.HomeTeam?.Name} vs {match.AwayTeam?.Name}";

            MessageBox.Show(
    $"Match loaded! {homeStarters.Count} Home / {awayStarters.Count} Away starters on the pitch, {_benchPlayers.Count} on the bench.",
    "Ready",
    MessageBoxButtons.OK,
    MessageBoxIcon.Information);
            _currentMatch = match;
            _homeScore = 0;
            _awayScore = 0;
            UpdateScoreboard();

            // Resume any events from a previous session (crash recovery)
            var resumedEvents = _eventLog.ReplayLiveEvents();
            if (resumedEvents.Count > 0)
            {
                listBoxEvents.Items.Clear();
                // Newest-first display, chronological by Half/EventTime — LocalSeq
                // only breaks ties (e.g. a half marker and an event at the exact
                // same EventTime), it does not drive the primary order.
                foreach (var evt in resumedEvents
                    .OrderByDescending(e => e.Half)
                    .ThenByDescending(e => e.EventTime)
                    .ThenByDescending(e => e.LocalSeq))
                {
                    listBoxEvents.Items.Add(evt);
                }
                UpdateEventLogEmptyState();
                UpdateEventCounter();

                // Reconstruct the score from restored Goal events — score is a
                // live-only counter, not itself persisted, so it must be
                // recomputed from the replayed event list on resume.
                foreach (var evt in resumedEvents)
                {
                    if (evt.Action != null && evt.Action.StartsWith("Shot (Goal)"))
                    {
                        if (evt.TeamId == _homeTeamId)
                            ApplyGoalDelta("Home", 1);
                        else if (evt.TeamId == _awayTeamId)
                            ApplyGoalDelta("Away", 1);
                    }
                }
            }
        }

        private async void btnSendEvents_Click(object sender, EventArgs e)
        {
            if (_syncManager == null)
            {
                MessageBox.Show("No match loaded!", "Warning", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }

            btnSendEvents.Enabled = false;
            try
            {
                SyncResult result = await _syncManager.TriggerSyncNow();

                if (!result.HadNewEvents)
                {
                    MessageBox.Show(
                        "Already synced — no new events to send.",
                        "Send Events",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information);
                    return;
                }

                if (result.Success)
                {
                    MessageBox.Show(
                        $"Events sent successfully. ({result.EventCount} event(s) in {result.BatchCount} batch(es))",
                        "Send Events",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Information);
                }
                else
                {
                    MessageBox.Show(
                        $"Some events could not be sent: {result.ErrorMessage}\n\nThey remain saved locally and will be retried.",
                        "Send Events",
                        MessageBoxButtons.OK,
                        MessageBoxIcon.Warning);
                }
            }
            finally
            {
                btnSendEvents.Enabled = true;
            }
        }

        private async void btnEndMatch_Click(object sender, EventArgs e)
        {
            var confirmResult = MessageBox.Show(
                "End match and send all remaining events?",
                "Confirm",
                MessageBoxButtons.YesNo,
                MessageBoxIcon.Question);

            if (confirmResult != DialogResult.Yes)
            {
                return;
            }

            if (_syncManager != null)
            {
                _syncManager.PrepareForShutdown();
                await _syncManager.TriggerSyncNow();
                _syncManager.Dispose();
                _syncManager = null;
            }

            timer1.Stop();

            if (videoForm != null && videoForm.VideoPlayer != null)
            {
                videoForm.VideoPlayer.Ctlcontrols.pause();
            }

            MessageBox.Show("Match ended and saved.", "Info", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }

        #endregion

        private void txtMatchId_TextChanged(object sender, EventArgs e)
        {

        }

        private void pictureBoxPitch_Click(object sender, EventArgs e)
        {

        }
    }

    public class Player
    {
        public string ID { get; set; }
        public string Name { get; set; }
        public int Number { get; set; }
        public int X { get; set; }
        public int Y { get; set; }
        public string TeamLabel { get; set; }   // "Home" or "Away"
        public string Position { get; set; }
        public bool IsStarting { get; set; }
    }


}