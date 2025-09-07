import React, { useState, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { MangaPageTemplate } from './components/MangaPageTemplate';
import { PanelEditor } from './components/PanelEditor';
import type { CharacterSheet, Panel } from './types';
import { PanelStatus } from './types';
import { generateMangaPanel, refineMangaPanel } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { LogoIcon } from './components/Icons';

declare const jspdf: any;
declare const JSZip: any;

const initializePanels = (count: number): Panel[] => {
    return Array.from({ length: count }, (_, i) => ({
        id: `panel-${i + 1}`,
        panelNumber: i + 1,
        description: '',
        dialogue: '',
        refinementPrompt: '',
        status: PanelStatus.PENDING,
        generatedImage: null,
        error: null,
        summary: null,
    }));
};

const App: React.FC = () => {
    const [characterSheets, setCharacterSheets] = useState<CharacterSheet[]>([]);
    const [panels, setPanels] = useState<Panel[]>(() => initializePanels(6));
    const [selectedPanelId, setSelectedPanelId] = useState<string | null>(null);
    const [isExporting, setIsExporting] = useState(false);

    const handleAddCharacterSheet = async (file: File) => {
        try {
            const { base64, mimeType } = await fileToBase64(file);
            const newSheet: CharacterSheet = {
                id: Date.now().toString(),
                characterName: file.name.replace(/\.[^/.]+$/, ""), // Default name from filename
                base64,
                mimeType,
            };
            setCharacterSheets(prev => [...prev, newSheet]);
        } catch (error) {
            console.error("Error adding character sheet:", error);
            alert("Failed to load character sheet.");
        }
    };

    const handleRemoveCharacterSheet = (id: string) => {
        setCharacterSheets(prev => prev.filter(sheet => sheet.id !== id));
    };

    const handleUpdateCharacterName = (id: string, newName: string) => {
        setCharacterSheets(prev =>
            prev.map(sheet => (sheet.id === id ? { ...sheet, characterName: newName } : sheet))
        );
    };

    const handleSelectPanel = (id: string) => {
        setSelectedPanelId(id);
    };

    const handleUpdatePanelDescription = (id: string, description: string) => {
        setPanels(prev =>
            prev.map(p => (p.id === id ? { ...p, description } : p))
        );
    };
    
    const handleUpdatePanelDialogue = (id: string, dialogue: string) => {
        setPanels(prev =>
            prev.map(p => (p.id === id ? { ...p, dialogue } : p))
        );
    };

    const handleUpdatePanelRefinementPrompt = (id: string, prompt: string) => {
        setPanels(prev =>
            prev.map(p => (p.id === id ? { ...p, refinementPrompt: prompt } : p))
        );
    };

    const handleGeneratePanel = useCallback(async (panelId: string) => {
        if (characterSheets.length === 0) {
            alert('Please upload at least one character sheet before generating a panel.');
            return;
        }

        const panel = panels.find(p => p.id === panelId);
        if (!panel) return;

        // Find the previous successfully generated panel for context
        const previousPanel = panels
            .filter(p => p.panelNumber < panel.panelNumber && p.status === PanelStatus.GENERATED && p.generatedImage)
            .sort((a, b) => b.panelNumber - a.panelNumber)[0]; // Get the one immediately before

        setPanels(prev =>
            prev.map(p =>
                p.id === panelId ? { ...p, status: PanelStatus.GENERATING, error: null, summary: null } : p
            )
        );

        try {
            const { imageUrl, summary } = await generateMangaPanel(characterSheets, panel, previousPanel?.generatedImage || null);
            setPanels(prev =>
                prev.map(p =>
                    p.id === panelId
                        ? { ...p, status: PanelStatus.GENERATED, generatedImage: imageUrl, summary }
                        : p
                )
            );
        } catch (error) {
            console.error('Panel generation failed:', error);
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            setPanels(prev =>
                prev.map(p =>
                    p.id === panelId ? { ...p, status: PanelStatus.ERROR, error: errorMessage } : p
                )
            );
        }
    }, [panels, characterSheets]);

    const handleRefinePanel = useCallback(async (panelId: string) => {
        const panel = panels.find(p => p.id === panelId);
        if (!panel || !panel.generatedImage || !panel.refinementPrompt) {
            alert('Cannot refine. Ensure the panel has an image and a refinement instruction.');
            return;
        }
    
        setPanels(prev =>
            prev.map(p =>
                p.id === panelId ? { ...p, status: PanelStatus.GENERATING, error: null, summary: null } : p
            )
        );
    
        try {
            const { imageUrl, summary } = await refineMangaPanel(characterSheets, panel);
            setPanels(prev =>
                prev.map(p =>
                    p.id === panelId
                        ? { ...p, status: PanelStatus.GENERATED, generatedImage: imageUrl, summary, refinementPrompt: '' } // Clear prompt after success
                        : p
                )
            );
        } catch (error) {
            console.error('Panel refinement failed:', error);
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            setPanels(prev =>
                prev.map(p =>
                    p.id === panelId ? { ...p, status: PanelStatus.ERROR, error: errorMessage } : p
                )
            );
        }
    }, [panels, characterSheets]);

    const handleExportAsPDF = async () => {
        setIsExporting(true);
        const generatedPanels = panels.filter(p => p.status === PanelStatus.GENERATED && p.generatedImage).sort((a,b) => a.panelNumber - b.panelNumber);
        if (generatedPanels.length === 0) {
            alert('No generated panels to export.');
            setIsExporting(false);
            return;
        }

        const { jsPDF } = jspdf;
        const doc = new jsPDF();

        generatedPanels.forEach((panel, index) => {
            if (index > 0) {
                doc.addPage();
            }
            doc.text(`Panel ${panel.panelNumber}`, 10, 10);
            doc.addImage(panel.generatedImage, 'PNG', 15, 40, 180, 180);
        });

        doc.save('manga-chapter.pdf');
        setIsExporting(false);
    };

    const handleExportAsZIP = async () => {
        setIsExporting(true);
        const generatedPanels = panels.filter(p => p.status === PanelStatus.GENERATED && p.generatedImage).sort((a,b) => a.panelNumber - b.panelNumber);
        if (generatedPanels.length === 0) {
            alert('No generated panels to export.');
            setIsExporting(false);
            return;
        }
        
        const zip = new JSZip();
        generatedPanels.forEach(panel => {
            const base64Data = panel.generatedImage!.split(',')[1];
            zip.file(`panel_${panel.panelNumber}.png`, base64Data, { base64: true });
        });

        try {
            const content = await zip.generateAsync({ type: 'blob' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = 'manga-panels.zip';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Failed to create ZIP file", error);
            alert("Failed to create ZIP file.");
        } finally {
            setIsExporting(false);
        }
    };

    const selectedPanel = panels.find(p => p.id === selectedPanelId);
    const showWelcome = characterSheets.length === 0;

    return (
        <div className="flex h-screen font-sans text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-900">
            <Sidebar
                characterSheets={characterSheets}
                onAddCharacterSheet={handleAddCharacterSheet}
                onRemoveCharacterSheet={handleRemoveCharacterSheet}
                onUpdateCharacterName={handleUpdateCharacterName}
                onExportPDF={handleExportAsPDF}
                onExportZIP={handleExportAsZIP}
                isExporting={isExporting}
                hasGeneratedPanels={panels.some(p => p.status === PanelStatus.GENERATED)}
            />
            <main className="flex-1 flex flex-col overflow-y-auto p-4 md:p-8 space-y-6">
                <header className="flex items-center justify-between">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Manga Chapter Creator</h1>
                </header>

                {showWelcome && (
                    <div className="flex-grow flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                         <LogoIcon className="w-24 h-24 mb-6 text-indigo-500" />
                        <h2 className="text-2xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Welcome to the Manga Creator!</h2>
                        <p className="max-w-md text-gray-600 dark:text-gray-400">
                            Start by uploading a character reference sheet using the controls in the sidebar to activate the editor.
                        </p>
                    </div>
                )}
                
                <div className={`transition-opacity duration-500 ${showWelcome ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                    <div id="panel-editor-section" className="mb-6">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-300">Panel Editor</h2>
                        <PanelEditor
                            panel={selectedPanel}
                            onUpdateDescription={handleUpdatePanelDescription}
                            onUpdateDialogue={handleUpdatePanelDialogue}
                            onGenerate={handleGeneratePanel}
                            onUpdateRefinementPrompt={handleUpdatePanelRefinementPrompt}
                            onRefine={handleRefinePanel}
                            characterSheetsUploaded={characterSheets.length > 0}
                        />
                    </div>

                    <div id="panel-previews">
                        <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-300">Manga Page</h2>
                        <MangaPageTemplate 
                            panels={panels} 
                            selectedPanelId={selectedPanelId}
                            onSelectPanel={handleSelectPanel}
                            onRegenerate={handleGeneratePanel}
                        />
                    </div>
                </div>

            </main>
        </div>
    );
};

export default App;