namespace ProStats
{
    partial class SquadSelectionForm
    {
        private System.ComponentModel.IContainer components = null;

        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Windows Form Designer generated code

        private void InitializeComponent()
        {
            this.panelTop = new System.Windows.Forms.Panel();
            this.lblMatchDate = new System.Windows.Forms.Label();
            this.lblMatchInfo = new System.Windows.Forms.Label();
            this.btnCancel = new System.Windows.Forms.Button();
            this.btnSave = new System.Windows.Forms.Button();
            this.panelHome = new System.Windows.Forms.Panel();
            this.btnHomeToStarter = new System.Windows.Forms.Button();
            this.btnHomeToBench = new System.Windows.Forms.Button();
            this.lblHomeBenchCount = new System.Windows.Forms.Label();
            this.lblHomeStarterCount = new System.Windows.Forms.Label();
            this.gbHomeBench = new System.Windows.Forms.GroupBox();
            this.lvHomeBench = new System.Windows.Forms.ListView();
            this.chHomeBenchNum = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chHomeBenchName = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chHomeBenchPos = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chHomeBenchRole = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.gbHomeStarters = new System.Windows.Forms.GroupBox();
            this.lvHomeStarters = new System.Windows.Forms.ListView();
            this.chHomeStartNum = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chHomeStartName = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chHomeStartPos = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chHomeStartRole = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.panelAway = new System.Windows.Forms.Panel();
            this.btnAwayToStarter = new System.Windows.Forms.Button();
            this.btnAwayToBench = new System.Windows.Forms.Button();
            this.lblAwayBenchCount = new System.Windows.Forms.Label();
            this.lblAwayStarterCount = new System.Windows.Forms.Label();
            this.gbAwayBench = new System.Windows.Forms.GroupBox();
            this.lvAwayBench = new System.Windows.Forms.ListView();
            this.chAwayBenchNum = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chAwayBenchName = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chAwayBenchPos = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chAwayBenchRole = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.gbAwayStarters = new System.Windows.Forms.GroupBox();
            this.lvAwayStarters = new System.Windows.Forms.ListView();
            this.chAwayStartNum = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chAwayStartName = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chAwayStartPos = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.chAwayStartRole = ((System.Windows.Forms.ColumnHeader)(new System.Windows.Forms.ColumnHeader()));
            this.lblStatus = new System.Windows.Forms.Label();
            this.lblInstructions = new System.Windows.Forms.Label();
            this.panelTop.SuspendLayout();
            this.panelHome.SuspendLayout();
            this.gbHomeBench.SuspendLayout();
            this.gbHomeStarters.SuspendLayout();
            this.panelAway.SuspendLayout();
            this.gbAwayBench.SuspendLayout();
            this.gbAwayStarters.SuspendLayout();
            this.SuspendLayout();
            // 
            // panelTop
            // 
            this.panelTop.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(37)))), ((int)(((byte)(37)))), ((int)(((byte)(38)))));
            this.panelTop.Controls.Add(this.lblMatchDate);
            this.panelTop.Controls.Add(this.lblMatchInfo);
            this.panelTop.Controls.Add(this.btnCancel);
            this.panelTop.Controls.Add(this.btnSave);
            this.panelTop.Dock = System.Windows.Forms.DockStyle.Top;
            this.panelTop.Location = new System.Drawing.Point(0, 0);
            this.panelTop.Name = "panelTop";
            this.panelTop.Size = new System.Drawing.Size(1100, 80);
            this.panelTop.TabIndex = 0;
            // 
            // lblMatchDate
            // 
            this.lblMatchDate.AutoSize = true;
            this.lblMatchDate.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblMatchDate.ForeColor = System.Drawing.Color.Silver;
            this.lblMatchDate.Location = new System.Drawing.Point(20, 45);
            this.lblMatchDate.Name = "lblMatchDate";
            this.lblMatchDate.Size = new System.Drawing.Size(80, 17);
            this.lblMatchDate.TabIndex = 3;
            this.lblMatchDate.Text = "Match Date";
            // 
            // lblMatchInfo
            // 
            this.lblMatchInfo.AutoSize = true;
            this.lblMatchInfo.Font = new System.Drawing.Font("Segoe UI", 14.25F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblMatchInfo.ForeColor = System.Drawing.Color.White;
            this.lblMatchInfo.Location = new System.Drawing.Point(18, 15);
            this.lblMatchInfo.Name = "lblMatchInfo";
            this.lblMatchInfo.Size = new System.Drawing.Size(250, 25);
            this.lblMatchInfo.TabIndex = 2;
            this.lblMatchInfo.Text = "Home vs Away";
            // 
            // btnCancel
            // 
            this.btnCancel.Anchor = ((System.Windows.Forms.AnchorStyles)((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Right)));
            this.btnCancel.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(60)))), ((int)(((byte)(60)))), ((int)(((byte)(60)))));
            this.btnCancel.FlatAppearance.BorderSize = 0;
            this.btnCancel.FlatStyle = System.Windows.Forms.FlatStyle.Flat;
            this.btnCancel.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.btnCancel.ForeColor = System.Drawing.Color.White;
            this.btnCancel.Location = new System.Drawing.Point(995, 22);
            this.btnCancel.Name = "btnCancel";
            this.btnCancel.Size = new System.Drawing.Size(90, 38);
            this.btnCancel.TabIndex = 1;
            this.btnCancel.Text = "Cancel";
            this.btnCancel.UseVisualStyleBackColor = false;
            this.btnCancel.Click += new System.EventHandler(this.btnCancel_Click);
            // 
            // btnSave
            // 
            this.btnSave.Anchor = ((System.Windows.Forms.AnchorStyles)((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Right)));
            this.btnSave.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(0)))), ((int)(((byte)(122)))), ((int)(((byte)(204)))));
            this.btnSave.FlatAppearance.BorderSize = 0;
            this.btnSave.FlatStyle = System.Windows.Forms.FlatStyle.Flat;
            this.btnSave.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.btnSave.ForeColor = System.Drawing.Color.White;
            this.btnSave.Location = new System.Drawing.Point(890, 22);
            this.btnSave.Name = "btnSave";
            this.btnSave.Size = new System.Drawing.Size(90, 38);
            this.btnSave.TabIndex = 0;
            this.btnSave.Text = "Save Squad";
            this.btnSave.UseVisualStyleBackColor = false;
            this.btnSave.Click += new System.EventHandler(this.btnSave_Click);
            // 
            // panelHome
            // 
            this.panelHome.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(30)))), ((int)(((byte)(30)))), ((int)(((byte)(30)))));
            this.panelHome.Controls.Add(this.btnHomeToStarter);
            this.panelHome.Controls.Add(this.btnHomeToBench);
            this.panelHome.Controls.Add(this.lblHomeBenchCount);
            this.panelHome.Controls.Add(this.lblHomeStarterCount);
            this.panelHome.Controls.Add(this.gbHomeBench);
            this.panelHome.Controls.Add(this.gbHomeStarters);
            this.panelHome.Dock = System.Windows.Forms.DockStyle.Left;
            this.panelHome.Location = new System.Drawing.Point(0, 80);
            this.panelHome.Name = "panelHome";
            this.panelHome.Padding = new System.Windows.Forms.Padding(15);
            this.panelHome.Size = new System.Drawing.Size(540, 590);
            this.panelHome.TabIndex = 1;
            // 
            // btnHomeToStarter
            // 
            this.btnHomeToStarter.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(50)))), ((int)(((byte)(50)))), ((int)(((byte)(50)))));
            this.btnHomeToStarter.FlatAppearance.BorderSize = 0;
            this.btnHomeToStarter.FlatStyle = System.Windows.Forms.FlatStyle.Flat;
            this.btnHomeToStarter.Font = new System.Drawing.Font("Segoe UI", 8.25F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.btnHomeToStarter.ForeColor = System.Drawing.Color.White;
            this.btnHomeToStarter.Location = new System.Drawing.Point(195, 305);
            this.btnHomeToStarter.Name = "btnHomeToStarter";
            this.btnHomeToStarter.Size = new System.Drawing.Size(150, 28);
            this.btnHomeToStarter.TabIndex = 5;
            this.btnHomeToStarter.Text = "▲ To Starting XI";
            this.btnHomeToStarter.UseVisualStyleBackColor = false;
            this.btnHomeToStarter.Click += new System.EventHandler(this.btnHomeToStarter_Click);
            // 
            // btnHomeToBench
            // 
            this.btnHomeToBench.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(50)))), ((int)(((byte)(50)))), ((int)(((byte)(50)))));
            this.btnHomeToBench.FlatAppearance.BorderSize = 0;
            this.btnHomeToBench.FlatStyle = System.Windows.Forms.FlatStyle.Flat;
            this.btnHomeToBench.Font = new System.Drawing.Font("Segoe UI", 8.25F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.btnHomeToBench.ForeColor = System.Drawing.Color.White;
            this.btnHomeToBench.Location = new System.Drawing.Point(195, 265);
            this.btnHomeToBench.Name = "btnHomeToBench";
            this.btnHomeToBench.Size = new System.Drawing.Size(150, 28);
            this.btnHomeToBench.TabIndex = 4;
            this.btnHomeToBench.Text = "▼ To Bench";
            this.btnHomeToBench.UseVisualStyleBackColor = false;
            this.btnHomeToBench.Click += new System.EventHandler(this.btnHomeToBench_Click);
            // 
            // lblHomeBenchCount
            // 
            this.lblHomeBenchCount.AutoSize = true;
            this.lblHomeBenchCount.Font = new System.Drawing.Font("Segoe UI", 9F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblHomeBenchCount.ForeColor = System.Drawing.Color.Silver;
            this.lblHomeBenchCount.Location = new System.Drawing.Point(18, 345);
            this.lblHomeBenchCount.Name = "lblHomeBenchCount";
            this.lblHomeBenchCount.Size = new System.Drawing.Size(135, 15);
            this.lblHomeBenchCount.TabIndex = 3;
            this.lblHomeBenchCount.Text = "Substitutes: 0 / 15";
            // 
            // lblHomeStarterCount
            // 
            this.lblHomeStarterCount.AutoSize = true;
            this.lblHomeStarterCount.Font = new System.Drawing.Font("Segoe UI", 9F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblHomeStarterCount.ForeColor = System.Drawing.Color.Silver;
            this.lblHomeStarterCount.Location = new System.Drawing.Point(18, 15);
            this.lblHomeStarterCount.Name = "lblHomeStarterCount";
            this.lblHomeStarterCount.Size = new System.Drawing.Size(124, 15);
            this.lblHomeStarterCount.TabIndex = 2;
            this.lblHomeStarterCount.Text = "Starting XI: 0 / 11";
            // 
            // gbHomeBench
            // 
            this.gbHomeBench.Anchor = ((System.Windows.Forms.AnchorStyles)(((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Left)
            | System.Windows.Forms.AnchorStyles.Right)));
            this.gbHomeBench.Controls.Add(this.lvHomeBench);
            this.gbHomeBench.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.gbHomeBench.ForeColor = System.Drawing.Color.FromArgb(((int)(((byte)(0)))), ((int)(((byte)(122)))), ((int)(((byte)(204)))));
            this.gbHomeBench.Location = new System.Drawing.Point(15, 363);
            this.gbHomeBench.Name = "gbHomeBench";
            this.gbHomeBench.Size = new System.Drawing.Size(510, 200);
            this.gbHomeBench.TabIndex = 1;
            this.gbHomeBench.TabStop = false;
            this.gbHomeBench.Text = "HOME - Substitutes";
            // 
            // lvHomeBench
            // 
            this.lvHomeBench.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(30)))), ((int)(((byte)(30)))), ((int)(((byte)(30)))));
            this.lvHomeBench.BorderStyle = System.Windows.Forms.BorderStyle.None;
            this.lvHomeBench.Columns.AddRange(new System.Windows.Forms.ColumnHeader[] {
            this.chHomeBenchNum,
            this.chHomeBenchName,
            this.chHomeBenchPos,
            this.chHomeBenchRole});
            this.lvHomeBench.Dock = System.Windows.Forms.DockStyle.Fill;
            this.lvHomeBench.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lvHomeBench.ForeColor = System.Drawing.Color.White;
            this.lvHomeBench.FullRowSelect = true;
            this.lvHomeBench.HeaderStyle = System.Windows.Forms.ColumnHeaderStyle.Nonclickable;
            this.lvHomeBench.HideSelection = false;
            this.lvHomeBench.Location = new System.Drawing.Point(3, 21);
            this.lvHomeBench.MultiSelect = false;
            this.lvHomeBench.Name = "lvHomeBench";
            this.lvHomeBench.Size = new System.Drawing.Size(504, 176);
            this.lvHomeBench.TabIndex = 0;
            this.lvHomeBench.UseCompatibleStateImageBehavior = false;
            this.lvHomeBench.View = System.Windows.Forms.View.Details;
            this.lvHomeBench.DoubleClick += new System.EventHandler(this.lvHomeBench_DoubleClick);
            // 
            // chHomeBenchNum
            // 
            this.chHomeBenchNum.Text = "#";
            this.chHomeBenchNum.Width = 40;
            // 
            // chHomeBenchName
            // 
            this.chHomeBenchName.Text = "Name";
            this.chHomeBenchName.Width = 180;
            // 
            // chHomeBenchPos
            // 
            this.chHomeBenchPos.Text = "Match Pos";
            this.chHomeBenchPos.Width = 90;
            // 
            // chHomeBenchRole
            // 
            this.chHomeBenchRole.Text = "Role";
            this.chHomeBenchRole.Width = 90;
            // 
            // gbHomeStarters
            // 
            this.gbHomeStarters.Anchor = ((System.Windows.Forms.AnchorStyles)(((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Left)
            | System.Windows.Forms.AnchorStyles.Right)));
            this.gbHomeStarters.Controls.Add(this.lvHomeStarters);
            this.gbHomeStarters.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.gbHomeStarters.ForeColor = System.Drawing.Color.FromArgb(((int)(((byte)(0)))), ((int)(((byte)(122)))), ((int)(((byte)(204)))));
            this.gbHomeStarters.Location = new System.Drawing.Point(15, 33);
            this.gbHomeStarters.Name = "gbHomeStarters";
            this.gbHomeStarters.Size = new System.Drawing.Size(510, 220);
            this.gbHomeStarters.TabIndex = 0;
            this.gbHomeStarters.TabStop = false;
            this.gbHomeStarters.Text = "HOME - Starting XI";
            // 
            // lvHomeStarters
            // 
            this.lvHomeStarters.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(30)))), ((int)(((byte)(30)))), ((int)(((byte)(30)))));
            this.lvHomeStarters.BorderStyle = System.Windows.Forms.BorderStyle.None;
            this.lvHomeStarters.Columns.AddRange(new System.Windows.Forms.ColumnHeader[] {
            this.chHomeStartNum,
            this.chHomeStartName,
            this.chHomeStartPos,
            this.chHomeStartRole});
            this.lvHomeStarters.Dock = System.Windows.Forms.DockStyle.Fill;
            this.lvHomeStarters.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lvHomeStarters.ForeColor = System.Drawing.Color.White;
            this.lvHomeStarters.FullRowSelect = true;
            this.lvHomeStarters.HeaderStyle = System.Windows.Forms.ColumnHeaderStyle.Nonclickable;
            this.lvHomeStarters.HideSelection = false;
            this.lvHomeStarters.Location = new System.Drawing.Point(3, 21);
            this.lvHomeStarters.MultiSelect = false;
            this.lvHomeStarters.Name = "lvHomeStarters";
            this.lvHomeStarters.Size = new System.Drawing.Size(504, 196);
            this.lvHomeStarters.TabIndex = 0;
            this.lvHomeStarters.UseCompatibleStateImageBehavior = false;
            this.lvHomeStarters.View = System.Windows.Forms.View.Details;
            this.lvHomeStarters.DoubleClick += new System.EventHandler(this.lvHomeStarters_DoubleClick);
            // 
            // chHomeStartNum
            // 
            this.chHomeStartNum.Text = "#";
            this.chHomeStartNum.Width = 40;
            // 
            // chHomeStartName
            // 
            this.chHomeStartName.Text = "Name";
            this.chHomeStartName.Width = 180;
            // 
            // chHomeStartPos
            // 
            this.chHomeStartPos.Text = "Match Pos";
            this.chHomeStartPos.Width = 90;
            // 
            // chHomeStartRole
            // 
            this.chHomeStartRole.Text = "Role";
            this.chHomeStartRole.Width = 90;
            // 
            // panelAway
            // 
            this.panelAway.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(30)))), ((int)(((byte)(30)))), ((int)(((byte)(30)))));
            this.panelAway.Controls.Add(this.btnAwayToStarter);
            this.panelAway.Controls.Add(this.btnAwayToBench);
            this.panelAway.Controls.Add(this.lblAwayBenchCount);
            this.panelAway.Controls.Add(this.lblAwayStarterCount);
            this.panelAway.Controls.Add(this.gbAwayBench);
            this.panelAway.Controls.Add(this.gbAwayStarters);
            this.panelAway.Dock = System.Windows.Forms.DockStyle.Right;
            this.panelAway.Location = new System.Drawing.Point(560, 80);
            this.panelAway.Name = "panelAway";
            this.panelAway.Padding = new System.Windows.Forms.Padding(15);
            this.panelAway.Size = new System.Drawing.Size(540, 590);
            this.panelAway.TabIndex = 2;
            // 
            // btnAwayToStarter
            // 
            this.btnAwayToStarter.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(50)))), ((int)(((byte)(50)))), ((int)(((byte)(50)))));
            this.btnAwayToStarter.FlatAppearance.BorderSize = 0;
            this.btnAwayToStarter.FlatStyle = System.Windows.Forms.FlatStyle.Flat;
            this.btnAwayToStarter.Font = new System.Drawing.Font("Segoe UI", 8.25F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.btnAwayToStarter.ForeColor = System.Drawing.Color.White;
            this.btnAwayToStarter.Location = new System.Drawing.Point(195, 305);
            this.btnAwayToStarter.Name = "btnAwayToStarter";
            this.btnAwayToStarter.Size = new System.Drawing.Size(150, 28);
            this.btnAwayToStarter.TabIndex = 5;
            this.btnAwayToStarter.Text = "▲ To Starting XI";
            this.btnAwayToStarter.UseVisualStyleBackColor = false;
            this.btnAwayToStarter.Click += new System.EventHandler(this.btnAwayToStarter_Click);
            // 
            // btnAwayToBench
            // 
            this.btnAwayToBench.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(50)))), ((int)(((byte)(50)))), ((int)(((byte)(50)))));
            this.btnAwayToBench.FlatAppearance.BorderSize = 0;
            this.btnAwayToBench.FlatStyle = System.Windows.Forms.FlatStyle.Flat;
            this.btnAwayToBench.Font = new System.Drawing.Font("Segoe UI", 8.25F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.btnAwayToBench.ForeColor = System.Drawing.Color.White;
            this.btnAwayToBench.Location = new System.Drawing.Point(195, 265);
            this.btnAwayToBench.Name = "btnAwayToBench";
            this.btnAwayToBench.Size = new System.Drawing.Size(150, 28);
            this.btnAwayToBench.TabIndex = 4;
            this.btnAwayToBench.Text = "▼ To Bench";
            this.btnAwayToBench.UseVisualStyleBackColor = false;
            this.btnAwayToBench.Click += new System.EventHandler(this.btnAwayToBench_Click);
            // 
            // lblAwayBenchCount
            // 
            this.lblAwayBenchCount.AutoSize = true;
            this.lblAwayBenchCount.Font = new System.Drawing.Font("Segoe UI", 9F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblAwayBenchCount.ForeColor = System.Drawing.Color.Silver;
            this.lblAwayBenchCount.Location = new System.Drawing.Point(18, 345);
            this.lblAwayBenchCount.Name = "lblAwayBenchCount";
            this.lblAwayBenchCount.Size = new System.Drawing.Size(135, 15);
            this.lblAwayBenchCount.TabIndex = 3;
            this.lblAwayBenchCount.Text = "Substitutes: 0 / 15";
            // 
            // lblAwayStarterCount
            // 
            this.lblAwayStarterCount.AutoSize = true;
            this.lblAwayStarterCount.Font = new System.Drawing.Font("Segoe UI", 9F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblAwayStarterCount.ForeColor = System.Drawing.Color.Silver;
            this.lblAwayStarterCount.Location = new System.Drawing.Point(18, 15);
            this.lblAwayStarterCount.Name = "lblAwayStarterCount";
            this.lblAwayStarterCount.Size = new System.Drawing.Size(124, 15);
            this.lblAwayStarterCount.TabIndex = 2;
            this.lblAwayStarterCount.Text = "Starting XI: 0 / 11";
            // 
            // gbAwayBench
            // 
            this.gbAwayBench.Anchor = ((System.Windows.Forms.AnchorStyles)(((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Left)
            | System.Windows.Forms.AnchorStyles.Right)));
            this.gbAwayBench.Controls.Add(this.lvAwayBench);
            this.gbAwayBench.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.gbAwayBench.ForeColor = System.Drawing.Color.FromArgb(((int)(((byte)(220)))), ((int)(((byte)(53)))), ((int)(((byte)(69)))));
            this.gbAwayBench.Location = new System.Drawing.Point(15, 363);
            this.gbAwayBench.Name = "gbAwayBench";
            this.gbAwayBench.Size = new System.Drawing.Size(510, 200);
            this.gbAwayBench.TabIndex = 1;
            this.gbAwayBench.TabStop = false;
            this.gbAwayBench.Text = "AWAY - Substitutes";
            // 
            // lvAwayBench
            // 
            this.lvAwayBench.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(30)))), ((int)(((byte)(30)))), ((int)(((byte)(30)))));
            this.lvAwayBench.BorderStyle = System.Windows.Forms.BorderStyle.None;
            this.lvAwayBench.Columns.AddRange(new System.Windows.Forms.ColumnHeader[] {
            this.chAwayBenchNum,
            this.chAwayBenchName,
            this.chAwayBenchPos,
            this.chAwayBenchRole});
            this.lvAwayBench.Dock = System.Windows.Forms.DockStyle.Fill;
            this.lvAwayBench.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lvAwayBench.ForeColor = System.Drawing.Color.White;
            this.lvAwayBench.FullRowSelect = true;
            this.lvAwayBench.HeaderStyle = System.Windows.Forms.ColumnHeaderStyle.Nonclickable;
            this.lvAwayBench.HideSelection = false;
            this.lvAwayBench.Location = new System.Drawing.Point(3, 21);
            this.lvAwayBench.MultiSelect = false;
            this.lvAwayBench.Name = "lvAwayBench";
            this.lvAwayBench.Size = new System.Drawing.Size(504, 176);
            this.lvAwayBench.TabIndex = 0;
            this.lvAwayBench.UseCompatibleStateImageBehavior = false;
            this.lvAwayBench.View = System.Windows.Forms.View.Details;
            this.lvAwayBench.DoubleClick += new System.EventHandler(this.lvAwayBench_DoubleClick);
            // 
            // chAwayBenchNum
            // 
            this.chAwayBenchNum.Text = "#";
            this.chAwayBenchNum.Width = 40;
            // 
            // chAwayBenchName
            // 
            this.chAwayBenchName.Text = "Name";
            this.chAwayBenchName.Width = 180;
            // 
            // chAwayBenchPos
            // 
            this.chAwayBenchPos.Text = "Match Pos";
            this.chAwayBenchPos.Width = 90;
            // 
            // chAwayBenchRole
            // 
            this.chAwayBenchRole.Text = "Role";
            this.chAwayBenchRole.Width = 90;
            // 
            // gbAwayStarters
            // 
            this.gbAwayStarters.Anchor = ((System.Windows.Forms.AnchorStyles)(((System.Windows.Forms.AnchorStyles.Top | System.Windows.Forms.AnchorStyles.Left)
            | System.Windows.Forms.AnchorStyles.Right)));
            this.gbAwayStarters.Controls.Add(this.lvAwayStarters);
            this.gbAwayStarters.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.gbAwayStarters.ForeColor = System.Drawing.Color.FromArgb(((int)(((byte)(220)))), ((int)(((byte)(53)))), ((int)(((byte)(69)))));
            this.gbAwayStarters.Location = new System.Drawing.Point(15, 33);
            this.gbAwayStarters.Name = "gbAwayStarters";
            this.gbAwayStarters.Size = new System.Drawing.Size(510, 220);
            this.gbAwayStarters.TabIndex = 0;
            this.gbAwayStarters.TabStop = false;
            this.gbAwayStarters.Text = "AWAY - Starting XI";
            // 
            // lvAwayStarters
            // 
            this.lvAwayStarters.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(30)))), ((int)(((byte)(30)))), ((int)(((byte)(30)))));
            this.lvAwayStarters.BorderStyle = System.Windows.Forms.BorderStyle.None;
            this.lvAwayStarters.Columns.AddRange(new System.Windows.Forms.ColumnHeader[] {
            this.chAwayStartNum,
            this.chAwayStartName,
            this.chAwayStartPos,
            this.chAwayStartRole});
            this.lvAwayStarters.Dock = System.Windows.Forms.DockStyle.Fill;
            this.lvAwayStarters.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lvAwayStarters.ForeColor = System.Drawing.Color.White;
            this.lvAwayStarters.FullRowSelect = true;
            this.lvAwayStarters.HeaderStyle = System.Windows.Forms.ColumnHeaderStyle.Nonclickable;
            this.lvAwayStarters.HideSelection = false;
            this.lvAwayStarters.Location = new System.Drawing.Point(3, 21);
            this.lvAwayStarters.MultiSelect = false;
            this.lvAwayStarters.Name = "lvAwayStarters";
            this.lvAwayStarters.Size = new System.Drawing.Size(504, 196);
            this.lvAwayStarters.TabIndex = 0;
            this.lvAwayStarters.UseCompatibleStateImageBehavior = false;
            this.lvAwayStarters.View = System.Windows.Forms.View.Details;
            this.lvAwayStarters.DoubleClick += new System.EventHandler(this.lvAwayStarters_DoubleClick);
            // 
            // chAwayStartNum
            // 
            this.chAwayStartNum.Text = "#";
            this.chAwayStartNum.Width = 40;
            // 
            // chAwayStartName
            // 
            this.chAwayStartName.Text = "Name";
            this.chAwayStartName.Width = 180;
            // 
            // chAwayStartPos
            // 
            this.chAwayStartPos.Text = "Match Pos";
            this.chAwayStartPos.Width = 90;
            // 
            // chAwayStartRole
            // 
            this.chAwayStartRole.Text = "Role";
            this.chAwayStartRole.Width = 90;
            // 
            // lblStatus
            // 
            this.lblStatus.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(37)))), ((int)(((byte)(37)))), ((int)(((byte)(38)))));
            this.lblStatus.Dock = System.Windows.Forms.DockStyle.Bottom;
            this.lblStatus.Font = new System.Drawing.Font("Segoe UI", 9F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblStatus.ForeColor = System.Drawing.Color.Silver;
            this.lblStatus.Location = new System.Drawing.Point(0, 670);
            this.lblStatus.Name = "lblStatus";
            this.lblStatus.Padding = new System.Windows.Forms.Padding(10, 0, 0, 0);
            this.lblStatus.Size = new System.Drawing.Size(1100, 28);
            this.lblStatus.TabIndex = 3;
            this.lblStatus.Text = "Ready";
            this.lblStatus.TextAlign = System.Drawing.ContentAlignment.MiddleLeft;
            // 
            // lblInstructions
            // 
            this.lblInstructions.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(45)))), ((int)(((byte)(45)))), ((int)(((byte)(48)))));
            this.lblInstructions.Dock = System.Windows.Forms.DockStyle.Bottom;
            this.lblInstructions.Font = new System.Drawing.Font("Segoe UI", 8.25F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.lblInstructions.ForeColor = System.Drawing.Color.Silver;
            this.lblInstructions.Location = new System.Drawing.Point(0, 640);
            this.lblInstructions.Name = "lblInstructions";
            this.lblInstructions.Padding = new System.Windows.Forms.Padding(10, 5, 10, 5);
            this.lblInstructions.Size = new System.Drawing.Size(1100, 30);
            this.lblInstructions.TabIndex = 4;
            this.lblInstructions.Text = "Double-click any player to edit shirt number and position. Use buttons to move players between Starting XI and Be" +
    "nch. Both teams require exactly 11 starters.";
            this.lblInstructions.TextAlign = System.Drawing.ContentAlignment.MiddleLeft;
            // 
            // SquadSelectionForm
            // 
            this.AutoScaleDimensions = new System.Drawing.SizeF(7F, 17F);
            this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
            this.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(30)))), ((int)(((byte)(30)))), ((int)(((byte)(30)))));
            this.ClientSize = new System.Drawing.Size(1100, 698);
            this.Controls.Add(this.panelAway);
            this.Controls.Add(this.panelHome);
            this.Controls.Add(this.panelTop);
            this.Controls.Add(this.lblInstructions);
            this.Controls.Add(this.lblStatus);
            this.Font = new System.Drawing.Font("Segoe UI", 9.75F, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, ((byte)(0)));
            this.ForeColor = System.Drawing.Color.White;
            this.MinimumSize = new System.Drawing.Size(900, 600);
            this.Name = "SquadSelectionForm";
            this.StartPosition = System.Windows.Forms.FormStartPosition.CenterParent;
            this.Text = "ProStats - Squad Selection";
            this.Load += new System.EventHandler(this.SquadSelectionForm_Load);
            this.panelTop.ResumeLayout(false);
            this.panelTop.PerformLayout();
            this.panelHome.ResumeLayout(false);
            this.panelHome.PerformLayout();
            this.gbHomeBench.ResumeLayout(false);
            this.gbHomeStarters.ResumeLayout(false);
            this.panelAway.ResumeLayout(false);
            this.panelAway.PerformLayout();
            this.gbAwayBench.ResumeLayout(false);
            this.gbAwayStarters.ResumeLayout(false);
            this.ResumeLayout(false);

        }

        #endregion

        private System.Windows.Forms.Panel panelTop;
        private System.Windows.Forms.Label lblMatchInfo;
        private System.Windows.Forms.Button btnCancel;
        private System.Windows.Forms.Button btnSave;
        private System.Windows.Forms.Panel panelHome;
        private System.Windows.Forms.GroupBox gbHomeStarters;
        private System.Windows.Forms.ListView lvHomeStarters;
        private System.Windows.Forms.ColumnHeader chHomeStartNum;
        private System.Windows.Forms.ColumnHeader chHomeStartName;
        private System.Windows.Forms.ColumnHeader chHomeStartPos;
        private System.Windows.Forms.ColumnHeader chHomeStartRole;
        private System.Windows.Forms.GroupBox gbHomeBench;
        private System.Windows.Forms.ListView lvHomeBench;
        private System.Windows.Forms.ColumnHeader chHomeBenchNum;
        private System.Windows.Forms.ColumnHeader chHomeBenchName;
        private System.Windows.Forms.ColumnHeader chHomeBenchPos;
        private System.Windows.Forms.ColumnHeader chHomeBenchRole;
        private System.Windows.Forms.Label lblHomeStarterCount;
        private System.Windows.Forms.Label lblHomeBenchCount;
        private System.Windows.Forms.Button btnHomeToBench;
        private System.Windows.Forms.Button btnHomeToStarter;
        private System.Windows.Forms.Panel panelAway;
        private System.Windows.Forms.GroupBox gbAwayStarters;
        private System.Windows.Forms.ListView lvAwayStarters;
        private System.Windows.Forms.ColumnHeader chAwayStartNum;
        private System.Windows.Forms.ColumnHeader chAwayStartName;
        private System.Windows.Forms.ColumnHeader chAwayStartPos;
        private System.Windows.Forms.ColumnHeader chAwayStartRole;
        private System.Windows.Forms.GroupBox gbAwayBench;
        private System.Windows.Forms.ListView lvAwayBench;
        private System.Windows.Forms.ColumnHeader chAwayBenchNum;
        private System.Windows.Forms.ColumnHeader chAwayBenchName;
        private System.Windows.Forms.ColumnHeader chAwayBenchPos;
        private System.Windows.Forms.ColumnHeader chAwayBenchRole;
        private System.Windows.Forms.Label lblAwayStarterCount;
        private System.Windows.Forms.Label lblAwayBenchCount;
        private System.Windows.Forms.Button btnAwayToBench;
        private System.Windows.Forms.Button btnAwayToStarter;
        private System.Windows.Forms.Label lblStatus;
        private System.Windows.Forms.Label lblMatchDate;
        private System.Windows.Forms.Label lblInstructions;
    }
}