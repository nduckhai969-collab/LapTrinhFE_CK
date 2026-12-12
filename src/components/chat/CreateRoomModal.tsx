import { useState } from 'react';
import { X } from 'lucide-react';

export interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate?: (roomName: string) => void;
}

const CreateRoomModal = ({ isOpen, onClose, onCreate }: CreateRoomModalProps) => {
  const [roomName, setRoomName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) {
    return null;
  }

  const resetAndClose = () => {
    setRoomName('');
    setError('');
    onClose();
  };

  const handleSubmit = () => {
    const trimmedName = roomName.trim();

    if (trimmedName === '') {
      setError('Vui lòng nhập tên phòng');
      return;
    }

    if (onCreate !== undefined) {
      onCreate(trimmedName);
    }
    resetAndClose();
  };

  return (
    <div className="modal-overlay" onClick={resetAndClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Tạo phòng chat</h2>
          <button
            type="button"
            className="modal-close-button"
            onClick={resetAndClose}
            title="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-field">
            <label className="form-label" htmlFor="room-name">
              Tên phòng
            </label>
            <input
              id="room-name"
              className="form-input"
              value={roomName}
              placeholder="Nhập tên phòng..."
              onChange={(event) => {
                setRoomName(event.target.value);
                setError('');
              }}
            />
          </div>

          {error !== '' && <p className="form-error">{error}</p>}
        </div>

        <div className="modal-footer">
          <button type="button" className="modal-button modal-button-secondary" onClick={resetAndClose}>
            Hủy
          </button>
          <button type="button" className="modal-button modal-button-primary" onClick={handleSubmit}>
            Tạo phòng
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateRoomModal;
