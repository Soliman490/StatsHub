namespace ProStats
{
    partial class Form1
    {
        /// <summary>
        /// Required designer variable.
        /// </summary>
        private System.ComponentModel.IContainer components = null;

        /// <summary>
        /// Clean up any resources being used.
        /// </summary>
        /// <param name="disposing">true if managed resources should be disposed; otherwise, false.</param>
        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Windows Form Designer generated code

        /// <summary>
        /// Required method for Designer support - do not modify
        /// the contents of this method with the code editor.
        /// </summary>
        private void InitializeComponent()
        {
            this.components = new System.ComponentModel.Container();
            System.ComponentModel.ComponentResourceManager resources = new System.ComponentModel.ComponentResourceManager(typeof(Form1));
            this.pictureBoxPitch = new System.Windows.Forms.PictureBox();
            this.lblTimer = new System.Windows.Forms.Label();
            this.btnPass = new System.Windows.Forms.Button();
            this.timer1 = new System.Windows.Forms.Timer(this.components);
            this.btnStart = new System.Windows.Forms.Button();
            this.btnPause = new System.Windows.Forms.Button();
            this.btnReceive = new System.Windows.Forms.Button();
            this.btnInterceptionClear = new System.Windows.Forms.Button();
            this.btnCrossSuccess = new System.Windows.Forms.Button();
            this.btnLongPassSuccess = new System.Windows.Forms.Button();
            this.btnThrowInSuccess = new System.Windows.Forms.Button();
            this.btnFoulWon = new System.Windows.Forms.Button();
            this.btnFreeKick = new System.Windows.Forms.Button();
            this.btnCorner = new System.Windows.Forms.Button();
            this.btnGoalKick = new System.Windows.Forms.Button();
            this.btnOffside = new System.Windows.Forms.Button();
            this.pictureBox1 = new System.Windows.Forms.PictureBox();
            this.button1 = new System.Windows.Forms.Button();
            this.btnShoot = new System.Windows.Forms.Button();
            this.btnBlock = new System.Windows.Forms.Button();
            this.btnDribbleSuccess = new System.Windows.Forms.Button();
            this.btnAerial = new System.Windows.Forms.Button();
            this.btnTackle = new System.Windows.Forms.Button();
            this.btnClear = new System.Windows.Forms.Button();
            this.btnRecovery = new System.Windows.Forms.Button();
            this.btnHands = new System.Windows.Forms.Button();
            this.btnPenalty = new System.Windows.Forms.Button();
            this.btnOwnGoal = new System.Windows.Forms.Button();
            this.listBoxEvents = new System.Windows.Forms.ListBox();
            this.btnCard = new System.Windows.Forms.Button();
            this.btnSubstitute = new System.Windows.Forms.Button();
            this.btnOpenVideo = new System.Windows.Forms.Button();
            this.backgroundWorker1 = new System.ComponentModel.BackgroundWorker();
            this.btnSecondHalf = new System.Windows.Forms.Button();
            this.btnBallLost = new System.Windows.Forms.Button();
            this.btnSideLine = new System.Windows.Forms.Button();
            this.btnLoadMatch = new System.Windows.Forms.Button();
            this.txtMatchId = new System.Windows.Forms.TextBox();
            this.btnSendEvents = new System.Windows.Forms.Button();
            this.btnEndMatch = new System.Windows.Forms.Button();
            ((System.ComponentModel.ISupportInitialize)(this.pictureBoxPitch)).BeginInit();
            ((System.ComponentModel.ISupportInitialize)(this.pictureBox1)).BeginInit();
            this.SuspendLayout();
            // 
            // pictureBoxPitch
            // 
            this.pictureBoxPitch.BackColor = System.Drawing.Color.FromArgb(((int)(((byte)(0)))), ((int)(((byte)(192)))), ((int)(((byte)(0)))));
            this.pictureBoxPitch.Image = ((System.Drawing.Image)(resources.GetObject("pictureBoxPitch.Image")));
            this.pictureBoxPitch.Location = new System.Drawing.Point(753, 85);
            this.pictureBoxPitch.Name = "pictureBoxPitch";
            this.pictureBoxPitch.Size = new System.Drawing.Size(377, 231);
            this.pictureBoxPitch.SizeMode = System.Windows.Forms.PictureBoxSizeMode.StretchImage;
            this.pictureBoxPitch.TabIndex = 0;
            this.pictureBoxPitch.TabStop = false;
            this.pictureBoxPitch.Click += new System.EventHandler(this.pictureBoxPitch_Click);
            this.pictureBoxPitch.Paint += new System.Windows.Forms.PaintEventHandler(this.pictureBoxPitch_Paint);
            this.pictureBoxPitch.MouseClick += new System.Windows.Forms.MouseEventHandler(this.pictureBox1_MouseClick);
            // 
            // lblTimer
            // 
            this.lblTimer.AutoSize = true;
            this.lblTimer.Location = new System.Drawing.Point(926, 12);
            this.lblTimer.Name = "lblTimer";
            this.lblTimer.Size = new System.Drawing.Size(51, 19);
            this.lblTimer.TabIndex = 1;
            this.lblTimer.Text = "00:00";
            this.lblTimer.Click += new System.EventHandler(this.lblTimer_Click);
            // 
            // btnPass
            // 
            this.btnPass.Location = new System.Drawing.Point(12, 12);
            this.btnPass.Name = "btnPass";
            this.btnPass.Size = new System.Drawing.Size(95, 34);
            this.btnPass.TabIndex = 2;
            this.btnPass.Text = "Pass";
            this.btnPass.UseVisualStyleBackColor = true;
            this.btnPass.Click += new System.EventHandler(this.btnPass_Click);
            // 
            // timer1
            // 
            this.timer1.Interval = 10;
            this.timer1.Tick += new System.EventHandler(this.timer1_Tick);
            // 
            // btnStart
            // 
            this.btnStart.Location = new System.Drawing.Point(800, 4);
            this.btnStart.Name = "btnStart";
            this.btnStart.Size = new System.Drawing.Size(75, 34);
            this.btnStart.TabIndex = 3;
            this.btnStart.Text = "Play";
            this.btnStart.UseVisualStyleBackColor = true;
            this.btnStart.Click += new System.EventHandler(this.btnStart_Click);
            // 
            // btnPause
            // 
            this.btnPause.Location = new System.Drawing.Point(1017, 2);
            this.btnPause.Name = "btnPause";
            this.btnPause.Size = new System.Drawing.Size(75, 34);
            this.btnPause.TabIndex = 4;
            this.btnPause.Text = "Pause";
            this.btnPause.UseVisualStyleBackColor = true;
            this.btnPause.Click += new System.EventHandler(this.btnPause_Click);
            // 
            // btnReceive
            // 
            this.btnReceive.Location = new System.Drawing.Point(132, 12);
            this.btnReceive.Name = "btnReceive";
            this.btnReceive.Size = new System.Drawing.Size(95, 34);
            this.btnReceive.TabIndex = 5;
            this.btnReceive.Text = "Receive";
            this.btnReceive.UseVisualStyleBackColor = true;
            this.btnReceive.Click += new System.EventHandler(this.btnReceive_Click);
            // 
            // btnInterceptionClear
            // 
            this.btnInterceptionClear.Location = new System.Drawing.Point(245, 12);
            this.btnInterceptionClear.Name = "btnInterceptionClear";
            this.btnInterceptionClear.Size = new System.Drawing.Size(145, 34);
            this.btnInterceptionClear.TabIndex = 6;
            this.btnInterceptionClear.Text = "Interception";
            this.btnInterceptionClear.UseVisualStyleBackColor = true;
            this.btnInterceptionClear.Click += new System.EventHandler(this.btnInterception_Click);
            // 
            // btnCrossSuccess
            // 
            this.btnCrossSuccess.Location = new System.Drawing.Point(12, 92);
            this.btnCrossSuccess.Name = "btnCrossSuccess";
            this.btnCrossSuccess.Size = new System.Drawing.Size(95, 34);
            this.btnCrossSuccess.TabIndex = 9;
            this.btnCrossSuccess.Text = "Cross";
            this.btnCrossSuccess.UseVisualStyleBackColor = true;
            this.btnCrossSuccess.Click += new System.EventHandler(this.btnCross_Click);
            // 
            // btnLongPassSuccess
            // 
            this.btnLongPassSuccess.Location = new System.Drawing.Point(12, 52);
            this.btnLongPassSuccess.Name = "btnLongPassSuccess";
            this.btnLongPassSuccess.Size = new System.Drawing.Size(95, 34);
            this.btnLongPassSuccess.TabIndex = 11;
            this.btnLongPassSuccess.Text = "L Pass";
            this.btnLongPassSuccess.UseVisualStyleBackColor = true;
            this.btnLongPassSuccess.Click += new System.EventHandler(this.btnLongPass_Click);
            // 
            // btnThrowInSuccess
            // 
            this.btnThrowInSuccess.Location = new System.Drawing.Point(12, 132);
            this.btnThrowInSuccess.Name = "btnThrowInSuccess";
            this.btnThrowInSuccess.Size = new System.Drawing.Size(95, 34);
            this.btnThrowInSuccess.TabIndex = 13;
            this.btnThrowInSuccess.Text = "Throw-ins";
            this.btnThrowInSuccess.UseVisualStyleBackColor = true;
            this.btnThrowInSuccess.Click += new System.EventHandler(this.btnThrowIn_Click);
            // 
            // btnFoulWon
            // 
            this.btnFoulWon.Location = new System.Drawing.Point(267, 104);
            this.btnFoulWon.Name = "btnFoulWon";
            this.btnFoulWon.Size = new System.Drawing.Size(95, 34);
            this.btnFoulWon.TabIndex = 15;
            this.btnFoulWon.Text = "Foul";
            this.btnFoulWon.UseVisualStyleBackColor = true;
            this.btnFoulWon.Click += new System.EventHandler(this.btnFoul_Click);
            // 
            // btnFreeKick
            // 
            this.btnFreeKick.Location = new System.Drawing.Point(605, 134);
            this.btnFreeKick.Name = "btnFreeKick";
            this.btnFreeKick.Size = new System.Drawing.Size(95, 34);
            this.btnFreeKick.TabIndex = 17;
            this.btnFreeKick.Text = "Free Kick";
            this.btnFreeKick.UseVisualStyleBackColor = true;
            this.btnFreeKick.Click += new System.EventHandler(this.btnFreeKick_Click);
            // 
            // btnCorner
            // 
            this.btnCorner.Location = new System.Drawing.Point(605, 52);
            this.btnCorner.Name = "btnCorner";
            this.btnCorner.Size = new System.Drawing.Size(95, 34);
            this.btnCorner.TabIndex = 18;
            this.btnCorner.Text = "Corner";
            this.btnCorner.UseVisualStyleBackColor = true;
            this.btnCorner.Click += new System.EventHandler(this.btnCorner_Click);
            // 
            // btnGoalKick
            // 
            this.btnGoalKick.Location = new System.Drawing.Point(605, 12);
            this.btnGoalKick.Name = "btnGoalKick";
            this.btnGoalKick.Size = new System.Drawing.Size(95, 34);
            this.btnGoalKick.TabIndex = 19;
            this.btnGoalKick.Text = "Goal Kick";
            this.btnGoalKick.UseVisualStyleBackColor = true;
            this.btnGoalKick.Click += new System.EventHandler(this.btnGoalKick_Click);
            // 
            // btnOffside
            // 
            this.btnOffside.Location = new System.Drawing.Point(605, 94);
            this.btnOffside.Name = "btnOffside";
            this.btnOffside.Size = new System.Drawing.Size(95, 34);
            this.btnOffside.TabIndex = 20;
            this.btnOffside.Text = "Offside";
            this.btnOffside.UseVisualStyleBackColor = true;
            this.btnOffside.Click += new System.EventHandler(this.btnOffside_Click);
            // 
            // pictureBox1
            // 
            this.pictureBox1.BackColor = System.Drawing.SystemColors.ButtonHighlight;
            this.pictureBox1.Image = ((System.Drawing.Image)(resources.GetObject("pictureBox1.Image")));
            this.pictureBox1.Location = new System.Drawing.Point(12, 214);
            this.pictureBox1.Name = "pictureBox1";
            this.pictureBox1.Size = new System.Drawing.Size(738, 419);
            this.pictureBox1.SizeMode = System.Windows.Forms.PictureBoxSizeMode.StretchImage;
            this.pictureBox1.TabIndex = 21;
            this.pictureBox1.TabStop = false;
            this.pictureBox1.Click += new System.EventHandler(this.pictureBox1_Click);
            // 
            // button1
            // 
            this.button1.BackColor = System.Drawing.Color.Transparent;
            this.button1.BackgroundImage = ((System.Drawing.Image)(resources.GetObject("button1.BackgroundImage")));
            this.button1.BackgroundImageLayout = System.Windows.Forms.ImageLayout.Zoom;
            this.button1.FlatAppearance.BorderSize = 0;
            this.button1.FlatAppearance.MouseDownBackColor = System.Drawing.Color.Transparent;
            this.button1.FlatAppearance.MouseOverBackColor = System.Drawing.Color.Transparent;
            this.button1.FlatStyle = System.Windows.Forms.FlatStyle.Flat;
            this.button1.Location = new System.Drawing.Point(316, 364);
            this.button1.Name = "button1";
            this.button1.Size = new System.Drawing.Size(124, 121);
            this.button1.TabIndex = 22;
            this.button1.Text = "button1";
            this.button1.UseVisualStyleBackColor = false;
            this.button1.Click += new System.EventHandler(this.button1_Click);
            // 
            // btnShoot
            // 
            this.btnShoot.Location = new System.Drawing.Point(515, 12);
            this.btnShoot.Name = "btnShoot";
            this.btnShoot.Size = new System.Drawing.Size(88, 30);
            this.btnShoot.TabIndex = 24;
            this.btnShoot.Text = "Shoot";
            this.btnShoot.UseVisualStyleBackColor = true;
            this.btnShoot.Click += new System.EventHandler(this.btnShoot_Click);
            // 
            // btnBlock
            // 
            this.btnBlock.Location = new System.Drawing.Point(422, 12);
            this.btnBlock.Name = "btnBlock";
            this.btnBlock.Size = new System.Drawing.Size(79, 34);
            this.btnBlock.TabIndex = 25;
            this.btnBlock.Text = "Block";
            this.btnBlock.UseVisualStyleBackColor = true;
            this.btnBlock.Click += new System.EventHandler(this.btnBlock_Click);
            // 
            // btnDribbleSuccess
            // 
            this.btnDribbleSuccess.Location = new System.Drawing.Point(270, 144);
            this.btnDribbleSuccess.Name = "btnDribbleSuccess";
            this.btnDribbleSuccess.Size = new System.Drawing.Size(87, 35);
            this.btnDribbleSuccess.TabIndex = 26;
            this.btnDribbleSuccess.Text = "Dribble";
            this.btnDribbleSuccess.UseVisualStyleBackColor = true;
            this.btnDribbleSuccess.Click += new System.EventHandler(this.btnDribble_Click);
            // 
            // btnAerial
            // 
            this.btnAerial.Location = new System.Drawing.Point(12, 172);
            this.btnAerial.Name = "btnAerial";
            this.btnAerial.Size = new System.Drawing.Size(80, 36);
            this.btnAerial.TabIndex = 28;
            this.btnAerial.Text = "Aerial";
            this.btnAerial.UseVisualStyleBackColor = true;
            this.btnAerial.Click += new System.EventHandler(this.btnAerial_Click);
            // 
            // btnTackle
            // 
            this.btnTackle.Location = new System.Drawing.Point(267, 57);
            this.btnTackle.Name = "btnTackle";
            this.btnTackle.Size = new System.Drawing.Size(90, 29);
            this.btnTackle.TabIndex = 29;
            this.btnTackle.Text = "Tackle";
            this.btnTackle.UseVisualStyleBackColor = true;
            this.btnTackle.Click += new System.EventHandler(this.btnTackle_Click);
            // 
            // btnClear
            // 
            this.btnClear.Location = new System.Drawing.Point(421, 55);
            this.btnClear.Name = "btnClear";
            this.btnClear.Size = new System.Drawing.Size(80, 33);
            this.btnClear.TabIndex = 30;
            this.btnClear.Text = "Clear";
            this.btnClear.UseVisualStyleBackColor = true;
            this.btnClear.Click += new System.EventHandler(this.btnClear_Click);
            // 
            // btnRecovery
            // 
            this.btnRecovery.Location = new System.Drawing.Point(421, 104);
            this.btnRecovery.Name = "btnRecovery";
            this.btnRecovery.Size = new System.Drawing.Size(77, 32);
            this.btnRecovery.TabIndex = 31;
            this.btnRecovery.Text = "Recover";
            this.btnRecovery.UseVisualStyleBackColor = true;
            this.btnRecovery.Click += new System.EventHandler(this.btnRecovery_Click);
            // 
            // btnHands
            // 
            this.btnHands.Location = new System.Drawing.Point(522, 57);
            this.btnHands.Name = "btnHands";
            this.btnHands.Size = new System.Drawing.Size(77, 31);
            this.btnHands.TabIndex = 32;
            this.btnHands.Text = "Hands";
            this.btnHands.UseVisualStyleBackColor = true;
            this.btnHands.Click += new System.EventHandler(this.btnHands_Click);
            // 
            // btnPenalty
            // 
            this.btnPenalty.Location = new System.Drawing.Point(521, 99);
            this.btnPenalty.Name = "btnPenalty";
            this.btnPenalty.Size = new System.Drawing.Size(78, 29);
            this.btnPenalty.TabIndex = 33;
            this.btnPenalty.Text = "Penalty";
            this.btnPenalty.UseVisualStyleBackColor = true;
            this.btnPenalty.Click += new System.EventHandler(this.btnPenalty_Click);
            // 
            // btnOwnGoal
            // 
            this.btnOwnGoal.Location = new System.Drawing.Point(506, 144);
            this.btnOwnGoal.Name = "btnOwnGoal";
            this.btnOwnGoal.Size = new System.Drawing.Size(93, 32);
            this.btnOwnGoal.TabIndex = 34;
            this.btnOwnGoal.Text = "Own Goal";
            this.btnOwnGoal.UseVisualStyleBackColor = true;
            this.btnOwnGoal.Click += new System.EventHandler(this.btnOwnGoal_Click);
            // 
            // listBoxEvents
            // 
            this.listBoxEvents.FormattingEnabled = true;
            this.listBoxEvents.ItemHeight = 19;
            this.listBoxEvents.Location = new System.Drawing.Point(775, 391);
            this.listBoxEvents.Name = "listBoxEvents";
            this.listBoxEvents.Size = new System.Drawing.Size(385, 156);
            this.listBoxEvents.TabIndex = 35;
            // 
            // btnCard
            // 
            this.btnCard.Location = new System.Drawing.Point(132, 107);
            this.btnCard.Name = "btnCard";
            this.btnCard.Size = new System.Drawing.Size(81, 28);
            this.btnCard.TabIndex = 36;
            this.btnCard.Text = "Card";
            this.btnCard.UseVisualStyleBackColor = true;
            this.btnCard.Click += new System.EventHandler(this.btnCard_Click);
            // 
            // btnSubstitute
            // 
            this.btnSubstitute.Location = new System.Drawing.Point(132, 148);
            this.btnSubstitute.Name = "btnSubstitute";
            this.btnSubstitute.Size = new System.Drawing.Size(77, 31);
            this.btnSubstitute.TabIndex = 37;
            this.btnSubstitute.Text = "SUB";
            this.btnSubstitute.UseVisualStyleBackColor = true;
            this.btnSubstitute.Click += new System.EventHandler(this.btnSubstitute_Click);
            // 
            // btnOpenVideo
            // 
            this.btnOpenVideo.Location = new System.Drawing.Point(800, 48);
            this.btnOpenVideo.Name = "btnOpenVideo";
            this.btnOpenVideo.Size = new System.Drawing.Size(83, 31);
            this.btnOpenVideo.TabIndex = 39;
            this.btnOpenVideo.Text = "Open";
            this.btnOpenVideo.UseVisualStyleBackColor = true;
            this.btnOpenVideo.Click += new System.EventHandler(this.btnOpenVideo_Click);
            // 
            // btnSecondHalf
            // 
            this.btnSecondHalf.Location = new System.Drawing.Point(1017, 45);
            this.btnSecondHalf.Name = "btnSecondHalf";
            this.btnSecondHalf.Size = new System.Drawing.Size(75, 34);
            this.btnSecondHalf.TabIndex = 40;
            this.btnSecondHalf.Text = "2 Half";
            this.btnSecondHalf.UseVisualStyleBackColor = true;
            this.btnSecondHalf.Click += new System.EventHandler(this.btnSecondHalf_Click);
            // 
            // btnBallLost
            // 
            this.btnBallLost.Location = new System.Drawing.Point(412, 146);
            this.btnBallLost.Name = "btnBallLost";
            this.btnBallLost.Size = new System.Drawing.Size(86, 33);
            this.btnBallLost.TabIndex = 41;
            this.btnBallLost.Text = "Ball Lost";
            this.btnBallLost.UseVisualStyleBackColor = true;
            this.btnBallLost.Click += new System.EventHandler(this.btnBallLost_Click);
            // 
            // btnSideLine
            // 
            this.btnSideLine.Location = new System.Drawing.Point(132, 57);
            this.btnSideLine.Name = "btnSideLine";
            this.btnSideLine.Size = new System.Drawing.Size(82, 36);
            this.btnSideLine.TabIndex = 42;
            this.btnSideLine.Text = "Side Line";
            this.btnSideLine.UseVisualStyleBackColor = true;
            this.btnSideLine.Click += new System.EventHandler(this.btnSideLine_Click);
            // 
            // btnLoadMatch
            // 
            this.btnLoadMatch.Location = new System.Drawing.Point(816, 330);
            this.btnLoadMatch.Name = "btnLoadMatch";
            this.btnLoadMatch.Size = new System.Drawing.Size(98, 25);
            this.btnLoadMatch.TabIndex = 43;
            this.btnLoadMatch.Text = "Load Match";
            this.btnLoadMatch.UseVisualStyleBackColor = true;
            this.btnLoadMatch.Click += new System.EventHandler(this.btnLoadMatch_Click);
            // 
            // txtMatchId
            // 
            this.txtMatchId.Location = new System.Drawing.Point(982, 330);
            this.txtMatchId.Name = "txtMatchId";
            this.txtMatchId.Size = new System.Drawing.Size(100, 27);
            this.txtMatchId.TabIndex = 44;
            this.txtMatchId.TextChanged += new System.EventHandler(this.txtMatchId_TextChanged);
            // 
            // btnSendEvents
            // 
            this.btnSendEvents.Location = new System.Drawing.Point(913, 364);
            this.btnSendEvents.Name = "btnSendEvents";
            this.btnSendEvents.Size = new System.Drawing.Size(114, 31);
            this.btnSendEvents.TabIndex = 45;
            this.btnSendEvents.Text = "Send Events";
            this.btnSendEvents.UseVisualStyleBackColor = true;
            this.btnSendEvents.Click += new System.EventHandler(this.btnSendEvents_Click);
            // 
            // btnEndMatch
            // 
            this.btnEndMatch.Location = new System.Drawing.Point(913, 48);
            this.btnEndMatch.Name = "btnEndMatch";
            this.btnEndMatch.Size = new System.Drawing.Size(98, 31);
            this.btnEndMatch.TabIndex = 46;
            this.btnEndMatch.Text = "End Match";
            this.btnEndMatch.UseVisualStyleBackColor = true;
            this.btnEndMatch.Click += new System.EventHandler(this.btnEndMatch_Click);
            // 
            // Form1
            // 
            this.AutoScaleDimensions = new System.Drawing.SizeF(9F, 19F);
            this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
            this.ClientSize = new System.Drawing.Size(1182, 609);
            this.Controls.Add(this.btnEndMatch);
            this.Controls.Add(this.btnSendEvents);
            this.Controls.Add(this.txtMatchId);
            this.Controls.Add(this.btnLoadMatch);
            this.Controls.Add(this.btnSideLine);
            this.Controls.Add(this.btnBallLost);
            this.Controls.Add(this.btnSecondHalf);
            this.Controls.Add(this.btnOpenVideo);
            this.Controls.Add(this.btnSubstitute);
            this.Controls.Add(this.btnCard);
            this.Controls.Add(this.listBoxEvents);
            this.Controls.Add(this.btnOwnGoal);
            this.Controls.Add(this.btnPenalty);
            this.Controls.Add(this.btnHands);
            this.Controls.Add(this.btnRecovery);
            this.Controls.Add(this.btnClear);
            this.Controls.Add(this.btnTackle);
            this.Controls.Add(this.btnAerial);
            this.Controls.Add(this.btnDribbleSuccess);
            this.Controls.Add(this.btnBlock);
            this.Controls.Add(this.btnShoot);
            this.Controls.Add(this.button1);
            this.Controls.Add(this.pictureBox1);
            this.Controls.Add(this.btnOffside);
            this.Controls.Add(this.btnGoalKick);
            this.Controls.Add(this.btnCorner);
            this.Controls.Add(this.btnFreeKick);
            this.Controls.Add(this.btnFoulWon);
            this.Controls.Add(this.btnThrowInSuccess);
            this.Controls.Add(this.btnLongPassSuccess);
            this.Controls.Add(this.btnCrossSuccess);
            this.Controls.Add(this.btnInterceptionClear);
            this.Controls.Add(this.btnReceive);
            this.Controls.Add(this.btnPause);
            this.Controls.Add(this.btnStart);
            this.Controls.Add(this.btnPass);
            this.Controls.Add(this.lblTimer);
            this.Controls.Add(this.pictureBoxPitch);
            this.KeyPreview = true;
            this.Name = "Form1";
            this.Text = "Form1";
            this.Load += new System.EventHandler(this.Form1_Load);
            ((System.ComponentModel.ISupportInitialize)(this.pictureBoxPitch)).EndInit();
            ((System.ComponentModel.ISupportInitialize)(this.pictureBox1)).EndInit();
            this.ResumeLayout(false);
            this.PerformLayout();

        }

        #endregion

        private System.Windows.Forms.PictureBox pictureBoxPitch;
        private System.Windows.Forms.Label lblTimer;
        private System.Windows.Forms.Button btnPass;
        private System.Windows.Forms.Timer timer1;
        private System.Windows.Forms.Button btnStart;
        private System.Windows.Forms.Button btnPause;
        private System.Windows.Forms.Button btnReceive;
        private System.Windows.Forms.Button btnInterceptionClear;
        private System.Windows.Forms.Button btnCrossSuccess;
        private System.Windows.Forms.Button btnLongPassSuccess;
        private System.Windows.Forms.Button btnThrowInSuccess;
        private System.Windows.Forms.Button btnFoulWon;
        private System.Windows.Forms.Button btnFreeKick;
        private System.Windows.Forms.Button btnCorner;
        private System.Windows.Forms.Button btnGoalKick;
        private System.Windows.Forms.Button btnOffside;
        private System.Windows.Forms.PictureBox pictureBox1;
        private System.Windows.Forms.Button button1;
        private System.Windows.Forms.Button btnShoot;
        private System.Windows.Forms.Button btnBlock;
        private System.Windows.Forms.Button btnDribbleSuccess;
        private System.Windows.Forms.Button btnAerial;
        private System.Windows.Forms.Button btnTackle;
        private System.Windows.Forms.Button btnClear;
        private System.Windows.Forms.Button btnRecovery;
        private System.Windows.Forms.Button btnHands;
        private System.Windows.Forms.Button btnPenalty;
        private System.Windows.Forms.Button btnOwnGoal;
        private System.Windows.Forms.ListBox listBoxEvents;
        private System.Windows.Forms.Button btnCard;
        private System.Windows.Forms.Button btnSubstitute;
        private System.Windows.Forms.Button btnOpenVideo;
        private System.ComponentModel.BackgroundWorker backgroundWorker1;
        private System.Windows.Forms.Button btnSecondHalf;
        private System.Windows.Forms.Button btnBallLost;
        private System.Windows.Forms.Button btnSideLine;
        private System.Windows.Forms.Button btnLoadMatch;
        private System.Windows.Forms.TextBox txtMatchId;
        private System.Windows.Forms.Button btnSendEvents;
        private System.Windows.Forms.Button btnEndMatch;
    }
}

