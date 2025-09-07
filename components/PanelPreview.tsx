
import React from 'react';
import type { Panel } from '../types';
import { PanelStatus } from '../types';
import { RegenerateIcon, SpinnerIcon, ErrorIcon } from './Icons';

interface PanelPreviewProps {
    panel: Panel;
    onRegenerate: (id: string) => void;
}

export const PanelPreview: React.FC<PanelPreviewProps> = ({ panel, onRegenerate }) => {
    const renderContent = () => {
        switch (panel.status) {
            case PanelStatus.GENERATING:
                return (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                        <SpinnerIcon className="w-10 h-10 mb-2"/>
                        <p className="font-semibold">Generating...</p>
                    </div>
                );
            case PanelStatus.GENERATED:
                return (
                    <img
                        src={panel.generatedImage!}
                        alt={`Generated manga panel ${panel.panelNumber}`}
                        className="w-full h-full object-contain"
                    />
                );
            case PanelStatus.ERROR:
                 return (
                    <div className="flex flex-col items-center justify-center h-full text-red-500 p-4 text-center">
                        <ErrorIcon className="w-10 h-10 mb-2"/>
                        <p className="font-semibold">Generation Failed</p>
                        <p className="text-xs mt-1">{panel.error}</p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="group relative bg-white dark:bg-gray-800 aspect-square rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center overflow-hidden">
            <div className="absolute top-2 left-2 bg-black bg-opacity-60 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                Panel {panel.panelNumber}
            </div>
            {renderContent()}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all flex flex-col items-center justify-center z-20 p-4 text-center">
                {panel.summary && panel.status === PanelStatus.GENERATED && (
                    <p className="text-white text-xs mb-4 opacity-0 group-hover:opacity-100 transition-opacity delay-100">
                        <strong>AI Note:</strong> {panel.summary}
                    </p>
                )}
                 <button
                    onClick={() => onRegenerate(panel.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:scale-110 flex items-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <RegenerateIcon className="w-5 h-5 mr-2" />
                    Regenerate
                </button>
            </div>
        </div>
    );
};
