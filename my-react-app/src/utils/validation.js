/**
 * Checks a name typed for a new team or group.
 *
 * @example
 * validateName('Tigers', ['Meow', 'Woof']) // → null (fine)
 * validateName(' meow ', ['Meow'])         // → 'That name is already used'
 *
 * @param {string} name - The typed name
 * @param {string[]} existingNames - Names it must not duplicate (case-insensitive)
 * @param {number} [maxLength=20] - Longest allowed name
 * @returns {string|null} An error message, or null if the name is fine
 */
export function validateName(name, existingNames, maxLength = 20) {
    const trimmed = name.trim();
    
    if (trimmed === '') return "Name can't be empty";
    if (trimmed.length > maxLength) return `Name must be ${maxLength} characters or fewer`;
  
    const lower = trimmed.toLowerCase();
    if (existingNames.some((existing) => existing.toLowerCase() === lower)) {
      return 'That name is already used';
    }
  
    return null;
  }