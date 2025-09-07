import React from 'react';
import type { CharacterSheet } from '../types';
import { UploadIcon, AddPanelIcon, PDFIcon, ZIPIcon, TrashIcon, SpinnerIcon } from './Icons';
import { CharacterSheetPreview } from './CharacterSheetPreview';


interface SidebarProps {
    characterSheets: CharacterSheet[];
    onAddCharacterSheet: (file: File) => void;
    onRemoveCharacterSheet: (id: string) => void;
    onUpdateCharacterName: (id: string, newName: string) => void;
    onExportPDF: () => void;
    onExportZIP: () => void;
    isExporting: boolean;
    hasGeneratedPanels: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
    characterSheets,
    onAddCharacterSheet,
    onRemoveCharacterSheet,
    onUpdateCharacterName,
    onExportPDF,
    onExportZIP,
    isExporting,
    hasGeneratedPanels
}) => {
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            onAddCharacterSheet(event.target.files[0]);
            event.target.value = ''; // Reset input to allow re-uploading the same file
        }
    };

    return (
        <aside className="w-72 md:w-80 lg:w-96 bg-white dark:bg-gray-800 shadow-lg p-6 flex flex-col space-y-6 border-r border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
                <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v11.494m-5.747-8.247l11.494 4.994m-11.494-4.994l11.494-4.994M4 12.753l16-7.001"></path></svg>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Controls</h2>
            </div>
            
            <div className="flex-grow flex flex-col space-y-8 overflow-y-auto pr-2 -mr-2">
                {/* Character Sheets Section */}
                <div>
                    <h3 className="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">1. Character Sheets</h3>
                    <div className="space-y-3">
                        {characterSheets.map(sheet => (
                            <CharacterSheetPreview 
                                key={sheet.id} 
                                sheet={sheet} 
                                onRemove={onRemoveCharacterSheet} 
                                onUpdateName={onUpdateCharacterName}
                            />
                        ))}
                    </div>
                    <label className="mt-4 w-full flex items-center justify-center px-4 py-2 bg-gray-50 dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 rounded-lg shadow-sm tracking-wide border border-dashed border-gray-300 dark:border-gray-600 cursor-pointer hover:bg-indigo-50 dark:hover:bg-gray-600 transition-colors">
                        <UploadIcon className="w-5 h-5 mr-2" />
                        <span className="text-sm font-medium">Upload Sheet</span>
                        <input type='file' className="hidden" accept="image/png, image/jpeg" onChange={handleFileChange} />
                    </label>
                </div>

                {/* Panel Management Section - REMOVED, as panels are now part of a fixed template */}
                
                {/* Export Options Section */}
                <div>
                    <h3 className="text-lg font-semibold mb-3 text-gray-700 dark:text-gray-300">2. Export Chapter</h3>
                    <div className="space-y-3">
                        <button
                            onClick={onExportPDF}
                            disabled={!hasGeneratedPanels || isExporting}
                            className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none transition-all"
                        >
                            {isExporting ? <SpinnerIcon /> : <PDFIcon className="w-5 h-5 mr-2" />}
                            <span className="text-sm font-semibold">Export as PDF</span>
                        </button>
                        <button
                            onClick={onExportZIP}
                            disabled={!hasGeneratedPanels || isExporting}
                            className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none transition-all"
                        >
                             {isExporting ? <SpinnerIcon /> : <ZIPIcon className="w-5 h-5 mr-2" />}
                            <span className="text-sm font-semibold">Export as ZIP</span>
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
};
