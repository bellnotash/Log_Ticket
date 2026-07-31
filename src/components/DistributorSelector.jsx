import React from 'react';
import { DISTRIBUTORS } from '../constants/distributors';
import { Building2, Check } from 'lucide-react';

export const DistributorSelector = ({ selectedCode, onSelect }) => {
  return (
    <div>
      <div className="section-title">
        <Building2 size={16} />
        <span>Nhà phân phối</span>
      </div>

      <div className="distributor-grid">
        {DISTRIBUTORS.map((npp) => {
          const isSelected = selectedCode === npp.code;
          return (
            <button
              key={npp.code}
              type="button"
              className={`npp-card-btn ${isSelected ? 'active' : ''}`}
              onClick={() => onSelect(npp.code)}
              title={npp.fullName}
            >
              <div className="npp-code">
                <span>{npp.code}</span>
                {isSelected && <Check size={16} />}
              </div>
              <div className="npp-name">{npp.name}</div>
              <div className="npp-full-name">{npp.fullName}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
