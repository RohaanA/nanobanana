import React from 'react';
import type { Panel } from '../types';
import { PanelStatus } from '../types';
import { RegenerateIcon, SpinnerIcon, ErrorIcon } from './Icons';

// This sub-component renders an individual panel within the template grid.
const TemplatePanel: React.FC<{
    panel: Panel;
    isSelected: boolean;
    onClick: (id: string) => void;
    onRegenerate: (id: string) => void;
}> = ({ panel, isSelected, onClick, onRegenerate }) => {
    
    const renderContent = () => {
        switch (panel.status) {
            case PanelStatus.PENDING:
                return (
                    <div className="flex items-center justify-center h-full">
                        <span className="text-5xl font-bold text-gray-300 dark:text-gray-600 group-hover:text-indigo-400 transition-colors">
                            {panel.panelNumber}
                        </span>
                    </div>
                );
            case PanelStatus.GENERATING:
                return (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                        <SpinnerIcon className="w-10 h-10 mb-2"/>
                        <p className="font-semibold text-sm">Generating...</p>
                    </div>
                );
            case PanelStatus.GENERATED:
                return <img src={panel.generatedImage!} alt={`Panel ${panel.panelNumber}`} className="w-full h-full object-cover" />;
            case PanelStatus.ERROR:
                return (
                    <div className="flex flex-col items-center justify-center h-full text-red-500 p-2 text-center">
                        <ErrorIcon className="w-8 h-8 mb-1"/>
                        <p className="font-semibold text-sm">Failed</p>
                        <p className="text-xs mt-1">{panel.error}</p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div
            onClick={() => onClick(panel.id)}
            className={`group relative bg-white dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-500 flex items-center justify-center overflow-hidden cursor-pointer transition-all duration-300
                ${isSelected ? 'ring-4 ring-indigo-500 ring-offset-2 dark:ring-offset-gray-900 z-10' : 'hover:scale-105 hover:z-20'}`}
            style={{ gridArea: `p${panel.panelNumber}` }} // Assign to CSS grid area
        >
            {renderContent()}

            {(panel.status === PanelStatus.GENERATED || panel.status === PanelStatus.ERROR) && (
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-70 transition-all flex flex-col items-center justify-center z-20 p-4 text-center">
                    {panel.summary && (
                        <p className="text-white text-xs mb-4 opacity-0 group-hover:opacity-100 transition-opacity delay-100">
                            <strong>AI Note:</strong> {panel.summary}
                        </p>
                    )}
                    <button
                        onClick={(e) => {
                            e.stopPropagation(); // Prevent panel selection when clicking regenerate
                            onRegenerate(panel.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:scale-110 flex items-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        <RegenerateIcon className="w-5 h-5 mr-2" />
                        Regenerate
                    </button>
                </div>
            )}
        </div>
    );
};

// This is the main component that arranges the panels in the manga page layout.
interface MangaPageTemplateProps {
    panels: Panel[];
    selectedPanelId: string | null;
    onSelectPanel: (id: string) => void;
    onRegenerate: (id: string) => void;
}

export const MangaPageTemplate: React.FC<MangaPageTemplateProps> = ({ panels, selectedPanelId, onSelectPanel, onRegenerate }) => {
    return (
        <div 
            className="w-full max-w-4xl mx-auto bg-gray-200 dark:bg-gray-900 p-2 shadow-lg rounded-lg"
            style={{
                display: 'grid',
                gridTemplateColumns: '1fr 0.8fr',
                gridTemplateRows: '1fr 0.4fr 1fr 0.8fr',
                gap: '8px',
                aspectRatio: '2 / 3',
                gridTemplateAreas: `
                    "p1 p2"
                    "p1 p4"
                    "p3 p4"
                    "p5 p6"
                `,
            }}
        >
            {panels.map(panel => (
                <TemplatePanel
                    key={panel.id}
                    panel={panel}
                    isSelected={panel.id === selectedPanelId}
                    onClick={onSelectPanel}
                    onRegenerate={onRegenerate}
                />
            ))}
        </div>
    );
};
