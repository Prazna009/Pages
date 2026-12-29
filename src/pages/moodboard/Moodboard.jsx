import { useNavigate } from 'react-router-dom';
import { useEntries } from '../../context/EntriesContext.jsx';
import { useKeepsakes } from '../../context/KeepsakeContext.jsx';
import MoodGrid from '../../Components/Moodboard/MoodGrid.jsx';

export default function Moodboard() {
  const navigate = useNavigate();
  const { entries } = useEntries();
  const {
    keepsakes,
    stickyNotes,
    settings,
    upsertKeepsake,
    updateStickyNote,
    uploadKeepsakePhoto,
    removeKeepsakePhoto,
  } = useKeepsakes();

  function handleOpenEntry(dateKey, existingEntry) {
    if (existingEntry?.id) {
      navigate(`/entries/${existingEntry.id}`);
    } else {
      navigate(`/new-entry?date=${dateKey}`);
    }
  }

  return (
    <div className="mb-page-shell">
      <MoodGrid
        entries={entries}
        keepsakes={keepsakes}
        stickyNotes={stickyNotes}
        settings={settings}
        onUpdateStickyNote={updateStickyNote}
        onUpdateKeepsake={upsertKeepsake}
        onUploadKeepsakePhoto={uploadKeepsakePhoto}
        onRemoveKeepsakePhoto={removeKeepsakePhoto}
        onOpenEntry={handleOpenEntry}
      />
    </div>
  );
}
