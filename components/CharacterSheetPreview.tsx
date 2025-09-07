import React from 'react';
import type { CharacterSheet } from '../types';
import { TrashIcon } from './Icons';

interface CharacterSheetPreviewProps {
    sheet: CharacterSheet;
    onRemove: (id: string) => void;
    onUpdateName: (id: string, newName: string) => void;
}

export const CharacterSheetPreview: React.FC<CharacterSheetPreviewProps> = ({ sheet, onRemove, onUpdateName }) => {
    return (
        <div className="flex items-center justify-between p-2 bg-white dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
            <div className="flex items-center space-x-3 overflow-hidden flex-1">
                <img src={`data:${sheet.mimeType};base64,${sheet.base64}`} alt={sheet.characterName} className="w-10 h-10 rounded object-cover flex-shrink-0" />
                <input
                    type="text"
                    value={sheet.characterName}
                    onChange={(e) => onUpdateName(sheet.id, e.target.value)}
                    className="w-full text-sm font-medium text-gray-700 dark:text-gray-200 truncate bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded p-1"
                    placeholder="Character Name"
                    aria-label="Character name"
                />
            </div>
            <button
                onClick={() => onRemove(sheet.id)}
                className="p-1 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors flex-shrink-0 ml-2"
                aria-label="Remove character sheet"
            >
                <TrashIcon className="w-5 h-5" />
            </button>
        </div>
    );
};
