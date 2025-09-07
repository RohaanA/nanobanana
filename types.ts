export interface CharacterSheet {
    id: string;
    characterName: string;
    base64: string;
    mimeType: string;
}

export enum PanelStatus {
    PENDING = 'PENDING',
    GENERATING = 'GENERATING',
    GENERATED = 'GENERATED',
    ERROR = 'ERROR',
}

export interface Panel {
    id: string;
    panelNumber: number;
    description: string;
    dialogue: string;
    refinementPrompt: string;
    status: PanelStatus;
    generatedImage: string | null;
    error: string | null;
    summary: string | null;
}