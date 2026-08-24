using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace ProStats
{
    public partial class MatchListForm : Form
    {
        private readonly ApiClient _apiClient;
        private List<ApiMatch> _matches;
        public ApiMatch SelectedMatch { get; private set; }

        // Parameterless constructor for Visual Studio Designer
        public MatchListForm()
        {
            InitializeComponent();
        }

        public MatchListForm(ApiClient apiClient)
        {
            _apiClient = apiClient;
            InitializeComponent();
        }

        private async void MatchListForm_Load(object sender, EventArgs e)
        {
            await LoadMatchesAsync();
        }

        private async Task LoadMatchesAsync()
        {
            try
            {
                btnRefresh.Enabled = false;
                lblStatus.Text = "Loading scheduled matches from API...";
                lblStatus.ForeColor = Color.Silver;

                _matches = await _apiClient.GetScheduledMatchesAsync();

                dgvMatches.Rows.Clear();
                foreach (var match in _matches.OrderBy(m => m.Date))
                {
                    var homeName = match.HomeTeam?.Name ?? "Unknown";
                    var awayName = match.AwayTeam?.Name ?? "Unknown";
                    var matchTime = match.Date.ToLocalTime().ToString("g");
                    var score = $"{match.Score?.Home ?? 0} - {match.Score?.Away ?? 0}";

                    dgvMatches.Rows.Add(
                        match.Id,
                        matchTime,
                        homeName,
                        awayName,
                        score,
                        match.Status
                    );
                }

                lblStatus.Text = $"Loaded {_matches.Count} scheduled match(es). Double-click to select.";
                lblStatus.ForeColor = Color.LightGreen;
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    $"Failed to load matches from API.\n\nError: {ex.Message}\n\nMake sure Docker is running and the Node API is accessible at localhost:5000",
                    "Connection Error",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error);
                lblStatus.Text = "Failed to load matches. Check Docker and API status.";
                lblStatus.ForeColor = Color.Red;
            }
            finally
            {
                btnRefresh.Enabled = true;
            }
        }

        private void dgvMatches_CellDoubleClick(object sender, DataGridViewCellEventArgs e)
        {
            if (e.RowIndex < 0) return;

            var matchId = dgvMatches.Rows[e.RowIndex].Cells["colId"].Value?.ToString();
            SelectedMatch = _matches.FirstOrDefault(m => m.Id == matchId);

            if (SelectedMatch != null)
            {
                DialogResult = DialogResult.OK;
                Close();
            }
        }

        private void btnRefresh_Click(object sender, EventArgs e)
        {
            _ = LoadMatchesAsync();
        }

        private void btnCancel_Click(object sender, EventArgs e)
        {
            SelectedMatch = null;
            DialogResult = DialogResult.Cancel;
            Close();
        }
    }
}