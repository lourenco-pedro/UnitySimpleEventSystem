export type Character = {
    name: string;
    defaultImage: string;
    images: string[];
};

// Import all character images using Vite's glob import
const characterModules = import.meta.glob('/src/assets/story/characters/**/*.png', { eager: true });

// Parse character data from imported modules
function loadCharacters(): Map<string, Character> {
    const charactersMap = new Map<string, Character>();
    
    for (const path in characterModules) {
        const module = characterModules[path] as { default: string };
        const imagePath = module.default;
        
        // Extract character name from path: /src/assets/story/characters/bela/index.png -> bela
        const matches = path.match(/\/characters\/([^/]+)\//);
        if (!matches) continue;
        
        const characterName = matches[1];
        const fileName = path.split('/').pop()?.replace('.png', '') || '';
        
        if (!charactersMap.has(characterName)) {
            charactersMap.set(characterName, {
                name: characterName,
                defaultImage: '',
                images: []
            });
        }
        
        const character = charactersMap.get(characterName)!;
        character.images.push(imagePath);
        
        if (fileName === 'index') {
            character.defaultImage = imagePath;
        }
    }
    
    return charactersMap;
}

const characters = loadCharacters();

/**
 * Get character data by name
 * @param name - The character name (folder name)
 * @returns Character object or null if not found
 */
export function getCharacterByName(name: string): Character | null {
    return characters.get(name) || null;
}

/**
 * Get all available characters
 * @returns Array of all character objects
 */
export function getAllCharacters(): Character[] {
    return Array.from(characters.values());
}

/**
 * Get all character names
 * @returns Array of character names
 */
export function getCharacterNames(): string[] {
    return Array.from(characters.keys());
}

/**
 * Get a specific image for a character
 * @param characterName - The character name
 * @param imageIndex - The index of the image (0 for default)
 * @returns Image path or null if not found
 */
export function getCharacterImage(characterName: string, imageIndex: number = 0): string | null {
    const character = getCharacterByName(characterName);
    if (!character) return null;
    
    if (imageIndex === 0 && character.defaultImage) {
        return character.defaultImage;
    }
    
    return character.images[imageIndex] || null;
}
