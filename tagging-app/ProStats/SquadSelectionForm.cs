using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace ProStats
{
    public partial class SquadSelectionForm : Form
    {
        private readonly ApiClient _apiClient;
        private readonly ApiMatch _match;
        private List<ApiMatchSquad> _currentSquads;

        public bool SquadSaved { get; private set; }
        public List<ApiMatchSquad> FinalSquad { get; private set; }

        private List<ApiMatchSquad> HomeStarters => _currentSquads
            .Where(s => s.Team?.Id == _match.HomeTeam?.Id && s.IsStarting).ToList();
        private List<ApiMatchSquad> HomeBench => _currentSquads
            .Where(s => s.Team?.Id == _match.HomeTeam?.Id && !s.IsStarting).ToList();
        private List<ApiMatchSquad> AwayStarters => _currentSquads
            .Where(s => s.Team?.Id == _match.AwayTeam?.Id && s.IsStarting).ToList();
        private List<ApiMatchSquad> AwayBench => _currentSquads
            .Where(s => s.Team?.Id == _match.AwayTeam?.Id && !s.IsStarting).ToList();

        // Parameterless constructor for Visual Studio Designer
        public SquadSelectionForm()
        {
            InitializeComponent();
        }

        public SquadSelectionForm(ApiClient apiClient, ApiMatch match)
        {
            _apiClient = apiClient;
            _match = match;
            InitializeComponent();
        }

        private async void SquadSelectionForm_Load(object sender, EventArgs e)
        {
            lblMatchInfo.Text = $"{_match.HomeTeam?.Name ?? "Home"}  vs  {_match.AwayTeam?.Name ?? "Away"}";
            lblMatchDate.Text = _match.Date.ToLocalTime().ToString("f");
            await LoadSquadsAsync();
        }

        private async Task LoadSquadsAsync()
        {
            try
            {
                lblStatus.Text = "Loading squad data from API...";
                lblStatus.ForeColor = Color.Silver;

                _currentSquads = await _apiClient.GetMatchSquadsAsync(_match.Id);

                if (_currentSquads == null)
                    _currentSquads = new List<ApiMatchSquad>();

                RefreshAllLists();

                lblStatus.Text = $"Home: {HomeStarters.Count} starters, {HomeBench.Count} bench | Away: {AwayStarters.Count} starters, {AwayBench.Count} bench";
                lblStatus.ForeColor = Color.LightGreen;
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    $"Failed to load squads.\n\nError: {ex.Message}",
                    "Error",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error);
                lblStatus.Text = "Failed to load squads.";
                lblStatus.ForeColor = Color.Red;
            }
        }

        private void RefreshAllLists()
        {
            RefreshListView(lvHomeStarters, HomeStarters);
            RefreshListView(lvHomeBench, HomeBench);
            RefreshListView(lvAwayStarters, AwayStarters);
            RefreshListView(lvAwayBench, AwayBench);
            UpdateCounts();
        }

        private void RefreshListView(ListView listView, List<ApiMatchSquad> squads)
        {
            listView.Items.Clear();
            foreach (var s in squads.OrderBy(x => x.ShirtNumber))
            {
                var item = new ListViewItem(new[]
                {
                    s.ShirtNumber.ToString("D2"),
                    s.Player?.Name ?? "Unknown",
                    s.Position ?? s.Player?.PrimaryPosition ?? "-",
                    s.Player?.PrimaryPosition ?? "-"
                });
                item.Tag = s;
                listView.Items.Add(item);
            }
        }

        private void UpdateCounts()
        {
            lblHomeStarterCount.Text = $"Starting XI: {HomeStarters.Count} / 11";
            lblHomeBenchCount.Text = $"Substitutes: {HomeBench.Count} / 15";
            lblAwayStarterCount.Text = $"Starting XI: {AwayStarters.Count} / 11";
            lblAwayBenchCount.Text = $"Substitutes: {AwayBench.Count} / 15";

            lblHomeStarterCount.ForeColor = GetCountColor(HomeStarters.Count, 11);
            lblAwayStarterCount.ForeColor = GetCountColor(AwayStarters.Count, 11);
            lblHomeBenchCount.ForeColor = HomeBench.Count > 15 ? Color.Red : Color.Silver;
            lblAwayBenchCount.ForeColor = AwayBench.Count > 15 ? Color.Red : Color.Silver;
        }

        private Color GetCountColor(int current, int target)
        {
            if (current == target) return Color.LightGreen;
            if (current > target) return Color.Red;
            return Color.Orange;
        }

        private void MoveToBench(ListView sourceList)
        {
            if (sourceList.SelectedItems.Count == 0) return;
            var squad = sourceList.SelectedItems[0].Tag as ApiMatchSquad;
            if (squad != null)
            {
                squad.IsStarting = false;
                RefreshAllLists();
            }
        }

        private void MoveToStarters(ListView sourceList, string teamId)
        {
            if (sourceList.SelectedItems.Count == 0) return;
            var squad = sourceList.SelectedItems[0].Tag as ApiMatchSquad;
            if (squad == null) return;

            var currentStarters = _currentSquads.Count(s => s.Team?.Id == teamId && s.IsStarting);
            if (currentStarters >= 11)
            {
                MessageBox.Show(
                    "Starting XI is already full (11 players).\nMove a player to the bench first.",
                    "Squad Full",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Warning);
                return;
            }

            squad.IsStarting = true;
            RefreshAllLists();
        }

        private void btnHomeToBench_Click(object sender, EventArgs e) => MoveToBench(lvHomeStarters);
        private void btnHomeToStarter_Click(object sender, EventArgs e) => MoveToStarters(lvHomeBench, _match.HomeTeam?.Id);
        private void btnAwayToBench_Click(object sender, EventArgs e) => MoveToBench(lvAwayStarters);
        private void btnAwayToStarter_Click(object sender, EventArgs e) => MoveToStarters(lvAwayBench, _match.AwayTeam?.Id);

        private void EditSelectedItem(ListView listView)
        {
            if (listView.SelectedItems.Count == 0) return;
            var squad = listView.SelectedItems[0].Tag as ApiMatchSquad;
            if (squad == null) return;

            using (var dialog = new Form())
            {
                dialog.Text = $"Edit: {squad.Player?.Name ?? "Player"}";
                dialog.Size = new Size(380, 240);
                dialog.StartPosition = FormStartPosition.CenterParent;
                dialog.BackColor = Color.FromArgb(37, 37, 38);
                dialog.ForeColor = Color.White;
                dialog.FormBorderStyle = FormBorderStyle.FixedDialog;
                dialog.MaximizeBox = false;
                dialog.MinimizeBox = false;

                var lblNumber = new Label { Text = "Shirt Number:", Location = new Point(20, 25), AutoSize = true, ForeColor = Color.White };
                var numNumber = new NumericUpDown { Location = new Point(150, 23), Width = 80, Minimum = 1, Maximum = 99, Value = squad.ShirtNumber };

                var lblPos = new Label { Text = "Match Position:", Location = new Point(20, 65), AutoSize = true, ForeColor = Color.White };
                var txtPos = new TextBox { Location = new Point(150, 63), Width = 180, Text = squad.Position ?? squad.Player?.PrimaryPosition ?? "" };

                var lblRole = new Label { Text = $"Natural Role: {squad.Player?.PrimaryPosition ?? "-"}", Location = new Point(20, 105), AutoSize = true, ForeColor = Color.Silver };

                var btnOk = new Button
                {
                    Text = "OK",
                    Location = new Point(90, 150),
                    Width = 90,
                    Height = 35,
                    BackColor = Color.FromArgb(0, 122, 204),
                    ForeColor = Color.White,
                    FlatStyle = FlatStyle.Flat,
                    DialogResult = DialogResult.OK
                };
                btnOk.FlatAppearance.BorderSize = 0;

                var btnCancel = new Button
                {
                    Text = "Cancel",
                    Location = new Point(200, 150),
                    Width = 90,
                    Height = 35,
                    BackColor = Color.FromArgb(60, 60, 60),
                    ForeColor = Color.White,
                    FlatStyle = FlatStyle.Flat,
                    DialogResult = DialogResult.Cancel
                };
                btnCancel.FlatAppearance.BorderSize = 0;

                dialog.Controls.AddRange(new Control[] { lblNumber, numNumber, lblPos, txtPos, lblRole, btnOk, btnCancel });
                dialog.AcceptButton = btnOk;
                dialog.CancelButton = btnCancel;

                if (dialog.ShowDialog(this) == DialogResult.OK)
                {
                    squad.ShirtNumber = (int)numNumber.Value;
                    squad.Position = txtPos.Text.Trim();
                    RefreshAllLists();
                }
            }
        }

        private void lvHomeStarters_DoubleClick(object sender, EventArgs e) => EditSelectedItem(lvHomeStarters);
        private void lvHomeBench_DoubleClick(object sender, EventArgs e) => EditSelectedItem(lvHomeBench);
        private void lvAwayStarters_DoubleClick(object sender, EventArgs e) => EditSelectedItem(lvAwayStarters);
        private void lvAwayBench_DoubleClick(object sender, EventArgs e) => EditSelectedItem(lvAwayBench);

        private async void btnSave_Click(object sender, EventArgs e)
        {
            if (HomeStarters.Count != 11 || AwayStarters.Count != 11)
            {
                MessageBox.Show(
                    $"Both teams must have exactly 11 starters before saving.\n\nHome: {HomeStarters.Count}/11\nAway: {AwayStarters.Count}/11",
                    "Invalid Squad",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Warning);
                return;
            }

            if (HomeBench.Count > 15 || AwayBench.Count > 15)
            {
                MessageBox.Show("Bench cannot exceed 15 players per team.", "Invalid Squad", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                return;
            }

            if (HomeBench.Count == 0 || AwayBench.Count == 0)
            {
                var result = MessageBox.Show(
                    "One or both teams have no substitutes on the bench.\nDo you want to continue?",
                    "No Substitutes",
                    MessageBoxButtons.YesNo,
                    MessageBoxIcon.Question);
                if (result == DialogResult.No) return;
            }

            try
            {
                btnSave.Enabled = false;
                lblStatus.Text = "Saving squad to API...";
                lblStatus.ForeColor = Color.Silver;

                var teamIds = new List<string>();
                if (!string.IsNullOrEmpty(_match.HomeTeam?.Id)) teamIds.Add(_match.HomeTeam.Id);
                if (!string.IsNullOrEmpty(_match.AwayTeam?.Id)) teamIds.Add(_match.AwayTeam.Id);

                var entries = _currentSquads.Select(s => new SquadEntry
                {
                    PlayerId = s.Player?.Id,
                    TeamId = s.Team?.Id,
                    ShirtNumber = s.ShirtNumber,
                    Position = s.Position,
                    IsStarting = s.IsStarting
                }).ToList();

                var request = new SaveSquadRequest
                {
                    MatchId = _match.Id,
                    TeamIds = teamIds,
                    Entries = entries
                };

                await _apiClient.SaveMatchSquadsAsync(request);

                SquadSaved = true;
                FinalSquad = _currentSquads;
                lblStatus.Text = "Squad saved successfully!";
                lblStatus.ForeColor = Color.LightGreen;

                MessageBox.Show("Squad lineup saved successfully!", "Success", MessageBoxButtons.OK, MessageBoxIcon.Information);
                DialogResult = DialogResult.OK;
                Close();
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Failed to save squad.\n\nError: {ex.Message}", "Save Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
                lblStatus.Text = "Save failed.";
                lblStatus.ForeColor = Color.Red;
            }
            finally
            {
                btnSave.Enabled = true;
            }
        }

        private void btnCancel_Click(object sender, EventArgs e)
        {
            SquadSaved = false;
            FinalSquad = null;
            DialogResult = DialogResult.Cancel;
            Close();
        }
    }
}