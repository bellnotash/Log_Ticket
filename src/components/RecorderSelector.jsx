import React from 'react';
import { RECORDERS } from '../constants/distributors';
import { UserCheck } from 'lucide-react';

export const RecorderSelector = ({ selectedRecorder, onSelect }) => {
  return (
    <div>
      <div className="section-title">
        <UserCheck size={16} />
        <span>Người ghi nhận</span>
      </div>

      <div className="recorder-row">
        {RECORDERS.map((recorder) => {
          const isSelected = selectedRecorder === recorder.name;
          return (
            <button
              key={recorder.id}
              type="button"
              className={`recorder-btn ${isSelected ? 'active' : ''}`}
              onClick={() => onSelect(recorder.name)}
            >
              <span>{recorder.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
