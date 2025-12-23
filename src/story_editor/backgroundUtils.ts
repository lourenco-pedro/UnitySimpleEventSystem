export type Background = {
    name: string;
    path: string;
};

// Import all background images using Vite's glob import
const backgroundModules = import.meta.glob('/src/assets/story/backgrounds/**/*.{png,jpg,jpeg}', { eager: true });

// Parse background data from imported modules
function loadBackgrounds(): Map<string, Background> {
    const backgroundsMap = new Map<string, Background>();
    
    for (const path in backgroundModules) {
        const module = backgroundModules[path] as { default: string };
        const imagePath = module.default;
        
        // Extract filename without extension: /src/assets/story/backgrounds/forest.png -> forest
        const fileName = path.split('/').pop()?.replace(/\.(png|jpg|jpeg)$/, '') || '';
        
        backgroundsMap.set(fileName, {
            name: fileName,
            path: imagePath
        });
    }
    
    return backgroundsMap;
}

const backgrounds = loadBackgrounds();

/**
 * Get background by filename
 * @param name - The background filename (without extension)
 * @returns Background object or null if not found
 */
export function getBackgroundByName(name: string): Background | null {
    return backgrounds.get(name) || null;
}

/**
 * Get all available backgrounds
 * @returns Array of all background objects
 */
export function getAllBackgrounds(): Background[] {
    return Array.from(backgrounds.values());
}

/**
 * Get all background names
 * @returns Array of background filenames
 */
export function getBackgroundNames(): string[] {
    return Array.from(backgrounds.keys());
}

/**
 * Get background path by name
 * @param name - The background filename (without extension)
 * @returns Background image path or null if not found
 */
export function getBackgroundPath(name: string): string | null {
    const background = getBackgroundByName(name);
    return background ? background.path : null;
}

export const BackgroundNames = {
    castle: 'castle_00_desktop',
    castle_stairs: 'castle_01_desktop',
}