using System;
using System.IO;
using Newtonsoft.Json;
namespace ProStats
{
    /// <summary>
    /// UNCHANGED as part of the byte-counter redesign.
    /// </summary>
    public class SyncState
    {
        public string MatchId { get; set; }
        public long LastSyncedLocalSeq { get; set; }
        private string _statePath;
        private static string StateFolder()
        {
            string folder = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                "ProStats_Backups");
            Directory.CreateDirectory(folder);
            return folder;
        }
        public static SyncState LoadOrCreate(string matchId)
        {
            string path = Path.Combine(StateFolder(), $"match_{matchId}.sync.json");
            if (File.Exists(path))
            {
                try
                {
                    var loaded = JsonConvert.DeserializeObject<SyncState>(File.ReadAllText(path));
                    if (loaded != null)
                    {
                        loaded._statePath = path;
                        return loaded;
                    }
                }
                catch (JsonException)
                {
                }
            }
            return new SyncState
            {
                MatchId = matchId,
                LastSyncedLocalSeq = 0,
                _statePath = path
            };
        }
        public void Save()
        {
            if (_statePath == null)
                throw new InvalidOperationException("SyncState must be loaded via LoadOrCreate before Save.");
            string tempPath = _statePath + ".tmp";
            File.WriteAllText(tempPath, JsonConvert.SerializeObject(this, Formatting.None));
            File.Copy(tempPath, _statePath, overwrite: true);
            File.Delete(tempPath);
        }
    }
}