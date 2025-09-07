import React from 'react';
import type { Panel } from '../types';
import { PanelStatus } from '../types';
import { GenerateIcon, SpinnerIcon, RegenerateIcon } from './Icons';

interface PanelEditorProps {
    panel: Panel | undefined;
    onUpdateDescription: (id: string, description: string) => void;
    onUpdateDialogue: (id: string, dialogue: string) => void;
    onGenerate: (id: string) => void;
    onUpdateRefinementPrompt: (id: string, prompt: string) => void;
    onRefine: (id: string) => void;
    characterSheetsUploaded: boolean;
}

export const PanelEditor: React.FC<PanelEditorProps> = ({ 
    panel, 
    onUpdateDescription, 
    onUpdateDialogue, 
    onGenerate,
    onUpdateRefinementPrompt,
    onRefine,
    characterSheetsUploaded 
}) => {
    
    if (!panel) {
        return (
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 text-center">
                <p className="text-gray-500 dark:text-gray-400 font-medium">
                    {characterSheetsUploaded ? 'Select a panel from the template below to start editing.' : 'Upload a character sheet to begin.'}
                </p>
            </div>
        );
    }
    
    const isGenerating = panel.status === PanelStatus.GENERATING;
    const isGenerated = panel.status === PanelStatus.GENERATED;

    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 transition-all">
            <div className="flex flex-col md:flex-row items-start md:items-start space-y-3 md:space-y-0 md:space-x-4">
                <div className="flex-shrink-0 font-semibold text-gray-700 dark:text-gray-300 pt-2">
                    Panel {panel.panelNumber}
                </div>
                <div className="flex-grow w-full space-y-3">
                    {/* Description & Dialogue */}
                    <textarea
                        id={`panel-desc-${panel.id}`}
                        rows={2}
                        value={panel.description}
                        onChange={(e) => onUpdateDescription(panel.id, e.target.value)}
                        placeholder="Action & background, e.g., looking surprised, close-up shot..."
                        className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        aria-label={`Description for Panel ${panel.panelNumber}`}
                    />
                    <textarea
                        id={`panel-dialogue-${panel.id}`}
                        rows={3}
                        value={panel.dialogue}
                        onChange={(e) => onUpdateDialogue(panel.id, e.target.value)}
                        placeholder={'Dialogue, e.g., Character Name: "Quote..."'}
                        className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                        aria-label={`Dialogue for Panel ${panel.panelNumber}`}
                    />

                    {/* Refinement Section */}
                    {isGenerated && (
                        <div className="pt-2 border-t border-gray-200 dark:border-gray-600">
                             <label htmlFor={`panel-refine-${panel.id}`} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Refinement Instruction
                            </label>
                            <div className="flex items-center space-x-2">
                                <textarea
                                    id={`panel-refine-${panel.id}`}
                                    rows={2}
                                    value={panel.refinementPrompt}
                                    onChange={(e) => onUpdateRefinementPrompt(panel.id, e.target.value)}
                                    placeholder={'e.g., Make the character smile. Add rain.'}
                                    className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                    aria-label={`Refinement for Panel ${panel.panelNumber}`}
                                />
                                <button
                                    onClick={() => onRefine(panel.id)}
                                    disabled={!panel.refinementPrompt || isGenerating}
                                    className="flex-shrink-0 flex items-center justify-center px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all h-full"
                                    aria-label="Refine panel"
                                >
                                    {isGenerating ? <SpinnerIcon/> : <RegenerateIcon className="w-5 h-5 mr-2" />}
                                    Refine
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Generate Button (only show if not generated yet) */}
                {!isGenerated && (
                    <button
                        onClick={() => onGenerate(panel.id)}
                        disabled={!panel.description || isGenerating || !characterSheetsUploaded}
                        className="w-full md:w-auto flex items-center justify-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
                    >
                        {isGenerating ? (
                            <>
                               <SpinnerIcon /> Generating...
                            </>
                        ) : (
                            <>
                               <GenerateIcon className="w-5 h-5 mr-2" /> Generate
                            </>
                        )}
                    </button>
                )}
            </div>
             {!characterSheetsUploaded && panel.description && !isGenerated && (
                <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2 text-center md:text-left">
                    Please upload a character sheet before generating.
                </p>
            )}
        </div>
    );
};